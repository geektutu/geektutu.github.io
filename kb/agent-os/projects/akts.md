---
title: mali-kh/akts
description: Agentic Kernel Tail-Call Stitching：LLM Agent 驱动内核策略切换，但 Agent
  永远不写内核代码——它的全部输出只是一个整数索引。
kind: project
slug: akts
track: 内核与可编程调度
tags:
  - bpf_tail_call
  - 策略索引
  - sched_ext
  - 安全约束
stars: null
created: ""
language: ""
license: ""
url: https://github.com/mali-kh/akts
order: 44
updated: 2026-12-27
---

> **赛道**：内核与可编程调度 ｜ **标签**：bpf_tail_call, 策略索引, sched_ext, 安全约束

Agentic Kernel Tail-Call Stitching：LLM Agent 驱动内核策略切换，但 Agent 永远不写内核代码——它的全部输出只是一个整数索引。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [mali-kh/akts](https://github.com/mali-kh/akts) |

## 要点

- 策略库 boot 时一次编译并验证，进 BPF_MAP_TYPE_PROG_ARRAY；dispatcher 用 bpf_tail_call 跳到索引对应策略
- Linux 6.14 切换 920 ns p50；60,217 次调用中非法索引全部 inert
- vLLM workload 上既拿到吞吐策略 97% 的 batch 工作，又匹配延迟策略的 burst 响应
- 不安全动作不可表示；arXiv 2609.12276

## 相关链接

- 演示文稿 s24, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
