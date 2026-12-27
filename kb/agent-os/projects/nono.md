---
title: nolabs-ai/nono
description: Agent runtime 安全工具：zero trust、zero setup、zero latency——无需 root 的单二进制沙箱。
kind: project
slug: nono
track: 执行沙箱
tags:
  - 策略沙箱
  - 单二进制
  - 凭据代理
  - 审计
  - Sigstore
stars: 5627
created: 2026-01-31
language: Rust
license: Apache-2.0
url: https://github.com/nolabs-ai/nono
order: 19
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：策略沙箱, 单二进制, 凭据代理, 审计, Sigstore

Agent runtime 安全工具：zero trust、zero setup、zero latency——无需 root 的单二进制沙箱。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [nolabs-ai/nono](https://github.com/nolabs-ai/nono) |
| 创建日期 | 2026-01-31 |
| Stars（2026-12-27） | 5627 |
| 语言 | Rust |
| License | Apache-2.0 |

## 要点

- 每工具一个临时 sandbox；凭据代理 + phantom token
- 域名与 HTTP method/path 规则；Sigstore 验证来源
- 加密审计与原子回滚
- macOS / Linux / Windows WSL2

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/nolabs-ai_nono.md)
- 演示文稿 s17, s18（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
