---
title: TencentCloud/CubeSandbox
description: E2B 兼容的即时、并发、安全、轻量 Agent sandbox 服务，每个 sandbox 使用独立 Guest 内核。
kind: project
slug: cubesandbox
track: 执行沙箱
tags:
  - RustVMM
  - KVM
  - E2B 兼容
  - 快照
  - 跨节点
stars: 13737
created: 2026-04-10
language: Go
license: 自定义 / 见仓库
url: https://github.com/TencentCloud/CubeSandbox
order: 14
updated: 2026-12-27
---

> **赛道**：执行沙箱 ｜ **标签**：RustVMM, KVM, E2B 兼容, 快照, 跨节点

E2B 兼容的即时、并发、安全、轻量 Agent sandbox 服务，每个 sandbox 使用独立 Guest 内核。

## 基本信息

| 字段 | 值 |
| --- | --- |
| 仓库 | [TencentCloud/CubeSandbox](https://github.com/TencentCloud/CubeSandbox) |
| 创建日期 | 2026-04-10 |
| Stars（2026-12-27） | 13737 |
| 语言 | Go |
| License | 自定义 / 见仓库 |

## 要点

- RustVMM + KVM，独立 Guest 内核；单机可扩到多机集群
- Cubestor 存储引擎：本地盘速度 + 跨节点 pause/resume + 快照 + 动态扩容
- JuiceFS COW 后端、K8s 部署与灰度升级、Volume 框架与可观测
- 控制面 CubeOps 与运维分离；调度插件支持 CEL/gRPC

## 相关链接

- [原始资料 README](/kb/agent-os/research/data/TencentCloud_CubeSandbox.md)
- 演示文稿 s15, s18（[research/agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)）
