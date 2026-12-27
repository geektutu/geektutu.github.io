---
title: deeplethe/sandstorm
description: 在廉价机器上运行数千 Agent 沙箱：把空闲 sandbox 暂停、快照到盘，请求到来再快速恢复。
kind: project
slug: sandstorm
track: 执行沙箱
tags:
  - 密度
  - gVisor
  - Firecracker
  - freeze/snapshot
  - wake-on-traffic
stars: 5975
created: 2026-05-11
language: Rust
license: Apache-2.0
url: https://github.com/deeplethe/sandstorm
order: 18
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：密度, gVisor, Firecracker, freeze/snapshot, wake-on-traffic

在廉价机器上运行数千 Agent 沙箱：把空闲 sandbox 暂停、快照到盘，请求到来再快速恢复。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [deeplethe/sandstorm](https://github.com/deeplethe/sandstorm) |
| 创建日期 | 2026-05-11 |
| Stars（2026-12-27） | 5975 |
| 语言 | Rust |
| License | Apache-2.0 |

## 要点

- 四级生命周期：hot → frozen（冷页进 zswap，~0.1 s 回 hot）→ snapshot（~0.2 s）→ detached
- wake from frozen 100 ms（gVisor）/ 165 ms（Firecracker）；从盘恢复 130–720 ms
- 后端 gVisor 与 Firecracker；单二进制 sandstormd 兼任 master、node 与 web console
- master 用 SQLite 存期望状态；网关 wake-on-traffic

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/deeplethe_sandstorm.md)
- 演示文稿 s16, s18（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
