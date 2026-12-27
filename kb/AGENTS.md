1. 这是本项目（博客仓库）下的公开知识库，总入口 `/kb/`；内容按主题域拆分为两个并列的独立子知识库：
   - Agent OS 子知识库：笔记源在 `kb/agent-os/`，静态资料在 `public/kb/agent-os/`（演示文稿 `slides/`、原始调研资料 `research/data/`）。
   - 系统与可观测性子知识库：笔记源在 `kb/systems/`，静态资料在 `public/kb/systems/`（演示文稿 `slides/`）。
2. 文件索引等自包含，不要包含仓库外的路径，但可以包含稳定的网址，例如 GitHub、arXiv 等。
3. 发现过时或错误的内容可以直接修改，但不要自动 commit / push，commit 和 push 操作由项目所有者手动控制。
4. 内容由 Astro 直接读取（content collections `kb` 对应 `kb/agent-os/`，`systems` 对应 `kb/systems/`），Markdown 顶部保留 frontmatter；正文站内链接使用 `/kb/agent-os/...` 或 `/kb/systems/...` 站点路径。
5. 主题边界不要混放：Agent OS / Agent 文件系统 / 执行沙箱 / 推理 OS 等放 `kb/agent-os/`；Linux 内核、内存、调度、传统系统观测等放 `kb/systems/`。
6. 同步约定：Agent OS 新增或更新项目时同步 `kb/agent-os/projects/README.md`、`kb/agent-os/index.md`、`kb/agent-os/index.json`；系统子库新增或更新主题时同步 `kb/systems/README.md`、`kb/systems/index.md`、`kb/systems/index.json`。总入口与总索引由 `src/pages/kb/` 生成，无需手工维护独立副本。
7. 知识库种类越来越多时，及时按目录拆分，避免多个 Agent 运行时并发访问同一文件冲突；每个子库应保持独立的首页、索引、主题目录与静态资料目录。
