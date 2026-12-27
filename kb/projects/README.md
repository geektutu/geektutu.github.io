# 项目索引

共 45 个项目笔记，按赛道分组、组内按 stars 降序（2026-12-27）。

## Agent 文件系统

| 项目 | Stars | 语言 | 简介 |
| --- | ---: | --- | --- |
| [cloudflare/computer](cloudflare-computer.md) | 10042 | TypeScript | “Give your agent a computer.” Durable Object 持有权威 SQLite VFS；workspace.fs 类似 node:fs/promises，所有操作被 gate、审计、可观察。 |
| [strukto-ai/mirage](mirage.md) | 4080 | TypeScript | 为 AI Agent 提供虚拟终端与虚拟文件系统：把 shell、文件系统、CLI 与“机器”虚拟化，Agent 只看到一个 shell 与一个根目录。 |
| [tursodatabase/agentfs](agentfs-turso.md) | 3563 | Rust | 一个 SQLite 文件装下 FS + KV + tool-call 审计：AgentFS 把 Agent 的整个文件系统保存在单个 SQLite 文件中。 |
| [Ephemeral-AI-Lab/layerfs](layerfs.md) | 3483 | Rust | 把 branch / commit 做成 Agent 可直接挂载的工作区：每个 Agent 挂载完整可写 Workspace，绑定共享已提交历史，不拷贝底座。 |
| [cloudflare/artifact-fs](artifact-fs.md) | 1262 | Go | 把任意大型 git 仓库几乎立刻挂成只读工作树，文件内容按需 hydrate，而不是等待完整 clone。 |
| [beam-cloud/airstore](airstore.md) | 190 | Go | 把 Gmail、GitHub、Linear、Notion、Slack、Google Drive 等服务接进一个虚拟文件系统，结果以文件出现。 |
| [mem9-ai/drive9](drive9.md) | 132 | Go | 服务端 workspace kernel：工作区可从任意 sandbox 挂载、fork、checkpoint、回滚、提交——“Sandboxes are disposable. Workspaces should not be.” |
| [thustorage/ContextFS](contextfs.md) | 48 | C++ | AgentVFS：面向 Agent 的可 checkpoint、可分支、内容寻址的 FUSE 文件系统（Context File System）。 |
| [YoloFS/YoloFS](yolofs.md) | 34 | Rust | 叠在 ext4/xfs/btrfs 上的 Linux 栈式内核文件系统：staging 变更、逐命令快照（travel）、渐进路径权限。 |
| [Factory-AI/vfs](factory-vfs.md) | 23 | Rust | SQLite 后端的虚拟文件系统 + CoW 沙箱，可通过 FUSE 或 NFS 挂载；活动会话可封成单个可验证文件，在另一台机器上恢复未提交的工作。 |
| [multikernel/branchfs](branchfs.md) | - | - | 给 Agent 的每条探索线一个分支：Fork, Explore, Commit（arXiv 2602.08199）的参考实现，将分支做成 OS 原语，FUSE 只是文件系统侧。 |
| [timescale/tigerfs](tigerfs.md) | - | - | 把 PostgreSQL 变成版本化、事务性的文件系统：每个文件 = PG 行，每次写是 ACID 事务。 |
## Agent 文件系统（归档）

| 项目 | Stars | 语言 | 简介 |
| --- | ---: | --- | --- |
| [LIghtJUNction/cortexfs](cortexfs.md) | - | - | 曾提出 /ctx FUSE ABI + 策略进程边界的 Agent 文件系统项目；仓库当前处于 product reset，没有可构建产品实现，属于存档资料。 |
## 执行沙箱

| 项目 | Stars | 语言 | 简介 |
| --- | ---: | --- | --- |
| [opensandbox-group/OpenSandbox](opensandbox.md) | 18640 | Go | 自托管的 Agent sandbox runtime：从 Docker 起步、同一 API 扩到 K8s，支持多级隔离。 |
| [TencentCloud/CubeSandbox](cubesandbox.md) | 13737 | Go | E2B 兼容的即时、并发、安全、轻量 Agent sandbox 服务，每个 sandbox 使用独立 Guest 内核。 |
| [superradcompany/microsandbox](microsandbox.md) | 9607 | Rust | Local-first microVM runtime：不可信 workload 跑在本地或自有云，每个都是独立 microVM。 |
| [anthropics/sandbox-runtime](anthropic-srt.md) | 8625 | TypeScript | 给 Claude Code 等 harness 的 OS 级沙箱封装：在不使用容器或 microVM 的情况下限制任意进程的文件系统与网络。 |
| [smol-machines/smolvm](smolvm.md) | 7500 | Rust | 可嵌入、可移植、可分支的轻量虚拟机，面向本地安全运行 Agent。 |
| [deeplethe/sandstorm](sandstorm.md) | 5975 | Rust | 在廉价机器上运行数千 Agent 沙箱：把空闲 sandbox 暂停、快照到盘，请求到来再快速恢复。 |
| [nolabs-ai/nono](nono.md) | 5627 | Rust | Agent runtime 安全工具：zero trust、zero setup、zero latency——无需 root 的单二进制沙箱。 |
| [kubernetes-sigs/agent-sandbox](k8s-agent-sandbox.md) | 5014 | Go | Kubernetes 原生 Sandbox 原语：把“有状态 Pod”做成 CRD + controller。 |
| [boxlite-ai/boxlite](boxlite.md) | 2798 | TypeScript | 可嵌入、无需 daemon / root 的硬件隔离 microVM 库，可运行任意 OCI 镜像并跨轮次持久化。 |
| [earendil-works/gondolin](gondolin.md) | 2618 | Rust | 本地 Linux microVM 沙箱，带可编程网络与文件系统控制的 TypeScript 控制面。 |
| [arcboxlabs/arcbox](arcbox.md) | 2586 | Rust | 从零用 Rust 编写的快速开源容器与 VM runtime，主打 macOS，支持丢进式 Docker、Agent 沙箱、K8s 与 Linux/macOS VM。 |
| [zerobootdev/zeroboot](zeroboot.md) | 2501 | Rust | 通过 copy-on-write forking 实现亚毫秒级 VM 沙箱。 |
| [pullrun/pullrun](pullrun.md) | 139 | Rust | 自托管 Agent sandbox runtime：任意 OCI 镜像启动为 Firecracker microVM、Linux container 或 Apple Silicon VM，MCP 原生、可离线。 |
| [inoio/agents-sandbox](inoio-agents-sandbox.md) | 101 | Go | 为 AI coding agent（Claude Code、opencode、pi）提供的沙箱：每个项目跑在隔离 microVM 中，并在宿主侧注入 secret。 |
| [instavm/tarit](tarit.md) | 96 | Rust | 用于自托管 AI Agent 与强化学习环境的 hypervisor 与 sandbox cloud。 |
| [kgpp34/KumaBox](kumabox.md) | 78 | Go | 面向 Agent、自动化与不可信 workload 的轻量 microVM 沙箱运行时。 |
| [Corevelos/Corevelos](corevelos.md) | 55 | TypeScript | 面向 Agent 与应用的统一沙箱平台，以及自托管 AI Agent PaaS（code execution、evals、MCP、app hosting）。 |
| [kuasar-sandbox/kuasar-sandbox](kuasar-sandbox.md) | 8 | Python | 面向有状态 AI Agent 的自托管 microVM 沙箱，提供 E2B 兼容 API、pause/resume 与按需镜像/快照加载。 |
| [NVIDIA/openshell](openshell.md) | - | - | 自治 AI Agent 的安全私有运行时：把权限放进三层策略边界并在内核执行，而不是在 prompt 里请求。 |
## 推理 OS

| 项目 | Stars | 语言 | 简介 |
| --- | ---: | --- | --- |
| [lightseekorg/tokenspeed](tokenspeed.md) | 3144 | Python | 面向 agentic workload 的高速 LLM 推理引擎，强调 TensorRT-LLM 级性能与 vLLM 级易用性。 |
| [Generated-Computers/GCPU](gcpu.md) | 369 | Python | 面向 AI 生成代码的安全快速计算机：把模型、Agent 与沙箱放进同一块 GPU，代码与记忆不离开 GPU。 |
| [yunwei37/modelos](modelos.md) | 116 | Python | 裸机 LLM 推理/训练操作系统：启动即服务模型；没有进程、没有用户态、没有文件系统，只管理模型。 |
| [jitllm/jitllm](jitllm.md) | 64 | Go | “An operating system for LLM inference”：一个二进制放到机器上即可跑模型，按硬件生成 kernel、调度放置与管理内存。 |
## 推理 OS / KV 存储

| 项目 | Stars | 语言 | 简介 |
| --- | ---: | --- | --- |
| [LMCache/LMCache](lmcache.md) | 12706 | Python | 把 KV cache 从 GPU 中解放出来：在 vLLM、SGLang 等引擎中做 KV 的存储、复用、共享与 offload 层。 |
| [kvcache-ai/Mooncake](mooncake.md) | 7371 | C++ | 以 disaggregated KV cache 为中心的分离式 serving 平台：prefill / decode 分离，KV 池化并跨实例高速搬运。 |
| [ovg-project/kvcached](kvcached.md) | 2009 | Python | 把 OS“回收空闲内存”的思路搬到 GPU：弹性 KV cache，让多个 LLM 统一做空间与时间共享（论文 Prism，OSDI'26）。 |
| [aliyun/cachefs](cachefs.md) | - | - | 去中心化只读分布式缓存文件系统：把已有目录（NFS、对象存储、本地目录）只读 FUSE 挂载，并在所有节点的内存/磁盘按块缓存模型权重。 |
| [deepseek-ai/3FS](3fs.md) | - | - | 为 AI 训练与推理设计的高性能分布式文件系统；vnext 的 KVCache client 直接走 chunk API，KV cache 下沉为文件系统层。 |
## Agent OS / 推理 OS

| 项目 | Stars | 语言 | 简介 |
| --- | ---: | --- | --- |
| [agiresearch/AIOS](aios.md) | 6654 | Python | 最早的 Agent OS 之一：把 LLM 当作 OS “大脑”，将调度、上下文、内存、存储、工具、访问控制从 Agent 应用剥离为内核服务。 |
## 内核与可编程调度

| 项目 | Stars | 语言 | 简介 |
| --- | ---: | --- | --- |
| [eunomia-bpf/agentcgroup](agentcgroup.md) | - | - | 首个刻画 AI coding Agent OS 资源动力学并把 CPU/内存限额做到每次 tool call 的系统。 |
| [eunomia-bpf/schedcp](schedcp.md) | - | - | 把“优化 Linux 调度器”做成 Agent 可以调用的 MCP 服务：sched-agent 观测、生成/选择 sched_ext BPF 策略、验证、部署、再学习。 |
| [mali-kh/akts](akts.md) | - | - | Agentic Kernel Tail-Call Stitching：LLM Agent 驱动内核策略切换，但 Agent 永远不写内核代码——它的全部输出只是一个整数索引。 |

## 原始资料覆盖

`research/data/*.md` 中的 20 份原始 README 已全部建立对应项目笔记：

- `Factory-AI_vfs.md`
- `Generated-Computers_GCPU.md`
- `LIghtJUNction_cortexfs.md`
- `TencentCloud_CubeSandbox.md`
- `agiresearch_AIOS.md`
- `arcboxlabs_arcbox.md`
- `beam-cloud_airstore.md`
- `boxlite-ai_boxlite.md`
- `cachefs.md`
- `cloudflare_artifact-fs.md`
- `deeplethe_sandstorm.md`
- `earendil-works_gondolin.md`
- `jitllm_jitllm.md`
- `lightseekorg_tokenspeed.md`
- `mem9-ai_drive9.md`
- `nolabs-ai_nono.md`
- `opensandbox-group_OpenSandbox.md`
- `strukto-ai_mirage.md`
- `thustorage_ContextFS.md`
- `zerobootdev_zeroboot.md`
