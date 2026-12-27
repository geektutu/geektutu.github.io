---
title: 系统知识库说明
description: 系统与可观测性子知识库的目录结构、阅读路径与维护约定
kind: about
slug: about
order: 9999
updated: 2026-12-27
---

本目录（`kb/systems/`）是公开知识库中的 **系统与可观测性子知识库**，聚焦 Linux 内核、内存、调度与传统系统观测等主题，与 Agent OS 子知识库分开维护。站点直接读取 `kb/systems/` 渲染，无需额外同步脚本。

Agent OS / Agent 文件系统 / 执行沙箱 / 推理 OS 主题见兄弟子知识库：[Agent OS 知识库](/kb/agent-os/)（源目录 `kb/agent-os/`）。

## 怎么读

| 目标 | 从这里开始 |
| --- | --- |
| 看 Linux 冷内存观测思路 | [演示文稿](/kb/systems/slides/linux-cold-memory.html) / [主题笔记](/kb/systems/topics/linux-cold-memory/) |
| 看内核内部内存占用与冷热边界 | [主题笔记](/kb/systems/topics/linux-kernel-memory/) |
| 看演示文稿列表 | [演示文稿](/kb/systems/slides/) |
| 机器检索 / 写工具 | [index.json](/kb/systems/index.json) |
| 回到知识库总入口 | [公开知识库](/kb/) |

## 目录约定

- `topics/*.md`：系统与可观测性方向的长文笔记，带 frontmatter，每篇自包含，站内链接指向 `/kb/systems/...` 页面。
- `README.md`：本说明页（站点 `/kb/systems/about/`）。
- `index.md` / `index.json`：本子知识库人工与机器可读索引。
- `public/kb/systems/slides/*.html`：单文件演示文稿，离线可看，站点路径 `/kb/systems/slides/<文件名>`。

## 维护约定

- 这是公开知识库：**不自动 commit / push**，由仓库所有者手动控制。
- 只维护传统系统与可观测性内容；Agent OS / Agent 文件系统等主题回到兄弟目录 `kb/agent-os/`，不要混入本目录。
- 正文站内链接使用 `/kb/systems/...` 站点路径；跨库链接到 Agent OS 使用 `/kb/agent-os/...`。
- 新增主题：在 `topics/` 新建 `<slug>.md`（带 frontmatter），更新 `index.md` 与 `index.json`；演示文稿放入 `public/kb/systems/slides/` 并登记到 `index.json`。
- 发现过时或错误内容可直接修正，并保持 `README.md`（关于页）与索引同步。
