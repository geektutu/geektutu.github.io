---
title: Agent OS 知识库说明
description: Agent OS 子知识库的目录结构、阅读路径、内容口径与维护约定
kind: about
slug: about
order: 9999
updated: 2026-12-27
---

本目录（`kb/agent-os/`）是公开知识库中的 **Agent OS 子知识库**，聚焦 Agent OS / Agent 文件系统 / 执行沙箱 / 推理 OS 与内核调度主题，内容来源于演示文稿与 `public/kb/agent-os/research/data/` 原始资料，日期为 **2026-12-27**。站点直接读取 `kb/agent-os/` 渲染，无需额外同步脚本。

传统 Linux 内核、内存、调度与系统可观测性主题已独立为兄弟子知识库：[系统与可观测性知识库](/kb/systems/)（源目录 `kb/systems/`）。

## 怎么读

| 目标 | 从这里开始 |
| --- | --- |
| 快速建立全局观 | 打开演示文稿 [agent-os-landscape-2026.html](/kb/agent-os/slides/agent-os-landscape-2026.html) |
| 查某个项目 | [项目总览](/kb/agent-os/projects/) → 对应项目页 |
| 按赛道系统学习 | [Agent 文件系统](/kb/agent-os/topics/agent-filesystems/)、[执行沙箱](/kb/agent-os/topics/sandboxes/)、[推理 OS 与 KV 存储](/kb/agent-os/topics/inference-os/)、[内核与可编程调度](/kb/agent-os/topics/kernel-scheduling/) |
| 看研究脉络与风险 | [模式、趋势与开放问题](/kb/agent-os/topics/patterns-trends/)、[论文索引](/kb/agent-os/papers/) |
| 做技术选型 | [选型指南](/kb/agent-os/topics/selection-guide/) |
| 看传统系统与可观测性 | [系统与可观测性知识库](/kb/systems/) |
| 机器检索 / 写工具 | [index.json](/kb/agent-os/index.json)；总索引 [/kb/index.json](/kb/index.json) |
| 看原始材料 | [原始资料](/kb/agent-os/research/)（源文件位于 `public/kb/agent-os/research/data/`） |

## 目录约定

- `topics/*.md`：按赛道/专题组织的长文笔记，带 frontmatter，每篇自包含，站内链接指向 `/kb/agent-os/...` 页面。
- `projects/*.md`：一个项目一个文件，文件名用项目 slug，互不覆盖；frontmatter 含赛道、标签、Stars 等项目元数据；新增项目只需新增文件并更新 `projects/README.md` 与索引。
- `papers/README.md`：论文表格与阅读路径。
- `index.md` / `index.json`：本子知识库人工与机器可读索引；项目列表以 `projects/README.md` 为准。
- `public/kb/agent-os/slides/agent-os-landscape-2026.html`：单文件演示文稿，保留完整 31 页内容，离线可看，站点路径 `/kb/agent-os/slides/agent-os-landscape-2026.html`。
- `public/kb/agent-os/research/data/`：原始调研资料（只读归档；项目笔记中的“原始资料”链接指向这里，站点路径 `/kb/agent-os/research/data/...`）。

## 内容口径

- GitHub stars / 创建日期 / license 为 2026-12-27 快照，会随时间变化。
- 所有性能数字为项目或论文自报，未经独立复现；跨项目不可直接比较。
- 文中“未披露”表示原始 README / 文档没有给出可比数字。
- 分类框架来自 arXiv:2612.31379（Rohan Puri, *Filesystems for AI Agents*）。

## 维护约定

- 这是公开知识库：**不自动 commit / push**，由仓库所有者手动控制。
- 正文站内链接使用 `/kb/agent-os/...` 站点路径；`index.md` 等仓库内索引可使用相对源码路径。不要包含仓库外的本地路径；外部只保留稳定的 GitHub / arXiv 等网址。
- 只维护 Agent OS 相关主题；传统系统与可观测性内容放入兄弟目录 `kb/systems/`，不要混入本目录。
- 新增项目：在 `projects/` 新建 `<slug>.md`（带 frontmatter），更新 `projects/README.md`、`index.md`、`index.json`。
- 更新项目信息：直接修改对应项目页与主题页；发现过时或错误内容可修正，并在必要时同步 `public/kb/agent-os/research/data/` 中的来源链接。
