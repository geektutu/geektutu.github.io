---
title: multikernel/branchfs
description: 给 Agent 的每条探索线一个分支：Fork, Explore, Commit（arXiv
  2602.08199）的参考实现，将分支做成 OS 原语，FUSE 只是文件系统侧。
kind: project
slug: branchfs
track: Agent 文件系统
tags:
  - FUSE
  - CoW
  - branch
  - first-commit-wins
  - 论文
stars: null
created: ""
language: ""
license: ""
url: https://github.com/multikernel/branchfs
order: 10
updated: 2026-12-27
---

> **赛道**：Agent 文件系统 ｜ **标签**：FUSE, CoW, branch, first-commit-wins, 论文

给 Agent 的每条探索线一个分支：Fork, Explore, Commit（arXiv 2602.08199）的参考实现，将分支做成 OS 原语，FUSE 只是文件系统侧。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [multikernel/branchfs](https://github.com/multikernel/branchfs) |

## 要点

- 每分支 CoW delta，首次写才复制整个文件；未改文件透传 base 或祖先分支
- O(1) 创建、原子 commit 到父分支、first-commit-wins 自动作废兄弟分支、零成本 abort
- /mnt/work/@feature-a 直接访问任一分支；支持嵌套分支
- 约 4,400 行 Rust，无 root，跑在任何 POSIX 文件系统上；MIT / Apache-2.0

## 相关链接

- 演示文稿 s9, s13, s25（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
