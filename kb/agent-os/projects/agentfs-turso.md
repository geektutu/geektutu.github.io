---
title: tursodatabase/agentfs
description: 一个 SQLite 文件装下 FS + KV + tool-call 审计：AgentFS 把 Agent 的整个文件系统保存在单个 SQLite 文件中。
kind: project
slug: agentfs-turso
track: Agent 文件系统
tags:
  - SQLite
  - FUSE
  - NFS
  - SDK
  - 审计
stars: 3563
created: 2025-10-24
language: Rust
license: ""
url: https://github.com/tursodatabase/agentfs
order: 2
updated: 2026-12-27
---

> **赛道**：Agent 文件系统 ｜ **标签**：SQLite, FUSE, NFS, SDK, 审计

一个 SQLite 文件装下 FS + KV + tool-call 审计：AgentFS 把 Agent 的整个文件系统保存在单个 SQLite 文件中。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [tursodatabase/agentfs](https://github.com/tursodatabase/agentfs) |
| 创建日期 | 2025-10-24 |
| Stars（2026-12-27） | 3563 |
| 语言 | Rust |

## 要点

- 每个文件、每段状态、每次工具调用都可 SQL 查询、快照、带走
- `agentfs mount`：Linux FUSE / macOS NFS 挂成 POSIX；`agentfs run`：宿主 FS 只读 base + SQLite delta 的 CoW overlay，删除用 whiteout
- Linux user namespace / macOS sandbox-exec；TS/Py/Rust SDK；可选同步 Turso Cloud（S3 后端）
- 最简单：一个可查询、可带走的 .db

## 相关链接

- 演示文稿 s11, s13, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
