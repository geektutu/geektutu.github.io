---
title: jitllm/jitllm
description: “An operating system for LLM inference”：一个二进制放到机器上即可跑模型，按硬件生成 kernel、调度放置与管理内存。
kind: project
slug: jitllm
track: 推理 OS
tags:
  - JIT kernel
  - placement
  - paging
  - OpenAI 兼容
stars: 64
created: 2026-09-08
language: Go
license: Apache-2.0
url: https://github.com/jitllm/jitllm
order: 35
updated: 2026-12-27
---

> **赛道**：推理 OS ｜ **标签**：JIT kernel, placement, paging, OpenAI 兼容

“An operating system for LLM inference”：一个二进制放到机器上即可跑模型，按硬件生成 kernel、调度放置与管理内存。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [jitllm/jitllm](https://github.com/jitllm/jitllm) |
| 创建日期 | 2026-09-08 |
| Stars（2026-12-27） | 64 |
| 语言 | Go |
| License | Apache-2.0 |

## 要点

- 加载时按模型形状与权重量化生成 x86-64 / ARM64 / PTX / SPIR-V / MSL kernel，并测量调优 tile、worker、split
- block 可跑在 CPU 或任意 GPU、可跨多卡；placement 可按 token 改变并带 KV 状态迁移
- 大于内存的模型从磁盘按 layer 分页；兼容 OpenAI / Anthropic API
- Server / CLI / Desktop / TUI / 可嵌入

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/jitllm_jitllm.md)
- 演示文稿 s22, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
