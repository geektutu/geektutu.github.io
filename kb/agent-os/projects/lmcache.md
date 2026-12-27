---
title: LMCache/LMCache
description: 把 KV cache 从 GPU 中解放出来：在 vLLM、SGLang 等引擎中做 KV 的存储、复用、共享与 offload 层。
kind: project
slug: lmcache
track: 推理 OS / KV 存储
tags:
  - KV cache
  - offload
  - 3FS
  - vLLM
  - SGLang
stars: 12706
created: 2024-05-28
language: Python
license: Apache-2.0
url: https://github.com/LMCache/LMCache
order: 36
updated: 2026-12-27
---

> **赛道**：推理 OS / KV 存储 ｜ **标签**：KV cache, offload, 3FS, vLLM, SGLang

把 KV cache 从 GPU 中解放出来：在 vLLM、SGLang 等引擎中做 KV 的存储、复用、共享与 offload 层。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [LMCache/LMCache](https://github.com/LMCache/LMCache) |
| 创建日期 | 2024-05-28 |
| Stars（2026-12-27） | 12706 |
| 语言 | Python |
| License | Apache-2.0 |

## 要点

- 可插拔存储后端：本地 CPU/磁盘、远端 3FS（USRBIO）、对象存储、fs:// 等
- 把 KV chunk 直接送进下一次 prefill
- 与 vLLM 分层 offloading、llm-d FS connector 共同演化成 KV cache 的 L2/L3 缓存层

## 相关链接

- 演示文稿 s23, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
