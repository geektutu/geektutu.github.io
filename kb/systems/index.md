# 系统与可观测性知识库索引

更新：2026-12-27 ｜ 主题笔记 2 篇 ｜ 演示文稿 1 份

> 独立子知识库，聚焦 Linux 内核、内存、调度与传统系统观测；与 [Agent OS 子知识库](../agent-os/index.md) 并列，总入口见 [知识库总览](../AGENTS.md)。

## 主题笔记

| 笔记 | 内容 |
| --- | --- |
| [Linux 冷内存观测](topics/linux-cold-memory.md) | Idle Page Tracking、DAMON 与 eBPF 归因的分工、陷阱与验证方法 |
| [Linux 内核内存的占用归因与冷热边界](topics/linux-kernel-memory.md) | slab/vmalloc/percpu/page_owner/eBPF 能回答什么，为什么内核冷热不能照搬 PTE A-bit |

## 演示文稿

| 文件 | 说明 |
| --- | --- |
| [Linux 冷内存观测](../../public/kb/systems/slides/linux-cold-memory.html) | 8 页单文件 HTML 演示文稿：冷页测量、归因、代龄与验证思路；`←/→` 翻页 |

## 机器可读索引

- [index.json](index.json)：主题、演示文稿与元数据清单。
- [Agent OS 索引](../agent-os/index.json)
