---
title: agiresearch/AIOS
description: 最早的 Agent OS 之一：把 LLM 当作 OS “大脑”，将调度、上下文、内存、存储、工具、访问控制从 Agent 应用剥离为内核服务。
kind: project
slug: aios
track: Agent OS / 推理 OS
tags:
  - Agent OS
  - syscall
  - 调度
  - 上下文管理
  - COLM 2025
stars: 6654
created: 2024-01-15
language: Python
license: 自定义 / 见仓库
url: https://github.com/agiresearch/AIOS
order: 41
updated: 2026-12-27
---

> **赛道**：Agent OS / 推理 OS ｜ **标签**：Agent OS, syscall, 调度, 上下文管理, COLM 2025

最早的 Agent OS 之一：把 LLM 当作 OS “大脑”，将调度、上下文、内存、存储、工具、访问控制从 Agent 应用剥离为内核服务。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [agiresearch/AIOS](https://github.com/agiresearch/AIOS) |
| 创建日期 | 2024-01-15 |
| Stars（2026-12-27） | 6654 |
| 语言 | Python |
| License | 自定义 / 见仓库 |

## 要点

- AIOS Kernel 像 syscall 一样服务：LLM Core 类似 CPU，FIFO/RR 调度器
- context manager 做快照与恢复；memory manager 做 LRU-K 换出；storage manager 管持久状态与回滚
- tool manager 统一工具，access manager 做权限；Cerebrum SDK、LiteCUA（“电脑”做成 MCP server）
- COLM 2025；6 类内核模块

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/agiresearch_AIOS.md)
- 演示文稿 s22, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
