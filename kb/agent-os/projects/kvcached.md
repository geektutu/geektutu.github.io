---
title: ovg-project/kvcached
description: 把 OS“回收空闲内存”的思路搬到 GPU：弹性 KV cache，让多个 LLM 统一做空间与时间共享（论文 Prism，OSDI'26）。
kind: project
slug: kvcached
track: 推理 OS / KV 存储
tags:
  - KV cache
  - GPU 内存 ballooning
  - OSDI'26
  - Prism
stars: 2009
created: 2025-05-27
language: Python
license: Apache-2.0
url: https://github.com/ovg-project/kvcached
order: 38
updated: 2026-12-27
---

> **赛道**：推理 OS / KV 存储 ｜ **标签**：KV cache, GPU 内存 ballooning, OSDI'26, Prism

把 OS“回收空闲内存”的思路搬到 GPU：弹性 KV cache，让多个 LLM 统一做空间与时间共享（论文 Prism，OSDI'26）。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [ovg-project/kvcached](https://github.com/ovg-project/kvcached) |
| 创建日期 | 2025-05-27 |
| Stars（2026-12-27） | 2009 |
| 语言 | Python |
| License | Apache-2.0 |

## 要点

- 按模型实际需求分配弹性 KV cache，空闲页回收给其他模型
- 论文称部署在 10K+ GPU；Prism 用 bursty-group 生产 trace 解释哪些模型常同时活跃
- 无需为每个模型预留最大 KV 空间

## 相关链接

- 演示文稿 s23, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
