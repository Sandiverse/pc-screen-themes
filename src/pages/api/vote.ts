// POST /api/vote/ { file, voter, value } with value 1 (like), -1 (dislike) or 0 (take the vote back)
// → { design, vote, likes, at }. The vote belongs to the variant and notes which version was current.
import type { APIRoute } from 'astro';
import { FILES, body, json, networkHash } from '../../lib/api';
import { db } from '../../lib/db';

export const prerender = false;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const client = db();
  if (!client) return json({ error: 'not configured' }, 503);
  const data = await body(request);
  const file = typeof data?.file === 'string' ? data.file : '';
  const entry = FILES.get(file);
  const { voter, value } = data ?? {};
  if (!entry || typeof voter !== 'string' || !UUID.test(voter) || (value !== 1 && value !== -1 && value !== 0)) {
    return json({ error: 'bad request' }, 400);
  }
  const { data: result, error } = await client.rpc('cast_vote', {
    ...entry.variant, p_voter: voter, p_value: value, p_release: entry.release, p_ip_hash: await networkHash(clientAddress),
  }).single();
  if (error) {
    console.error('vote:', error.message);
    return json({ error: 'unavailable' }, 503);
  }
  if (!result.accepted) return json({ error: 'too many votes' }, 429);
  return json({ design: entry.design, vote: result.vote, likes: result.likes, at: Date.now() });
};
