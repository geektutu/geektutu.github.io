---
title: kubernetes-sigs/agent-sandbox
description: Kubernetes 原生 Sandbox 原语：把“有状态 Pod”做成 CRD + controller。
kind: project
slug: k8s-agent-sandbox
track: 执行沙箱
tags:
  - Kubernetes
  - CRD
  - WarmPool
  - gVisor
  - Kata
stars: 5014
created: 2025-08-12
language: Go
license: Apache-2.0
url: https://github.com/kubernetes-sigs/agent-sandbox
order: 20
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：Kubernetes, CRD, WarmPool, gVisor, Kata

Kubernetes 原生 Sandbox 原语：把“有状态 Pod”做成 CRD + controller。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [kubernetes-sigs/agent-sandbox](https://github.com/kubernetes-sigs/agent-sandbox) |
| 创建日期 | 2025-08-12 |
| Stars（2026-12-27） | 5014 |
| 语言 | Go |
| License | Apache-2.0 |

## 要点

- Sandbox / SandboxTemplate / SandboxClaim / SandboxWarmPool
- 隔离交给 RuntimeClass（gVisor / Kata），提供稳定 hostname 与网络身份
- v1.0.x 于 2026 发布；适合已有 K8s 平台的团队

## 相关链接

- 演示文稿 s17, s18（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
