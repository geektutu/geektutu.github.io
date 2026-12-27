import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';

export type KbEntry = CollectionEntry<'kb'>;

export interface KbTrack {
  name: string;
  count: number;
  anchor: string;
}

export interface KbDeck {
  name: string;
  url: string;
  path: string;
  title: string;
  summary: string;
  slides: number;
}

export interface KbResearchFile {
  name: string;
  path: string;
  url: string;
  title: string;
  summary: string;
  size: number;
  kind: string;
  relatedProject: { slug: string; href: string } | null;
}

export interface KbMeta {
  updated: string;
  description: string;
  counts: Record<string, number>;
  tracks: KbTrack[];
  decks: KbDeck[];
  researchFiles: KbResearchFile[];
  entries: Record<string, unknown>[];
}

// 站点脚本可能被打包进 dist/.prerender，不能依赖 import.meta.url 推算项目根目录
const ROOT = process.cwd();
const KB_DIR = join(ROOT, 'kb');
const PUBLIC_KB = join(ROOT, 'public/kb');

/** 源索引中的 path（仓库路径）→ 公开 URL */
function publicUrlForPath(path: string): string {
  const normal = path.replace(/^\.\//, '');
  if (normal === 'kb/README.md') return '/kb/about/';
  if (normal === 'kb/index.md' || normal === 'kb/index.json') return normal === 'kb/index.json' ? '/kb/index.json' : '/kb/';
  if (normal === 'kb/projects/README.md') return '/kb/projects/';
  if (normal === 'kb/papers/README.md') return '/kb/papers/';
  let m = normal.match(/^kb\/topics\/([^/]+)\.md$/);
  if (m) return `/kb/topics/${m[1]}/`;
  m = normal.match(/^kb\/projects\/([^/]+)\.md$/);
  if (m) return `/kb/projects/${m[1]}/`;
  if (normal.startsWith('public/kb/research/data/')) return `/kb/research/data/${normal.slice('public/kb/research/data/'.length)}`;
  if (normal.startsWith('research/data/')) return `/kb/research/data/${normal.slice('research/data/'.length)}`;
  if (normal.startsWith('public/kb/slides/')) return `/kb/slides/${normal.slice('public/kb/slides/'.length)}`;
  if (normal.startsWith('research/') && normal.endsWith('.html')) return `/kb/slides/${normal.split('/').pop()}`;
  return path;
}

function firstHeading(file: string): string {
  try {
    const text = readFileSync(file, 'utf8');
    const m = text.match(/^#\s+(.+?)\s*$/m);
    return m ? m[1].trim() : '';
  } catch {
    return '';
  }
}

function buildMeta(meta: any): KbMeta {
  const entries: any[] = Array.isArray(meta.entries) ? meta.entries : [];
  const publicEntries = entries.map((e) => ({ ...e, path: publicUrlForPath(e.path ?? '') }));

  // 项目赛道分组（沿用源索引中的赛道出现顺序）
  const trackCounts = new Map<string, number>();
  for (const e of entries) {
    if (e.type !== 'project' || !e.track) continue;
    trackCounts.set(e.track, (trackCounts.get(e.track) ?? 0) + 1);
  }
  const tracks: KbTrack[] = [...trackCounts.entries()].map(([name, count], i) => ({
    name,
    count,
    anchor: `track-${i + 1}`,
  }));

  // 演示文稿（public/kb/slides/*.html）
  const slideDir = join(PUBLIC_KB, 'slides');
  const decks: KbDeck[] = [];
  if (existsSync(slideDir)) {
    for (const name of readdirSync(slideDir).filter((f) => f.endsWith('.html')).sort()) {
      const html = readFileSync(join(slideDir, name), 'utf8');
      const metaEntry = entries.find((e) => e.type === 'presentation' && String(e.path).endsWith(`/${name}`));
      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
      decks.push({
        name,
        url: `/kb/slides/${name}`,
        path: `public/kb/slides/${name}`,
        title: metaEntry?.title || titleMatch?.[1]?.trim() || name,
        summary: metaEntry?.summary || '',
        slides: (html.match(/class="slide(?:\s|")/g) || []).length,
      });
    }
  }

  // kb/index.md 中「原始资料 → 项目笔记」映射
  const researchProjectMap = new Map<string, { slug: string; href: string }>();
  try {
    const indexMd = readFileSync(join(KB_DIR, 'index.md'), 'utf8');
    for (const m of indexMd.matchAll(
      /\|\s*\[[^\]]+\]\((?:\.\.\/)?(?:public\/kb\/)?research\/data\/([^)]+)\)\s*\|\s*\[[^\]]+\]\(projects\/([^)]+)\.md\)/g
    )) {
      researchProjectMap.set(m[1], { slug: m[2], href: `/kb/projects/${m[2]}/` });
    }
  } catch {}

  // 原始资料（public/kb/research/data/*）
  const dataDir = join(PUBLIC_KB, 'research/data');
  const researchFiles: KbResearchFile[] = [];
  if (existsSync(dataDir)) {
    for (const name of readdirSync(dataDir).sort()) {
      const full = join(dataDir, name);
      const stat = statSync(full);
      if (!stat.isFile()) continue;
      const surveyEntry = entries.find((e) => e.type === 'survey' && String(e.path).endsWith(`/${name}`));
      let title = surveyEntry?.title || name;
      if (!surveyEntry && name.endsWith('.md')) title = firstHeading(full) || name;
      const kind = surveyEntry
        ? name.endsWith('.html')
          ? 'survey-html'
          : 'survey-text'
        : name.endsWith('.json')
          ? 'json'
          : name.endsWith('.md')
            ? 'raw-readme'
            : 'raw';
      researchFiles.push({
        name,
        path: `public/kb/research/data/${name}`,
        url: `/kb/research/data/${name}`,
        title,
        summary: surveyEntry?.summary || '',
        size: stat.size,
        kind,
        relatedProject: researchProjectMap.get(name) ?? null,
      });
    }
  }

  const counts = {
    ...(meta.counts ?? {}),
    projects: entries.filter((e) => e.type === 'project').length,
    topics: entries.filter((e) => e.type === 'topic').length,
    papers: entries.filter((e) => e.type === 'papers').length,
    presentations: decks.length,
    researchFiles: researchFiles.length,
  };

  return {
    updated: meta.updated ?? '',
    description: meta.description ?? '',
    counts,
    tracks,
    decks,
    researchFiles,
    entries: publicEntries,
  };
}

let cachedMeta: KbMeta | null = null;

/** 公开知识库元数据（直接读取 kb/index.json，无需生成中间文件） */
export function getKbMeta(): KbMeta {
  if (cachedMeta) return cachedMeta;
  const file = join(KB_DIR, 'index.json');
  if (!existsSync(file)) throw new Error('知识库索引缺失：kb/index.json 不存在。');
  cachedMeta = buildMeta(JSON.parse(readFileSync(file, 'utf8')));
  return cachedMeta;
}

export function kbHref(path = ''): string {
  return `/kb/${path}`;
}

export function topicHref(slug: string): string {
  return `/kb/topics/${slug}/`;
}

export function projectHref(slug: string): string {
  return `/kb/projects/${slug}/`;
}

export async function getKbEntries(kind?: KbEntry['data']['kind']): Promise<KbEntry[]> {
  const collection = await getCollection('kb');
  const entries = kind ? collection.filter((e) => e.data.kind === kind) : collection;
  return [...entries].sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

export const getKbTopics = () => getKbEntries('topic');
export const getKbProjects = () => getKbEntries('project');

export async function getKbPaper(): Promise<KbEntry | undefined> {
  const entries = await getKbEntries('paper');
  return entries[0];
}

export async function getKbAbout(): Promise<KbEntry | undefined> {
  const entries = await getKbEntries('about');
  return entries[0];
}

/** 按项目赛道分组（保持 meta.tracks 的顺序） */
export function groupProjects(projects: KbEntry[], tracks: KbTrack[]): Array<KbTrack & { projects: KbEntry[] }> {
  const groups = tracks.map((track) => ({ ...track, projects: [] as KbEntry[] }));
  const byName = new Map(groups.map((g) => [g.name, g]));
  for (const p of projects) {
    let group = byName.get(p.data.track);
    if (!group) {
      group = { name: p.data.track || '其他', count: 0, anchor: `track-${groups.length + 1}`, projects: [] };
      groups.push(group);
      byName.set(group.name, group);
    }
    group.projects.push(p);
  }
  return groups
    .filter((g) => g.projects.length > 0)
    .map((g) => ({ ...g, count: g.projects.length }));
}

/** 项目赛道 → 对应主题笔记 slug */
const TRACK_TOPIC: Record<string, string> = {
  'Agent 文件系统': 'agent-filesystems',
  'Agent 文件系统（归档）': 'agent-filesystems',
  执行沙箱: 'sandboxes',
  '推理 OS': 'inference-os',
  '推理 OS / KV 存储': 'inference-os',
  'Agent OS / 推理 OS': 'inference-os',
  内核与可编程调度: 'kernel-scheduling',
};

export function topicSlugForTrack(track: string): string | undefined {
  return TRACK_TOPIC[track];
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
