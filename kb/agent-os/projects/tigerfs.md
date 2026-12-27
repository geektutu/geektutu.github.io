---
title: timescale/tigerfs
description: 把 PostgreSQL 变成版本化、事务性的文件系统：每个文件 = PG 行，每次写是 ACID 事务。
kind: project
slug: tigerfs
track: Agent 文件系统
tags:
  - PostgreSQL
  - ACID
  - undo
  - 多 Agent 并发
stars: null
created: ""
language: ""
license: ""
url: https://github.com/timescale/tigerfs
order: 11
updated: 2026-12-27
---

> **赛道**：Agent 文件系统 ｜ **标签**：PostgreSQL, ACID, undo, 多 Agent 并发

把 PostgreSQL 变成版本化、事务性的文件系统：每个文件 = PG 行，每次写是 ACID 事务。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [timescale/tigerfs](https://github.com/timescale/tigerfs) |

## 要点

- file-first 把文件存成 PG 行；data-first 把库表挂成目录，用路径查询
- `.log/`、`.savepoint/`、`.undo/` 一键回滚单个 op、整段 session 或 savepoint；可按 user 过滤，undo 本身也可 undo
- 多个 Agent / 人共享同一状态，无需 pull/push/merge
- FUSE / NFS / WinFsp；MIT

## 相关链接

- 演示文稿 s11, s13, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
