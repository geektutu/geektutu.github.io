<div align="center">

# Drive9

### Server-side workspace kernel for AI agents

**Sandboxes are disposable. Workspaces should not be.**

[![CI](https://img.shields.io/github/actions/workflow/status/mem9-ai/drive9/code-ci.yml?branch=main&label=ci&labelColor=0C0C0C&color=0C0C0C)](https://github.com/mem9-ai/drive9/actions/workflows/code-ci.yml)
[![Go](https://img.shields.io/badge/go-1.25+-0C0C0C?labelColor=FAFAFA&logo=go&logoColor=0C0C0C)](go.mod)
[![License](https://img.shields.io/badge/license-Apache--2.0-0C0C0C?labelColor=FAFAFA)](#license)
[![Docs](https://img.shields.io/badge/docs-design%20notes-0C0C0C?labelColor=FAFAFA)](docs/)

</div>

Drive9 gives AI agents a durable workspace that can be mounted from any
sandbox, forked for parallel attempts, checkpointed, rolled back, and committed
with server-side conflict detection.

Local disks run the process. Git stores the final result. **Drive9 keeps the
working state in between.**

```bash
# Sandbox A mounts the workspace and starts working.
drive9 mount --mode=fuse :/repo ./work
mkdir -p ./work/notes
printf 'fix attempt A\n' > ./work/notes/run-42.txt
drive9 umount ./work

# Sandbox A is gone. Sandbox B mounts the same workspace and continues.
drive9 mount --mode=fuse :/repo ./work
cat ./work/notes/run-42.txt
```

## Why Drive9

Agents now clone repositories, edit files, install dependencies, run tests,
produce logs, create artifacts, and try multiple approaches. The sandbox may
last minutes; the work often needs to last longer.

Most stacks treat workspace state as an after-the-fact handoff: sync a folder,
commit to Git, dump files into object storage, or serialize session state into a
database. Drive9 moves those runtime questions into the workspace layer:

- Which files, logs, and artifacts survive sandbox replacement?
- Where do parallel attempts stay isolated, commit, or roll back?
- Who decides whether an agent can write this path right now?
- What happens when two attempts started from the same base both want to commit?

Drive9 is runtime-managed workspace state, not just a network folder.

## What It Gives Agents

### Ordinary Filesystem Tools

Mount a server-side workspace and keep using Git, npm, grep, test runners, and
shell scripts. Agents do not need a new file API.

```bash
drive9 ctx add --name prod --server https://api.drive9.ai --api-key "$DRIVE9_API_KEY"
drive9 ctx use prod
drive9 mount --mode=fuse :/ ~/drive9
git clone https://github.com/mem9-ai/drive9.git ~/drive9/drive9
```

The CLI also supports bulk tree download as a single archive, with the same
profile-based filtering that mount uses to skip `node_modules`/`.git`/`dist`:

```bash
drive9 fs archive :/proj ./proj.tar.gz --profile coding-agent
drive9 fs archive :/proj --stdout | tar -tzf -    # stream to stdout for piping
```

### Linux FUSE read-ahead

Omit `--read-ahead-kb` to keep the kernel setting without accessing sysfs.
For large sequential reads, try a 16 MiB window on a test mount and measure
throughput and memory pressure with your workload.

```bash
drive9 mount --mode=fuse --read-ahead-kb 16384 :/ ~/drive9
```

On Linux, the CLI rejects values that are not a multiple of the host page
size in KiB before starting the mount. Explicit `0` disables kernel read-ahead.
The setting applies to files opened after tuning completes. Already-open
streams can retain their previous window. The window is per read stream
and does not reserve that much memory for every small file. Large windows
can waste I/O and page cache when many readers consume only part of a file.
Directory prefetch and Drive9's own read cache have separate settings.

With the flag set, Linux mounts use a unique `drive9-<id>` source and the
usual `fuse.drive9` type. Drive9 verifies the mount identity before updating
and checking the device's
`/sys/class/bdi/<major>:<minor>/read_ahead_kb`. This requires a writable
sysfs attribute (usually root). If tuning is unavailable, Drive9 warns and
keeps the mount running. No privilege change is required for normal mounts.

The background command can return before tuning finishes. Once the worker
reports that the mount is ready, check the log path printed by the command
for earlier warnings. Use `--foreground` to see warnings in the terminal.

### Two-Tier Workspace State

Source files and work products are durable workspace state. `.git`, dependencies,
build outputs, and tool caches can stay in the local execution layer and be
restored with pack/unpack when a replacement sandbox needs a warm workspace.

```bash
drive9 mount --mode=fuse --profile=portable :/workspace /mnt/workspace
# work with normal tools; local overlay paths stay local for tool performance
drive9 pack --mount /mnt/workspace

drive9 unpack --local-root /tmp/new-local --remote-root /workspace --profile portable
drive9 mount --mode=fuse --profile=portable :/workspace /mnt/workspace
```

### Scoped Workspace Access

Issue short-lived filesystem credentials scoped by path, operation, and time.
Agents get the workspace surface they need, not a full workspace key.

```bash
drive9 token issue agent-17 \
  --ttl 1h \
  --allow /repo/src:read,list,search,write \
  --allow /repo/tests:read,list,search
```

Rotate a credential without breaking a process that still holds the old one: the
superseded token keeps working until the grace window closes (24h at most), and
the local context is updated with the replacement.

```bash
drive9 token refresh agent-17 --grace 1h
```

Expected behavior under that token:

```bash
cat /repo/src/main.go          # allowed
cat /repo/tests/auth_test.go   # allowed
echo x > /repo/tests/new.log   # denied: write not granted
cat /repo/secrets/token.txt    # denied: path outside scope
```

### Fast Git Workspaces

Clone repositories into a Drive9 mount with Git-aware fast clone support. Use a
blobless local `.git` and hydrate clean tree content as needed.

```bash
drive9 mount --mode=fuse :/ ~/drive9
drive9 git clone --fast --blobless --hydrate=background \
  https://github.com/mem9-ai/drive9.git ~/drive9/drive9
```

### Server-Side Context Forks

Create a copy-on-write workspace context for heavier exploration. A fork can be
mounted from another sandbox without copying the whole workspace up front.

```bash
drive9 ctx fork experiment-auth --from prod
drive9 ctx use experiment-auth
drive9 mount --mode=fuse :/ ./work
```

### LayerFS Attempts

Create a writable layer to try changes against a snapshot of a remote directory.
The create command prints the layer ID. Use that ID to mount the layer and edit
its files. Unmount it before merging the changes into the base directory.

```bash
layer=$(drive9 fs layer create --name fix-auth :/repo)
drive9 mount --mode=fuse --layer "$layer" :/repo ./attempt
# Edit and test files under ./attempt.
drive9 umount ./attempt
drive9 fs layer merge "$layer"
```

To discard an unmounted attempt, run `drive9 fs layer rm "$layer"`.
If the merge reports a conflict, inspect the layer with `drive9 fs layer inspect "$layer"`.

### Published tools on a FUSE mount

Publish each working layer on the producer drive. Use the returned IDs on a consumer
drive in the same region. Start a Unix FUSE mount with whole-drive credentials and
enable local tool mappings.

~~~sh
# Producer
L1=$(drive9 fs layer publish "$first_working_layer_id")
L2=$(drive9 fs layer publish "$second_working_layer_id")

# Consumer
drive9 mount --mode=fuse --published-tools :/ ./work
drive9 fs layer bind --mount ./work "$L1" /deps/go
drive9 fs layer binding --mount ./work --json /deps/go
drive9 fs layer bind --mount ./work --expected-layer-id "$L1" "$L2" /deps/go
drive9 fs layer unbind --mount ./work --expected-layer-id "$L2" /deps/go
~~~

The path starts at the mount root. Each command controls just the named mount,
including when two mounts use the same drive. A first bind expects an empty slot.
Switching and unbinding check the expected ID. Retry the same operation after a
lost response or query the mapping first. An absent mapping makes the query fail.
The mount restores its saved selection on restart. Use
`--published-tool /deps/go=layer_id` to seed a new mount.

Tool files are read-only. Existing descriptors keep their version across a switch.
Local overlay rules take precedence. Ordinary drive API calls still see the
consumer's own files, which become visible through the mount again after unbinding.

### Vault and Journal Surfaces

Workspace state often depends on credentials and audit trails. Drive9 includes a
vault namespace for scoped secrets and an append-only journal for agent/workflow
events.

```bash
drive9 mount vault /n/vault
drive9 vault grant /n/vault/prod-db/DB_URL --agent alice --perm read --ttl 1h

drive9 journal new -id run-42 -title "run 42"
echo '{"type":"tool.call.completed","summary":{"tool":"pytest"}}' \
  | drive9 journal append run-42
drive9 journal verify run-42
```

### Run Commands Against a Workspace

When the server enables it, `drive9 exec` runs a command remotely against your
drive at `/workspace`. The server selects a lightweight executor or a sandbox
before starting. Output streams live, writes are in Drive9
when it exits, and the exit status is the command's:

```bash
cd ~/drive9/repo && drive9 exec npm test   # inside a mount: your local edits, same directory
drive9 exec -w repo 'npm ci && npm test'   # from anywhere
```

Commands using a sandbox can reuse a warm one, so packages you install stay
around between them; only `/workspace` is durable.

## Architecture

```mermaid
flowchart TB
    A[AI agents<br/>sandboxes<br/>humans] --> B[FUSE mount<br/>CLI<br/>Go SDK<br/>HTTP API]
    B --> C[Drive9 server]

    C --> D[Workspace state<br/>paths, revisions, layers,<br/>checkpoints, scoped tokens]
    C --> E[Local execution layer<br/>.git, deps, build cache,<br/>tool state, packs]
    C --> F[Vault + journal<br/>secrets, grants,<br/>agent/workflow audit]

    D --> G[(TiDB / MySQL-compatible<br/>metadata store)]
    F --> G
    D --> H[(S3-compatible<br/>object storage)]
    E --> H
```

Small files and metadata live in the metadata store. Large content, LayerFS
objects, and local-state packs use S3-compatible object storage. Drive9 owns
mount, fork, attempt, checkpoint, rollback, commit, conflict handling, scoped
access, and audit/search metadata.

## Runtime-Managed, Not After-the-Fact

| Approach | Where state mainly lives | Best at | Limit |
| --- | --- | --- | --- |
| Local sandbox disk | One sandbox or VM | Fast execution | Dies with the sandbox |
| Git | Repository history | Final review and merge | Weak for logs, caches, failed attempts, and work-in-progress state |
| Object storage + database | Application code | Custom persistence | Every framework rebuilds branching, recovery, permissions, and conflicts |
| ArtifactFS-style FUSE + Git systems | Local overlay plus Git handoff | Repo cold start and Git-native workflow | Workspace state is mostly handed off after work happens |
| AgentFS-style session systems | Portable session database | Queryable agent/session state | Workspace files are not a live server-side runtime object |
| **Drive9** | Server-side workspace state | Runtime workspace lifecycle | Requires a Drive9 server and explicit workspace model |

Use ArtifactFS-style systems when the main problem is opening repositories
quickly. Use AgentFS-style systems when the main problem is carrying a portable
session database. Use Drive9 when the main problem is managing the worksite while
agents are still working.

## Quick Start

Build the binaries:

```bash
go build -o bin/drive9 ./cmd/drive9
go build -o bin/drive9-server ./cmd/drive9-server
```

Connect to a Drive9 server and mount a workspace:

```bash
bin/drive9 ctx add --name dev --server https://api.drive9.ai --api-key "$DRIVE9_API_KEY"
bin/drive9 ctx use dev
bin/drive9 mount --mode=fuse :/ ~/drive9
```

Simulate a sandbox handoff:

```bash
# Sandbox A
printf 'notes from run 42\n' > ~/drive9/run-42.txt
bin/drive9 umount ~/drive9

# Sandbox B
bin/drive9 mount --mode=fuse :/ ~/drive9
cat ~/drive9/run-42.txt
```

## Boundaries

- Drive9 keeps workspace state. `drive9 exec` runs remote commands, but it
  is not an agent loop or durable job system.
- It does not preserve live processes, sockets, terminals, or in-memory model context.
- It is not a Git replacement; Git remains the final review and history layer.
- It targets agent workspace workloads, not full general-purpose POSIX compatibility.
- Search and semantic metadata exist, but Drive9 is not a vector-memory product.

## Documentation

- [LayerFS V1 design](docs/design/layered-filesystem-v1-design.md)
- [Pack/unpack profile spec](docs/design/pack-unpack-profile-spec.md)
- [Git fast clone workspace design](docs/design/git-fast-clone-workspace.md)
- [Quota CLI and API guide](docs/guides/quota.md)
- [Go SDK integration guide](docs/guides/go-sdk-integration.md)
- [Go SDK vs CLI parity notes](docs/guides/go-sdk-cli-parity.md)
- [Vault quickstart](docs/guides/vault-quickstart.md)
- [Remote exec](docs/guides/runtime-exec.md)

## Development

```bash
go test ./...
go test -race ./pkg/fuse ./pkg/backend ./pkg/server
```

End-to-end scenario tests live under `tests/simulator` and `tests/cases/`
(`tests/cases/drive9/{api,cli,fuse}`, `tests/cases/community`, `tests/cases/webdev`,
`tests/cases/juicefs`).

The Go module path is `github.com/mem9-ai/drive9`. The old
`github.com/mem9-ai/dat9` path is intentionally unsupported after this module
rename; update Go imports and `go get` commands to the Drive9 path. This PR does
not rename legacy `X-Dat9-*` wire headers or internal `Dat9` implementation
identifiers.

## License

Apache 2.0.
