---
title: lightseekorg/tokenspeed
description: 面向 agentic workload 的高速 LLM 推理引擎，强调 TensorRT-LLM 级性能与 vLLM 级易用性。
kind: project
slug: tokenspeed
track: 推理 OS
tags:
  - serving engine
  - C++ FSM
  - kernel registry
  - Blackwell
stars: 3144
created: 2026-05-06
language: Python
license: MIT
url: https://github.com/lightseekorg/tokenspeed
order: 32
updated: 2026-12-27
---

> **赛道**：推理 OS ｜ **标签**：serving engine, C++ FSM, kernel registry, Blackwell

面向 agentic workload 的高速 LLM 推理引擎，强调 TensorRT-LLM 级性能与 vLLM 级易用性。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [lightseekorg/tokenspeed](https://github.com/lightseekorg/tokenspeed) |
| 创建日期 | 2026-05-06 |
| Stars（2026-12-27） | 3144 |
| 语言 | Python |
| License | MIT |

## 要点

- C++ 控制面 FSM + Python 执行面：请求生命周期、KV cache 所有权与 overlap timing 编码成状态机
- Kernel 是一等模块：可移植公共 API + 中央 registry；Blackwell 上最快的 MLA 实现之一
- Rust 入口经 SMG/Dynamo 用 msgpack 驱动，请求路径无 Python
- 2026-11 自报 Kimi K3 on GB300 NVL72 达 331 output tok/s/GPU

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/lightseekorg_tokenspeed.md)
- 演示文稿 s22, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
