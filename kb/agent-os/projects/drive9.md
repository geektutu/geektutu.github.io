---
title: mem9-ai/drive9
description: 服务端 workspace kernel：工作区可从任意 sandbox
  挂载、fork、checkpoint、回滚、提交——“Sandboxes are disposable. Workspaces should not
  be.”
kind: project
slug: drive9
track: Agent 文件系统
tags:
  - 远端权威
  - FUSE
  - branch
  - handoff token
  - MCP
stars: 132
created: 2026-03-25
language: Go
license: Apache-2.0
url: https://github.com/mem9-ai/drive9
order: 6
updated: 2026-12-27
---

> **赛道**：Agent 文件系统 ｜ **标签**：远端权威, FUSE, branch, handoff token, MCP

服务端 workspace kernel：工作区可从任意 sandbox 挂载、fork、checkpoint、回滚、提交——“Sandboxes are disposable. Workspaces should not be.”

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [mem9-ai/drive9](https://github.com/mem9-ai/drive9) |
| 创建日期 | 2026-03-25 |
| Stars（2026-12-27） | 132 |
| 语言 | Go |
| License | Apache-2.0 |

## 要点

- multi-mount FUSE、LayerFS 风格 isolated branching
- scoped handoff token 与 remote exec
- 本地盘跑进程、Git 存最终结果，Drive9 存日志、产物、未提交修改等中间工作状态
- fork 并行尝试、回滚、服务端冲突检测
- 提供 stdio MCP

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/mem9-ai_drive9.md)
- 演示文稿 s10, s13（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
