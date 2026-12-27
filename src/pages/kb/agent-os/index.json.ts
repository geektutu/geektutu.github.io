import type { APIRoute } from 'astro';
import { getKbMeta } from '../../../lib/kb';

export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(getKbMeta(), null, 2)}\n`, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
