---
title: Generated-Computers/GCPU
description: 面向 AI 生成代码的安全快速计算机：把模型、Agent 与沙箱放进同一块 GPU，代码与记忆不离开 GPU。
kind: project
slug: gcpu
track: 推理 OS
tags:
  - GPU OS
  - CUDA graph
  - GPU 文件系统
  - 保密执行
stars: 369
created: 2026-12-09
language: Python
license: Apache-2.0
url: https://github.com/Generated-Computers/GCPU
order: 33
updated: 2026-12-27
---

> **赛道**：推理 OS ｜ **标签**：GPU OS, CUDA graph, GPU 文件系统, 保密执行

面向 AI 生成代码的安全快速计算机：把模型、Agent 与沙箱放进同一块 GPU，代码与记忆不离开 GPU。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [Generated-Computers/GCPU](https://github.com/Generated-Computers/GCPU) |
| 创建日期 | 2026-12-09 |
| Stars（2026-12-27） | 369 |
| 语言 | Python |
| License | Apache-2.0 |

## 要点

- 一次 CUDA graph 永不结束：调度 kernel → Think（vLLM kernel）→ Act（agentd 读 tool call、策略检查、执行）→ Resume
- 把调度器、文件系统、shell 搬进 GPU：GPU 线程上跑 bash/git/python3/sqlite3，CoW fork ~15 µs
- 工具调用直接从模型 token ID 读出，文件/网页文本无法伪造工具调用
- 加密模式下 prompt/文件/代码只在 GPU 内存解密，宿主只见密文
- 自报：16 用户首 token 80 ms vs vLLM 193 ms；1000 隔离工具 turn 0.72 s vs bwrap 94 s；依赖 NVIDIA GPU + CUDA 12.8 + Linux x86-64

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/Generated-Computers_GCPU.md)
- 演示文稿 s21, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
