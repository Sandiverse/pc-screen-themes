// Writes public/live/dragon/, what /create/ runs in the visitor's browser: the dragon's code from the workspace, minified and in
// one file for each screen. The readable code stays in the workspace. build_assets.py runs it; `node scripts/dragon.mjs` too.
import { minifySync } from 'vite';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const gallery = path.dirname(path.dirname(fileURLToPath(import.meta.url))), root = path.dirname(gallery), out = path.join(gallery, 'public/live/dragon');
const C = 'aio-coolers/scenes/', X = 'xyz-viewpro-msd901/themes/celestial-dragon/', W = 'configurador/', FONT = 'xyz-viewpro-msd901/dist/AuroraHUD/font/Alibaba-PuHuiTi-Bold.otf';
// the sculpture, ready to download instead of being sculpted in every browser
const bake = spawnSync(process.execPath, [path.join(root, W, 'hornear.mjs')], { stdio: 'inherit' });
if (bake.status) throw new Error('the sculpture could not be baked');
const { pieces } = JSON.parse(readFileSync(path.join(root, W, 'horneado/lista.json'), 'utf8'));
const FILES = { baked: pieces, strip: ['strip.js'], round: ['round.js'], carved: { strip: ['strip.js'], round: ['round.js'] }, font: 'font.otf' };

const read = (f) => readFileSync(path.join(root, f), 'utf8').replaceAll('\r\n', '\n');
// the shaders are texts, which a minifier leaves alone: their comments go first
const bare = (code) => code.replace(/(^|[\s;{}])\/\/(?=[\s/─]|\w).*$/gm, '$1').replace(/\/\*[^]*?\*\//g, '').replace(/\n[ \t]+/g, '\n').replace(/\n{2,}/g, '\n');
// plain scripts that see each other's top-level names, so those keep theirs
const small = (code, name) => { const r = minifySync(name, bare(code), { module: false, compress: true, mangle: { toplevel: false }, codegen: { removeWhitespace: true } }); if (r.errors?.length) throw new Error(`${name}: ${r.errors[0].message}`); return r.code; };
const write = (name, text) => { writeFileSync(path.join(out, name), text); console.log(`dragon/${name}: ${(Buffer.byteLength(text) / 1024).toFixed(0)} KB`); };

rmSync(out, { recursive: true, force: true });
mkdirSync(path.join(out, 'wait'), { recursive: true });
mkdirSync(path.join(out, 'sculpt'));
for (const f of new Set(Object.values(pieces).flat())) copyFileSync(path.join(root, W, 'horneado', `${f}.bin`), path.join(out, 'sculpt', `${f}.bin`));
write('strip.js', [C + 'lib/studio.js', C + 'lib/dragon-palette.js', X + 'scene.js', X + 'mock.js'].map((f) => small(read(f), f)).join(';\n'));
write('round.js', [C + 'lib/studio.js', C + 'lib/dragon-palette.js', 'aio-coolers/cam-layouts.js', C + 'engine.js', C + 'dragon.js'].map((f) => small(read(f), f)).join(';\n'));
write('load.js', `window.DRAGON_FILES=${JSON.stringify(FILES)};\n${small(read(W + 'cargar.js'), 'load.js')}`);
write('files.js', small(read(W + 'creador.js'), 'files.js'));
for (const [from, to] of [['vista.html', 'view.html'], ['taller.html', 'make.html']]) {
  const page = read(W + from).replace(/url\([^)]*\.otf\)/, 'url(font.otf)').replace('src="cargar.js"', 'src="load.js"').replace('src="creador.js"', 'src="files.js"').replace(/<script>\n([^]*?)<\/script>/, (_, code) => `<script>${small(code, to)}</script>`);
  if (/src="(cargar|creador)|url\(\.\.\//.test(page)) throw new Error(`${to} still asks for the workspace's files`);
  write(to, page);
}
copyFileSync(path.join(root, FONT), path.join(out, 'font.otf'));
for (const n of ['strip', 'round-full', 'round-dual', 'round-single', 'round-triple']) copyFileSync(path.join(root, W, 'espera', `${n}.webp`), path.join(out, 'wait', `${n}.webp`));
