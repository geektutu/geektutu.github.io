---
title: thustorage/ContextFS
description: AgentVFS：面向 Agent 的可 checkpoint、可分支、内容寻址的 FUSE 文件系统（Context File System）。
kind: project
slug: contextfs
track: Agent 文件系统
tags:
  - FUSE
  - blake3 CAS
  - checkpoint
  - eBPF
  - 跨平台
stars: 48
created: 2026-05-05
language: C++
license: Apache-2.0
url: https://github.com/thustorage/ContextFS
order: 7
updated: 2026-12-27
---

> **赛道**：Agent 文件系统 ｜ **标签**：FUSE, blake3 CAS, checkpoint, eBPF, 跨平台

AgentVFS：面向 Agent 的可 checkpoint、可分支、内容寻址的 FUSE 文件系统（Context File System）。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [thustorage/ContextFS](https://github.com/thustorage/ContextFS) |
| 创建日期 | 2026-05-05 |
| Stars（2026-12-27） | 48 |
| 语言 | C++ |
| License | Apache-2.0 |

## 要点

- Per-Agent 分支视图：N 个 Agent 共用一棵源码树，按 cgroup v2 路由；支持三方合并或显式暴露冲突
- blake3 CAS：对象跨 checkpoint 与分支去重，快照只增指针
- 可插拔遥测：eBPF / fanotify / ptrace / LD_PRELOAD 产出 NDJSON，Wasm 或 Lua 过滤与裁决
- 支持 Linux（libfuse3）、macOS（fuse-t）、Windows（WinFsp）

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/thustorage_ContextFS.md)
- 演示文稿 s9, s13（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
