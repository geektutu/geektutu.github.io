---
title: 赛道二：执行沙箱
description: microVM 主流阵营、速度密度、策略沙箱与横向对比
kind: topic
slug: sandboxes
track: 执行沙箱
order: 46
updated: 2026-12-27
---

> Agent 需要的不是容器，而是一台可以随时创建、快照、分叉、暂停、唤醒、丢弃的机器。
> 演示文稿对应：Section B（`s14`–`s18`）。

## 生命周期范式

```
create (OCI image, warm pool → exec PTY/stream tool call → snapshot/fork (memory + disk CoW) → wake (freeze / wake-on-traffic) → destroy (commit 产物)
```

关键指标：**创建延迟、恢复延迟、单机密度、状态能力、隔离边界**。

标志数字（项目自报）：zeroboot p50 spawn **0.79 ms**；OpenSandbox Fast Sandbox **65.3 ms** P50 create；单 Fastlet **800** 并发 live microVM。

## 主流 microVM 阵营

- **[OpenSandbox](/kb/agent-os/projects/opensandbox/)**：自托管平台，Docker → K8s；Fast Sandbox（Firecracker + OverlayBD）65.3 ms P50；多级隔离 runc/gVisor/Kata/PeerPods。
- **[CubeSandbox](/kb/agent-os/projects/cubesandbox/)**：RustVMM + KVM 独立 Guest 内核，E2B 兼容；Cubestor 支持跨节点 pause/resume、快照、动态扩容。
- **[BoxLite](/kb/agent-os/projects/boxlite/)**：可嵌入库级 microVM，无需 daemon/root；OCI、QCOW2 CoW、`.boxlite` 导出。
- **[microsandbox](/kb/agent-os/projects/microsandbox/)**：libkrun local-first；M1 boot <100 ms；运行中 fork、snapshot/restore。
- **[smolvm](/kb/agent-os/projects/smolvm/)**：libkrun + libkrunfw；OCI 直接 boot、默认断网、可分支。

## 速度与密度

- **[zeroboot](/kb/agent-os/projects/zeroboot/)**：Firecracker 快照内存用 `mmap(MAP_PRIVATE)` CoW 共享再恢复 CPU 状态；p50 0.79 ms / p99 1.74 ms，每 sandbox ~265 KB，1000 并发 fork 815 ms。
- **[Sandstorm](/kb/agent-os/projects/sandstorm/)**：空闲 sandbox freeze/snapshot 到盘，请求再唤醒；hot → frozen → snapshot → detached 四级生命周期；wake 100–165 ms；单机数千。
- **[pullrun](/kb/agent-os/projects/pullrun/)**：OCI → microVM/container/Apple VM 四层隔离；内容寻址 DAG store + P2P 镜像同步；memory snapshot restore ~150 ms；MCP 原生。

## 策略与内核沙箱

- **[OpenShell](/kb/agent-os/projects/openshell/)**（NVIDIA）：Landlock ABI 3+ + seccomp + netns + 非特权用户，网络全部经 Supervisor；凭据代理；policy prover 形式化验证策略边界。~22k stars（2026-12 第三方文章引用）。
- **[nono](/kb/agent-os/projects/nono/)**：单二进制、零 setup；每工具临时 sandbox、凭据代理 + phantom token、Sigstore、加密审计、原子回滚。
- **[Anthropic sandbox-runtime](/kb/agent-os/projects/anthropic-srt/)**：OS 级封装，Linux bubblewrap / macOS sandbox-exec，出站走代理。
- **[K8s Agent Sandbox](/kb/agent-os/projects/k8s-agent-sandbox/)**：Sandbox/SandboxTemplate/SandboxClaim/SandboxWarmPool CRD；隔离交给 RuntimeClass（gVisor/Kata）。

底层原语：Firecracker（KVM microVM）、gVisor（用户态内核 Sentry/runsc）、Kata Containers、E2B Runtime；编排层含 OpenKruise Agents、Volcano AgentCube、Agent Substrate 等（`s17`）。

## 其它值得关注

[ArcBox](/kb/agent-os/projects/arcbox/)（macOS Rust runtime，<100ms 启动）、[Gondolin](/kb/agent-os/projects/gondolin/)（本地 Linux microVM + TS 控制面）、[Kuasar Sandbox](/kb/agent-os/projects/kuasar-sandbox/)（E2B API、pause/resume）、[Tarit](/kb/agent-os/projects/tarit/)、[KumaBox](/kb/agent-os/projects/kumabox/)、[Corevelos](/kb/agent-os/projects/corevelos/)、[inoio/agents-sandbox](/kb/agent-os/projects/inoio-agents-sandbox/)。

## 横向对比

| 项目 | 隔离边界 | 启动 / 恢复 | 状态能力 | 形态 | 适合 |
| --- | --- | --- | --- | --- | --- |
| OpenSandbox | runc→gVisor/Kata/Firecracker/PeerPods | 65.3 ms P50（Fast） | pause/resume、snapshot、warm pool | 自托管平台 | 生产级 Agent 平台、多租户 |
| CubeSandbox | RustVMM+KVM，独立内核 | E2B 级；未统一披露 | 跨节点 pause/resume、快照 | 自托管集群 | E2B 兼容、多节点 |
| BoxLite | KVM / Hypervisor.framework | 库级快启 | QCOW2 持久化、clone、导出 | 嵌入库 + REST | 笔记本/边缘到云 |
| microsandbox | libkrun | M1 boot <100 ms | fork、snapshot/restore | CLI/SDK/MCP | local-first、开发 CI |
| smolvm | libkrun + libkrunfw | 未披露 | branchable、OCI 直接 boot | 可嵌入库/CLI | 便携 dev 环境 |
| zeroboot | Firecracker KVM | 0.79 ms p50 spawn | 快照 CoW fork；265 KB/sandbox | HTTP API/SDK | 海量短任务、每 turn 沙箱 |
| Sandstorm | gVisor 或 Firecracker | wake from frozen 100/165 ms | 四级生命周期 | master + node | 单机密度、突发流量 |
| pullrun | Firecracker/容器/Apple VM | 冷启 ~500 ms；restore ~150 ms | 快照、group sandbox | CLI + MCP | 自托管、多隔离层 |
| OpenShell | Landlock+seccomp+netns+Supervisor | 未披露（沙箱启动） | 网络热更新、凭据代理、策略证明 | Gateway/Supervisor/CLI | 合规、最小权限、企业 fleet |
| nono | 内核强制沙箱（每工具） | 未披露 | 原子回滚、加密审计、Sigstore | 单二进制 CLI | 开发者本机 |
| K8s Agent Sandbox | RuntimeClass：gVisor/Kata | 取决于 runtime / warm pool | SandboxClaim、稳定网络身份 | CRD+controller | 已有 K8s 平台 |

> “未披露”表示文档未给出可比数字；不同项目 benchmark 负载不同，不宜跨行比较。

## 趋势判断

- 沙箱 = Agent 的进程：microVM 成为默认隔离边界，snapshot/fork/wake-on-traffic 成为标配。
- 策略沙箱把安全边界从“别让它跑出去”升级为“可证明它能做什么”：策略证明、凭据代理、来源证明、加密审计。
- 评委备注：FUSE 开销、数字不可比、Beta/reset 与许可证差异见 [patterns-trends.md](/kb/agent-os/topics/patterns-trends/)。

## 相关

- 演示文稿：[agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)（`s14`–`s18`）
- 项目索引：[projects/README.md](/kb/agent-os/projects/)
