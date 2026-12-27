---
title: superradcompany/microsandbox
description: Local-first microVM runtime：不可信 workload 跑在本地或自有云，每个都是独立 microVM。
kind: project
slug: microsandbox
track: 执行沙箱
tags:
  - libkrun
  - local-first
  - fork
  - snapshot
  - MCP
stars: 9607
created: 2024-10-03
language: Rust
license: Apache-2.0
url: https://github.com/superradcompany/microsandbox
order: 15
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：libkrun, local-first, fork, snapshot, MCP

Local-first microVM runtime：不可信 workload 跑在本地或自有云，每个都是独立 microVM。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [superradcompany/microsandbox](https://github.com/superradcompany/microsandbox) |
| 创建日期 | 2024-10-03 |
| Stars（2026-12-27） | 9607 |
| 语言 | Rust |
| License | Apache-2.0 |

## 要点

- libkrun 驱动，支持 macOS / Linux / Windows；M1 上平均 guest boot <100 ms
- 运行中的 sandbox 可 fork、snapshot / restore
- msb CLI；TS / Rust / Python / Go / Ruby SDK；MCP server；Agent Skills 让 Agent 自己创建 sandbox
- “Every agent deserves its own machine.”

## 相关链接

- 演示文稿 s15, s18（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
