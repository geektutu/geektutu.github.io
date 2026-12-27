# Agent OS 知识库索引

更新：2026-12-27 ｜ 项目 45 个 ｜ 主题笔记 6 篇 ｜ 论文索引 1 篇 ｜ 演示文稿 1 份 ｜ 原始资料 20 份 README + 综述 + 仓库元数据

> 另有独立子知识库：[系统与可观测性知识库](../systems/index.md)（Linux 冷内存观测等传统系统主题）；总入口见 [知识库总入口](/kb/)。

## 主题笔记

| 笔记 | 内容 |
| --- | --- |
| [赛道一：Agent 文件系统](topics/agent-filesystems.md) | Agent 文件系统六大家族、重点系统、横向对比与开放问题 |
| [赛道二：执行沙箱](topics/sandboxes.md) | microVM 主流阵营、速度密度、策略沙箱与横向对比 |
| [赛道三：推理 OS 与 KV 存储](topics/inference-os.md) | ModelOS、GCPU、其它流派、KV cache 下沉为文件系统层 |
| [赛道四：内核与可编程调度](topics/kernel-scheduling.md) | AgentCgroup、SchedCP、AKTS 与 sched_ext / memcg_bpf_ops |
| [模式、趋势与开放问题](topics/patterns-trends.md) | Survey 六模式、五个走向、八个开放问题、五盆冷水 |
| [选型指南](topics/selection-guide.md) | 六种需求对应的默认选型与 PoC 检查清单 |
| [论文索引](papers/README.md) | 11 篇核心论文 + OSDI'26 相邻系统 + 阅读路径 |

## 演示文稿与原始资料

| 文件 | 说明 |
| --- | --- |
| [Agent OS Landscape 2026](../../public/kb/agent-os/slides/agent-os-landscape-2026.html) | 31 页单文件 HTML 演示文稿，离线可用；`→/←` 翻页、`O` 总览、`F` 全屏、`P` 打印 |
| [综述原文（text）](../../public/kb/agent-os/research/data/survey.txt) | Filesystems for AI Agents（arXiv:2612.31379） |
| [综述原文（html）](../../public/kb/agent-os/research/data/survey.html) | 同上网页原文 |
| [repos.json](../../public/kb/agent-os/research/data/repos.json) / [extra_repos.json](../../public/kb/agent-os/research/data/extra_repos.json) | 2026-12-27 GitHub 元数据快照 |

## 项目总表（按赛道）

### Agent 文件系统（12）

| 项目 | Stars | 创建 | 语言 | 简介 |
| --- | ---: | --- | --- | --- |
| [cloudflare/computer](projects/cloudflare-computer.md) | 10042 | 2026-06-05 | TypeScript | “Give your agent a computer.” Durable Object 持有权威 SQLite VFS；workspace.fs 类似 node:fs/promises，所有操作被 gate、审计、可观察。 |
| [strukto-ai/mirage](projects/mirage.md) | 4080 | 2026-05-06 | TypeScript | 为 AI Agent 提供虚拟终端与虚拟文件系统：把 shell、文件系统、CLI 与“机器”虚拟化，Agent 只看到一个 shell 与一个根目录。 |
| [tursodatabase/agentfs](projects/agentfs-turso.md) | 3563 | 2025-10-24 | Rust | 一个 SQLite 文件装下 FS + KV + tool-call 审计：AgentFS 把 Agent 的整个文件系统保存在单个 SQLite 文件中。 |
| [Ephemeral-AI-Lab/layerfs](projects/layerfs.md) | 3483 | 2026-08-10 | Rust | 把 branch / commit 做成 Agent 可直接挂载的工作区：每个 Agent 挂载完整可写 Workspace，绑定共享已提交历史，不拷贝底座。 |
| [cloudflare/artifact-fs](projects/artifact-fs.md) | 1262 | 2026-03-29 | Go | 把任意大型 git 仓库几乎立刻挂成只读工作树，文件内容按需 hydrate，而不是等待完整 clone。 |
| [beam-cloud/airstore](projects/airstore.md) | 190 | 2026-01-27 | Go | 把 Gmail、GitHub、Linear、Notion、Slack、Google Drive 等服务接进一个虚拟文件系统，结果以文件出现。 |
| [mem9-ai/drive9](projects/drive9.md) | 132 | 2026-03-25 | Go | 服务端 workspace kernel：工作区可从任意 sandbox 挂载、fork、checkpoint、回滚、提交——“Sandboxes are disposable. Workspaces should not be.” |
| [thustorage/ContextFS](projects/contextfs.md) | 48 | 2026-05-05 | C++ | AgentVFS：面向 Agent 的可 checkpoint、可分支、内容寻址的 FUSE 文件系统（Context File System）。 |
| [YoloFS/YoloFS](projects/yolofs.md) | 34 | 2026-02-12 | Rust | 叠在 ext4/xfs/btrfs 上的 Linux 栈式内核文件系统：staging 变更、逐命令快照（travel）、渐进路径权限。 |
| [Factory-AI/vfs](projects/factory-vfs.md) | 23 | 2026-05-09 | Rust | SQLite 后端的虚拟文件系统 + CoW 沙箱，可通过 FUSE 或 NFS 挂载；活动会话可封成单个可验证文件，在另一台机器上恢复未提交的工作。 |
| [multikernel/branchfs](projects/branchfs.md) | - | - | - | 给 Agent 的每条探索线一个分支：Fork, Explore, Commit（arXiv 2602.08199）的参考实现，将分支做成 OS 原语，FUSE 只是文件系统侧。 |
| [timescale/tigerfs](projects/tigerfs.md) | - | - | - | 把 PostgreSQL 变成版本化、事务性的文件系统：每个文件 = PG 行，每次写是 ACID 事务。 |

### Agent 文件系统（归档）（1）

| 项目 | Stars | 创建 | 语言 | 简介 |
| --- | ---: | --- | --- | --- |
| [LIghtJUNction/cortexfs](projects/cortexfs.md) | - | - | - | 曾提出 /ctx FUSE ABI + 策略进程边界的 Agent 文件系统项目；仓库当前处于 product reset，没有可构建产品实现，属于存档资料。 |

### 执行沙箱（19）

| 项目 | Stars | 创建 | 语言 | 简介 |
| --- | ---: | --- | --- | --- |
| [opensandbox-group/OpenSandbox](projects/opensandbox.md) | 18640 | 2025-12-17 | Go | 自托管的 Agent sandbox runtime：从 Docker 起步、同一 API 扩到 K8s，支持多级隔离。 |
| [TencentCloud/CubeSandbox](projects/cubesandbox.md) | 13737 | 2026-04-10 | Go | E2B 兼容的即时、并发、安全、轻量 Agent sandbox 服务，每个 sandbox 使用独立 Guest 内核。 |
| [superradcompany/microsandbox](projects/microsandbox.md) | 9607 | 2024-10-03 | Rust | Local-first microVM runtime：不可信 workload 跑在本地或自有云，每个都是独立 microVM。 |
| [anthropics/sandbox-runtime](projects/anthropic-srt.md) | 8625 | 2025-10-20 | TypeScript | 给 Claude Code 等 harness 的 OS 级沙箱封装：在不使用容器或 microVM 的情况下限制任意进程的文件系统与网络。 |
| [smol-machines/smolvm](projects/smolvm.md) | 7500 | 2025-12-18 | Rust | 可嵌入、可移植、可分支的轻量虚拟机，面向本地安全运行 Agent。 |
| [deeplethe/sandstorm](projects/sandstorm.md) | 5975 | 2026-05-11 | Rust | 在廉价机器上运行数千 Agent 沙箱：把空闲 sandbox 暂停、快照到盘，请求到来再快速恢复。 |
| [nolabs-ai/nono](projects/nono.md) | 5627 | 2026-01-31 | Rust | Agent runtime 安全工具：zero trust、zero setup、zero latency——无需 root 的单二进制沙箱。 |
| [kubernetes-sigs/agent-sandbox](projects/k8s-agent-sandbox.md) | 5014 | 2025-08-12 | Go | Kubernetes 原生 Sandbox 原语：把“有状态 Pod”做成 CRD + controller。 |
| [boxlite-ai/boxlite](projects/boxlite.md) | 2798 | 2025-12-07 | TypeScript | 可嵌入、无需 daemon / root 的硬件隔离 microVM 库，可运行任意 OCI 镜像并跨轮次持久化。 |
| [earendil-works/gondolin](projects/gondolin.md) | 2618 | 2026-02-03 | Rust | 本地 Linux microVM 沙箱，带可编程网络与文件系统控制的 TypeScript 控制面。 |
| [arcboxlabs/arcbox](projects/arcbox.md) | 2586 | 2026-01-04 | Rust | 从零用 Rust 编写的快速开源容器与 VM runtime，主打 macOS，支持丢进式 Docker、Agent 沙箱、K8s 与 Linux/macOS VM。 |
| [zerobootdev/zeroboot](projects/zeroboot.md) | 2501 | 2026-03-15 | Rust | 通过 copy-on-write forking 实现亚毫秒级 VM 沙箱。 |
| [pullrun/pullrun](projects/pullrun.md) | 139 | 2026-06-11 | Rust | 自托管 Agent sandbox runtime：任意 OCI 镜像启动为 Firecracker microVM、Linux container 或 Apple Silicon VM，MCP 原生、可离线。 |
| [inoio/agents-sandbox](projects/inoio-agents-sandbox.md) | 101 | 2026-08-21 | Go | 为 AI coding agent（Claude Code、opencode、pi）提供的沙箱：每个项目跑在隔离 microVM 中，并在宿主侧注入 secret。 |
| [instavm/tarit](projects/tarit.md) | 96 | 2026-07-06 | Rust | 用于自托管 AI Agent 与强化学习环境的 hypervisor 与 sandbox cloud。 |
| [kgpp34/KumaBox](projects/kumabox.md) | 78 | 2026-05-25 | Go | 面向 Agent、自动化与不可信 workload 的轻量 microVM 沙箱运行时。 |
| [Corevelos/Corevelos](projects/corevelos.md) | 55 | 2026-12-08 | TypeScript | 面向 Agent 与应用的统一沙箱平台，以及自托管 AI Agent PaaS（code execution、evals、MCP、app hosting）。 |
| [kuasar-sandbox/kuasar-sandbox](projects/kuasar-sandbox.md) | 8 | 2026-08-07 | Python | 面向有状态 AI Agent 的自托管 microVM 沙箱，提供 E2B 兼容 API、pause/resume 与按需镜像/快照加载。 |
| [NVIDIA/openshell](projects/openshell.md) | - | - | - | 自治 AI Agent 的安全私有运行时：把权限放进三层策略边界并在内核执行，而不是在 prompt 里请求。 |

### 推理 OS（4）

| 项目 | Stars | 创建 | 语言 | 简介 |
| --- | ---: | --- | --- | --- |
| [lightseekorg/tokenspeed](projects/tokenspeed.md) | 3144 | 2026-05-06 | Python | 面向 agentic workload 的高速 LLM 推理引擎，强调 TensorRT-LLM 级性能与 vLLM 级易用性。 |
| [Generated-Computers/GCPU](projects/gcpu.md) | 369 | 2026-12-09 | Python | 面向 AI 生成代码的安全快速计算机：把模型、Agent 与沙箱放进同一块 GPU，代码与记忆不离开 GPU。 |
| [yunwei37/modelos](projects/modelos.md) | 116 | 2026-10-31 | Python | 裸机 LLM 推理/训练操作系统：启动即服务模型；没有进程、没有用户态、没有文件系统，只管理模型。 |
| [jitllm/jitllm](projects/jitllm.md) | 64 | 2026-09-08 | Go | “An operating system for LLM inference”：一个二进制放到机器上即可跑模型，按硬件生成 kernel、调度放置与管理内存。 |

### 推理 OS / KV 存储（5）

| 项目 | Stars | 创建 | 语言 | 简介 |
| --- | ---: | --- | --- | --- |
| [LMCache/LMCache](projects/lmcache.md) | 12706 | 2024-05-28 | Python | 把 KV cache 从 GPU 中解放出来：在 vLLM、SGLang 等引擎中做 KV 的存储、复用、共享与 offload 层。 |
| [kvcache-ai/Mooncake](projects/mooncake.md) | 7371 | 2024-06-25 | C++ | 以 disaggregated KV cache 为中心的分离式 serving 平台：prefill / decode 分离，KV 池化并跨实例高速搬运。 |
| [ovg-project/kvcached](projects/kvcached.md) | 2009 | 2025-05-27 | Python | 把 OS“回收空闲内存”的思路搬到 GPU：弹性 KV cache，让多个 LLM 统一做空间与时间共享（论文 Prism，OSDI'26）。 |
| [aliyun/cachefs](projects/cachefs.md) | - | - | - | 去中心化只读分布式缓存文件系统：把已有目录（NFS、对象存储、本地目录）只读 FUSE 挂载，并在所有节点的内存/磁盘按块缓存模型权重。 |
| [deepseek-ai/3FS](projects/3fs.md) | - | - | - | 为 AI 训练与推理设计的高性能分布式文件系统；vnext 的 KVCache client 直接走 chunk API，KV cache 下沉为文件系统层。 |

### Agent OS / 推理 OS（1）

| 项目 | Stars | 创建 | 语言 | 简介 |
| --- | ---: | --- | --- | --- |
| [agiresearch/AIOS](projects/aios.md) | 6654 | 2024-01-15 | Python | 最早的 Agent OS 之一：把 LLM 当作 OS “大脑”，将调度、上下文、内存、存储、工具、访问控制从 Agent 应用剥离为内核服务。 |

### 内核与可编程调度（3）

| 项目 | Stars | 创建 | 语言 | 简介 |
| --- | ---: | --- | --- | --- |
| [eunomia-bpf/agentcgroup](projects/agentcgroup.md) | - | - | - | 首个刻画 AI coding Agent OS 资源动力学并把 CPU/内存限额做到每次 tool call 的系统。 |
| [eunomia-bpf/schedcp](projects/schedcp.md) | - | - | - | 把“优化 Linux 调度器”做成 Agent 可以调用的 MCP 服务：sched-agent 观测、生成/选择 sched_ext BPF 策略、验证、部署、再学习。 |
| [mali-kh/akts](projects/akts.md) | - | - | - | Agentic Kernel Tail-Call Stitching：LLM Agent 驱动内核策略切换，但 Agent 永远不写内核代码——它的全部输出只是一个整数索引。 |

## 原始资料 README 清单

| 文件 | 对应项目笔记 |
| --- | --- |
| [Factory-AI_vfs.md](../../public/kb/agent-os/research/data/Factory-AI_vfs.md) | [factory-vfs.md](projects/factory-vfs.md) |
| [thustorage_ContextFS.md](../../public/kb/agent-os/research/data/thustorage_ContextFS.md) | [contextfs.md](projects/contextfs.md) |
| [mem9-ai_drive9.md](../../public/kb/agent-os/research/data/mem9-ai_drive9.md) | [drive9.md](projects/drive9.md) |
| [beam-cloud_airstore.md](../../public/kb/agent-os/research/data/beam-cloud_airstore.md) | [airstore.md](projects/airstore.md) |
| [cloudflare_artifact-fs.md](../../public/kb/agent-os/research/data/cloudflare_artifact-fs.md) | [artifact-fs.md](projects/artifact-fs.md) |
| [strukto-ai_mirage.md](../../public/kb/agent-os/research/data/strukto-ai_mirage.md) | [mirage.md](projects/mirage.md) |
| [opensandbox-group_OpenSandbox.md](../../public/kb/agent-os/research/data/opensandbox-group_OpenSandbox.md) | [opensandbox.md](projects/opensandbox.md) |
| [TencentCloud_CubeSandbox.md](../../public/kb/agent-os/research/data/TencentCloud_CubeSandbox.md) | [cubesandbox.md](projects/cubesandbox.md) |
| [boxlite-ai_boxlite.md](../../public/kb/agent-os/research/data/boxlite-ai_boxlite.md) | [boxlite.md](projects/boxlite.md) |
| [Generated-Computers_GCPU.md](../../public/kb/agent-os/research/data/Generated-Computers_GCPU.md) | [gcpu.md](projects/gcpu.md) |
| [zerobootdev_zeroboot.md](../../public/kb/agent-os/research/data/zerobootdev_zeroboot.md) | [zeroboot.md](projects/zeroboot.md) |
| [earendil-works_gondolin.md](../../public/kb/agent-os/research/data/earendil-works_gondolin.md) | [gondolin.md](projects/gondolin.md) |
| [deeplethe_sandstorm.md](../../public/kb/agent-os/research/data/deeplethe_sandstorm.md) | [sandstorm.md](projects/sandstorm.md) |
| [nolabs-ai_nono.md](../../public/kb/agent-os/research/data/nolabs-ai_nono.md) | [nono.md](projects/nono.md) |
| [arcboxlabs_arcbox.md](../../public/kb/agent-os/research/data/arcboxlabs_arcbox.md) | [arcbox.md](projects/arcbox.md) |
| [agiresearch_AIOS.md](../../public/kb/agent-os/research/data/agiresearch_AIOS.md) | [aios.md](projects/aios.md) |
| [lightseekorg_tokenspeed.md](../../public/kb/agent-os/research/data/lightseekorg_tokenspeed.md) | [tokenspeed.md](projects/tokenspeed.md) |
| [jitllm_jitllm.md](../../public/kb/agent-os/research/data/jitllm_jitllm.md) | [jitllm.md](projects/jitllm.md) |
| [cachefs.md](../../public/kb/agent-os/research/data/cachefs.md) | [cachefs.md](projects/cachefs.md) |
| [LIghtJUNction_cortexfs.md](../../public/kb/agent-os/research/data/LIghtJUNction_cortexfs.md) | [cortexfs.md](projects/cortexfs.md) |
