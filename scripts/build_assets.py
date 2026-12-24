"""Builds the gallery's web previews and manifest from the renders in this workspace.

  python -I scripts/build_assets.py [--release vX.Y.Z] [--stage]   previews + src/data/manifest.json
  python -I scripts/build_assets.py --retag [--release vX.Y.Z]     manifest release tags only, no previews
  python -I scripts/build_assets.py --stage-only --release vX.Y.Z  copy that release's files into release/

The manifest is device-agnostic: `files` lists every download with its device, design and variant `axes`
(e.g. {"colour": "morado-verde", "layout": "single"}), and `cam` carries NZXT CAM's overlay geometry, read
from kraken-elite-360/cam-layouts.js so the site's sample numbers match the renderer. Names, descriptions and
how designs are grouped live in src/data/ (catalog.ts, devices.ts, axes.ts). A new screen = one adapter here
(a function returning its files) + one entry in devices.ts.

Releases: every download is a GitHub release asset, and the manifest records each file's SHA-256 and the
release that holds its newest copy. A file whose hash matches the previous manifest keeps its release; a new
or changed file is assigned to --release (required when anything changed). --stage / --stage-only copy only
the files assigned to --release into release/ (gitignored), so publishing one changed theme uploads one file.

Previews are rebuilt only when missing or older than their sources.
  Kraken Elite 360: out/<design>/<design>-<colour>[-<layout>].gif -> 480x480 mp4 + webp poster.
  XYZ VIEW PRO MSD901: the theme's back.mp4 with its own sample values composited on top (the values layer
  comes from the generator: main() runs in preview mode with overlay_values() also drawing on a transparent
  canvas; nothing under themes/ or dist/ is written).
"""
import hashlib
import json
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
KRAKEN = REPO / 'kraken-elite-360'
KRAKEN_OUT = KRAKEN / 'out'
XYZ = REPO / 'xyz-viewpro-msd901'
PUBLIC = GALLERY / 'public' / 'previews'
MANIFEST = GALLERY / 'src' / 'data' / 'manifest.json'
RELEASE = GALLERY / 'release'
FFMPEG = 'ffmpeg'

COLOURS = ['verde', 'morado', 'cyan', 'morado-verde', 'morado-cyan', 'cyan-verde']
# XYZ theme (= .vmax name) -> generator folder, generator variant, gallery design, colour axis value and
# orientation (horizontal 1920x462 unless `vertical`; a design gets an orientation axis once it has a vertical theme)
XYZ_THEMES = {
    'Jarvis': dict(gen='jarvis', variant='morado', design='jarvis', colour='morado'),
    'JarvisNeon': dict(gen='jarvis', variant='morado-verde', design='jarvis', colour='morado-verde'),
    'JarvisV': dict(gen='jarvis', variant='morado-v', design='jarvis', colour='morado', vertical=True),
    'JarvisNeonV': dict(gen='jarvis', variant='morado-verde-v', design='jarvis', colour='morado-verde', vertical=True),
    'Cosmos': dict(gen='cosmos', variant='h', design='cosmos', colour='cosmos'),
    'CosmosV': dict(gen='cosmos', variant='v', design='cosmos', colour='cosmos', vertical=True),
    'TapeDeck': dict(gen='tape-deck', variant='h', design='tapedeck', colour='tapedeck'),
    'TapeDeckV': dict(gen='tape-deck', variant='v', design='tapedeck', colour='tapedeck', vertical=True),
    'DeepSea': dict(gen='deep-sea', variant='h', design='deepsea', colour='deepsea'),
    'DeepSeaV': dict(gen='deep-sea', variant='v', design='deepsea', colour='deepsea', vertical=True),
    'DepartureBoard': dict(gen='departure-board', variant='h', design='departures', colour='departures'),
    'DepartureBoardV': dict(gen='departure-board', variant='v', design='departures', colour='departures', vertical=True),
    'Cockpit': dict(gen='cockpit', variant='h', design='cockpit', colour='cockpit'),
    'CockpitV': dict(gen='cockpit', variant='v', design='cockpit', colour='cockpit', vertical=True),
    'AuroraHUD': dict(gen='aurora-hud', design='aurora', colour='original'),
    'AuroraNeon': dict(gen='aurora-neon', design='aurora', colour='neon'),
    'AuroraHUDV': dict(gen='aurora-v', variant='hud', design='aurora', colour='original', vertical=True),
    'AuroraNeonV': dict(gen='aurora-v', variant='neon', design='aurora', colour='neon', vertical=True),
    'Broadsheet': dict(gen='broadsheet', design='broadsheet', colour='broadsheet'),
    'BroadsheetV': dict(gen='broadsheet-v', design='broadsheet', colour='broadsheet', vertical=True),
    'Copperline': dict(gen='copperline', design='copperline', colour='copperline'),
    'CopperlineV': dict(gen='copperline-v', design='copperline', colour='copperline', vertical=True),
    'Lowtide': dict(gen='lowtide', design='lowtide', colour='lowtide'),
    'LowtideV': dict(gen='lowtide-v', design='lowtide', colour='lowtide', vertical=True),
    'Walnut': dict(gen='walnut', design='walnut', colour='walnut'),
    'WalnutV': dict(gen='walnut-v', design='walnut', colour='walnut', vertical=True),
}
XYZ_W, XYZ_H = 1280, 308       # 2/3 of the strip's 1920x462 (vertical themes: 308x1280)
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


def fresh(outputs, sources):
    """True if every output exists and is newer than every source (so the preview can be kept)."""
    try:
        oldest = min(Path(o).stat().st_mtime for o in outputs)
    except FileNotFoundError:
        return False
    return all(Path(s).stat().st_mtime <= oldest for s in sources)


def cam_layouts():
    """NZXT CAM overlay geometry, straight from the renderer's cam-layouts.js."""
    out = subprocess.run(['node', '-e', "process.stdout.write(JSON.stringify(require('./cam-layouts.js').LAYOUTS))"],
                         cwd=KRAKEN, capture_output=True, encoding='utf-8', check=True).stdout   # not the console code page
    return json.loads(out)


# ---------------------------------------------------------------- Kraken Elite 360

def kraken(layouts):
    """out/<design>/<design>-<colour>[-<layout>].gif. Designs built for CAM's numbers (any file with a layout
    suffix, or a -temp name) get a layout axis; their plain files are 'dual'."""
    dest = PUBLIC / 'kraken'
    dest.mkdir(parents=True, exist_ok=True)
    files = []
    for folder in sorted(p for p in KRAKEN_OUT.iterdir() if p.is_dir()):
        design = folder.name
        found = []
        for gif in folder.glob(f'{design}-*.gif'):
            rest = gif.stem[len(design) + 1:]
            colour, _, layout = rest.rpartition('-') if rest.rsplit('-', 1)[-1] in layouts else (rest, '', '')
            if colour not in COLOURS:
                continue   # e.g. jarvis-temp-*.gif inside out/jarvis/ belongs to another design
            found.append((gif, colour, layout))
        if not found:
            continue
        cam = design.endswith('-temp') or any(layout for _, _, layout in found)
        for gif, colour, layout in found:
            key = gif.stem
            src = folder / f'preview-{key}.mp4'
            mp4, poster = dest / f'{key}.mp4', dest / f'{key}.webp'
            if not fresh([mp4, poster], [src]):
                ffmpeg('-i', str(src), '-vf', f'scale={KRAKEN_PX}:{KRAKEN_PX}:flags=lanczos,format=yuv420p',
                       '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-an', '-movflags', '+faststart', str(mp4))
                webp(frame_at(src, 4.0), poster, (KRAKEN_PX, KRAKEN_PX))   # typing/rain designs fill in late
            axes = {'colour': colour}
            if cam:
                axes['layout'] = layout or 'dual'
            files.append(dict(device='kraken', design=design, axes=axes, file=gif.name,
                              video=f'/previews/kraken/{key}.mp4', poster=f'/previews/kraken/{key}.webp'))
        print(f'kraken {design}: {len(found)} files' + (' (CAM layouts)' if cam else ''), flush=True)
    return files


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
    files = []
    tall = {t['design'] for t in XYZ_THEMES.values() if t.get('vertical')}
    for name, t in XYZ_THEMES.items():
        theme_dir = XYZ / 'dist' / name
        w, h = (XYZ_H, XYZ_W) if t.get('vertical') else (XYZ_W, XYZ_H)
        mp4, poster = dest / f'{name}.mp4', dest / f'{name}.webp'
        sources = [theme_dir / 'back.mp4', theme_dir / 'demo.png', XYZ / 'themes' / t['gen'] / 'build.py']
        if not fresh([mp4, poster], sources):
            layer, how = values_layer(t['gen'], t.get('variant'))
            with tempfile.TemporaryDirectory() as tmp:
                ov = Path(tmp) / 'values.png'
                layer.save(ov)
                # composite in RGB with the video's own matrix, then back to tagged bt709 yuv420p
                ffmpeg('-i', str(theme_dir / 'back.mp4'), '-i', str(ov), '-filter_complex',
                       '[0:v]scale=in_color_matrix=bt709,format=rgb24[bg];[bg][1:v]overlay=0:0:format=rgb,'
                       f'scale={w}:{h}:flags=lanczos:out_color_matrix=bt709,format=yuv420p',
                       '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-an', '-movflags', '+faststart',
                       '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', str(mp4))
            webp(Image.open(theme_dir / 'demo.png').convert('RGB'), poster, (w, h))
            print(f'xyz {name}: preview rebuilt, values from {how}', flush=True)
        secs = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                                     str(theme_dir / 'back.mp4')], capture_output=True, text=True, check=True).stdout)
        axes = {'colour': t['colour']}
        if t['design'] in tall:
            axes['orientation'] = 'vertical' if t.get('vertical') else 'horizontal'
        files.append(dict(device='xyz', design=t['design'], axes=axes, file=f'{name}.vmax',
                          video=f'/previews/xyz/{name}.mp4', poster=f'/previews/xyz/{name}.webp', seconds=round(secs, 2)))
    print(f'xyz: {len(files)} themes', flush=True)
    return files


ADAPTERS = {'kraken': lambda layouts: kraken(layouts), 'xyz': lambda layouts: xyz()}
SOURCES = {'kraken': lambda e: KRAKEN_OUT / e['design'] / e['file'], 'xyz': lambda e: XYZ / 'dist' / e['file']}


# ---------------------------------------------------------------- releases

def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def previous_entries():
    """file name -> entry from the current manifest (both this format and the first one, v1)."""
    if not MANIFEST.exists():
        return {}
    prev = json.loads(MANIFEST.read_text(encoding='utf-8'))
    if 'files' in prev:
        entries = prev['files']
    else:   # v1: {"kraken": {design: [..]}, "xyz": {name: {..}}}
        entries = [it for items in prev.get('kraken', {}).values() for it in items] + list(prev.get('xyz', {}).values())
    return {e['file']: e for e in entries if 'sha256' in e and 'release' in e}


def assign_releases(files, release):
    """Unchanged files keep their release; new or changed ones go to `release`. Returns the changed names."""
    old = previous_entries()
    changed = []
    for e in files:
        src = SOURCES[e['device']](e)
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


def stage(files, release):
    """release/ = exactly the files assigned to `release` (what that GitHub release must contain)."""
    src = [SOURCES[e['device']](e) for e in files if e['release'] == release]
    missing = [str(f) for f in src if not f.is_file()]
    if missing:
        raise SystemExit('missing downloads:\n  ' + '\n  '.join(missing))
    if RELEASE.exists():
        shutil.rmtree(RELEASE)
    RELEASE.mkdir()
    for f in src:
        shutil.copy2(f, RELEASE / f.name)
    print(f'staged {len(src)} files for {release} in release/ ({sum(f.stat().st_size for f in src) / 1048576:.1f} MB)')


def write_manifest(data):
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')


def main():
    argv = sys.argv[1:]
    release = argv[argv.index('--release') + 1] if '--release' in argv else None
    if '--stage-only' in argv:
        if not release:
            raise SystemExit('--stage-only needs --release vX.Y.Z')
        stage(json.loads(MANIFEST.read_text(encoding='utf-8'))['files'], release)
        return
    layouts = cam_layouts()
    if '--retag' in argv:
        data = json.loads(MANIFEST.read_text(encoding='utf-8'))
        if 'files' not in data:
            raise SystemExit('--retag needs a manifest in the current format: run a full build first')
    else:
        files = [f for name, adapt in ADAPTERS.items() for f in adapt(layouts)]
        data = {'cam': layouts, 'files': files}
        total = sum(f.stat().st_size for f in PUBLIC.rglob('*') if f.is_file())
        print(f'previews: {total / 1048576:.1f} MB')
    changed = assign_releases(data['files'], release)
    write_manifest(data)
    print(f'manifest: {len(data["files"])} files; '
          + (f'{len(changed)} new or changed -> {release}' if changed else 'no downloads changed'))
    if '--stage' in argv:
        if not release:
            raise SystemExit('--stage needs --release vX.Y.Z')
        stage(data['files'], release)


if __name__ == '__main__':
    main()
