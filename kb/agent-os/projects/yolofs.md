---
title: YoloFS/YoloFS
description: 叠在 ext4/xfs/btrfs 上的 Linux 栈式内核文件系统：staging 变更、逐命令快照（travel）、渐进路径权限。
kind: project
slug: yolofs
track: Agent 文件系统
tags:
  - 内核模块
  - stackable FS
  - staging
  - SOSP'26
  - 权限
stars: 34
created: 2026-02-12
language: Rust
license: GPL-2.0
url: https://github.com/YoloFS/YoloFS
order: 8
updated: 2026-12-27
---

> **赛道**：Agent 文件系统 ｜ **标签**：内核模块, stackable FS, staging, SOSP'26, 权限

叠在 ext4/xfs/btrfs 上的 Linux 栈式内核文件系统：staging 变更、逐命令快照（travel）、渐进路径权限。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [YoloFS/YoloFS](https://github.com/YoloFS/YoloFS) |
| 创建日期 | 2026-02-12 |
| Stars（2026-12-27） | 34 |
| 语言 | Rust |
| License | GPL-2.0 |

## 要点

- Staging：修改先进入独立 staging 区，`yolo review` 后 commit / abort，不拷贝未改数据
- Travel：每条命令后自动快照，可回到任意历史状态自纠
- Progressive permission：路径级 allow/deny/ask，运行中逐步细化
- 论文自报：290 起公开误用中 40% 不可恢复；11 个隐藏破坏任务中 8 个被 Agent 自纠；提示 0.9→0.4 次/任务
- SOSP'26；非 FUSE，零拷贝数据路径

## 相关链接

- 演示文稿 s11, s13, s25, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
