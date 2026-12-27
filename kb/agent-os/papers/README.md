---
title: 论文索引（2026 速览）
description: 11 篇核心论文表格 + OSDI'26 相邻系统 + 阅读路径
kind: paper
slug: papers
track: 论文
order: 51
updated: 2026-12-27
---

> 全部数字为论文 / 项目自报，未独立复现。演示文稿对应 `s25`。

## 核心论文

| 论文 | venue / arXiv | 问题 | 机制 | 关键结果 / 观点 |
| --- | --- | --- | --- | --- |
| **YoloFS** | SOSP'26 · arXiv 2604.13536 | Agent 误改/误删，用户既看不见也收不回 | 内核栈式 FS：staging + 逐命令快照（travel）+ 渐进路径权限；三原语 introspect effects / undo mutations / gate accesses | 290 起公开误用中 40% 不可恢复；11 个隐藏破坏任务 8 个被 Agent 自纠；112 个常规任务成功率 99%，提示 0.9→0.4 次/任务 |
| **Fork, Explore, Commit（BranchFS）** | arXiv 2602.08199 | 分支探索缺少 OS 原语 | branch context：独立文件系统视图 + 受限进程组；FUSE CoW，first-commit-wins，嵌套分支 | O(1) 创建、原子 commit 到父、abort 免费；~4.4k 行 Rust，免 root，任意 POSIX 底座；BranchContext Python 库 |
| **TClone** | arXiv 2605.17320（2026-05） | 实时 GUI 工作区 fork 太慢、快照太重 | 兄弟容器 + 匿名内存 CoW 映射 + 文件系统版本视图 + 页缓存 CoW；分支与 checkpoint 解耦 | 分支创建比 KVM 快 4.9×、比 CRIU 快 3.4×；端到端 CUA 任务延迟降 1.9× / 1.5× |
| **PruneFS** | arXiv 2612.26545（2026-12） | checkpoint 整个工作区太贵，很多文件可再生成 | 扩展 OverlayFS：checkpointed stack + 无版本 Sidecar 同 namespace；内核 hook 追踪写入来源识别 toolchain 产物 | 选择性 checkpoint：可再生成的 build/依赖产物不进历史，运行时仍可写且不被回滚影响 |
| **AgentFS (microVM)** | arXiv 2612.33321（2026-12） | 有状态 Agent 的 microVM 文件系统：回滚/回收会卡住 host 用户态 FS | 不改 guest 内核：共享不可变镜像 + 每 sandbox flat 版本 DAG + 4 KiB CoW journal；split FUSE generation | 10 万 sandbox 准入吞吐 1.59–1,380×；持久快照 1.3–73×；持久回滚 14.8–300×；1,200/1,200 SIGKILL 崩溃一致；标准 virtiofs |
| **Filesystems for AI Agents（Survey）** | arXiv 2612.31379（2026-12-18） | 领域缺少共同语言与设计空间 | 按“写路径上站着谁”分 6 家族；比较 substrate/interface/isolation/consistency/history/authority | 17 个系统 + 3 原型；提炼 6 模式（见 [patterns-trends.md](/kb/agent-os/topics/patterns-trends/)）；8 个开放问题 |
| **ModelOS** | arXiv 2612.35986（2026-12-21） | 通用 OS 抽象割裂模型语义与硬件控制 | 独立 Rust OS：Model Image/Instance/Object/Step/Relocatable Canonical Program；ring 0 直接用 GPU 与 I/O | 同一 27B 镜像：短请求 2.4×、稀疏专家 decode 1.75×、context 3.05×、冷启动 73.4×、park-wake 12.5×；六模型达成率 2.8–4.5× |
| **The GPU Needs an OS（OpenInfer）** | arXiv 2611.08720（2026-11） | decode 时大量 GPU 容量空闲 | 把 SM/tensor core/HBM/L2/链路/功耗分别定价；常驻 kernel 跑整个模型；微秒级借出与收回 | math unit 仅 6–11% 忙；已上线特性回收 1/4 GPU（可共享任务）或 1/10（真实任务），decode 慢 5%；研究系统共享 slow-down <2% |
| **AgentCgroup** | arXiv 2602.09345（2026-01） | tool-call 负载短而猛，容器级限额低效 | 每命令临时 cgroup；sched_ext + memcg_bpf_ops；AGENT_RESOURCE_HINT 与 OOM 语义反馈 | git status 13.5 MB vs pytest 518 MB；按峰值预留最多浪费 93%；见 [kernel-scheduling.md](/kb/agent-os/topics/kernel-scheduling/) |
| **SchedCP** | arXiv 2509.01245（2025-07） | 调度器调优门槛高 | MCP 暴露调度器观测/生成/验证；sched_ext BPF | 最高 1.79× kernel-build 加速，比 naive agentic 降 13× 成本；生成一次约 33 分钟 / $6 |
| **AKTS** | arXiv 2609.12276（2026-09） | Agent 不可信但需驱动内核策略切换 | LLM 只输出整数索引；策略库 boot 时编译验证进 PROG_ARRAY；bpf_tail_call | Linux 6.14 切换 920 ns p50；非法索引全部 inert；兼顾吞吐与延迟策略 |

## OSDI'26 / 相邻系统

- **Strata**（OSDI'26，SGLang 分层上下文缓存，最高 5× vs vLLM-LMCache）
- **Prism / kvcached**（OSDI'26，GPU 内存 ballooning；见 [kvcached.md](/kb/agent-os/projects/kvcached/)）
- **Nixie**（OSDI'26，消费级 GPU 时间复用）
- **EcoServe、Sereno、Murakkab、StriaTrace、ECHO、DirectKV、CoPilotIO**
- **Apache Arrow / MemOS / MemFS 等相邻方向**：演示文稿未展开。

## 阅读路径建议

1. 先读 **Survey** 建立六家族 / 六模式 / 八问题框架。
2. 文件系统方向：**YoloFS → BranchFS → PruneFS**；再对照 [agent-filesystems.md](/kb/agent-os/topics/agent-filesystems/)。
3. 沙箱 / 内核方向：**AgentFS (microVM) → TClone → AgentCgroup → AKTS**；对照 [sandboxes.md](/kb/agent-os/topics/sandboxes/)、[kernel-scheduling.md](/kb/agent-os/topics/kernel-scheduling/)。
4. 推理 OS 方向：**ModelOS → The GPU Needs an OS**；对照 [inference-os.md](/kb/agent-os/topics/inference-os/)。

## 相关

- 原始综述：[survey.txt](/kb/agent-os/research/data/survey.txt)、[survey.html](/kb/agent-os/research/data/survey.html)
- 演示文稿：[agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)（`s25`）
