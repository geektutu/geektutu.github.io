---
title: pullrun/pullrun
description: 自托管 Agent sandbox runtime：任意 OCI 镜像启动为 Firecracker microVM、Linux
  container 或 Apple Silicon VM，MCP 原生、可离线。
kind: project
slug: pullrun
track: 执行沙箱
tags:
  - Firecracker
  - OCI
  - MCP
  - DAG store
  - P2P
stars: 139
created: 2026-06-11
language: Rust
license: Apache-2.0
url: https://github.com/pullrun/pullrun
order: 25
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：Firecracker, OCI, MCP, DAG store, P2P

自托管 Agent sandbox runtime：任意 OCI 镜像启动为 Firecracker microVM、Linux container 或 Apple Silicon VM，MCP 原生、可离线。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [pullrun/pullrun](https://github.com/pullrun/pullrun) |
| 创建日期 | 2026-06-11 |
| Stars（2026-12-27） | 139 |
| 语言 | Rust |
| License | Apache-2.0 |

## 要点

- 四层隔离：per-task microVM、共享 guest 内核的 group sandbox、容器、Apple VM
- Firecracker 冷启 ~500 ms、warm pool ~200 ms、memory snapshot restore ~150 ms；9 并发 fork 142–483 ms
- 内容寻址 DAG store + P2P 镜像同步；reflink 克隆共享镜像块
- MCP 原生 15 工具；ed25519 镜像签名、SBOM/CVSS 门禁、seccomp、只读 rootfs、no_new_privileges

## 相关链接

- 演示文稿 s16, s18, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
