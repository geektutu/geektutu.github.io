---
title: 模式、趋势与开放问题
description: Survey 六模式、五个走向、八个开放问题、五盆冷水
kind: topic
slug: patterns-trends
track: 综述
order: 49
updated: 2026-12-27
---

> 来源：Survey（arXiv:2612.31379）§5–§6 与演示文稿 `s26`、`s28`。

## 六个反复出现的模式

1. **Copy-on-Write 每一层都在重造**：内核、FUSE、数据库、沙箱运行时各自实现 CoW 与快照；同一语义多层重复。
2. **控制操作搬进命名空间**：`.undo/`、`/@branch`、`/ctx`、`/toolfs`：commit/branch/checkpoint 变成路径或 CLI，而不是新 API。
3. **Travel 而不是 rollback**：不销毁被回滚的状态，历史全保留，rollback 只是“移动到”某个状态——因为要求回滚的 Agent 自己也可能是错的。
4. **本地副本，远端权威**：sandbox 里都是 working copy；权威在 Store、Postgres、Git 或对象存储；挂载/同步只是投影。
5. **写者不是提交者**：Agent 可以写，但 commit 由用户/策略/上层决定（YoloFS staging、LayerFS branch、OpenShell 审批、BranchFS first-commit-wins）。
6. **决策交给模型**：回收、冲突修复、清理开始由 LLM 决定；但动作空间必须被约束（AKTS 只输出索引、AgentCgroup 让模型声明资源需求）。

## 五个走向（2026 →）

| 走向 | 说明 |
| --- | --- |
| **FUSE 成了 Agent OS 的 ABI，但正在被绕过** | Survey 引用测量显示 FUSE 开销从“几乎无感”到 **83%**，元数据密集负载最差；于是出现内核态 YoloFS / DeltaFS / TClone，以及 APFS clonefile / reflink 的无 FUSE 工作区（Gitslice、graft） |
| **Sandbox = process** | microVM + snapshot + fork + wake-on-traffic；0.79 ms 的 zeroboot 让“每 turn 一个新沙箱”可算账；K8s 把 Sandbox 做成 CRD |
| **内核开始理解 Agent** | Landlock + seccomp 做策略底座；sched_ext + memcg_bpf_ops 把限额做到 tool-call 粒度；BPF tail call 把策略切换压到亚微秒 |
| **推理 OS 化** | ring 0 直管 GPU、模型对象取代页、Step 取代进程；GPU 内存 ballooning 与 KV cache 下沉文件系统（3FS / LMCache / CacheFS / vLLM FS tier） |
| **从“沙箱”到“治理”** | 策略形式化验证（OpenShell policy prover）、凭据代理（nono / OpenShell）、Sigstore 来源证明、加密审计、staged commit——从“别让它跑出去”到“可证明它能做什么” |

一句话：**文件系统在学 OS，沙箱在学进程，推理框架在学调度器**；都在给不可信的 Agent 一个可信的执行基座。

## 8 个开放设计问题（Survey §6）

| # | 问题 | 说明 |
| --- | --- | --- |
| Q1 | 原子性单位是什么？ | 一次 write、一个 tool call，还是一个 turn？ |
| Q2 | 崩溃后必须留下什么？ | 哪些写要在返回前持久化，哪些可丢？ |
| Q3 | 存储层能否记录“为什么改”？ | provenance 而不是 diff |
| Q4 | CoW 粒度多细？ | 文件 / block / page；性能与语义取舍 |
| Q5 | 生成/同步出来的视图能承诺什么一致性？ | — |
| Q6 | 并发控制放在哪一层？ | FS、DB、Git，还是上层 Agent 协调？ |
| Q7 | Agent 迁移后什么一致性仍成立？ | — |
| Q8 | Agent workload 到底长什么样？ | Survey 认为最紧迫：文件操作 mix 至今没有公开 trace |

**最值得等的里程碑**：公开的 Agent 文件操作 trace + 可复现的跨系统 benchmark。

## 五盆冷水 / 风险

1. **FUSE 不是免费的午餐**：开销最高 83%（Survey 引 Vangoor 等），元数据密集负载最差；LayerFS 建 1000 个文件 183 ms，ext4 为 32 ms → 出现 YoloFS、TClone 与无 FUSE 路线。
2. **数字不可比，也会过期**：各项目自报 benchmark，负载与硬件不同；ModelOS status 也承部分 headline 来自旧构建，长请求与多模型仍失败。看数字先看日期与工作负载。
3. **成熟度与许可证**：Beta 与 reset 并存。Factory VFS 仍 beta、cortexfs 已 reset、LayerFS 2.0 是大重构；Airstore / Tarit 为 AGPL-3.0，部分项目自定义许可。
4. **安全边界不只是“隔离”**：GhostApproval（Wiz，2026-07）说明审批提示可被绕开；40% 误用不可恢复；策略沙箱仍依赖可信 supervisor 与内核版本（Landlock ABI 3+）；策略证明与运行时实现需对齐。
5. **托管形态与数据可迁移性**：Turso Cloud、Cloudflare、Cube、Airstore 都有托管组件：本地模式能否完整替代？数据能否迁出？许可证是否允许部署？PoC 前确认。

## 相关

- 演示文稿：[agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)（`s26`、`s28`）
- 选型：[selection-guide.md](/kb/agent-os/topics/selection-guide/)
- 论文：[papers/README.md](/kb/agent-os/papers/)
