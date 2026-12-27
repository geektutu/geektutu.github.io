---
title: yunwei37/modelos
description: 裸机 LLM 推理/训练操作系统：启动即服务模型；没有进程、没有用户态、没有文件系统，只管理模型。
kind: project
slug: modelos
track: 推理 OS
tags:
  - bare-metal OS
  - ring 0
  - Model Image
  - Step 调度
  - 论文
stars: 116
created: 2026-10-31
language: Python
license: MIT
url: https://github.com/yunwei37/modelos
order: 34
updated: 2026-12-27
---

> **赛道**：推理 OS ｜ **标签**：bare-metal OS, ring 0, Model Image, Step 调度, 论文

裸机 LLM 推理/训练操作系统：启动即服务模型；没有进程、没有用户态、没有文件系统，只管理模型。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [yunwei37/modelos](https://github.com/yunwei37/modelos) |
| 创建日期 | 2026-10-31 |
| Stars（2026-12-27） | 116 |
| 语言 | Python |
| License | MIT |

## 要点

- Model Image / Model Instance 替代进程；带类型 Model Object（权重、KV cache、专家、GPU program）替代页；Step 替代调度单元
- ring 0 直驱 GPU，不经过 CUDA runtime；GPU kernel 复用 cuBLAS/Strata/SGLang 等生产二进制
- 一个 CPU core 完成收包→tokenize→batching 控制面
- 论文 arXiv:2612.35986 自报：短请求 2.4×、稀疏专家 decode 1.75×、上下文 3.05×、冷启动最高 73.4×、park-wake 12.5×
- 原型 RTX 5090 32 GB；仓库 status 承认长请求与大规模多模型仍不稳定

## 相关链接

- 演示文稿 s20, s27（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
