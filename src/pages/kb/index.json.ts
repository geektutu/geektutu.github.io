import type { APIRoute } from 'astro';
import { getKbMeta, getSystemsMeta } from '../../lib/kb';

export const GET: APIRoute = () => {
  const agentOs = getKbMeta();
  const systems = getSystemsMeta();
  const updated = agentOs.updated && agentOs.updated >= systems.updated ? agentOs.updated : systems.updated;
  const payload = {
    schema_version: 1,
    updated,
    root: 'kb',
    description: '公开知识库总索引：Agent OS 与系统可观测性两个独立子知识库',
    knowledge_bases: [
      {
        id: 'agent-os',
        title: 'Agent OS 知识库',
        description: agentOs.description,
        url: '/kb/agent-os/',
        index: '/kb/agent-os/index.json',
        updated: agentOs.updated,
        counts: agentOs.counts,
      },
      {
        id: 'systems',
        title: '系统与可观测性知识库',
        description: systems.description,
        url: '/kb/systems/',
        index: '/kb/systems/index.json',
        updated: systems.updated,
        counts: systems.counts,
      },
    ],
  };
  return new Response(`${JSON.stringify(payload, null, 2)}\n`, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
