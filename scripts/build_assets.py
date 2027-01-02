"""Builds the gallery's web previews and manifest from the renders in this workspace.

  python -I scripts/build_assets.py [--release vX.Y.Z] [--stage]   previews + src/data/manifest.json
  python -I scripts/build_assets.py --retag [--release vX.Y.Z]     manifest release tags only, no previews
  python -I scripts/build_assets.py --stage-only --release vX.Y.Z  copy that release's files into release/
  python -I scripts/build_assets.py --live                         only public/live/ and src/data/dragon.json

The manifest is device-agnostic: `files` lists every download with its device, design and variant `axes`
(e.g. {"colour": "morado-verde", "layout": "single"}), `cam` carries NZXT CAM's overlay geometry, read
from aio-coolers/cam-layouts.js so the site's sample numbers match the renderer, and `palette` the
Kraken colours and themes from aio-coolers/palette.js (swatches and the colour order). Names, descriptions and
how designs are grouped live in src/data/ (catalog.ts, devices.ts, axes.ts). A new screen = one adapter here
(a function returning its files) + one entry in devices.ts.

Releases: every download is a GitHub release asset, and the manifest records each file's SHA-256 and the
release that holds its newest copy. A file whose hash matches the previous manifest keeps its release; a new
or changed file is assigned to --release (required when anything changed). --stage / --stage-only copy only
the files assigned to --release into release/ (gitignored), so publishing one changed theme uploads one file.
Versions: when a file changes, its previous copy is kept in the entry's `history` (release, size, SHA-256; oldest
first), and the site lists it under "Versions". src/data/releases.json holds each release's date (added here for a
new one) and, written by hand, what changed for the files it replaced.

Previews are rebuilt only when missing or older than their sources.
  Kraken Elite 360: the designs play live in the page. The engines are copied into public/live/
  (play.html runs one design in any colour, layout and screen, exactly as render.mjs records it), and each GIF
  gets an AVIF poster, 480x480 or 240x240 for the smallest screen (4:4:4, so thin purple text stays sharp) from its frame at 4 s. Each file's `live`
  is the play.html URL for it.
  The full-colour designs (aio-coolers/scenes/) are too heavy to draw live on a phone: play-video.html plays a short
  recording of each instead (previews/kraken/video/), with the same messages as play.html.
  Make your dragon (/create/): the page runs the dragon itself, for both screens, and makes the files in the visitor's
  browser. scripts/dragon.mjs writes its code to public/live/dragon/, minified, and src/data/dragon.json has its
  colours, names and fixed combinations. Those combinations' files (configurador/combinaciones.mjs) are in the manifest
  as the design 'celestial', which has no page of its own; /create/ offers them.
  XYZ VIEW PRO MSD901: the theme's back.mp4 with its own sample values composited on top (the values layer
  comes from the generator: main() runs in preview mode with overlay_values() also drawing on a transparent
  canvas; nothing under themes/ or dist/ is written).
"""
import datetime
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
import types
from pathlib import Path

import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor

GALLERY = Path(__file__).resolve().parent.parent
REPO = GALLERY.parent
KRAKEN = REPO / 'aio-coolers'
KRAKEN_OUT = KRAKEN / 'out'
XYZ = REPO / 'xyz-viewpro-msd901'
PUBLIC = GALLERY / 'public' / 'previews'
LIVE = GALLERY / 'public' / 'live'
# what play.html needs, copied from aio-coolers/ (fonts/ goes too)
LIVE_FILES = ['play.html', 'palette.js', 'glow.js', 'cam-layouts.js', 'neon.js', 'designs.js', 'designs-temp.js',
              'jarvis.js', 'fonts.css', 'play-video.html']
MANIFEST = GALLERY / 'src' / 'data' / 'manifest.json'
DRAGON = MANIFEST.with_name('dragon.json')
RELEASES = MANIFEST.with_name('releases.json')
FEATURED = GALLERY / 'src' / 'data' / 'featured.json'   # design -> the variant cards open on (catalog.ts reads it too)
RELEASE = GALLERY / 'release'
FFMPEG = 'ffmpeg'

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
# a square Kraken file's suffix is its screen (SCREENS in cam-layouts.js); posters are as big as the LCD at most
KRAKEN_PX = {'round': 480, 'square': 480, 'mini': 240}
# the second a full-colour design's poster is taken at, when 4 isn't its best moment
SCENE_AT = {'dragon': 2, 'tren': 6, 'basquet': 3.6, 'rueda': 3, 'gatos': 4.8, 'perros': .3}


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


def avif(img, path, size):
    # 4:4:4: lossy WebP and AVIF 4:2:0 halve the colour resolution, which blurs thin purple lines and text
    img.resize(size, Image.LANCZOS).save(path, 'AVIF', quality=62, subsampling='4:4:4', speed=4)


def fresh(outputs, sources):
    """True if every output exists and is newer than every source (so the preview can be kept)."""
    try:
        oldest = min(Path(o).stat().st_mtime for o in outputs)
    except FileNotFoundError:
        return False
    return all(Path(s).stat().st_mtime <= oldest for s in sources)


def kraken_js(expr):
    """A JSON value computed by node in aio-coolers/ (read as UTF-8, not the console code page)."""
    out = subprocess.run(['node', '-e', f'process.stdout.write(JSON.stringify({expr}))'],
                         cwd=KRAKEN, capture_output=True, encoding='utf-8', check=True).stdout
    return json.loads(out)


def cam_layouts():
    """NZXT CAM overlay geometry, straight from the renderer's cam-layouts.js."""
    return kraken_js("require('./cam-layouts.js').LAYOUTS")


def palette():
    """Kraken colours (hex), themes ([structure, live]) and their order, from the renderer's palette.js."""
    p = kraken_js("require('./palette.js')")
    return {'colors': {k: '#%02x%02x%02x' % tuple(v) for k, v in p['COLORS'].items()},
            'themes': p['THEMES'], 'order': p['NAMES']}


def sync_live():
    """public/live/ = exactly the engine files play.html needs (and dragon/, which scripts/dragon.mjs writes), copied when they differ."""
    want = {f: KRAKEN / f for f in LIVE_FILES}
    want.update({f'fonts/{p.name}': p for p in (KRAKEN / 'fonts').glob('*.woff2')})
    copied = 0
    for rel, src in want.items():
        dst = LIVE / rel
        if not dst.is_file() or dst.read_bytes() != src.read_bytes():
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
            copied += 1
    for f in [p for p in LIVE.rglob('*') if p.is_file()]:
        if f.relative_to(LIVE).as_posix() not in want and 'dragon' not in f.relative_to(LIVE).parts:
            f.unlink()
    print(f'live player: {len(want)} files, {copied} updated', flush=True)


def live_version():
    """A mark of what is in public/live/. Players are asked for with it (catalog.ts), so no browser plays one it kept from before."""
    return hashlib.sha256(b''.join((KRAKEN / f).read_bytes() for f in LIVE_FILES)).hexdigest()[:8]


# ---------------------------------------------------------------- make your dragon

def dragon_data():
    """src/data/dragon.json: the choices of /create/ with their names (en, es) and dots, the usual ones, and the fixed combinations."""
    data = kraken_js("""(() => { const P = require('./scenes/lib/dragon-palette.js'), pick = s => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, { name: v.name, dot: [].concat(v.dot || []) }]));
      return { sets: { dragon: pick(P.DRAGONS), accent: pick(P.ACCENTS), sky: pick(P.SKIES), metal: pick(P.METALS), screws: pick(P.SCREWS), jewels: pick(P.JEWELS), gem: pick(P.GEMS) }, usual: P.tidy(),
        ready: Object.fromEntries(Object.entries(P.PRESETS).map(([k, v]) => [k, { name: v.name, file: v.file, o: P.tidy(v.o) }])) }; })()""")
    subprocess.run(['node', str(GALLERY / 'scripts' / 'dragon.mjs')], check=True)
    data['mark'] = hashlib.sha256(b''.join(f.read_bytes() for f in sorted((LIVE / 'dragon').rglob('*')) if f.is_file())).hexdigest()[:8]
    text = json.dumps(data, indent=1, ensure_ascii=False) + '\n'
    if not DRAGON.is_file() or DRAGON.read_text(encoding='utf-8') != text:
        DRAGON.write_text(text, encoding='utf-8')
    return data


def dragon_ready():
    """The fixed combinations: Dragon<Name>.vmax for the strip, dragon-<key>[-<cam>].gif for round coolers. Small pictures of each
    for /create/, and the moving ones of the home page's card: five combinations in one loop."""
    dest, files = PUBLIC / 'dragon', []
    dest.mkdir(parents=True, exist_ok=True)
    data, layouts = dragon_data(), ['full', 'dual', 'single', 'triple']
    for key, c in data['ready'].items():
        vmax, demo = XYZ / 'dist' / f"{c['file']}.vmax", XYZ / 'dist' / c['file'] / 'demo.png'
        gifs = {cam: KRAKEN_OUT / 'dragon' / (f'dragon-{key}.gif' if cam == 'dual' else f'dragon-{key}-{cam}.gif') for cam in layouts}
        if not vmax.is_file() or not all(g.is_file() for g in gifs.values()):
            print(f'dragon {key}: not made yet, left out', flush=True)
            continue
        small, disc = dest / f'{key}-strip.webp', dest / f'{key}-round.webp'
        if not fresh([small], [demo]):
            webp(Image.open(demo).convert('RGB'), small, (560, 135))
        if not fresh([disc], [gifs['full']]):
            webp(frame_at(gifs['full'], 2), disc, (200, 200))
        files.append(dict(device='xyz', design='celestial', axes={'colour': key}, file=vmax.name, poster=f'/previews/dragon/{small.name}', seconds=20))
        files += [dict(device='kraken', design='celestial', axes={'colour': key, 'layout': cam}, file=g.name, poster=f'/previews/dragon/{disc.name}', seconds=20, fps=20) for cam, g in gifs.items()]
    if len(files) == 5 * len(data['ready']):
        dragon_loops(dest, data)
    print(f'dragon: {len(files)} ready-made files', flush=True)
    return files


SHOWN = ['volcan', 'galaxia', 'olas', 'carbono', 'aurora']   # the home page's card turns from one into the next


def dragon_loops(dest, data):
    """strip.mp4, round.mp4 and dual.mp4: four seconds of each of SHOWN, at the same moment of the loop, melting into the next."""
    for name, size, source in (('strip', '1280:308', None), ('round', '448:448', '-full'), ('dual', '448:448', '')):
        src = [XYZ / 'dist' / data['ready'][k]['file'] / 'back.mp4' if name == 'strip' else KRAKEN_OUT / 'dragon' / f'dragon-{k}{source}.gif' for k in SHOWN]
        out, still = dest / f'{name}.mp4', dest / f'{name}.webp'
        if fresh([out, still], src):
            continue
        fps, cut, args, graph = (30 if name == 'strip' else 20), .6, [], []
        for i, f in enumerate(src):   # a little more than its four seconds, which the next one covers; the last one melts into the first's beginning
            args += ['-stream_loop', '1', '-ss', str(4 * i), '-t', str(4 + cut), '-i', str(f)]   # round again: the last one runs past its end
            if name == 'strip':
                args += ['-i', str(XYZ / 'dist' / f"{data['ready'][SHOWN[i]]['file']}-values.png")]
                graph.append(f'[{2 * i}:v]scale=in_color_matrix=bt709,format=rgb24[b{i}];[b{i}][{2 * i + 1}:v]overlay=0:0:format=rgb,setpts=PTS-STARTPTS,fps={fps}[v{i}]')
            else:
                graph.append(f'[{i}:v]format=rgb24,setpts=PTS-STARTPTS,fps={fps}[v{i}]')
        n = len(src)
        graph.append(f'[v0]split[a0][z]')
        last = 'a0'
        for i in range(1, n):
            graph.append(f'[{last}][v{i}]xfade=transition=fade:duration={cut}:offset={4 * i}[x{i}]')
            last = f'x{i}'
        # the end: the last one melts into the first again, and the loop starts after that melt
        graph.append(f'[z]trim=0:{cut},setpts=PTS-STARTPTS,fps={fps}[y];[{last}][y]xfade=transition=fade:duration={cut}:offset={4 * n}[w];[w]trim={cut}:{4 * n + cut},setpts=PTS-STARTPTS,fps={fps},scale={size}:flags=lanczos:out_color_matrix=bt709,format=yuv420p[o]')
        ffmpeg(*args, '-filter_complex', ';'.join(graph), '-map', '[o]', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '28' if name == 'strip' else '31', '-g', '600', '-an', '-movflags', '+faststart',
               '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', str(out))
        w, h = map(int, size.split(':'))
        webp(frame_at(out, 0), still, (w, h))
        if name == 'strip':   # the picture shown where the page is shared: the strip over a wide card
            card = Image.new('RGB', (1200, 630), (12, 9, 22))
            for i, k in enumerate(['volcan', 'galaxia']):
                card.paste(Image.open(XYZ / 'dist' / data['ready'][k]['file'] / 'demo.png').convert('RGB').resize((1160, 279), Image.LANCZOS), (20, 24 + i * 303))
            card.save(dest / 'og.jpg', 'JPEG', quality=88)
        print(f'dragon {name}.mp4: {out.stat().st_size / 1048576:.1f} MB', flush=True)


# ---------------------------------------------------------------- Kraken Elite 360

def scene_kinds():
    """Each scene that isn't a draft: { kinds: its versions, in order ([] without them), axis: 'breed' or 'colour', gems: for
    each version of a design with a gem, [the colour it comes in, its stone, whether that's the colour's usual one] }, from
    the scene files themselves."""
    return kraken_js("""(() => { const fs = require('fs'), vm = require('vm'), g = vm.createContext({ Scenes: {} }); g.window = g;
      const run = f => vm.runInContext(fs.readFileSync('scenes/' + f, 'utf8'), g); run('engine.js'); run('lib/pets.js'); run('lib/studio.js');
      for (const f of fs.readdirSync('scenes')) if (f.endsWith('.js') && f !== 'engine.js') run(f);
      return Object.fromEntries(Object.entries(g.Scenes).filter(([, s]) => !s.draft).map(([k, s]) => [k, { kinds: Object.keys(s.kinds || {}), axis: s.axis || 'breed',
        gems: s.stones ? Object.fromEntries(Object.entries(s.kinds).map(([v, o]) => [v, [(o.of ?? v) || 'original', o.stone || s.stones[v], !('of' in o)]])) : {} }])); })()""")


def scenes(layouts, dest):
    """The full-colour designs: out/<design>/<design>[-<layout>].gif for each scenes/<design>.js (Dual has the plain name).
    They come in their own colours, so their colour axis has one value, 'original'; the ones with breeds have a breed axis
    instead (<design>-<breed>[-<layout>].gif) and a small picture of each for its button, and the ones in several colours use the
    colour axis (a version without a name is 'original' here; its previews carry that name). Returns their files, the posters to
    make and the recordings to encode."""
    files, posters, videos = [], [], []
    for design, scene in sorted(scene_kinds().items()):
        kinds, axis = scene['kinds'], scene['axis']
        at = SCENE_AT.get(design, 4)
        for kind in kinds or ['']:
            name = f'{design}-{kind}' if kind else design
            if not (KRAKEN_OUT / design / f'{name}.gif').is_file():
                print(f'kraken {name}: not rendered, left out', flush=True)
                continue
            look = kind or ('original' if kinds else '')   # as the page and its player call it
            colour, gem, usual = scene['gems'].get(kind, (look, None, True))
            if gem:
                look = colour if usual else f'{colour}-{gem}'
            shown = f'{design}-{look}' if look else design
            for layout in layouts:
                stem = name if layout == 'dual' else f'{name}-{layout}'
                gif, rec = KRAKEN_OUT / design / f'{stem}.gif', KRAKEN_OUT / design / f'preview-{stem}.mp4'
                full = KRAKEN_OUT / design / f'{name}-full.gif'
                poster = dest / (f'{shown}.avif' if layout == 'dual' else f'{shown}-{layout}.avif')
                video = dest / 'video' / f'{shown}-{layout}.mp4'
                if not fresh([poster], [gif]):
                    posters.append((gif, poster, KRAKEN_PX['round'], at))
                if not fresh([video], [rec]):
                    videos.append((gif, rec, video))
                axes = {axis: look} if look else {'colour': 'original'}
                if gem:
                    axes = {'colour': colour, 'gem': gem}
                entry = dict(device='kraken', design=design, axes={**axes, 'layout': layout, 'screen': 'round'}, file=gif.name,
                             live=f'/live/play-video.html?design={design}' + (f'&theme={look}' if look else '') + f'&cam={layout}'
                                  + (f'&at={at}' if at != 4 else ''),
                             clip=f'/previews/kraken/video/{video.name}', poster=f'/previews/kraken/{poster.name}', seconds=loop_of(gif))
                if fps_of(gif) != 25:
                    entry['fps'] = fps_of(gif)
                if axis == 'breed' and kind:
                    thumb = dest / 'thumb' / f'{name}.avif'
                    thumb.parent.mkdir(parents=True, exist_ok=True)
                    if layout == 'full' and not fresh([thumb], [full]):
                        posters.append((full, thumb, 144, at))
                    entry['thumb'] = f'/previews/kraken/thumb/{thumb.name}'
                if layout == 'dual' and kind in ('', kinds[0] if kinds else ''):   # the page opens on it; its social picture is
                    og = dest / 'og' / f'{design}.jpg'                             # the full-screen version, which looks best alone
                    if not fresh([og], [full]):
                        posters.append((full, og, KRAKEN_PX['round'], at))
                    entry['og'] = f'/previews/kraken/og/{design}.jpg'
                files.append(entry)
    return files, posters, videos


def loop_of(gif):
    """A GIF's loop in seconds: 25 fps, or 20 for the slow ones."""
    with Image.open(gif) as im:
        return round(im.n_frames * im.info['duration'] / 1000, 2)


def fps_of(gif):
    with Image.open(gif) as im:
        return round(1000 / im.info['duration'])


def record(job):
    """One loop of a recording, at the size the page shows it; the long loops a little smaller, to keep the site light."""
    gif, rec, video = job
    video.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg('-t', str(loop_of(gif)), '-i', str(rec), '-vf', 'scale=480:480:flags=lanczos' if loop_of(gif) < 12 else 'scale=448:448:flags=lanczos', '-c:v', 'libx264', '-preset', 'veryslow',
           '-crf', '25' if loop_of(gif) < 12 else '34', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', str(video))


def kraken(layouts, colours):
    """out/<design>/<design>-<colour>[-<layout>].gif, and <design>-<colour>-square / -mini for square LCDs: those are
    always the full-screen layout, and a design that has them gets a `screen` axis. Designs built for CAM's numbers (any file with a layout
    suffix, or a -temp name) get a layout axis; their plain files are 'dual'. A pair such as jarvis (full screen)
    and jarvis-temp (for CAM's numbers) is one design in the gallery, 'jarvis', with the first as its 'full'
    layout; file names and the player keep the renderer's names. Previews play live (play.html); each file gets an AVIF poster, and posters of files that are gone are deleted."""
    sync_live()
    dest = PUBLIC / 'kraken'
    (dest / 'og').mkdir(parents=True, exist_ok=True)
    featured = json.loads(FEATURED.read_text(encoding='utf-8')).get('kraken', {})
    files, todo, videos = scenes(layouts, dest)
    made = {f['design'] for f in files}
    print(f'kraken full-colour designs: {len(made)}, {len(files)} files', flush=True)
    folders = sorted(p for p in KRAKEN_OUT.iterdir() if p.is_dir())
    names = {p.name for p in folders}
    for folder in folders:
        design = folder.name
        if design in made or (KRAKEN / 'scenes' / f'{design}.js').is_file():   # a draft scene isn't listed
            continue
        shown = design.removesuffix('-temp') if design.removesuffix('-temp') in names else design   # its page
        plain = 'full' if f'{design}-temp' in names else 'dual'   # what a file without a layout suffix is
        found = []
        for gif in folder.glob(f'{design}-*.gif'):
            rest = gif.stem[len(design) + 1:]
            colour, _, last = rest.rpartition('-')
            screen = last if last in ('square', 'mini') else 'round'
            layout = last if last in layouts else ''
            if screen == 'round' and not layout:
                colour = rest
            if colour not in colours:
                continue   # e.g. jarvis-temp-*.gif inside out/jarvis/ belongs to another design
            found.append((gif, colour, layout, screen))
        if not found:
            continue
        cam = design.endswith('-temp') or plain == 'full' or any(layout for _, _, layout, _ in found)
        own_full = any(layout == 'full' for _, _, layout, _ in found)   # its full screen is a layout, not another drawing
        for gif, colour, layout, screen in sorted(found):
            key = gif.stem
            poster = dest / f'{key}.avif'
            if not fresh([poster], [gif]):
                todo.append((gif, poster, KRAKEN_PX[screen], 4))
            axes = {'colour': colour}
            if cam:
                axes['layout'] = 'full' if screen != 'round' else layout or plain
            axes['screen'] = screen
            mode = 'full' if screen != 'round' and own_full else layout or 'dual'
            entry = dict(device='kraken', design=shown, axes=axes, file=gif.name,
                         live=f'/live/play.html?design={design}&theme={colour}&cam={mode}'
                              + (f'&screen={screen}' if screen != 'round' else ''),
                         poster=f'/previews/kraken/{key}.avif')
            if colour == featured.get(shown) and not layout and plain == 'dual' and screen == 'round':   # social previews can't read AVIF: a JPEG
                og = dest / 'og' / f'{shown}.jpg'
                if not fresh([og], [gif]):
                    todo.append((gif, og, KRAKEN_PX[screen], 4))
                entry['og'] = f'/previews/kraken/og/{shown}.jpg'
            files.append(entry)
        print(f'kraken {design}: {len(found)} files' + (' (CAM layouts)' if cam else ''), flush=True)
    # posters: the GIF's frame at 4 s (typing and rain designs fill in late)
    def poster(job):
        gif, out, px, at = job
        img = frame_at(gif, at)
        if out.suffix == '.jpg':
            img.resize((px, px), Image.LANCZOS).save(out, 'JPEG', quality=88, subsampling=0)
        else:
            avif(img, out, (px, px))
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(poster, todo))
        list(pool.map(record, videos))
    square = {f['design'] for f in files if f['axes']['screen'] != 'round'}
    for f in files:
        if f['design'] not in square:
            del f['axes']['screen']
    keep = {f[k].removeprefix('/previews/kraken/') for f in files for k in ('poster', 'og', 'clip', 'thumb') if k in f}
    stale = [p for p in dest.rglob('*') if p.is_file() and p.relative_to(dest).as_posix() not in keep]
    for p in stale:
        p.unlink()
    print(f'kraken: {len(files)} files, {len(todo)} posters made, {len(stale)} old previews removed', flush=True)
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


ADAPTERS = {'kraken': lambda ctx: kraken(ctx['cam'], ctx['palette']['order']), 'xyz': lambda ctx: xyz(), 'dragon': lambda ctx: dragon_ready()}
# a Kraken file's folder is the renderer's design (jarvis-temp), which its player address names
SOURCES = {'kraken': lambda e: KRAKEN_OUT / 'dragon' / e['file'] if e['design'] == 'celestial' else KRAKEN_OUT / re.search(r'design=([\w-]+)', e['live'])[1] / e['file'],
           'xyz': lambda e: XYZ / 'dist' / e['file']}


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
    """Unchanged files keep their release; new or changed ones go to `release`, and a changed file's published copy
    moves to its `history`. Returns the names of the new or changed files, and of those that replace a copy."""
    old = previous_entries()
    changed, replaced = [], []
    for e in files:
        src = SOURCES[e['device']](e)
        digest = sha256(src)
        e['bytes'] = src.stat().st_size
        before = old.get(e['file'])
        history = list(before.get('history', [])) if before else []
        e.pop('history', None)
        if before and before['sha256'] == digest:
            e['sha256'], e['release'] = digest, before['release']
            if history:
                e['history'] = history
            continue
        if not release:
            raise SystemExit(f'{e["file"]} is new or changed: pass --release vX.Y.Z for the release that will hold it')
        e['sha256'], e['release'] = digest, release
        # a copy built for this same release was never published, so it isn't a version
        if before and before['release'] != release:
            history.append({k: before[k] for k in ('release', 'bytes', 'sha256')})
            replaced.append(e['file'])
        if history:
            e['history'] = history
        changed.append(e['file'])
    return changed, replaced


def date_release(release, replaced):
    """Adds a new release to releases.json with today's date, and asks for its note if it replaced files."""
    data = json.loads(RELEASES.read_text(encoding='utf-8'))
    if release not in data:
        data[release] = {'date': datetime.date.today().isoformat()}
        RELEASES.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    if replaced and not (data[release].get('note') or data[release].get('repack')):
        print(f'{release} replaces {len(replaced)} files: write what changed in {RELEASES.name} '
              '("note": {"en", "es"}, or "repack": true if the themes themselves are the same)')


def asset_name(e):
    """The name a file is published under: a GIF that replaces earlier versions carries its number (-v2). See
    assetName in src/data/versions.ts and version_names.mjs, which numbers the earlier copies."""
    n = len(e.get('history', [])) + 1
    return f'{e["file"][:-4]}-v{n}.gif' if n > 1 and e['file'].endswith('.gif') else e['file']


def stage(files, release):
    """release/ = exactly the files assigned to `release` (what that GitHub release must contain)."""
    entries = [e for e in files if e['release'] == release]
    src = [SOURCES[e['device']](e) for e in entries]
    missing = [str(f) for f in src if not f.is_file()]
    if missing:
        raise SystemExit('missing downloads:\n  ' + '\n  '.join(missing))
    if RELEASE.exists():
        shutil.rmtree(RELEASE)
    RELEASE.mkdir()
    for e, f in zip(entries, src):
        shutil.copy2(f, RELEASE / asset_name(e))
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
    if '--live' in argv:
        sync_live()
        dragon_data()
        return
    ctx = {'cam': cam_layouts(), 'palette': palette()}
    if '--retag' in argv:
        data = json.loads(MANIFEST.read_text(encoding='utf-8'))
        if 'files' not in data:
            raise SystemExit('--retag needs a manifest in the current format: run a full build first')
    else:
        files = [f for name, adapt in ADAPTERS.items() for f in adapt(ctx)]
        data = {'cam': ctx['cam'], 'palette': ctx['palette'], 'player': live_version(), 'files': files}
        total = sum(f.stat().st_size for f in PUBLIC.rglob('*') if f.is_file())
        print(f'previews: {total / 1048576:.1f} MB')
    changed, replaced = assign_releases(data['files'], release)
    write_manifest(data)
    if changed:
        date_release(release, replaced)
    print(f'manifest: {len(data["files"])} files; '
          + (f'{len(changed)} new or changed -> {release}' if changed else 'no downloads changed'))
    if '--stage' in argv:
        if not release:
            raise SystemExit('--stage needs --release vX.Y.Z')
        stage(data['files'], release)


if __name__ == '__main__':
    main()
