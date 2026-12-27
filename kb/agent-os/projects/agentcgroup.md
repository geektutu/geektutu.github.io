---
title: eunomia-bpf/agentcgroup
description: 首个刻画 AI coding Agent OS 资源动力学并把 CPU/内存限额做到每次 tool call 的系统。
kind: project
slug: agentcgroup
track: 内核与可编程调度
tags:
  - cgroup v2
  - sched_ext
  - memcg_bpf_ops
  - tool-call 粒度
  - 论文
stars: null
created: ""
language: ""
license: ""
url: https://github.com/eunomia-bpf/agentcgroup
order: 42
updated: 2026-12-27
---

> **赛道**：内核与可编程调度 ｜ **标签**：cgroup v2, sched_ext, memcg_bpf_ops, tool-call 粒度, 论文

首个刻画 AI coding Agent OS 资源动力学并把 CPU/内存限额做到每次 tool call 的系统。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [eunomia-bpf/agentcgroup](https://github.com/eunomia-bpf/agentcgroup) |

## 要点

- 测量：144 个 SWE-rebench 任务 × 2 模型；git status 只用 13.5 MB，pytest 可冲到 518 MB
- 容器级限额困境：按峰值静态预留安静阶段浪费最多 93%，按平均限额峰值 OOM 会丢状态
- 透明 bash wrapper 拦截每命令建临时子 cgroup；CPU 用 sched_ext（scx_flatcg），内存用 memcg_bpf_ops throttle
- 双向反馈：AGENT_RESOURCE_HINT 声明需求；OOM（exit 137）向 stderr 注入语义反馈
- 要求 Linux 6.12+ 与内核补丁，早期研究原型；arXiv 2602.09345

## 相关链接

- 演示文稿 s24, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
