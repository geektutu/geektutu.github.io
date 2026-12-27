// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import remarkDirective from 'remark-directive';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkCallout from './src/plugins/remark-callout.mjs';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * 扫描文章 frontmatter 的 updated/date，供 sitemap 生成 lastmod。
 * 仅用正则解析日期字段，避免依赖 YAML 解析器。
 */
function collectPostDates() {
  const map = new Map();
  const dir = fileURLToPath(new URL('./src/content/posts', import.meta.url));
  if (!existsSync(dir)) return map;
  /** @param {string} d */
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.md')) {
        const fm = readFileSync(full, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
        const date = fm.match(/^updated:\s*(\S+)/m)?.[1] ?? fm.match(/^date:\s*(\S+)/m)?.[1];
        if (date) map.set(name.replace(/\.md$/, ''), date);
      }
    }
  };
  walk(dir);
  return map;
}
const postDates = collectPostDates();

/**
 * 旧版单库路径 → 拆分后的子知识库路径重定向。
 * 旧 `/kb/topics|projects|papers|slides|research|about` 统一指向 Agent OS 子知识库；
 * 曾被短暂归入主库的 Linux 冷内存内容指向系统与可观测性子知识库。
 */
function collectKbRedirects() {
    /** @type {Record<string, string>} */
    const redirects = {
        '/kb/about/': '/kb/agent-os/about/',
        '/kb/papers/': '/kb/agent-os/papers/',
        '/kb/projects/': '/kb/agent-os/projects/',
        '/kb/research/': '/kb/agent-os/research/',
        '/kb/slides/': '/kb/agent-os/slides/',
        '/kb/topics/linux-cold-memory/': '/kb/systems/topics/linux-cold-memory/',
    };
    /**
     * @param {string} dir
     * @param {RegExp} pattern
     */
    const listSlugs = (dir, pattern) => {
        if (!existsSync(dir)) return [];
        return readdirSync(dir)
            .filter((name) => pattern.test(name) && name !== 'README.md')
            .map((name) => name.replace(pattern, ''));
    };
    const agentDir = fileURLToPath(new URL('./kb/agent-os', import.meta.url));
    for (const slug of listSlugs(join(agentDir, 'topics'), /\.md$/)) {
        redirects[`/kb/topics/${slug}/`] = `/kb/agent-os/topics/${slug}/`;
    }
    for (const slug of listSlugs(join(agentDir, 'projects'), /\.md$/)) {
        redirects[`/kb/projects/${slug}/`] = `/kb/agent-os/projects/${slug}/`;
    }
    return redirects;
}
const kbRedirects = collectKbRedirects();

// https://astro.build/config
export default defineConfig({
    site: 'https://geektutu.com',
    trailingSlash: 'ignore',
    redirects: kbRedirects,
    // 中英双语：中文为默认语言（无前缀），英文页面位于 /en/ 下，
    // 双语共用相同 slug（/post/x.html ↔ /en/post/x.html）
    i18n: {
        defaultLocale: 'zh',
        locales: ['zh', 'en'],
        routing: {
            prefixDefaultLocale: false,
        },
    },
    vite: {
        plugins: [tailwindcss()],
    },
    integrations: [
        sitemap({
            // noindex 页面不进 sitemap
            filter: (page) => !page.includes('/search') && !page.includes('/tags/'),
            // 文章页：还原为真实部署的 /post/*.html（去尾斜杠），并用 frontmatter 的
            // updated（回退 date）作为 lastmod
            serialize(item) {
                const m = item.url.match(/\/post\/([^/]+)\.html\/?$/);
                if (m) {
                    item.url = item.url.replace(/\/$/, '');
                    if (postDates.has(m[1])) item.lastmod = postDates.get(m[1]);
                }
                return item;
            },
        }),
    ],
    image: {
        // 响应式图片：为 Markdown 图片生成多宽度 srcset，移动端只下载合适尺寸
        layout: 'constrained',
    },
    markdown: {
        remarkPlugins: [remarkDirective, remarkCallout, remarkMath],
        rehypePlugins: [rehypeKatex],
        shikiConfig: {
            theme: 'github-light',
            wrap: true,
        },
    },
});
