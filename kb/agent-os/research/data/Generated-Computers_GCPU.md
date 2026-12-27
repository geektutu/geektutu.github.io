<p align="center">
  <img src="docs/assets/logo.png#gh-light-mode-only" alt="Generated Computers" width="60%">
  <img src="docs/assets/logo-dark.png#gh-dark-mode-only" alt="Generated Computers" width="60%">
</p>

<h1 align="center">GCPU</h1>

<p align="center">
  <b>A secure and fast computer for your AI-generated code.</b><br>
  The model, the agent and its sandbox share one GPU, so the code never has to leave it.
</p>

<table width="100%">
  <tr>
    <td align="center" valign="top" width="25%"><h3>2.4×</h3>faster first token<br><sub>80 ms vs. 193 ms for vLLM,<br>16 users on one A100</sub><br><img src="docs/assets/spacer.png" width="1000" height="1" alt=""></td>
    <td align="center" valign="top" width="25%"><h3>130×</h3>faster sandboxes<br><sub>1,000 isolated tool turns: 0.72 s<br>vs. 94 s with <code>bwrap</code></sub><br><img src="docs/assets/spacer.png" width="1000" height="1" alt=""></td>
    <td align="center" valign="top" width="25%"><h3>0 bytes</h3>plaintext in host RAM<br><sub>prompts, files and code are<br>decrypted only on the GPU</sub><br><img src="docs/assets/spacer.png" width="1000" height="1" alt=""></td>
    <td align="center" valign="top" width="25%"><h3>0.00</h3>CPU cores after boot<br><sub>at 2,471 tok/s;<br>vLLM needs 1.49</sub><br><img src="docs/assets/spacer.png" width="1000" height="1" alt=""></td>
  </tr>
</table>

<p align="center">
  <a href="#how-it-works"><b>How it works</b></a> ·
  <a href="#what-you-can-build"><b>What you can build</b></a> ·
  <a href="#try-it-in-30-seconds"><b>Quick start</b></a> ·
  <a href="#plug-it-into-your-agent"><b>Use with Claude Code or Cursor</b></a> ·
  <a href="#proof"><b>Benchmarks</b></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache%202.0-blue.svg" alt="License: Apache 2.0"></a>
  <a href="#try-it-in-30-seconds"><img src="https://img.shields.io/badge/CUDA-12.8-76b900.svg" alt="CUDA 12.8"></a>
  <a href="#proof"><img src="https://img.shields.io/badge/tested%20on-NVIDIA%20A100-lightgrey.svg" alt="Tested on NVIDIA A100"></a>
</p>

---

## What is GCPU

Every computer you have used puts the CPU in charge, with the GPU as its helper. The CPU hands the GPU work, waits, takes the
results back and decides what happens next.

AI agents don't fit this design. An agent thinks on the GPU, but every time it acts (runs a test, edits a file, calls
`git`), the work has to travel to the CPU and back:

```text
GPU → HTTP → Python serving loop → orchestrator → container → disk → HTTP → GPU
```

An agent makes this trip on every turn, hundreds of times per task. Each trip delays the next token, keeps CPU cores and
containers busy, and leaves your data in plaintext in host memory.

**GCPU removes this trip entirely.**

GCPU rebuilds the computer inside the GPU. The scheduler, the agent's memory, its files, its shell and its tools all live
there. The CPU starts everything up and is then put to sleep, while the agents keep working.

![The GCPU console](docs/img/console_live_log.png)
<sub>The GCPU console. Bottom right, the host process: <code>state T frozen</code>, <code>cpu since ready 0.00 s</code>.
On the left, the agents are still running tests and forking branches on the GPU. (This screenshot uses sample data.)</sub>
<!-- TODO: replace with a real 20-second recording: the agent log next to `htop` showing the boot process in state T at 0.0% CPU. -->

---

## How it works

<img src="docs/img/how-it-works.svg" width="100%" alt="Clients send requests to the GPU. Inside the GPU, one CUDA graph runs every agent turn as a loop: schedule, think, act, resume. Agent memory and workspaces live in GPU memory. The CPU boots the graph and is then stopped.">

GCPU boots like any other program: the CPU loads the model and builds the graph. Then it launches **one CUDA graph, once**,
and that graph never ends. Every agent turn goes around the same loop inside it:

1. **Schedule.** A GPU kernel decides which agents run next. In a normal server, a Python loop on the CPU does this.
2. **Think.** The model runs on vLLM's own kernels, so the math is the same as vLLM's.
3. **Act.** When the model calls a tool, `agentd` (the agent runtime, part of the same graph) reads the call, checks it
   against a policy and runs it in the agent's workspace.
4. **Resume.** The result goes back to the agent. Its memory never left the GPU, so only the new result has to be read.

Clients on the same machine reach the graph through shared memory. Clients on other machines use one-sided RDMA, where the network card writes requests
straight into memory the GPU reads. No server process sits in the path, so once the graph is running the CPU has nothing left
to do, and GCPU stops it.

A few tool calls still need a real process or the network. These go to an optional, locked-down worker on the host (the
*host jail*). In GPU-only mode, they are declined instead.

### The parts of a computer, rebuilt on the GPU

| A computer needs… | A normal agent server | GCPU |
|---|---|---|
| **Something in charge** | The CPU, running Linux and a Python serving loop | A scheduler kernel on the GPU |
| **Programs** | Processes in containers on CPU machines | `bash`, `git`, `python3` and `sqlite3` on GPU threads |
| **Files** | Disk, copied for every sandbox | A file system in GPU memory, where copies are free |
| **Memory of the conversation** | Re-sent over HTTP on every turn | Kept in GPU memory between turns |
| **A way in and out** | The CPU's network stack | The network card writes into memory the GPU reads |
| **A safe place for secrets** | Host RAM, in plaintext | GPU memory, the only place data is decrypted |

---

## Three things change when an agent stays on the GPU

### 1. Agents get their first token sooner, even under load

An agent waits for a first token on every turn, so this is the speed it feels most. Its memory stays on the GPU and nothing
waits on a CPU loop, so the wait stays short as more users arrive:

<img src="docs/img/first-token.svg" width="100%" alt="Median time to first token, Llama-3.1-8B on one A100. 4 users: GCPU 74 ms, vLLM 92 ms. 16 users: GCPU 80 ms, vLLM 193 ms. 64 users: GCPU 257 ms, vLLM 491 ms.">

Resuming an agent turn takes **37.5 ms**, compared with 58.0 ms for vLLM. *Trade-off:* under heavy load, the gaps between
later tokens vary more (p95 38 ms vs. 13 ms at 16 users). The median gap is the same.

### 2. Every agent gets its own computer, and copying it is free

Each agent works in its own workspace in GPU memory, with `bash`, `git`, `python3` and `sqlite3`. A fork shares everything
until something changes, so it takes **~15 µs** and copies nothing. An agent can save a checkpoint before every risky step,
or try many fixes at once.

- **1,000 isolated tool turns:** 0.72 s, compared with 94 s with `bwrap` (**130×**)
- **128 branches**, each forked, patched, tested and diffed: 0.72 s, compared with 14.0 s (**19×**)

See it without model weights: `python3 examples/01_backtracking_coding_agent.py --gpu 0`

### 3. Data never leaves the chip

In encrypted mode, prompts, files and code are decrypted only inside GPU memory, so the host only ever holds ciphertext.
Tool calls are read from the model's token IDs, so text in a file or web page can't fake one. A policy also limits what
each call may do.

- **72/72** red-team attacks blocked, with **0** escapes
- **58 µs** of encryption overhead per turn

See it: `python3 examples/03_confidential_enclave_agent.py --gpu 0`

> **All three at once:** your agent answers in milliseconds, tries 128 futures at once and keeps the one that passes.
> None of it touches the CPU or leaves the chip.

---

## What you can build

| Build this | Uses | Start from |
|---|---|---|
| **A coding agent that can't wreck your repo.** It saves a checkpoint before every command, rolls back in microseconds and returns only a tested diff. | Sandbox | [example 01](examples/01_backtracking_coding_agent.py) |
| **Best-of-N bug fixing.** It tests 32 or 128 candidate patches at once on one GPU and keeps the one that passes. | Sandbox + speed | [example 02](examples/02_parallel_patch_search.py) |
| **Agents that stay responsive with many users.** Their memory is parked on the GPU, so each turn resumes in 37 ms, and at 16 users the first token arrives in 80 ms. | Speed | [docs/RUNNING.md](docs/RUNNING.md) |
| **A private agent for regulated data.** It works on bank or patient records in a sealed enclave, and the server operator only ever sees ciphertext. | Security + sandbox | [example 03](examples/03_confidential_enclave_agent.py) |
| **An agent cloud in one box.** Many tenants share one GPU, with keys, quotas and billing, and there is no fleet of CPU sandbox machines to run. | All three | [example 04](examples/04_multitenant_cloud_node.py) |
| **A GPU sandbox for the agent you already use.** It plugs into Claude Code, Cursor or Antigravity in 60 seconds. | Sandbox + security | [MCP setup](examples/06_mcp_configs/README.md) |

---

## Try it in 30 seconds

**Needs:** Linux x86-64, an NVIDIA GPU, CUDA toolkit 12.8 (`nvcc`) and `g++`. Tested on A100 with driver 570. The build
targets `sm_80` by default, so set `ARCH=` for other GPUs. You don't need model weights for this step.

```bash
git clone https://github.com/Generated-Computers/GCPU && cd GCPU
make demo GPU=0          # copy-on-write forks, GPU sandbox and encrypted enclave
make bench-scale GPU=0   # 128 branches × 500 files and 1,000 isolated turns, vs. bwrap and git worktree
```

## Plug it into your agent

GCPU works without its own model. Put it behind Claude, GPT or vLLM, and your agent's tools run on the GPU.

**MCP** (Claude Code, Cursor, Antigravity; see the [60-second setup](examples/06_mcp_configs/README.md)):

```bash
make -j4 sandbox-gpu
python3 sandbox/py/gcpu_mcp_server.py --local-gpu 0 --encrypted
```

**Python SDK** (start the server first: `python3 sandbox/py/frontend/gcpu_sandbox_serve.py --gpu 0 --port 8820 --api-keys "acme:sk-acme"`):

```python
from sandbox.py.gcpu_sdk import GcpuSandbox
with GcpuSandbox("http://127.0.0.1:8820", api_key="sk-acme", encrypted=True) as sbx:
    sbx.put_file("calc.py", "print(sum(range(100)))\n")
    print(sbx.run_python("import calc").output)   # decrypted and run inside GPU memory
    with sbx.fork() as branch:                    # ~15 µs copy-on-write fork
        branch.exec("sed -i 's/100/200/' calc.py")
        print(branch.diff())                      # diff without host git
```

## Run any Hugging Face model

```bash
./gcpu run Qwen/Qwen3-8B                        # downloads it, then serves an OpenAI-compatible API on :8811
./gcpu pull meta-llama/Llama-3.1-8B-Instruct --dir /big/disk/llama   # download into a folder you choose
./gcpu config set models_dir /big/disk/models   # or move the default folder for all models
./gcpu run Qwen3-8B --gpu 1 --gpu-mem 0.9 --save   # any server option; --save remembers it for this model
./gcpu run Qwen3-8B --gpu auto -d               # on an idle GPU, in the background
./gcpu chat Qwen3-8B "Hello"                    # ask it (tokens/s shown); gcpu ps / logs / stop
./gcpu models                                   # what you have; gcpu rm / gcpu info / gcpu doctor
```

Before downloading, `gcpu` checks that GCPU can run the model (architecture, weight format), the size, the free disk
space and whether it fits on one GPU, and it fetches only the files it needs. Details: [docs/MODELS.md](docs/MODELS.md).

## Run the whole computer

To run the model and the agent OS together on the GPU, see [docs/QWEN4_SETUP.md](docs/QWEN4_SETUP.md) and
[docs/RUNNING.md](docs/RUNNING.md). The server picks the engine settings for the
model (`--adapter auto`, the default):

| Model | Chat API | GPU agents |
|---|---|---|
| Qwen4, Qwen3.5 (tested: Qwen4-35B-A3B FP8, Qwen3.5-4B) | yes | yes |
| Standard Hugging Face models with a chat template (tested: `Qwen/Qwen3-8B`, `Qwen/Qwen2.5-7B-Instruct`) | yes | not yet: the server starts without them |

```bash
make -j4 && make tokenizer MODEL=~/qwen4-fp8-view
python3 sandbox/py/frontend/gcpu_serve.py --model ~/qwen4-fp8-view --gpu 0 --port 8811 --agents 8 \
  --api-keys "team:sk-team"               # --gpu-only is now the default
python3 sandbox/py/gcpu_console.py        # or open http://127.0.0.1:8811/console
```

Run K-way execution-verified GPU branching over HTTP or the Python SDK (all branches share one KV prefix cache; `verify_cmd` runs on the GPU in each branch's own workspace, and the first branch that passes cancels the others):

```python
from sandbox.py.gcpu_sdk import GcpuClient
cli = GcpuClient("http://127.0.0.1:8811", api_key="sk-team")
res = cli.run_agent_task("Fix the rounding bug", repo="/path/to/repo", branches=4,
                         verify_cmd="python3 -m unittest discover -s tests")
print(res["branching"]["winner_branch"], res["diff"])
```

---

## Proof

All numbers were measured on an NVIDIA A100-SXM4-80GB with the GCPU boot process stopped. Each row names the script or report it comes from.

| Claim | GCPU | Baseline | Source |
|---|---|---|---|
| Time to first token, 16 users | **80 ms** | vLLM: 193 ms | `core/tests/cpu_flat.py` |
| Resuming a multi-turn agent | **37.5 ms** | vLLM: 58.0 ms | `core/tests/agents.py` |
| First token with a warm prompt cache | **54–58 ms** | GCPU cold: 186–214 ms | `core/tests/prompt_cache.py` |
| CPU used while serving | **0.00 cores** at 2,471 tok/s | vLLM: 1.49 cores | `core/tests/cpu_flat.py` |
| 1,000 isolated tool turns | **0.72 s** | `bwrap`: 94.0 s | [SANDBOX_BENCHMARK.md](docs/SANDBOX_BENCHMARK.md) |
| 128-branch patch and verify | **0.72 s** | `bwrap`: 14.0 s | [SANDBOX_BENCHMARK.md](docs/SANDBOX_BENCHMARK.md) |
| 100-task coding benchmark, one attempt per task | **66–72 / 100** (4 runs) | vLLM + host loop: 64–68 (3 runs) | [bench/agentic/REPORT.md](bench/agentic/REPORT.md) |
| The same with 4 branches, the repository's own tests pick the answer | **74 / 100** | | [bench/agentic/REPORT.md](bench/agentic/REPORT.md) |
| Output matches vLLM (batch-invariant mode) | **64/64** token-identical | A100: Llama-3.1-8B, Qwen3-8B and OLMoE-1B-7B on 1 GPU, Qwen3-32B on 2 and on 4 (4 needs vLLM 0.32). [Independently on H100](docs/H100_RESULTS.md): the same models, Qwen3-32B on 4 | `core/tests/acceptance.py` |
| Red-team attacks | **72/72** blocked, 0 escapes | | [security_report.md](sandbox/results/security_report.md) |

<!-- TODO before publishing: reconcile these numbers with docs/STATUS.md (2026-12-10):
     README "566/566 bash cases" vs STATUS "553 of 573, 20 skipped";
     README "0/165 declines, 100% GPU placement" vs STATUS "96.5% / 97.8% on GPU, shell round 3 not merged". -->

<details>
<summary><b>Time to first token and server CPU under load (full table)</b></summary>

| Workload (1× A100) | GCPU TTFT p50 | vLLM TTFT p50 | Change | TPS (GCPU / vLLM) | Server CPU (GCPU / vLLM) |
|---|---:|---:|---:|---|---|
| RDMA streaming chat, c=4 (Llama-3.1-8B) | **74 ms** | 92 ms | −20% | 342 / 340 | **0.00** / 1.26 cores |
| RDMA streaming chat, c=16 (Llama-3.1-8B) | **80 ms** | 193 ms | −58% | 1,127 / 1,127 | **0.00** / 1.37 cores |
| RDMA streaming chat, c=64 (Llama-3.1-8B) | **257 ms** | 491 ms | −48% | 2,471 / 2,417 | **0.00** / 1.49 cores |
| Multi-turn agent resume (Llama-3.1-8B, RDMA) | **37.5 ms** | 58.0 ms | −35% | 295.2 / 294.4 | **0.0 s** / 93.8 s |
| Multi-turn agent resume (Qwen3-8B, RDMA) | **37.4 ms** | 60.1 ms | −38% | 285.6 / 285.0 | **0.0 s** / 93.5 s |

Hybrid prompt cache (Qwen4-35B-A3B, 1.3k-token prefix): **54–58 ms** warm vs. 186–214 ms cold, both on GCPU (−71%).

**Trade-off:** GCPU starts prefills earlier to cut time to first token. Under heavy load, this raises the p95 gap between tokens (38 vs.
13 ms at c=16; 76 vs. 49 ms at c=64). The p50 gap is the same, and the p99 gap is equal at c=64. With 64-token KV pages
(`--kv-block 64`), the same VRAM holds 4× more context (187k → 747k tokens), and one A100 completes all 128 of 128 concurrent agents.
</details>

<details>
<summary><b>Throughput (tok/s) vs. vLLM</b></summary>

| Workload (A100-SXM4-80GB) | GCPU (tok/s) | vLLM (tok/s) | Speedup | Server CPU (GCPU / vLLM) |
|---|---:|---:|---:|---|
| **Qwen4-35B-A3B FP8 + MTP k=3**, B=1 (1× A100 only, see note) | **274.7** | 203.8 | **+34.8%** | **0.0 s** / active |
| **Qwen4-35B-A3B FP8 + n-gram k=3**, copy/edit (1× A100) | **353** | 235 (MTP) | **+50.2%** | **0.0 s** / active |
| **Qwen4-35B-A3B FP8 + MTP k=3**, code rename (1× A100) | **241** | 218 | **+10.6%** | **0.0 s** / active |
| **Qwen4-35B-A3B FP8 + MTP k=3**, B=64 (1× A100) | **2,709** | 2,511 | **+7.9%** | **0.0 s** / active |
| **Qwen4-35B-A3B FP8 + MTP k=3**, TP=2 B=1 / B=32 (2× A100) | **334 / 2,662** | 316 / 2,564 | **+5.7% / +3.8%** | **0.0 s** / active |
| **Qwen3-32B BF16**, TP=4 B=64 (4× A100) | **3,400** | 3,112 | **+9.3%** | **0.0 s** / 21.9–32.1 s |

**Note:** these are A100 results, and they don't all carry over to other GPUs. In particular, the single-stream MTP speedup
(B=1, +34.8%) is specific to the A100: in an [independent H100 test](docs/H100_RESULTS.md),
GCPU was 14.9% slower than vLLM at B=1 and 27.1% faster at B=64.
On a B300 (`ARCH=sm_103`), plain decoding of Qwen3-8B is 7-8% slower than vLLM up to B=32 and even at B=64, with
64/64 tokens identical; see [B300 results](docs/B300_RESULTS.md).

On plain decoding with Llama-3.1-8B, Qwen3-8B, OLMoE-1B-7B and Qwen3-32B, GCPU is within about 1% of vLLM while using 0.0 s
of server CPU.
</details>

<details>
<summary><b>Sandbox, branching and enclave benchmarks</b></summary>

- **128-branch patch matrix** (500-file, 3.9 MiB repo; fork → patch → verify → diff): **0.72 s** vs. **14.04 s** with
  `bwrap` + `copytree`. Forking alone is **381.7×** faster than `git worktree`.
- **1,000 isolated tool turns:** **0.72 s** in plain mode and **0.78 s** encrypted, vs. **93.96 s** with `bwrap`.
- **100 encrypted Python 3.12 + SQLite enclaves** (create → key exchange → sealed put → compute → sealed read → wipe, 0 B of plaintext on the host):
  **1.73 s** vs. **17.90 s** for unencrypted host `bwrap` (**6.11 s** with 8 CPUs).
- **Native CPython 3.12 on the GPU** (`nvptx64`, no emulator): `unittest` runs in **0.143 s**, down from 2.1 s, and
  output matches native CPython on **70/74** benchmark repos.
- **K-way search:** 100 tasks × 4 branches that share one KV prefix cache; the repository's own tests, run on the GPU, pick the
  branch. **74/100** pass a hidden test suite, and 195 losing branches were cancelled early.
</details>

---

## Under the hood

Each part has its own detailed design notes next to the code:

| Path | What's there | Read more |
|---|---|---|
| `core/` | The kernel: the resident CUDA graph, the GPU scheduler, prefix cache, encrypted lanes, RDMA, vLLM and HF adapters | [core/README.md](core/README.md) |
| `sandbox/` | The userland: `agentd`, the VRAM file system, GPU `bash` and tools, the policy, the host jail, REST API, SDK, MCP server, console | [sandbox/README.md](sandbox/README.md) |
| `vm/` | Language VMs: `rvvm` (RISC-V) and native CPython tooling | [vm/README.md](vm/README.md) |
| `examples/` | Six runnable examples that need no model weights | [above](#what-you-can-build) |
| `bench/` | The 100-task coding benchmark and the GPU-vs-host sandbox benchmarks | [REPORT.md](bench/agentic/REPORT.md) |
| `docs/` | Security, benchmarks, setup and status | [Confidential agents](docs/CONFIDENTIAL_AGENTS.md) · [Security deployment](docs/SECURITY_DEPLOYMENT.md) · [Status](docs/STATUS.md) |

### Words you'll see

| Term | Meaning |
|---|---|
| **Resident graph** | The one CUDA graph that runs for as long as GCPU does. It is GCPU's kernel. |
| **Lane** | One client's connection into the graph. Lanes can be isolated per tenant and encrypted. |
| **Park / resume** | An agent between turns. Its KV cache stays on the GPU, so it resumes without re-reading its history. |
| **Fork** | A copy-on-write snapshot of a workspace in GPU memory. It takes about 15 µs and adds a 30 B overlay. |
| **agentd** | The agent runtime inside the graph. It reads tool calls, applies the policy and runs the tools. |
| **Enclave** | The encrypted mode. Plaintext exists only in GPU memory. |
| **Host jail** | A locked-down worker on the host for the few calls the GPU can't run yet. |
| **GPU-only** | A mode where those calls are declined instead of being sent to the host jail. |

---

## When to use it, and when not to

**A good fit:** coding and data agents that make many small tool calls, heavy branching and rollback, short-lived
encrypted Python and SQLite jobs, and multi-tenant agent nodes.

**Not yet a good fit:** heavy multi-threaded native builds (`cargo`, `llvm`, large `npm` trees) and tools that depend on the
network. Both still belong on CPU hosts for now.

## Where it's going

The GPU computer is getting its own network, and its security is moving onto confidential-computing hardware.
Full status: [docs/STATUS.md](docs/STATUS.md).

- **Networking on the GPU:** TCP/IP, TLS 1.3, HTTP, `curl` and `git clone` already work over a test link. Next: Python sockets and `pip install`.
- **Hardware confidential computing:** validation inside an H100/H200/B200 confidential VM, with signed NVIDIA attestation.
- **Smarter search:** better checks than a repository's visible tests (14 of 100 tasks pass those and still fail the hidden ones), then K=8.
- **Defaults:** promoting native `git` and `cc` out of experimental.

## License

Copyright 2026 Generated Computers. Apache License 2.0; see [LICENSE](LICENSE) and [NOTICE](NOTICE).
