---
title: smol-machines/smolvm
description: 可嵌入、可移植、可分支的轻量虚拟机，面向本地安全运行 Agent。
kind: project
slug: smolvm
track: 执行沙箱
tags:
  - libkrun
  - branchable
  - OCI 直接 boot
  - 默认断网
stars: 7500
created: 2025-12-18
language: Rust
license: Apache-2.0
url: https://github.com/smol-machines/smolvm
order: 17
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：libkrun, branchable, OCI 直接 boot, 默认断网

可嵌入、可移植、可分支的轻量虚拟机，面向本地安全运行 Agent。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [smol-machines/smolvm](https://github.com/smol-machines/smolvm) |
| 创建日期 | 2025-12-18 |
| Stars（2026-12-27） | 7500 |
| 语言 | Rust |
| License | Apache-2.0 |

## 要点

- libkrun + libkrunfw；KVM / Hypervisor.framework / WHP；OCI 镜像直接 boot，不需要 Docker daemon
- 默认断网、egress 限定命名主机；文件夹、端口、secret、SSH agent 必须显式传入
- branchable 持久环境

## 相关链接

- 演示文稿 s15, s18（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
