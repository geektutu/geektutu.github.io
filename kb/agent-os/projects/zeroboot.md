---
title: zerobootdev/zeroboot
description: 通过 copy-on-write forking 实现亚毫秒级 VM 沙箱。
kind: project
slug: zeroboot
track: 执行沙箱
tags:
  - Firecracker
  - CoW fork
  - 亚毫秒
  - 快照
stars: 2501
created: 2026-03-15
language: Rust
license: Apache-2.0
url: https://github.com/zerobootdev/zeroboot
order: 24
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：Firecracker, CoW fork, 亚毫秒, 快照

通过 copy-on-write forking 实现亚毫秒级 VM 沙箱。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [zerobootdev/zeroboot](https://github.com/zerobootdev/zeroboot) |
| 创建日期 | 2026-03-15 |
| Stars（2026-12-27） | 2501 |
| 语言 | Rust |
| License | Apache-2.0 |

## 要点

- 模板快照内存用 mmap(MAP_PRIVATE) 做 CoW 共享，再恢复 CPU 状态得到全新 KVM VM
- spawn p50 0.79 ms / p99 1.74 ms；每 sandbox ~265 KB 内存；1000 并发 fork 815 ms
- fork+exec Python ~8 ms（自测对比 E2B ~150 ms、microsandbox ~200 ms、Daytona ~27 ms）
- HTTP API /v1/exec 与 Python/TS SDK

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/zerobootdev_zeroboot.md)
- 演示文稿 s2, s16, s18（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
