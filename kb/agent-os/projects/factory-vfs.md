---
title: Factory-AI/vfs
description: SQLite 后端的虚拟文件系统 + CoW 沙箱，可通过 FUSE 或 NFS 挂载；活动会话可封成单个可验证文件，在另一台机器上恢复未提交的工作。
kind: project
slug: factory-vfs
track: Agent 文件系统
tags:
  - SQLite
  - FUSE
  - NFS
  - CoW
  - 会话迁移
stars: 23
created: 2026-05-09
language: Rust
license: ""
url: https://github.com/Factory-AI/vfs
order: 9
updated: 2026-12-27
---

> **赛道**：Agent 文件系统 ｜ **标签**：SQLite, FUSE, NFS, CoW, 会话迁移

SQLite 后端的虚拟文件系统 + CoW 沙箱，可通过 FUSE 或 NFS 挂载；活动会话可封成单个可验证文件，在另一台机器上恢复未提交的工作。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [Factory-AI/vfs](https://github.com/Factory-AI/vfs) |
| 创建日期 | 2026-05-09 |
| Stars（2026-12-27） | 23 |
| 语言 | Rust |

## 要点

- `vfs pack` 导出 delta artifact：保留 staged/unstaged、untracked、scratch 与局部 commit
- `vfs adopt` 在相同 base commit 校验 pin 后恢复，base 不符直接拒绝
- checkpoint 到 S3 兼容存储：chunk 去重 + 不可变 metadata + 每 session 一个 manifest
- 定位是跨机器 teleport 一个正在工作的 Agent，而不是共享分布式文件系统

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/Factory-AI_vfs.md)
- 演示文稿 s9, s13（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
