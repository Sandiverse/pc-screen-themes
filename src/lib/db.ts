// Server only: the Supabase client the API routes use (votes and download counts, see supabase/migrations/).
// supabase-js talks to the database over HTTP, so serverless functions hold no connections. Its types come from
// the database itself (README, "Votes and downloads").
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_SECRET_KEY, SUPABASE_URL } from 'astro:env/server';
import type { Database } from './database.types';

let client: SupabaseClient<Database> | undefined;

/** The database client, or undefined when the site has no Supabase keys. */
export function db(): SupabaseClient<Database> | undefined {
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) return undefined;
  client ??= createClient<Database>(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(6000) }) },
  });
  return client;
}
