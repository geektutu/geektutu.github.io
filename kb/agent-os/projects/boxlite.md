---
title: boxlite-ai/boxlite
description: 可嵌入、无需 daemon / root 的硬件隔离 microVM 库，可运行任意 OCI 镜像并跨轮次持久化。
kind: project
slug: boxlite
track: 执行沙箱
tags:
  - microVM
  - 库级
  - OCI
  - QCOW2
  - 可嵌入
stars: 2798
created: 2025-12-07
language: TypeScript
license: Apache-2.0
url: https://github.com/boxlite-ai/boxlite
order: 21
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：microVM, 库级, OCI, QCOW2, 可嵌入

可嵌入、无需 daemon / root 的硬件隔离 microVM 库，可运行任意 OCI 镜像并跨轮次持久化。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [boxlite-ai/boxlite](https://github.com/boxlite-ai/boxlite) |
| 创建日期 | 2025-12-07 |
| Stars（2026-12-27） | 2798 |
| 语言 | TypeScript |
| License | Apache-2.0 |

## 要点

- 每个 Box 独立内核（KVM / Hypervisor.framework）；per-box QCOW2 盘 + CoW
- 可 clone、导出/导入 .boxlite
- async exec、PTY、timeout、env；egress allowlist `allow_net`；secret 在宿主 proxy 注入
- Python / Node / Go / Rust / C SDK、CLI、可选 REST server

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/boxlite-ai_boxlite.md)
- 演示文稿 s15, s18（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
