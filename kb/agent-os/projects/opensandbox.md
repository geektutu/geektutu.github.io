---
title: opensandbox-group/OpenSandbox
description: 自托管的 Agent sandbox runtime：从 Docker 起步、同一 API 扩到 K8s，支持多级隔离。
kind: project
slug: opensandbox
track: 执行沙箱
tags:
  - Firecracker
  - OverlayBD
  - K8s
  - gVisor
  - Kata
  - MCP
stars: 18640
created: 2025-12-17
language: Go
license: Apache-2.0
url: https://github.com/opensandbox-group/OpenSandbox
order: 13
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：Firecracker, OverlayBD, K8s, gVisor, Kata, MCP

自托管的 Agent sandbox runtime：从 Docker 起步、同一 API 扩到 K8s，支持多级隔离。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [opensandbox-group/OpenSandbox](https://github.com/opensandbox-group/OpenSandbox) |
| 创建日期 | 2025-12-17 |
| Stars（2026-12-27） | 18640 |
| 语言 | Go |
| License | Apache-2.0 |

## 要点

- Fast Sandbox 用 Firecracker + OverlayBD：65.3 ms P50 create（串行）/ 70.9 ms（16 并发）
- 每 Fastlet 800 并发 microVM，PSS ~10.2 MiB
- 多级隔离 runc / gVisor / Kata / PeerPods；egress 策略、Credential Vault、warm pool
- SDK：Python / Java / TS / C# / Go + osb CLI + MCP

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/opensandbox-group_OpenSandbox.md)
- 演示文稿 s2, s15, s18（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
