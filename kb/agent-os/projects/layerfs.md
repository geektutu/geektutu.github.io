---
title: Ephemeral-AI-Lab/layerfs
description: 把 branch / commit 做成 Agent 可直接挂载的工作区：每个 Agent 挂载完整可写 Workspace，绑定共享已提交历史，不拷贝底座。
kind: project
slug: layerfs
track: Agent 文件系统
tags:
  - branch
  - commit
  - FUSE
  - NFSv3
  - store
  - 基准项目
stars: 3483
created: 2026-08-10
language: Rust
license: MIT
url: https://github.com/Ephemeral-AI-Lab/layerfs
order: 3
updated: 2026-12-27
---

> **赛道**：Agent 文件系统 ｜ **标签**：branch, commit, FUSE, NFSv3, store, 基准项目

把 branch / commit 做成 Agent 可直接挂载的工作区：每个 Agent 挂载完整可写 Workspace，绑定共享已提交历史，不拷贝底座。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [Ephemeral-AI-Lab/layerfs](https://github.com/Ephemeral-AI-Lab/layerfs) |
| 创建日期 | 2026-08-10 |
| Stars（2026-12-27） | 3483 |
| 语言 | Rust |
| License | MIT |

## 要点

- 写入即提交：每次 fs.write/edit/apply 与 workspace.commit 落到 Agent 自己的 Branch；可 branch、rewind、merge
- 存储与计算分离：Store（SQLite 文件或 PostgreSQL）持久，Sandbox 用完即弃；v2 支持 compact、备份 R2/MinIO
- Linux 走 FUSE（/dev/fuse，可选 writeback），macOS 走 loopback NFSv3
- v2.0 提供命名环境与 CPU/内存/pids 限额，同一 call table 暴露 CLI/Node/Py/MCP
- 演示文稿的基准与叙事起点

## 相关链接

- 演示文稿 s3, s13, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
