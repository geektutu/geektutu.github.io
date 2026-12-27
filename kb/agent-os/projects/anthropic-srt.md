---
title: anthropics/sandbox-runtime
description: 给 Claude Code 等 harness 的 OS 级沙箱封装：在不使用容器或 microVM 的情况下限制任意进程的文件系统与网络。
kind: project
slug: anthropic-srt
track: 执行沙箱
tags:
  - OS 级沙箱
  - bubblewrap
  - sandbox-exec
  - 代理
stars: 8625
created: 2025-10-20
language: TypeScript
license: Apache-2.0
url: https://github.com/anthropics/sandbox-runtime
order: 16
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：OS 级沙箱, bubblewrap, sandbox-exec, 代理

给 Claude Code 等 harness 的 OS 级沙箱封装：在不使用容器或 microVM 的情况下限制任意进程的文件系统与网络。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [anthropics/sandbox-runtime](https://github.com/anthropics/sandbox-runtime) |
| 创建日期 | 2025-10-20 |
| Stars（2026-12-27） | 8625 |
| 语言 | TypeScript |
| License | Apache-2.0 |

## 要点

- Linux 用 bubblewrap、macOS 用 sandbox-exec；网络出站经代理
- npm CLI 包一层进程；轻量、进程级隔离

## 相关链接

- 演示文稿 s17, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
