"""Builds the gallery's web previews and manifest from the renders in this workspace.

  python -I scripts/build_assets.py [--release vX.Y.Z] [--stage]   previews + src/data/manifest.json
  python -I scripts/build_assets.py --retag [--release vX.Y.Z]     manifest release tags only, no previews
  python -I scripts/build_assets.py --stage-only --release vX.Y.Z  copy that release's files into release/

Releases: every download is a GitHub release asset, and the manifest records each file's SHA-256 and the
release that holds its newest copy. A file whose hash matches the previous manifest keeps its release; a new
or changed file is assigned to --release (required when anything changed). --stage / --stage-only copy only
the files assigned to --release into release/ (gitignored): that folder is exactly what the new release
needs, so publishing one changed theme uploads one file, not the whole collection.

Kraken Elite 360: each kraken-elite-360/out/<design>/<design>-<theme>.gif gets a 480x480 mp4 preview
(from its preview-*.mp4) and a webp poster.

XYZ VIEW PRO MSD901: each theme's back.mp4 has no live data (the app draws it), so the preview composites
the theme's own sample values on top. The values layer comes from the generator itself: its main() runs in
preview mode with overlay_values() wrapped to also draw on a transparent canvas. Nothing under themes/ or
dist/ is written; AuroraHUD's frozen script only gets its dead vendor font path redirected in memory.
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import types
from pathlib import Path

import numpy as np
from PIL import Image

GALLERY = Path(__file__).resolve().parent.parent
REPO = GALLERY.parent
KRAKEN_OUT = REPO / 'kraken-elite-360' / 'out'
XYZ = REPO / 'xyz-viewpro-msd901'
PUBLIC = GALLERY / 'public' / 'previews'
MANIFEST = GALLERY / 'src' / 'data' / 'manifest.json'
RELEASE = GALLERY / 'release'
FFMPEG = 'ffmpeg'

THEME_ORDER = ['verde', 'morado', 'cyan', 'morado-verde', 'morado-cyan', 'cyan-verde']
# theme name -> (generator folder, variant argument)
XYZ_THEMES = {
    'Jarvis': ('jarvis', 'morado'),
    'JarvisNeon': ('jarvis', 'morado-verde'),
    'AuroraHUD': ('aurora-hud', None),
    'AuroraNeon': ('aurora-neon', None),
    'Broadsheet': ('broadsheet', None),
    'Copperline': ('copperline', None),
    'Lowtide': ('lowtide', None),
    'Walnut': ('walnut', None),
}
XYZ_W, XYZ_H = 1280, 308       # 2/3 of the strip's 1920x462
KRAKEN_PX = 480


def ffmpeg(*args):
    subprocess.run([FFMPEG, '-hide_banner', '-loglevel', 'error', '-y', *args], check=True)


def frame_at(video, seconds):
    out = subprocess.run([FFMPEG, '-hide_banner', '-loglevel', 'error', '-ss', str(seconds), '-i', str(video),
                          '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], check=True,
                         capture_output=True).stdout
    from io import BytesIO
    return Image.open(BytesIO(out)).convert('RGB')


def webp(img, path, size):
    img.resize(size, Image.LANCZOS).save(path, 'WEBP', quality=82, method=6)


# ---------------------------------------------------------------- Kraken Elite 360

def kraken():
    dest = PUBLIC / 'kraken'
    dest.mkdir(parents=True, exist_ok=True)
    designs = {}
    for folder in sorted(p for p in KRAKEN_OUT.iterdir() if p.is_dir()):
        design = folder.name
        items = []
        for gif in folder.glob(f'{design}-*.gif'):
            theme = gif.stem[len(design) + 1:]
            if theme not in THEME_ORDER:
                continue   # e.g. jarvis-temp-*.gif inside out/jarvis/ would not match this design
            src = folder / f'preview-{design}-{theme}.mp4'
            key = f'{design}-{theme}'
            ffmpeg('-i', str(src), '-vf', f'scale={KRAKEN_PX}:{KRAKEN_PX}:flags=lanczos,format=yuv420p',
                   '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-an', '-movflags', '+faststart',
                   str(dest / f'{key}.mp4'))
            webp(frame_at(src, 4.0), dest / f'{key}.webp', (KRAKEN_PX, KRAKEN_PX))   # typing/rain designs fill in late
            items.append(dict(theme=theme, file=gif.name, bytes=gif.stat().st_size,
                              video=f'/previews/kraken/{key}.mp4', poster=f'/previews/kraken/{key}.webp',
                              source=str(gif)))
        if items:
            items.sort(key=lambda it: THEME_ORDER.index(it['theme']))
            designs[design] = items
            print(f'kraken {design}: {", ".join(i["theme"] for i in items)}', flush=True)
    return designs


# ---------------------------------------------------------------- XYZ VIEW PRO MSD901

def load_generator(slug):
    path = XYZ / 'themes' / slug / 'build.py'
    mod = types.ModuleType(f'gen_{slug.replace("-", "_")}')
    mod.__file__ = str(path)
    sys.path.insert(0, str(path.parent))
    try:
        exec(compile(path.read_text(encoding='utf-8'), str(path), 'exec'), mod.__dict__)
    finally:
        sys.path.pop(0)
    if slug == 'aurora-hud':   # frozen script: its vendor font folder is gone, use the identical bundled copy
        mod.FONT_FILE = str(XYZ / 'dist' / 'AuroraHUD' / 'font' / 'Alibaba-PuHuiTi-Bold.otf')
    return mod


def values_layer(slug, variant):
    """(layer RGBA, how) for one theme: its sample values on a transparent canvas."""
    mod = load_generator(slug)
    orig = mod.overlay_values
    got = {}

    def wrapped(img):
        base = img.copy()
        got['layer'] = orig(Image.new('RGBA', img.size, (0, 0, 0, 0))).convert('RGBA')
        got['result'] = orig(img).convert('RGB')
        got['base'] = base.convert('RGB')
        return got['result']

    mod.overlay_values = wrapped
    with tempfile.TemporaryDirectory() as tmp:
        argv = sys.argv
        sys.argv = ['build.py', 'preview', tmp] + ([variant] if variant else [])
        try:
            mod.main()
        finally:
            sys.argv = argv
    base = np.asarray(got['base'], np.float32)
    want = np.asarray(got['result'], np.float32)

    def err(layer):
        comp = Image.alpha_composite(got['base'].convert('RGBA'), layer).convert('RGB')
        return float(np.abs(np.asarray(comp, np.float32) - want).mean())

    raw = got['layer']
    a = np.asarray(raw, np.float32)
    un = a.copy()
    alpha = a[..., 3:4]
    un[..., :3] = np.where(alpha > 0, np.clip(a[..., :3] * 255 / np.maximum(alpha, 1), 0, 255), 0)
    unpremul = Image.fromarray(un.round().astype(np.uint8), 'RGBA')
    best = min(((err(raw), 'layer', raw), (err(unpremul), 'unpremultiplied layer', unpremul)), key=lambda c: c[0])
    if best[0] < 0.05:
        return best[2], f'{best[1]} (error {best[0]:.3f})'
    # fallback: the exact changed pixels over this frame (fine where the art under the values is static)
    changed = np.abs(want - base).max(axis=2) > 0
    diff = np.zeros(want.shape[:2] + (4,), np.uint8)
    diff[changed, :3] = want[changed]
    diff[changed, 3] = 255
    return Image.fromarray(diff, 'RGBA'), f'changed pixels (layer error was {best[0]:.3f})'


def xyz():
    dest = PUBLIC / 'xyz'
    dest.mkdir(parents=True, exist_ok=True)
    themes = {}
    for name, (slug, variant) in XYZ_THEMES.items():
        theme_dir = XYZ / 'dist' / name
        vmax = XYZ / 'dist' / f'{name}.vmax'
        layer, how = values_layer(slug, variant)
        with tempfile.TemporaryDirectory() as tmp:
            ov = Path(tmp) / 'values.png'
            layer.save(ov)
            # composite in RGB with the video's own matrix, then back to tagged bt709 yuv420p
            ffmpeg('-i', str(theme_dir / 'back.mp4'), '-i', str(ov), '-filter_complex',
                   '[0:v]scale=in_color_matrix=bt709,format=rgb24[bg];[bg][1:v]overlay=0:0:format=rgb,'
                   f'scale={XYZ_W}:{XYZ_H}:flags=lanczos:out_color_matrix=bt709,format=yuv420p',
                   '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-an', '-movflags', '+faststart',
                   '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                   str(dest / f'{name}.mp4'))
        webp(Image.open(theme_dir / 'demo.png').convert('RGB'), dest / f'{name}.webp', (XYZ_W, XYZ_H))
        secs = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of',
                                     'csv=p=0', str(theme_dir / 'back.mp4')], capture_output=True,
                                    text=True, check=True).stdout)
        themes[name] = dict(file=vmax.name, bytes=vmax.stat().st_size, video=f'/previews/xyz/{name}.mp4',
                            poster=f'/previews/xyz/{name}.webp', seconds=round(secs, 2), source=str(vmax))
        print(f'xyz {name}: values from {how}', flush=True)
    return themes


# ---------------------------------------------------------------- releases

def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def entries(data):
    """(manifest entry, source file) for every download."""
    for design, items in data['kraken'].items():
        for it in items:
            yield it, KRAKEN_OUT / design / it['file']
    for t in data['xyz'].values():
        yield t, XYZ / 'dist' / t['file']


def assign_releases(data, release):
    """Unchanged files keep their release; new or changed ones go to `release`. Returns the changed names."""
    old = {}
    if MANIFEST.exists():
        prev = json.loads(MANIFEST.read_text(encoding='utf-8'))
        old = {e['file']: e for e, _ in entries(prev) if 'sha256' in e and 'release' in e}
    changed = []
    for e, src in entries(data):
        digest = sha256(src)
        e['bytes'] = src.stat().st_size
        before = old.get(e['file'])
        if before and before['sha256'] == digest:
            e['sha256'], e['release'] = digest, before['release']
            continue
        if not release:
            raise SystemExit(f'{e["file"]} is new or changed: pass --release vX.Y.Z for the release that will hold it')
        e['sha256'], e['release'] = digest, release
        changed.append(e['file'])
    return changed


def stage(data, release):
    """release/ = exactly the files assigned to `release` (what that GitHub release must contain)."""
    files = [src for e, src in entries(data) if e['release'] == release]
    missing = [str(f) for f in files if not f.is_file()]
    if missing:
        raise SystemExit('missing downloads:\n  ' + '\n  '.join(missing))
    if RELEASE.exists():
        shutil.rmtree(RELEASE)
    RELEASE.mkdir()
    for f in files:
        shutil.copy2(f, RELEASE / f.name)
    size = sum(f.stat().st_size for f in files)
    print(f'staged {len(files)} files for {release} in release/ ({size / 1048576:.1f} MB)')


def write_manifest(data):
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')


def main():
    argv = sys.argv[1:]
    release = argv[argv.index('--release') + 1] if '--release' in argv else None
    if '--stage-only' in argv:
        if not release:
            raise SystemExit('--stage-only needs --release vX.Y.Z')
        stage(json.loads(MANIFEST.read_text(encoding='utf-8')), release)
        return
    if '--retag' in argv:
        data = json.loads(MANIFEST.read_text(encoding='utf-8'))
    else:
        data = {'kraken': kraken(), 'xyz': xyz()}
        for e, _ in entries(data):
            e.pop('source', None)
        total = sum(f.stat().st_size for f in PUBLIC.rglob('*') if f.is_file())
        print(f'previews: {total / 1048576:.1f} MB')
    changed = assign_releases(data, release)
    write_manifest(data)
    print(f'manifest: {MANIFEST.relative_to(GALLERY)}; '
          + (f'{len(changed)} new or changed files -> {release}' if changed else 'no downloads changed'))
    if '--stage' in argv:
        if not release:
            raise SystemExit('--stage needs --release vX.Y.Z')
        stage(data, release)


if __name__ == '__main__':
    main()
