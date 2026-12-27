---
title: kvcache-ai/Mooncake
description: 以 disaggregated KV cache 为中心的分离式 serving 平台：prefill / decode 分离，KV 池化并跨实例高速搬运。
kind: project
slug: mooncake
track: 推理 OS / KV 存储
tags:
  - disaggregated serving
  - KV pool
  - RDMA
  - Kimi
stars: 7371
created: 2024-06-25
language: C++
license: Apache-2.0
url: https://github.com/kvcache-ai/Mooncake
order: 37
updated: 2026-12-27
---

> **赛道**：推理 OS / KV 存储 ｜ **标签**：disaggregated serving, KV pool, RDMA, Kimi

以 disaggregated KV cache 为中心的分离式 serving 平台：prefill / decode 分离，KV 池化并跨实例高速搬运。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [kvcache-ai/Mooncake](https://github.com/kvcache-ai/Mooncake) |
| 创建日期 | 2024-06-25 |
| Stars（2026-12-27） | 7371 |
| 语言 | C++ |
| License | Apache-2.0 |

## 要点

- Transfer Engine 做 RDMA / TCP 传输；多实例共享 KV pool，按 cache 命中调度
- Kimi（Moonshot AI）的 serving 平台
- 2024 起开源，2026 仍是生产与论文对比的主线系统

## 相关链接

- 演示文稿 s23（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
