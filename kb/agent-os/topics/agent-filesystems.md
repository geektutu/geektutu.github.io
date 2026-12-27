---
title: 赛道一：Agent 文件系统
description: Agent 文件系统六大家族、重点系统、横向对比与开放问题
kind: topic
slug: agent-filesystems
track: Agent 文件系统
order: 45
updated: 2026-12-27
---

> 把 Git 的 branch / commit、overlay 的 CoW 快照、对象存储的远端权威，做成 Agent 可以直接 `ls`、`grep`、`git` 的 POSIX 工作区。
> 演示文稿对应：Section A（`s6`–`s13`）；分类框架来自 arXiv:2612.31379。

## 为什么是 2026

- **写入者不可靠**：从工程师变成会幻觉、会被 prompt injection 的模型。YoloFS 调研 290 起公开文件误用，40% 损害不可恢复；6 个主流 harness 中仅 2 个默认开启沙箱（`s4`）。
- **工作区成为新品类**：checkpoint / branch / fork / commit / rollback 被搬进命名空间（`/@branch`、`.undo/`、`/ctx`）与 CLI。
- **FUSE 成为事实 ABI**：2025-06 之后新出现约 43 个 “FUSE × Agent” 仓库，但 FUSE 元数据开销也催生内核态绕行路线。

## 六大家族（按“写路径上站着谁”）

| 家族 | 代表项目 | 写路径 / 机制 | 历史与回滚 | 权威副本 |
| --- | --- | --- | --- | --- |
| Passthrough 直通 | MCP Filesystem Server、Claude Code | 宿主 FS / 协议工具转发，目录白名单 | 无；transcript、编辑前副本 | 本地宿主 |
| In-kernel layers 内核层 | [YoloFS](/kb/agent-os/projects/yolofs/)、DeltaFS（DeltaBox） | 叠在 ext4/xfs/btrfs 上的栈式内核 FS；POSIX staging + commit；逐命令快照 | 每命令快照 / 每 checkpoint 一层 | 本地 |
| Userspace CoW 用户态 | [BranchFS](/kb/agent-os/projects/branchfs/)、[ContextFS](/kb/agent-os/projects/contextfs/)、[Factory VFS](/kb/agent-os/projects/factory-vfs/) | FUSE 或系统调用拦截；CoW delta / upper 目录 | branch + atomic commit；checkpoint + blake3 CAS | 本地 |
| Database-backed 数据库 | [AgentFS (Turso)](/kb/agent-os/projects/agentfs-turso/)、[TigerFS](/kb/agent-os/projects/tigerfs/) | FUSE / NFS / SDK；文件是 SQLite 行或 PG 行 | 文件拷贝 + 审计表；ACID、`.log`、`.undo` | 本地 `.db` / DB server |
| Tool-level namespace 工具层 | Deep Agents、[Mirage](/kb/agent-os/projects/mirage/)、ChromaFs | 框架内路径解析 + 模拟 shell；不挂载 | 随 backend；workspace archive；只读 | 各 mount / 远端 DB |
| Remote stores 远端 | [JuiceFS]、Archil、Box Mount、Claude memory、[Cloudflare Artifacts](/kb/agent-os/projects/artifact-fs/)、Letta MemFS | FUSE / CSI / 同步目录 / Git；本地是工作副本 | 各异：commit/fork、checkpoint、版本、不可变写 | 远端服务 / Git 仓库 |

> 边界会泄漏：TigerFS data-first、Mirage 也可 FUSE 挂载、Letta MemFS 既是远端又是本地 clone。

## 重点系统

### 基准坐标：LayerFS
见 [layerfs.md](/kb/agent-os/projects/layerfs/)。Ephemeral Workspaces + durable shared history：不拷贝底座、写入即提交、Store 与 Sandbox 分离；Linux FUSE / macOS loopback NFSv3；v2.0 将“每 Agent 一个沙箱”做成命名环境，CLI/Node/Python/MCP 同一 call table。

### 三条用户态 CoW 路线
- **[BranchFS](/kb/agent-os/projects/branchfs/)**：分支即 OS 原语；O(1) fork、原子 commit、first-commit-wins、零成本 abort、嵌套分支；~4.4k 行 Rust。
- **[ContextFS](/kb/agent-os/projects/contextfs/)**：checkpoint / rollback + blake3 CAS + per-Agent 分支视图（cgroup v2）+ 可插拔遥测；跨 Linux/macOS/Windows。
- **[Factory VFS](/kb/agent-os/projects/factory-vfs/)**：SQLite VFS；`pack` / `adopt` 把活动会话变成可验证 delta artifact，跨机器接管未提交工作。

### 虚拟终端派：Mirage
见 [mirage.md](/kb/agent-os/projects/mirage/)。不挂载，把约 50 种服务适配为目录，工具以 CLI 形式暴露；VFS-Bench 与 Cooperation Bench 证据显示虚拟 CLI 可降成本 18–56%。

### 远端权威与持久工作区
- **[Drive9](/kb/agent-os/projects/drive9/)**：服务端 workspace kernel，sandbox 可丢但 workspace 不丢。
- **[Airstore](/kb/agent-os/projects/airstore/)**：SaaS 挂载为文件 + source view 收窄权限（AGPL-3.0）。
- **[ArtifactFS](/kb/agent-os/projects/artifact-fs/)**：git 树秒挂 + 按需 hydrate。
- **[Cloudflare computer](/kb/agent-os/projects/cloudflare-computer/)**：Durable Object SQLite VFS 为权威，容器内 FUSE 镜像。

### 数据库与内核路线
- **[AgentFS (Turso)](/kb/agent-os/projects/agentfs-turso/)**：单 `.db` 装下 FS、KV、tool-call 审计。
- **[TigerFS](/kb/agent-os/projects/tigerfs/)**：PostgreSQL 行文件，ACID + `.undo/`，适合多 Agent 共享状态。
- **[YoloFS](/kb/agent-os/projects/yolofs/)**：SOSP'26 内核栈式 FS：staging + travel + 渐进权限。
- **PruneFS**（arXiv 2612.26545，研究原型）：选择性 checkpoint，跳过可再生成的 build cache / 依赖目录。
- **DeltaFS / DeltaBox**：扩展 overlayfs，可动态插入与切换层。

## 横向对比

| 项目 | 形态 / 接口 | 状态与历史 | 隔离 / 权限 | 关键差异 |
| --- | --- | --- | --- | --- |
| [LayerFS](/kb/agent-os/projects/layerfs/) | Store + Daemon + Sandbox；FUSE / NFSv3 | Branch / Commit；compact、S3 备份 | namespaces；Linux/macOS | Git 语义做成 POSIX 工作区 |
| [BranchFS](/kb/agent-os/projects/branchfs/) | FUSE + `/@branch`；任意 POSIX 底座 | O(1) 分支、原子 commit、first-commit-wins | 每分支隔离；免 root | fork/explore/commit OS 原语 |
| [ContextFS](/kb/agent-os/projects/contextfs/) | FUSE / fuse-t / WinFsp | checkpoint / rollback；blake3 CAS；三方合并 | cgroup v2；遥测策略 | 跨平台最全 |
| [Factory VFS](/kb/agent-os/projects/factory-vfs/) | SQLite VFS；FUSE / NFS | pack / adopt；S3 checkpoint | CoW 沙箱 | 会话 teleport |
| [Drive9](/kb/agent-os/projects/drive9/) | 服务端 workspace；multi-mount FUSE | fork / checkpoint / rollback | handoff token；remote exec | 中间工作状态层 |
| [AgentFS (Turso)](/kb/agent-os/projects/agentfs-turso/) | 单 SQLite 文件；FUSE / NFS / SDK | 快照 / KV / toolcall 审计 | user ns / sandbox-exec | 一个可查询可带走的 `.db` |
| [TigerFS](/kb/agent-os/projects/tigerfs/) | Postgres；FUSE / NFS / WinFsp | ACID / op；`.log` `.savepoint` `.undo` | DB 角色权限 | 多人多 Agent 共享状态 |
| [YoloFS](/kb/agent-os/projects/yolofs/) | 内核栈式 FS（非 FUSE） | staging + commit；逐命令快照 | allow / deny / ask | 面向人机 review |
| [ArtifactFS](/kb/agent-os/projects/artifact-fs/) | FUSE；任意 git 仓库 | 只读树 + 按需 hydrate | 交给上层 sandbox | 大仓库秒开 |

## 长尾与细分需求

`research/data/` 未逐一建笔记、但在演示文稿 `s12` 列出的项目：ragfs（语义检索 + `.ops/`/`.safety/`）、ToolFS（POSIX `/toolfs` 统一 memory/RAG/WASM skills/MCP）、mcpfs（MCP 变路径）、gitoxide-fs（FUSE git 每次写即 commit）、sandfs（CoW 懒挂载）、AgentFense（最小权限 + 上下文 guardrail）、janusfs（内核侧密钥脱敏）、redacted-fuse（源码树脱敏）、llmoobfs（内核 xattr 实验）、agent-fuse（邮件映射文件夹）、afs（gRPC + FUSE 共享 FS）、cortexfs（已 reset，见 [cortexfs.md](/kb/agent-os/projects/cortexfs/)）。

## 开放问题（Survey §6 摘要）

1. 原子性单位是 write、tool call 还是 turn？
2. 崩溃后必须留下什么？
3. 存储层能否记录“为什么改”（provenance）？
4. CoW 粒度多细（文件 / block / page）？
5. 生成或同步出来的视图能承诺什么一致性？
6. 并发控制放在 FS、DB、Git 还是上层？
7. Agent 迁移后什么一致性仍成立？
8. Agent 文件操作 workload 到底长什么样（最紧迫：缺少公开 trace）。

## 相关

- 原始综述：[survey.txt](/kb/agent-os/research/data/survey.txt)（HTML：`survey.html`）
- 演示文稿：[agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)（`s6`–`s13`）
- 选型：[selection-guide.md](/kb/agent-os/topics/selection-guide/)
