---
title: cloudflare/artifact-fs
description: 把任意大型 git 仓库几乎立刻挂成只读工作树，文件内容按需 hydrate，而不是等待完整 clone。
kind: project
slug: artifact-fs
track: Agent 文件系统
tags:
  - Git
  - FUSE
  - 按需 hydrate
  - 只读
stars: 1262
created: 2026-03-29
language: Go
license: Apache-2.0
url: https://github.com/cloudflare/artifact-fs
order: 4
updated: 2026-12-27
---

> **赛道**：Agent 文件系统 ｜ **标签**：Git, FUSE, 按需 hydrate, 只读

把任意大型 git 仓库几乎立刻挂成只读工作树，文件内容按需 hydrate，而不是等待完整 clone。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [cloudflare/artifact-fs](https://github.com/cloudflare/artifact-fs) |
| 创建日期 | 2026-03-29 |
| Stars（2026-12-27） | 1262 |
| 语言 | Go |
| License | Apache-2.0 |

## 要点

- OS 先看到整棵树，后台优先拉 manifest、依赖清单与源码，再拉大 blob
- Cloudflare Artifacts 的一部分，服务于 Agent 工具链、sandbox、CI/CD
- 为短命环境设计：启动时间关键时避免全量 clone 成本

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/cloudflare_artifact-fs.md)
- 演示文稿 s10, s13（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
