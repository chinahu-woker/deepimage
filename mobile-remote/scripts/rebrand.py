#!/usr/bin/env python3
"""Generate the Flutter and Android assets for the supplied pixel logo."""
from pathlib import Path
import math
import subprocess

from PIL import Image, ImageDraw

app = Path(__file__).resolve().parents[1] / 'upstream/dsh-go/app'
brand = app / 'assets/brand'
res = app / 'android/app/src/main/res'

# Rectangles traced from the supplied square mark, grouped by fill. Fit the
# full silhouette inside the adaptive icon's circular safe zone.
reference = {
    'tail': [(550, 439, 716, 521), (715, 521, 797, 600), (797, 600, 878, 742),
             (715, 742, 797, 821), (463, 821, 716, 903), (816, 304, 869, 358)],
    'fin': [(459, 438, 550, 595), (460, 699, 524, 760)],
    'belly': [(376, 595, 459, 670), (391, 760, 463, 903),
              (763, 358, 816, 412), (869, 358, 923, 412)],
    'bubble': [(524, 638, 587, 699), (816, 412, 869, 465)],
}
colors = {'tail': '#762BFA', 'fin': '#2451F6', 'belly': '#087FFA', 'bubble': '#20E9EF'}
backgrounds = {'': '#FFFFFF', 'night': '#171B34', 'frost': '#EAF2FF', 'ink': '#161821'}


def grid(box):
    x0, y0, x1, y1 = box
    return tuple(round(54 + (value - center) * .081, 2)
                 for value, center in zip((x0, y0, x1, y1), (649, 603, 649, 603)))


def rectangle(x, y, r, b):
    return f'M{x} {y} C{x} {y} {r} {y} {r} {y} C{r} {y} {r} {b} {r} {b} C{r} {b} {x} {b} {x} {b} C{x} {b} {x} {y} {x} {y} Z'


parts = {name: [grid(box) for box in boxes] for name, boxes in reference.items()}
paths = {name: ' '.join(rectangle(*box) for box in boxes) for name, boxes in parts.items()}
body = ' '.join(paths[name] for name in ('tail', 'fin', 'belly'))
silhouette = f"{body} {paths['bubble']}"
tile = 'M34 18 C34 18 74 18 74 18 C83 18 90 25 90 34 C90 34 90 74 90 74 C90 83 83 90 74 90 C74 90 34 90 34 90 C25 90 18 83 18 74 C18 74 18 34 18 34 C18 25 25 18 34 18 Z'


def gradient(name, color):
    return (
        f'<linearGradient id="{name}" gradientUnits="userSpaceOnUse" x1="18" y1="18" x2="90" y2="90">'
        f'<stop offset="0" stop-color="{color}"/><stop offset="1" stop-color="{color}"/>'
        '</linearGradient>'
    )


svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">'
defs = ''.join(gradient(name, color) for name, color in {**colors, 'tile-bg': backgrounds['']}.items())
glyph = ''.join(
    f'<path id="{identifier}" fill="url(#{fill})" d="{path}"/>'
    for identifier, fill, path in [('body', 'tail', body), ('fin-layer', 'fin', paths['fin']),
                                   ('belly-layer', 'belly', paths['belly']),
                                   ('bubble-layer', 'bubble', paths['bubble'])]
)
for name in ('glyph-light.svg', 'glyph-dark.svg', 'tile.svg'):
    base = f'<path id="tile" fill="url(#tile-bg)" d="{tile}"/>' if name == 'tile.svg' else ''
    (brand / name).write_text(f'{svg}<defs>{defs}</defs>{base}{glyph}</svg>\n')
(brand / 'glyph-mono.svg').write_text(f'{svg}<path fill="currentColor" d="{silhouette}"/></svg>\n')
subprocess.run(['python3', str(app / 'tool/make_brand_mark.py')], check=True)


def mark(size, background=None, monochrome=False):
    grid_size = 108 if background is None else 72
    inset = (108 - grid_size) / 2
    scale = 4 * size / grid_size
    image = Image.new('RGBA', (4 * size, 4 * size))
    draw = ImageDraw.Draw(image)
    if background is not None:
        draw.rounded_rectangle((0, 0, 4 * size - 1, 4 * size - 1), radius=round(size * .85), fill=background)
    for name, boxes in parts.items():
        for x, y, r, b in boxes:
            left, top, right, bottom = (round((value - inset) * scale) for value in (x, y, r, b))
            draw.rectangle((left, top, right - 1, bottom - 1), fill='#F5F7FB' if monochrome else colors[name])
    return image.resize((size, size), Image.Resampling.LANCZOS)


for path in res.glob('mipmap-*/ic_launcher*.png'):
    variant = next((name for name in ('night', 'frost', 'ink') if f'_{name}' in path.stem), '')
    background = None if path.stem.endswith('_foreground') else backgrounds[variant]
    with Image.open(path) as old:
        size = old.width
    mark(size, background, monochrome=variant == 'ink').save(path)

namespace = 'xmlns:android="http://schemas.android.com/apk/res/android"'
(res / 'drawable/ic_launcher_monochrome.xml').write_text(
    f'<vector {namespace} android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">'
    f'<path android:fillColor="#FFFFFF" android:pathData="{silhouette}"/></vector>\n'
)
for variant, color in backgrounds.items():
    suffix = f'_{variant}' if variant else ''
    (res / f'drawable/ic_launcher{suffix}_background.xml').write_text(
        f'<shape {namespace}><solid android:color="{color}"/></shape>\n'
    )
sprite = mark(96)
for level,frames in [(1,1),(2,24),(3,24),(4,36)]:
 cols=min(6,frames);image=Image.new('RGBA',(120*cols,96*math.ceil(frames/cols)))
 for i in range(frames):image.alpha_composite(sprite,(i%cols*120+12,i//cols*96))
 image.save(app/f'assets/whale/whale_{level}.png')
# Original mascot artwork is excluded from this fork's redistributable sources.
for directory in ['assets/pets/deepy-whale','assets/pets/whale-girl','assets/star','tool/pet_src/deepy-whale','tool/pet_src/whale-girl','tool/whale_src']:
 import shutil
 shutil.rmtree(app/directory,ignore_errors=True)
p=app/'pubspec.yaml';p.write_text('\n'.join(l for l in p.read_text().split('\n') if 'assets/star/' not in l))
