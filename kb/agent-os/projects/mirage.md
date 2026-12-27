---
title: strukto-ai/mirage
description: 为 AI Agent 提供虚拟终端与虚拟文件系统：把 shell、文件系统、CLI 与“机器”虚拟化，Agent 只看到一个 shell 与一个根目录。
kind: project
slug: mirage
track: Agent 文件系统
tags:
  - 虚拟终端
  - 工具层命名空间
  - 虚拟 CLI
  - VFS-Bench
stars: 4080
created: 2026-05-06
language: TypeScript
license: Apache-2.0
url: https://github.com/strukto-ai/mirage
order: 1
updated: 2026-12-27
---

> **赛道**：Agent 文件系统 ｜ **标签**：虚拟终端, 工具层命名空间, 虚拟 CLI, VFS-Bench

为 AI Agent 提供虚拟终端与虚拟文件系统：把 shell、文件系统、CLI 与“机器”虚拟化，Agent 只看到一个 shell 与一个根目录。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [strukto-ai/mirage](https://github.com/strukto-ai/mirage) |
| 创建日期 | 2026-05-06 |
| Stars（2026-12-27） | 4080 |
| 语言 | TypeScript |
| License | Apache-2.0 |

## 要点

- 把 S3、Google Drive、Slack、Gmail、GitHub、数据库等约 50 种服务适配成目录
- 工具以 CLI 命令形式出现（man / which 可见），profile 决定可见路径与命令权限
- 计算可路由到进程内 Monty 或 E2B sandbox；状态可放 RAM / 磁盘 / Redis / S3
- 每条命令有记录，可导出 OpenTelemetry trace
- VFS-Bench：9 个 Agent benchmark 完全通过 Mirage 虚拟终端运行；Cooperation Bench 初步实验显示 MCP→虚拟 CLI 使单任务成本降 18–56%

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/strukto-ai_mirage.md)
- 演示文稿 s8, s13（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
