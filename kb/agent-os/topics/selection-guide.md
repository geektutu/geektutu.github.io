---
title: 选型指南
description: 六种需求对应的默认选型与 PoC 检查清单
kind: topic
slug: selection-guide
track: 选型
order: 50
updated: 2026-12-27
---

> 对应演示文稿 `s27`。以下为默认建议，不是绝对结论：项目多为 2026 年新建，版本与 API 快速变化；生产使用前核对最新 release、许可证与数据可迁移性。

## 六种需求 → 默认答案

### ① 给 coding agent 一个可回滚工作区
默认组合：[LayerFS](/kb/agent-os/projects/layerfs/)、[ContextFS](/kb/agent-os/projects/contextfs/)、[BranchFS](/kb/agent-os/projects/branchfs/)、[Factory VFS](/kb/agent-os/projects/factory-vfs/)、[Drive9](/kb/agent-os/projects/drive9/)。

- 要内核级 staging 与逐命令快照 → [YoloFS](/kb/agent-os/projects/yolofs/)
- 要单文件、可携带、可 SQL → [AgentFS (Turso)](/kb/agent-os/projects/agentfs-turso/)
- 要 Postgres 并发与 undo → [TigerFS](/kb/agent-os/projects/tigerfs/)
- 云上从零起步、想托管 SQLite → LayerFS / AgentFS

### ② 让 Agent 直接读 SaaS / 数据库
默认组合：[Mirage](/kb/agent-os/projects/mirage/)、[Airstore](/kb/agent-os/projects/airstore/)、ToolFS、mcpfs、[TigerFS](/kb/agent-os/projects/tigerfs/)。

- 不想装 FUSE / 不想给 Agent 一堆 MCP → Mirage（虚拟终端 + 虚拟 CLI）
- 要按视图收窄数据权限 → Airstore（注意 AGPL-3.0）
- 要语义检索 → ragfs

### ③ 给每个 Agent 一台机器
默认组合：[OpenSandbox](/kb/agent-os/projects/opensandbox/)、[CubeSandbox](/kb/agent-os/projects/cubesandbox/)、[BoxLite](/kb/agent-os/projects/boxlite/)、[microsandbox](/kb/agent-os/projects/microsandbox/)、[smolvm](/kb/agent-os/projects/smolvm/)。

- 海量短任务 → [zeroboot](/kb/agent-os/projects/zeroboot/)（0.79 ms）或 [pullrun](/kb/agent-os/projects/pullrun/)
- 单机高密度 → [Sandstorm](/kb/agent-os/projects/sandstorm/)
- 已上 K8s → [K8s Agent Sandbox](/kb/agent-os/projects/k8s-agent-sandbox/) 或 OpenSandbox
- 嵌入桌面应用 → BoxLite / microsandbox

### ④ 最小权限 / 合规 / 企业落地
默认组合：[OpenShell](/kb/agent-os/projects/openshell/)、[nono](/kb/agent-os/projects/nono/)、[Anthropic srt](/kb/agent-os/projects/anthropic-srt/)、[K8s Agent Sandbox](/kb/agent-os/projects/k8s-agent-sandbox/)。

- 要在内核里执行并证明策略 → OpenShell（Landlock + Supervisor + policy prover）
- 开发者本机零配置 → nono
- 只要进程级隔离 → Anthropic srt

### ⑤ 把 LLM 推理压到极限
默认组合：[ModelOS](/kb/agent-os/projects/modelos/)、[GCPU](/kb/agent-os/projects/gcpu/)、[jitllm](/kb/agent-os/projects/jitllm/)、[TokenSpeed](/kb/agent-os/projects/tokenspeed/)、[AIOS](/kb/agent-os/projects/aios/)。

- 裸机 / 专用 GPU 机 → ModelOS
- 想把 sandbox 也放 GPU → GCPU
- 兼容 OpenAI API 的“单二进制” → TokenSpeed / jitllm
- KV 卸载 → [LMCache](/kb/agent-os/projects/lmcache/) / vLLM FS tier / [3FS](/kb/agent-os/projects/3fs/) / [CacheFS](/kb/agent-os/projects/cachefs/)
- 多模型共享 → [kvcached](/kb/agent-os/projects/kvcached/)

### ⑥ 让 Agent 调内核 / 可编程 OS
默认组合：[AgentCgroup](/kb/agent-os/projects/agentcgroup/)、[SchedCP](/kb/agent-os/projects/schedcp/)、[AKTS](/kb/agent-os/projects/akts/)。

- 先有 Linux 6.12+ 与 sched_ext
- 按 tool-call 做资源隔离 → AgentCgroup
- 让 Agent 自动生成/验证调度器 → SchedCP
- 模型不可信、只允许它在预验证策略里选 → AKTS

## PoC 前核对清单

- [ ] 最新 release 与 API 是否变化
- [ ] 许可证：Airstore / Tarit 为 AGPL-3.0；部分项目使用自定义许可
- [ ] 托管组件是否能被本地模式完整替代，数据能否迁出
- [ ] benchmark 的日期、硬件与 workload 是否与你的场景接近
- [ ] FUSE 依赖（`/dev/fuse`、root 权限）或内核版本（Landlock ABI、6.12+）是否满足

## 相关

- 演示文稿：[agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)（`s27`）
- 风险与冷水：[patterns-trends.md](/kb/agent-os/topics/patterns-trends/)
