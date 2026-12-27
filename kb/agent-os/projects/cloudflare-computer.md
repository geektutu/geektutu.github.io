---
title: cloudflare/computer
description: “Give your agent a computer.” Durable Object 持有权威 SQLite
  VFS；workspace.fs 类似 node:fs/promises，所有操作被 gate、审计、可观察。
kind: project
slug: cloudflare-computer
track: Agent 文件系统
tags:
  - Durable Object
  - SQLite VFS
  - FUSE
  - Worker
  - 容器
stars: 10042
created: 2026-06-05
language: TypeScript
license: MIT
url: https://github.com/cloudflare/computer
order: 0
updated: 2026-12-27
---

> **赛道**：Agent 文件系统 ｜ **标签**：Durable Object, SQLite VFS, FUSE, Worker, 容器

“Give your agent a computer.” Durable Object 持有权威 SQLite VFS；workspace.fs 类似 node:fs/promises，所有操作被 gate、审计、可观察。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [cloudflare/computer](https://github.com/cloudflare/computer) |
| 创建日期 | 2026-06-05 |
| Stars（2026-12-27） | 10042 |
| 语言 | TypeScript |
| License | MIT |

## 要点

- 三个执行后端：Dynamic Worker shell（just-bash）、隔离 JS Worker、Linux 容器（computerd）
- 容器里 computerd 用 FUSE 挂 /workspace，本地 VFS 在命令前后经 capnweb RPC 与 DO 同步
- 无 /dev/fuse 时回退 userspace shim
- 2026-08-03 发布

## 相关链接

- 演示文稿 s10, s13, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
