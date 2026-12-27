---
title: 赛道四：内核与可编程调度
description: AgentCgroup、SchedCP、AKTS 与 sched_ext / memcg_bpf_ops
kind: topic
slug: kernel-scheduling
track: 内核与可编程调度
order: 48
updated: 2026-12-27
---

> 让内核理解 Agent：tool-call 粒度限额、MCP 调度、920 ns 策略切换。
> 演示文稿对应：`s24`、`s26`、`s27`。

## 背景观察（AgentCgroup 论文）

- Agent 的每个工具调用需求差异巨大，又短又猛：144 个 SWE-rebench 任务 × 2 模型；`git status` 只用 13.5 MB，`pytest` 可冲到 518 MB。
- 容器级限额两难：按峰值静态预留，安静阶段浪费最多 **93%** 容量；按平均限额，峰值 OOM 会丢掉积累数分钟、不可复现的 Agent 状态。

## 三个系统

### AgentCgroup
见 [agentcgroup.md](/kb/agent-os/projects/agentcgroup/)，arXiv 2602.09345。
- 透明 bash wrapper 拦截每个命令 → 临时子 cgroup。
- CPU 由 `sched_ext`（scx_flatcg）按 cgroup 权重调度。
- 内存由 `memcg_bpf_ops`（struct_ops）在 `memory.high` 越界时 throttle、在页面错误率升高时保护高优 cgroup。
- 双向反馈：`AGENT_RESOURCE_HINT` 让 Agent 声明“这次要跑测试”；OOM（exit 137）向 stderr 注入语义反馈，让 Agent 决定重试或降级。
- 条件：Linux 6.12+ 与相应内核补丁；早期研究原型。

### SchedCP
见 [schedcp.md](/kb/agent-os/projects/schedcp/)，arXiv 2509.01245。
- 把“优化 Linux 调度器”做成 MCP 服务；sched-agent 观测 workload → 生成/选择 sched_ext BPF 策略 → 验证 → 部署 → 再学习。
- 工具面：`list_schedulers` / `run_scheduler` / `create_and_verify_scheduler` / `system_monitor` / `workload`。
- 论文：最高 1.79× kernel-build 加速，比 naive agentic 降 13× 成本；生成一次调度器约 33 分钟 / $6，只保留验证过的策略。

### AKTS
见 [akts.md](/kb/agent-os/projects/akts/)，arXiv 2609.12276。
- Agentic Kernel Tail-Call Stitching：LLM 输出**只是一个整数索引**，永不写内核代码。
- 策略库 boot 时一次编译验证并进入 `BPF_MAP_TYPE_PROG_ARRAY`；dispatcher 通过 `bpf_tail_call` 跳到索引对应已证明策略。
- Linux 6.14 切换 **920 ns** p50；60,217 次调用中非法索引全部 inert。
- vLLM workload：既拿到吞吐策略 97% 的 batch 工作，又匹配延迟策略的 burst 响应。

## 克制结论

eunomia 的 sched_ext × vLLM 实验（gthulhu，2026-10）：只有当延迟敏感的宿主工作位于推理关键路径、且在争抢 CPU 时，换 CPU 调度器才帮得上忙；瓶颈在别处时不要指望调度（`s24`）。

## 基础原语与关联

- 策略沙箱底座：Landlock LSM、seccomp、netns、cgroup v2、eBPF（OpenShell、nono 等）。
- 文件系统侧内核路线：YoloFS（栈式内核 FS staging / travel / 渐进权限）、DeltaFS、TClone、PruneFS。
- 调度器 / 推理 OS 侧：sched_ext、memcg_bpf_ops、BPF tail call、GPU memory ballooning。
- 相关项目笔记：[OpenShell](/kb/agent-os/projects/openshell/)、[YoloFS](/kb/agent-os/projects/yolofs/)。

## 相关

- 演示文稿：[agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)（`s24`）
- 论文索引：[papers.md](/kb/agent-os/papers/)
