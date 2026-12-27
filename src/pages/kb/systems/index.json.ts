import type { APIRoute } from 'astro';
import { getSystemsMeta } from '../../../lib/kb';

export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(getSystemsMeta(), null, 2)}\n`, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
