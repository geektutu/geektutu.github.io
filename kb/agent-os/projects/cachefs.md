---
title: aliyun/cachefs
description: 去中心化只读分布式缓存文件系统：把已有目录（NFS、对象存储、本地目录）只读 FUSE 挂载，并在所有节点的内存/磁盘按块缓存模型权重。
kind: project
slug: cachefs
track: 推理 OS / KV 存储
tags:
  - FUSE
  - 只读分布式缓存
  - ATC'26
  - 权重缓存
  - gossip
stars: null
created: ""
language: ""
license: ""
url: https://github.com/aliyun/cachefs
order: 39
updated: 2026-12-27
---

> **赛道**：推理 OS / KV 存储 ｜ **标签**：FUSE, 只读分布式缓存, ATC'26, 权重缓存, gossip

去中心化只读分布式缓存文件系统：把已有目录（NFS、对象存储、本地目录）只读 FUSE 挂载，并在所有节点的内存/磁盘按块缓存模型权重。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [aliyun/cachefs](https://github.com/aliyun/cachefs) |

## 要点

- FUSE read-only；复用 JuiceFS 架构、为只读重写
- 无中心 metadata / coordinator；serf gossip 发现节点与块；命中顺序 local → peer → source，回源时缓存
- vLLM / SGLang 用 POSIX，延迟敏感走 native SDK
- ATC'26；2026-11-09 创建

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/cachefs.md)
- 演示文稿 s23, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
