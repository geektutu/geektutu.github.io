import { defineCollection, z } from 'astro:content';
import type { ImageFunction } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * 书（books）：一本书的元数据 + 书稿大纲 outline。
 * outline 是章节 slug 的有序清单，可带 part（分部/卷）分组。
 * 章节顺序 / 分部完全由 outline 派生。
 * 中文站使用 books / posts；英文站使用 books-en / posts-en（目录结构相同，
 * 译文沿用中文 slug，URL 为 /en/post/<slug>.html）。
 */
const bookSchema = z.object({
  id: z.string(),
  /** 语言：缺省中文；en 为英文站（目录 books-en/posts-en，id 与中文一致） */
  lang: z.string().optional(),
  title: z.string(),
  description: z.string().default(''),
  cover: z.string().optional(),
  order: z.number().default(0),
  featured: z.boolean().default(false),
  /** 书籍配套仓库，章节页会在正文顶部提示 */
  repo: z.string().optional(),
  outline: z
    .array(
      z.object({
        part: z.string().optional(),
        chapters: z
          .array(
            z.union([
              z.string(),
              z.object({ slug: z.string(), short: z.string().optional() }),
            ])
          )
          .default([]),
      })
    )
    .default([]),
});

const postSchema = ({ image }: { image: ImageFunction }) =>
  z.object({
    title: z.string(),
    /** 语言：缺省中文；en 为英文站（目录 posts-en，slug 与中文一致） */
    lang: z.string().optional(),
    description: z.string().default(''),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    book: z.string().optional(),
    cover: image().optional(),
    status: z.enum(['draft', 'wip', 'done']).default('done'),
    draft: z.boolean().default(false),
    /** 单篇文章配套仓库（优先级高于所属书的 repo），正文顶部提示 */
    repo: z.string().optional(),
  });

const books = defineCollection({
  loader: glob({ base: './src/content/books', pattern: '**/*.md' }),
  schema: bookSchema,
});

const booksEn = defineCollection({
  loader: glob({ base: './src/content/books-en', pattern: '**/*.md' }),
  schema: bookSchema,
});

/**
 * 文章（posts）：按书分目录存放——
 *   src/content/posts/<bookDir>/<slug>.md        正文
 *   src/content/posts/<bookDir>/<slug>/          该文章的图片目录
 * markdown 中以相对路径引用：<slug>/xxx.png。
 * id 只取文件名（<slug>），与 URL /post/<slug>/ 及书 outline 的章节 slug 一致；
 * 新增其他书时，在 posts 下新建对应子目录即可。
 * book 声明所属书；status 用于书稿看板；draft 控制是否公开。
 * 英文版（posts-en）结构相同；如需复用中文图片，用相对路径
 * ../../posts/<bookDir>/<slug>/xxx.png 引用（cover 与正文皆可）。
 */
const posts = defineCollection({
  loader: glob({
    base: './src/content/posts',
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, '').split('/').pop()!,
  }),
  schema: postSchema,
});

const postsEn = defineCollection({
  loader: glob({
    base: './src/content/posts-en',
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, '').split('/').pop()!,
  }),
  schema: postSchema,
});

const looseDate = z
  .union([z.string(), z.date()])
  .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v))
  .optional()
  .transform((v) => v ?? '');

const kbSchema = z.object({
  title: z.string(),
  description: z.string().default(''),
  kind: z.enum(['topic', 'project', 'paper', 'about']).default('topic'),
  slug: z.string(),
  track: z.string().default(''),
  tags: z.array(z.string()).default([]),
  stars: z.number().nullable().optional(),
  created: looseDate,
  language: z.string().default(''),
  license: z.string().default(''),
  url: z.string().default(''),
  order: z.number().default(0),
  updated: looseDate,
});

const kb = defineCollection({
  loader: glob({
    base: './kb/agent-os',
    pattern: ['topics/*.md', 'projects/*.md', 'papers/*.md', 'README.md', '!projects/README.md'],
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: kbSchema,
});

/** 独立子知识库：系统与可观测性（Linux 内核、内存、调度与传统系统观测） */
const systems = defineCollection({
  loader: glob({
    base: './kb/systems',
    pattern: ['topics/*.md', 'README.md'],
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: kbSchema,
});

// 集合名即键名：posts/books 为中文，posts-en/books-en 为英文（与目录名一致）
export const collections = {
  books,
  posts,
  'books-en': booksEn,
  'posts-en': postsEn,
  kb,
  systems,
};
