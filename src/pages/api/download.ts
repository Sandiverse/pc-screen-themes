// POST /api/download/ { file, release }: counts a download → { downloads, at }, the file's new count. The file itself
// comes straight from GitHub; the page sends this beside it.
import type { APIRoute } from 'astro';
import { FILES, body, json, networkHash } from '../../lib/api';
import { db } from '../../lib/db';

export const prerender = false;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const client = db();
  if (!client) return json({ error: 'not configured' }, 503);
  const data = await body(request);
  const file = typeof data?.file === 'string' ? data.file : '';
  const release = typeof data?.release === 'string' ? data.release : '';
  if (!FILES.get(file)?.releases.includes(release)) return json({ error: 'bad request' }, 400);
  const { error } = await client.rpc('record_download', { p_file: file, p_release: release, p_ip_hash: await networkHash(clientAddress) });
  if (error) {
    console.error('download:', error.message);
    return json({ error: 'unavailable' }, 503);
  }
  const { data: total } = await client.from('stats').select('downloads').eq('file', file).maybeSingle();
  return json({ downloads: total?.downloads ?? 0, at: Date.now() });
};
