// Gives the GIFs that have more than one version their version number on GitHub: dividida-rojo-v1.gif,
// dividida-rojo-v2.gif. GitHub decides the name a download is saved under, so it has to be the asset's own name.
// A file's first version is published without a number, and gets it when a second one comes out.
//
//   node scripts/version_names.mjs            list what would be renamed (no login needed)
//   node scripts/version_names.mjs --apply    rename; needs GH_TOKEN (publish_release.sh runs it with one)
//
// Safe to repeat: names that are already right are left alone. .vmax files are never renamed, because XYZ Nexus
// Software takes the theme's name from the file's.
import { readFileSync } from 'node:fs';

const API = 'https://api.github.com/repos/Sandiverse/pc-screen-themes/releases';
const apply = process.argv.includes('--apply'), token = process.env.GH_TOKEN;
if (apply && !token) { console.error('--apply needs GH_TOKEN'); process.exit(1); }
const headers = { accept: 'application/vnd.github+json', ...(token && { authorization: `Bearer ${token}` }) };
const call = async (url, init) => {
  const r = await fetch(url, { ...init, headers });
  if (!r.ok) throw new Error(`GitHub answered ${r.status} to ${init?.method ?? 'GET'} ${url}`);
  return r.json();
};

const { files } = JSON.parse(readFileSync(new URL('../src/data/manifest.json', import.meta.url), 'utf8'));
const wanted = new Map();   // release → [name without number, name with it]
for (const f of files) {
  if (!f.history || !f.file.endsWith('.gif')) continue;
  [...f.history, f].forEach(({ release }, i) => {
    wanted.set(release, [...(wanted.get(release) ?? []), [f.file, f.file.replace(/\.gif$/, `-v${i + 1}.gif`)]]);
  });
}

let done = 0, right = 0, missing = 0;
for (const [release, names] of wanted) {
  const { assets } = await call(`${API}/tags/${release}`);
  const ids = new Map(assets.map((a) => [a.name, a.id]));
  for (const [plain, numbered] of names) {
    if (ids.has(numbered)) { right++; continue; }
    if (!ids.has(plain)) { missing++; console.error(`${release} has neither ${plain} nor ${numbered}`); continue; }
    if (apply) {
      await call(`${API}/assets/${ids.get(plain)}`, { method: 'PATCH', body: JSON.stringify({ name: numbered }) });
      await new Promise((ok) => setTimeout(ok, 800));   // GitHub allows about 80 changes a minute
    }
    done++;
  }
  console.log(`${release}: ${names.length} files with versions`);
}
console.log(`${done} ${apply ? 'renamed' : 'to rename'}, ${right} already right, ${missing} missing`);
process.exit(missing ? 1 : 0);
