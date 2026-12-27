---
title: 赛道三：推理 OS 与 KV 存储
description: ModelOS、GCPU、其它流派、KV cache 下沉为文件系统层
kind: topic
slug: inference-os
track: 推理 OS / KV 存储
order: 47
updated: 2026-12-27
---

> 从“在 Linux 上跑推理框架”，到“为推理造一个 OS”：ring 0 直接驱动 GPU、模型对象替代页、Step 替代进程、KV cache 成为可换出的存储层。
> 演示文稿对应：Section C（`s19`–`s24`）。

## 分层地图

| 层次 | 代表项目 |
| --- | --- |
| Bare-metal OS | [ModelOS](/kb/agent-os/projects/modelos/)、[GCPU](/kb/agent-os/projects/gcpu/)、[jitllm](/kb/agent-os/projects/jitllm/) |
| Agent OS | [AIOS](/kb/agent-os/projects/aios/)、OpenInfer |
| Serving 引擎 | [TokenSpeed](/kb/agent-os/projects/tokenspeed/) |
| KV / 权重存储 | [LMCache](/kb/agent-os/projects/lmcache/)、[3FS](/kb/agent-os/projects/3fs/)、[CacheFS](/kb/agent-os/projects/cachefs/)、[kvcached](/kb/agent-os/projects/kvcached/)、[Mooncake](/kb/agent-os/projects/mooncake/) |

标志数字（论文/项目自报）：ModelOS 短请求 2.4× vs SGLang；冷启动最高 73.4×；decode 阶段 GPU math unit 仅 6–11% 忙；3FS 生产约 100 PiB KV cache。

## ModelOS：没有进程的 OS
见 [modelos.md](/kb/agent-os/projects/modelos/)。裸机 Rust OS，启动即服务模型：
- 抽象：Model Image / Instance 替代进程；Model Object 替代页；Step 替代调度单元。
- ring 0 直驱 GPU，不经过 CUDA runtime；一个 CPU core 跑完控制面。
- 论文 arXiv:2612.35986 自报短请求 2.4×、稀疏专家 decode 1.75×、上下文 3.05×、冷启动最高 73.4×、park-wake 12.5×；原型 RTX 5090。
- 仓库 status 坦承长请求与大规模多模型仍不稳定——注意 headline 的时效与负载。

## GCPU：整台电脑跑在 GPU 里
见 [gcpu.md](/kb/agent-os/projects/gcpu/)。模型、Agent 与沙箱共享一块 GPU，代码与记忆不离开 GPU：
- 一次 CUDA graph 永不结束：Schedule → Think → Act → Resume。
- GPU 线程上的 shell（bash/git/python3/sqlite3）与内存文件系统，CoW fork ~15 µs。
- 工具调用直接由模型 token ID 读出，文本无法伪造工具调用；加密模式宿主只见密文。
- 自报：首 token 80 ms vs vLLM 193 ms；1000 工具 turn 0.72 s vs bwrap 94 s；代价是 p95 间隔变差、强依赖 NVIDIA + CUDA 12.8 + Linux x86-64。

## 其它流派

### jitllm
见 [jitllm.md](/kb/agent-os/projects/jitllm/)。按模型形状与量化在加载时 JIT 生成 CPU/GPU kernel（x86-64/ARM64/PTX/SPIR-V/MSL），block 可 CPU⇄GPU 迁移、按 layer 分页，兼容 OpenAI/Anthropic API。

### OpenInfer（arXiv 2611.08720，position paper）
“The GPU Needs an Operating System.” 把 GPU 拆成 SM 时间、tensor core、HBM 带宽、L2、链路、功耗分别定价与调度；常驻 kernel 跑整个模型；微秒级借出/收回空闲 SM/内存。观测 decode 时 math unit 仅 6–11% 忙；共享后台工作 decode slow-down <2%。

### AIOS
见 [aios.md](/kb/agent-os/projects/aios/)。最早把 LLM 当 OS “大脑”的 Agent OS：AIOS Kernel 提供调度、上下文、内存、存储、工具、访问控制，LLM Core 像 CPU，Agent 通过 syscall 排队；COLM 2025。

### TokenSpeed
见 [tokenspeed.md](/kb/agent-os/projects/tokenspeed/)。C++ 控制面 FSM + Python 执行面，请求生命周期/KV 所有权/overlap timing 状态机；kernel 一等模块；Kimi K3 on GB300 NVL72 自报 331 output tok/s/GPU。

## KV cache 下沉为文件系统层

| 项目 | 机制 | 关键点 |
| --- | --- | --- |
| [CacheFS](/kb/agent-os/projects/cachefs/) | 去中心化只读分布式缓存 FS（FUSE） | 所有节点内存/磁盘按块缓存模型权重；无中心 coordinator；serf gossip；local→peer→source；ATC'26 |
| [3FS](/kb/agent-os/projects/3fs/) | 分布式 FS + USRBIO / chunk API | 生产 300 节点 ~100 PiB KV；日均读 6.3 TiB/s（峰值 10.8），写 530 GiB/s；中位读 14.7 ms；命中率 95.0%/97.6% |
| [LMCache](/kb/agent-os/projects/lmcache/) | KV 复用 / offload 层 | 可在 vLLM/SGLang 上接 CPU/磁盘/3FS/对象存储；KV chunk 直接进下次 prefill |
| [Mooncake](/kb/agent-os/projects/mooncake/) | Disaggregated serving + KV pool | prefill/decode 分离，Transfer Engine RDMA/TCP，多实例共享 KV pool |
| [kvcached](/kb/agent-os/projects/kvcached/) | GPU memory ballooning（Prism，OSDI'26） | 弹性 KV cache；空闲页回收给其他模型；论文称 10K+ GPU 部署 |
| vLLM FS tier（v0.23+） | GPUDirect Storage 分层卸载 | `FSOffloadingSpec` 把 KV block 写成文件；默认 `fs_backend=gds`；同名 chunk 多实例共享 |

相邻系统（OSDI'26）：Strata（SGLang 分层上下文缓存，最高 5× vs vLLM-LMCache）、ECHO、DirectKV、CoPilotIO、EcoServe、Nixie、Murakkab、StriaTrace、Sereno。

## 相关

- 演示文稿：[agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html)（`s19`–`s23`）
- 内核调度：[kernel-scheduling.md](/kb/agent-os/topics/kernel-scheduling/)
- 论文索引：[papers.md](/kb/agent-os/papers/)
