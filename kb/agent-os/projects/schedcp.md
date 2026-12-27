---
title: eunomia-bpf/schedcp
description: 把“优化 Linux 调度器”做成 Agent 可以调用的 MCP 服务：sched-agent 观测、生成/选择 sched_ext
  BPF 策略、验证、部署、再学习。
kind: project
slug: schedcp
track: 内核与可编程调度
tags:
  - MCP
  - sched_ext
  - BPF
  - 调度器生成
stars: null
created: ""
language: ""
license: ""
url: https://github.com/eunomia-bpf/schedcp
order: 43
updated: 2026-12-27
---

> **赛道**：内核与可编程调度 ｜ **标签**：MCP, sched_ext, BPF, 调度器生成

把“优化 Linux 调度器”做成 Agent 可以调用的 MCP 服务：sched-agent 观测、生成/选择 sched_ext BPF 策略、验证、部署、再学习。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [eunomia-bpf/schedcp](https://github.com/eunomia-bpf/schedcp) |

## 要点

- 工具面：list_schedulers / run_scheduler / create_and_verify_scheduler / system_monitor / workload
- 论文：最高 1.79× kernel-build 加速，比 naive agentic 降 13× 成本；生成一次调度器约 33 分钟 / $6
- 只保留验证过的策略

## 相关链接

- 演示文稿 s24, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
