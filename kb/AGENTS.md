1. 这是本项目（博客仓库）下的公开知识库：笔记源在 `kb/`，静态资料（演示文稿、原始资料）在 `public/kb/`。
2. 文件索引等自包含，不要包含仓库外的路径，但可以包含稳定的网址，例如 GitHub、arXiv 等。
3. 发现过时或错误的内容可以直接修改，但不要自动 commit / push，commit 和 push 操作由项目所有者手动控制。
4. 内容由 Astro 直接读取 `kb/`（content collection `kb`），Markdown 顶部保留 frontmatter；正文站内链接使用 `/kb/...` 站点路径。
5. 知识库种类越来越多时，及时拆分目录结构，避免多个 Agent 运行时并发访问同一文件冲突；新增或更新项目时同步 `kb/projects/README.md`、`kb/index.md`、`kb/index.json`。
