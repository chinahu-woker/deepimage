#!/usr/bin/env python3
"""Render the approved deepOperation wordmark for the mobile clients and plugin."""
import math
import re
import shutil
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw

from launcher_art import render as render_launcher_art

root = Path(__file__).resolve().parents[2]
app = root / 'mobile-remote/upstream/dsh-go/app'
sys.path.insert(0, str(app / 'tool'))
from make_brand_mark import area_centroid, f, flatten, paths

plugin = root / 'dist/media-desk-integration/assets'
source = (plugin / 'do-mark.svg').read_text()
palette = {'mist': '#F4EEE3', 'night': '#232420', 'frost': '#E2DCE6', 'ink': '#10110F'}
ink, cream = palette['night'], palette['mist']
brand = app / 'assets/brand'
res = app / 'android/app/src/main/res'

# All launcher masters share Android's 108-unit adaptive grid. Its visible
# square is 72 units; the entire mark fits inside the 66-unit safe circle.
def fit(data):
    def pair(match):
        x, y = map(float, match.groups())
        return f'{f(54 + (x-72)*.4)} {f(54 + (y-37.5)*.4)}'
    return re.sub(r'(-?[\d.]+) (-?[\d.]+)', pair, data)

geometry = {k: fit(d) for k, d in re.findall(r'<path id="([^"]+)"[^>]* d="([^"]+)"', source)}
letters = ''.join(f'<path id="{k}" fill-rule="evenodd" d="{d}"/>' for k, d in geometry.items())
tile = '<path id="tile" fill="#F4EEE3" d="M34 18 C34 18 74 18 74 18 C83 18 90 25 90 34 C90 34 90 74 90 74 C90 83 83 90 74 90 C74 90 34 90 34 90 C25 90 18 83 18 74 C18 74 18 34 18 34 C18 25 25 18 34 18 Z"/>'
for name, color in [('glyph-light', ink), ('glyph-dark', cream), ('glyph-mono', 'currentColor'), ('tile', ink)]:
    (brand / f'{name}.svg').write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" fill="{color}">'
        f'{tile if name == "tile" else ""}{letters}</svg>\n')
subprocess.run([sys.executable, str(app / 'tool/make_brand_mark.py')], check=True)
polys = [poly for contours in paths((brand / 'glyph-light.svg').read_text()).values()
         for poly in flatten(contours, 48)]

@lru_cache(maxsize=64)
def mark(size, grid=72, color=ink):
    scale = size * 3 / grid
    offset = (108-grid)/2
    mask = Image.new('L', (size*3, size*3))
    draw = ImageDraw.Draw(mask)
    for points in polys:
        draw.polygon([((x-offset)*scale, (y-offset)*scale) for x,y in points],
                     fill=255 if area_centroid(points)[0] > 0 else 0)
    out = Image.new('RGBA', (size, size), color)
    out.putalpha(mask.resize(out.size, Image.Resampling.LANCZOS))
    return out

def write_icon(path, *, variant='mist', grid=72, shape='square'):
    with Image.open(path) as old:
        size = old.width
    color = cream if variant in ('night','ink') else ink
    glyph = mark(size, grid, color)
    if shape == 'layer':
        glyph.save(path)
        return
    out = Image.new('RGBA', glyph.size, palette[variant])
    out.alpha_composite(glyph)
    if shape in ('round', 'rounded'):
        alpha = Image.new('L', (size*3, size*3))
        radius = size*1.5 if shape == 'round' else size*.65
        ImageDraw.Draw(alpha).rounded_rectangle((0, 0, size*3-1, size*3-1), radius, fill=255)
        out.putalpha(alpha.resize(out.size, Image.Resampling.LANCZOS))
    else:
        out = out.convert('RGB')
    out.save(path)

def variant_of(name):
    return next((n for n in ('night', 'frost', 'ink') if n in name.lower()), 'mist')

for path in res.glob('mipmap-*/ic_launcher*.png'):
    adaptive = path.stem.endswith('_foreground')
    shape = 'layer' if adaptive else 'round' if path.stem.endswith('_round') else 'rounded'
    write_icon(path, variant=variant_of(path.stem), grid=108 if adaptive else 72, shape=shape)
ns = 'xmlns:android="http://schemas.android.com/apk/res/android"'
(res/'drawable/ic_launcher_monochrome.xml').write_text(
    f'<vector {ns} android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">'
    f'<path android:fillColor="#FFFFFF" android:fillType="evenOdd" android:pathData="{" ".join(geometry.values())}"/></vector>\n')
for name, color in palette.items():
    suffix = '' if name == 'mist' else '_'+name
    (res/f'drawable/ic_launcher{suffix}_background.xml').write_text(
        f'<shape {ns}><solid android:color="{color}"/></shape>\n')

ios = app/'ios/Runner/Assets.xcassets'
for path in [*ios.glob('AppIcon*.appiconset/*.png'), *ios.glob('LaunchIcon*.imageset/*.png')]:
    write_icon(path, variant=variant_of(path.parent.name),
               shape='rounded' if path.parent.suffix == '.imageset' else 'square')

for path in (app/'ohos/AppScope/resources/base/media').glob('*.png'):
    variant = variant_of(path.stem)
    if 'foreground' in path.stem:
        write_icon(path, variant=variant, shape='layer')
    elif 'background' in path.stem:
        with Image.open(path) as old:
            image = Image.new('RGB', old.size, palette[variant])
        image.save(path)
ohos_media = app/'ohos/AppScope/resources/base/media'
for layer in ['foreground', 'background']:
    shutil.copyfile(ohos_media/f'{layer}.png', app/f'ohos/entry/src/main/resources/base/media/{layer}.png')
for name in ['icon', 'start_icon']:
    write_icon(app/f'ohos/entry/src/main/resources/base/media/{name}.png', shape='rounded')

render_launcher_art(app)

for level, frames in [(1,1),(2,24),(3,24),(4,36)]:
    cols = min(6, frames)
    sheet = Image.new('RGBA', (120*cols, 96*math.ceil(frames/cols)))
    for i in range(frames):
        sheet.alpha_composite(mark(96), (i%cols*120+12, i//cols*96))
    sheet.save(app/f'assets/whale/whale_{level}.png')

for directory in (root/'assets', plugin):
    for name in ('icon.png', 'deepimage-logo.png'):
        write_icon(directory/name, shape='rounded')

# Keep the existing fork policy for separately licensed upstream artwork.
for directory in ['assets/pets/deepy-whale', 'assets/pets/whale-girl', 'assets/star',
                  'tool/pet_src/deepy-whale', 'tool/pet_src/whale-girl', 'tool/whale_src']:
    shutil.rmtree(app/directory, ignore_errors=True)
pubspec = app/'pubspec.yaml'
pubspec.write_text('\n'.join(line for line in pubspec.read_text().split('\n') if 'assets/star/' not in line))
