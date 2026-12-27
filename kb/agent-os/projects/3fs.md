---
title: deepseek-ai/3FS
description: 为 AI 训练与推理设计的高性能分布式文件系统；vnext 的 KVCache client 直接走 chunk API，KV cache 下沉为文件系统层。
kind: project
slug: 3fs
track: 推理 OS / KV 存储
tags:
  - 分布式 FS
  - KV cache
  - USRBIO
  - FUSE
  - 生产
stars: null
created: ""
language: ""
license: ""
url: https://github.com/deepseek-ai/3FS
order: 40
updated: 2026-12-27
---

> **赛道**：推理 OS / KV 存储 ｜ **标签**：分布式 FS, KV cache, USRBIO, FUSE, 生产

为 AI 训练与推理设计的高性能分布式文件系统；vnext 的 KVCache client 直接走 chunk API，KV cache 下沉为文件系统层。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [deepseek-ai/3FS](https://github.com/deepseek-ai/3FS) |

## 要点

- 生产 300 节点存约 100 PiB KV；日均读 6.3 TiB/s（峰值 10.8），写 530 GiB/s；中位读 14.7 ms
- 命中率 ~95.0%（V4-Flash）/ 97.6%（V4-Pro）；TTL ≥ 2.7 天（API）、7.7 天（chatbot）
- LMCache 有 USRBIO 后端

## 相关链接

- 演示文稿 s23, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
