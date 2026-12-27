// Database migrations, with the Supabase CLI. Each change to the database is a SQL file in supabase/migrations/;
// Supabase records which ones ran (supabase_migrations.schema_migrations), so each runs once and in order.
//
//   npm run db new <name>   create an empty migration to write the change in
//   npm run db status       which migrations the database has and which are pending
//   npm run db push         run the pending ones (add -- --dry-run to only list them)
//   npm run db types        regenerate src/lib/database.types.ts from the database
//
// The database is DATABASE_URL in .env. Using it, instead of `supabase login`, keeps this apart from any other
// Supabase account on the computer.
import { spawnSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = join(ROOT, 'src', 'lib', 'database.types.ts');
const CLI = 'supabase@3.8.0', FORMATTER = 'oxfmt@0.84.0';
const fail = (message) => { console.error(message); process.exit(1); };

function npx(args, capture = false) {
  const run = join(dirname(process.env.npm_execpath ?? fail('Run it with npm: npm run db <command>')), 'npx-cli.js');
  const r = spawnSync(process.execPath, [run, '--yes', ...args],
    { cwd: ROOT, encoding: 'utf8', stdio: ['inherit', capture ? 'pipe' : 'inherit', 'inherit'], maxBuffer: 1 << 26 });
  if (r.status !== 0) process.exit(r.status ?? 1);
  return r.stdout;
}

function remote() {
  if (existsSync(join(ROOT, '.env')) && !process.env.DATABASE_URL) process.loadEnvFile(join(ROOT, '.env'));
  const url = process.env.DATABASE_URL;
  if (!url) fail('DATABASE_URL is missing: add it to .env (see .env.example)');
  if (!URL.canParse(url) || !/^postgres(ql)?:$/.test(new URL(url).protocol) || url.includes('[YOUR-PASSWORD]')) {
    fail('DATABASE_URL is not a valid postgresql:// address. Symbols in the password must be percent-encoded (@ is %40, # is %23).');
  }
  // the CLI would otherwise carry on unencrypted if the encrypted connection fails
  if (!['localhost', '127.0.0.1'].includes(new URL(url).hostname)) process.env.PGSSLMODE ??= 'require';
  return `--remote=${url}`;
}

const [command, ...rest] = process.argv.slice(2);
if (command === 'new') {
  if (!rest[0]) fail('Name the change: npm run db new add_comments');
  npx([CLI, 'migration', 'new', rest.join('_')]);
} else if (command === 'status') {
  npx([CLI, 'migration', 'list', remote(), ...rest]);
} else if (command === 'push') {
  npx([CLI, 'db', 'push', remote(), ...rest]);
} else if (command === 'types') {
  const types = npx([CLI, 'gen', 'types', 'typescript', remote(), '--schema', 'public'], true);
  if (!types.includes('export type Database')) fail('The database returned no types; the file was left as it was.');
  writeFileSync(TYPES, types);
  npx([FORMATTER, TYPES]);
} else {
  fail('Usage: npm run db <new|status|push|types>');
}
