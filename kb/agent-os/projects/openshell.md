---
title: NVIDIA/openshell
description: 自治 AI Agent 的安全私有运行时：把权限放进三层策略边界并在内核执行，而不是在 prompt 里请求。
kind: project
slug: openshell
track: 执行沙箱
tags:
  - 策略沙箱
  - Landlock
  - seccomp
  - Supervisor
  - 策略证明
stars: null
created: ""
language: ""
license: ""
url: https://github.com/NVIDIA/openshell
order: 31
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：策略沙箱, Landlock, seccomp, Supervisor, 策略证明

自治 AI Agent 的安全私有运行时：把权限放进三层策略边界并在内核执行，而不是在 prompt 里请求。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [NVIDIA/openshell](https://github.com/NVIDIA/openshell) |

## 要点

- Landlock ABI 3+ 限定路径 + seccomp 过滤 syscall + 非特权用户；workload socket 绑定 loopback/netns
- 所有网络出站经 Supervisor：按 destination、port、binary 与 L7 检查；凭据只注入批准端点；inference.local 代理推理
- policy prover 用形式化逻辑验证权限边界；Agent 可提议放宽策略但默认需人工批准
- Gateway 管 fleet/workspace，compute 驱动接 Docker/Podman/K8s；每个 allow/deny 可审计

## 相关链接

- 演示文稿 s17, s18, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
