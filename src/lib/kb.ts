import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';

export type KbEntry = CollectionEntry<'kb'>;
export type SystemEntry = CollectionEntry<'systems'>;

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
const KB_DIR = join(ROOT, 'kb/agent-os');
const PUBLIC_KB = join(ROOT, 'public/kb/agent-os');
const SYSTEMS_DIR = join(ROOT, 'kb/systems');
const PUBLIC_SYSTEMS = join(ROOT, 'public/kb/systems');

/** 源索引中的 path（仓库路径）→ 公开 URL */
function publicUrlForPath(path: string): string {
  const normal = path.replace(/^\.\//, '');
  // 系统与可观测性独立子知识库
  if (normal === 'kb/systems/README.md') return '/kb/systems/about/';
  if (normal === 'kb/systems/index.md') return '/kb/systems/';
  if (normal === 'kb/systems/index.json') return '/kb/systems/index.json';
  if (normal.startsWith('public/kb/systems/slides/')) {
    return `/kb/systems/slides/${normal.slice('public/kb/systems/slides/'.length)}`;
  }
  if (normal.startsWith('systems/slides/')) return `/kb/systems/slides/${normal.slice('systems/slides/'.length)}`;
  let m = normal.match(/^kb\/systems\/topics\/([^/]+)\.md$/);
  if (m) return `/kb/systems/topics/${m[1]}/`;
  if (normal.startsWith('public/kb/systems/research/data/')) {
    return `/kb/systems/research/data/${normal.slice('public/kb/systems/research/data/'.length)}`;
  }
  if (normal.startsWith('systems/research/data/')) {
    return `/kb/systems/research/data/${normal.slice('systems/research/data/'.length)}`;
  }
  // Agent OS 子知识库
  if (normal === 'kb/agent-os/README.md') return '/kb/agent-os/about/';
  if (normal === 'kb/agent-os/index.md') return '/kb/agent-os/';
  if (normal === 'kb/agent-os/index.json') return '/kb/agent-os/index.json';
  if (normal === 'kb/agent-os/projects/README.md') return '/kb/agent-os/projects/';
  if (normal === 'kb/agent-os/papers/README.md') return '/kb/agent-os/papers/';
  m = normal.match(/^kb\/agent-os\/topics\/([^/]+)\.md$/);
  if (m) return `/kb/agent-os/topics/${m[1]}/`;
  m = normal.match(/^kb\/agent-os\/projects\/([^/]+)\.md$/);
  if (m) return `/kb/agent-os/projects/${m[1]}/`;
  if (normal.startsWith('public/kb/agent-os/research/data/')) {
    return `/kb/agent-os/research/data/${normal.slice('public/kb/agent-os/research/data/'.length)}`;
  }
  if (normal.startsWith('agent-os/research/data/')) {
    return `/kb/agent-os/research/data/${normal.slice('agent-os/research/data/'.length)}`;
  }
  if (normal.startsWith('public/kb/agent-os/slides/')) {
    return `/kb/agent-os/slides/${normal.slice('public/kb/agent-os/slides/'.length)}`;
  }
  if (normal.startsWith('agent-os/slides/')) return `/kb/agent-os/slides/${normal.slice('agent-os/slides/'.length)}`;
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

/** 扫描演示文稿目录，生成 deck 元数据（标题/摘要优先取索引 entries） */
function collectDecks(slideDir: string, pathPrefix: string, urlPrefix: string, entries: any[]): KbDeck[] {
  const decks: KbDeck[] = [];
  if (!existsSync(slideDir)) return decks;
  for (const name of readdirSync(slideDir).filter((f) => f.endsWith('.html')).sort()) {
    const html = readFileSync(join(slideDir, name), 'utf8');
    const metaEntry = entries.find((e) => e.type === 'presentation' && String(e.path).endsWith(`/${name}`));
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    decks.push({
      name,
      url: `${urlPrefix}/${name}`,
      path: `${pathPrefix}/${name}`,
      title: metaEntry?.title || titleMatch?.[1]?.trim() || name,
      summary: metaEntry?.summary || '',
      slides: (html.match(/class="slide(?:\s|")/g) || []).length,
    });
  }
  return decks;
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

  // 演示文稿（public/kb/agent-os/slides/*.html）
  const decks = collectDecks(
    join(PUBLIC_KB, 'slides'),
    'public/kb/agent-os/slides',
    '/kb/agent-os/slides',
    entries
  );

  // kb/agent-os/index.md 中「原始资料 → 项目笔记」映射
  const researchProjectMap = new Map<string, { slug: string; href: string }>();
  try {
    const indexMd = readFileSync(join(KB_DIR, 'index.md'), 'utf8');
    for (const m of indexMd.matchAll(
      /\|\s*\[[^\]]+\]\((?:\.\.\/)*(?:public\/kb\/)?(?:agent-os\/)?research\/data\/([^)]+)\)\s*\|\s*\[[^\]]+\]\(projects\/([^)]+)\.md\)/g
    )) {
      researchProjectMap.set(m[1], { slug: m[2], href: `/kb/agent-os/projects/${m[2]}/` });
    }
  } catch {}

  // 原始资料（public/kb/agent-os/research/data/*）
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
        path: `public/kb/agent-os/research/data/${name}`,
        url: `/kb/agent-os/research/data/${name}`,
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

/** Agent OS 子知识库元数据（直接读取 kb/agent-os/index.json，无需生成中间文件） */
export function getKbMeta(): KbMeta {
  if (cachedMeta) return cachedMeta;
  const file = join(KB_DIR, 'index.json');
  if (!existsSync(file)) throw new Error('知识库索引缺失：kb/agent-os/index.json 不存在。');
  cachedMeta = buildMeta(JSON.parse(readFileSync(file, 'utf8')));
  return cachedMeta;
}

let cachedSystemsMeta: KbMeta | null = null;

/** 系统与可观测性独立子知识库元数据（读取 kb/systems/index.json） */
export function getSystemsMeta(): KbMeta {
  if (cachedSystemsMeta) return cachedSystemsMeta;
  const file = join(SYSTEMS_DIR, 'index.json');
  if (!existsSync(file)) throw new Error('子知识库索引缺失：kb/systems/index.json 不存在。');
  const meta = JSON.parse(readFileSync(file, 'utf8'));
  const entries: any[] = Array.isArray(meta.entries) ? meta.entries : [];
  const decks = collectDecks(join(PUBLIC_SYSTEMS, 'slides'), 'public/kb/systems/slides', '/kb/systems/slides', entries);
  cachedSystemsMeta = {
    updated: meta.updated ?? '',
    description: meta.description ?? '',
    counts: {
      ...(meta.counts ?? {}),
      topics: entries.filter((e) => e.type === 'topic').length,
      presentations: decks.length,
    },
    tracks: [],
    decks,
    researchFiles: [],
    entries: entries.map((e) => ({ ...e, path: publicUrlForPath(e.path ?? '') })),
  };
  return cachedSystemsMeta;
}

export function kbHref(path = ''): string {
  return `/kb/agent-os/${path}`;
}

export function topicHref(slug: string): string {
  return `/kb/agent-os/topics/${slug}/`;
}

export function systemTopicHref(slug: string): string {
  return `/kb/systems/topics/${slug}/`;
}

export function projectHref(slug: string): string {
  return `/kb/agent-os/projects/${slug}/`;
}

export async function getKbEntries(kind?: KbEntry['data']['kind']): Promise<KbEntry[]> {
  const collection = await getCollection('kb');
  const entries = kind ? collection.filter((e) => e.data.kind === kind) : collection;
  return [...entries].sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

export async function getSystemEntries(kind?: SystemEntry['data']['kind']): Promise<SystemEntry[]> {
  const collection = await getCollection('systems');
  const entries = kind ? collection.filter((e) => e.data.kind === kind) : collection;
  return [...entries].sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

export const getKbTopics = () => getKbEntries('topic');
export const getKbProjects = () => getKbEntries('project');
export const getSystemTopics = () => getSystemEntries('topic');

export async function getKbPaper(): Promise<KbEntry | undefined> {
  const entries = await getKbEntries('paper');
  return entries[0];
}

export async function getKbAbout(): Promise<KbEntry | undefined> {
  const entries = await getKbEntries('about');
  return entries[0];
}

export async function getSystemAbout(): Promise<SystemEntry | undefined> {
  const entries = await getSystemEntries('about');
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
