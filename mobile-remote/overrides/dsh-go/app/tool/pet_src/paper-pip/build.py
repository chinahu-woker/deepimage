"""Render Paper Pip's original vector poses to the app's schema-1 PNG sheets.
Run with Python, CairoSVG and Pillow. No network or fonts are used.
"""
from io import BytesIO
from pathlib import Path
import json
import math

import cairosvg
from PIL import Image

OUT = Path(__file__).resolve().parents[3] / "assets/pets/paper-pip"
INK, CREAM, WHEAT = "#38332f", "#fff4d9", "#ebc67c"
PLUM, IRIS, PEACH = "#74627c", "#bca9c8", "#dd8359"
SIDE, DENSITY, FRAMES = 128, 2, 10
# One cycle in ms. Idle's held first frame also serves as the quiet/reduced-motion pose.
PERIOD = dict(idle=2600, ponder=1850, write=920, shuffle=1180, tidy=1350, wave=850,
              hop=780, worry=1450, deliver=1080, nap=2750, stretch=1160, fly=760,
              peek=950, tickle=720, held=1100)


def path(d, fill, stroke="none", width=1.5):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>'


def group(transform, *art):
    return f'<g transform="{transform}">{"".join(art)}</g>'


def dot(x, y, r, color):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}"/>'


def pose(action, i):
    phase = 2 * math.pi * i / FRAMES
    swing, beat = math.sin(phase), (1 - math.cos(phase)) / 2
    sleeping = action == "nap"
    airborne = action in {"fly", "hop", "held"}
    lift = {"fly": 6+5*beat, "hop": 12*beat, "held": 6}.get(action, 0)
    body_roll = {"ponder": -8*beat, "worry": -4+2*swing, "tidy": 6*swing,
                 "peek": -9*beat, "tickle": 7*swing, "held": 9*swing,
                 "stretch": -9*beat}.get(action, 0)
    head_turn = {"ponder": -14*beat, "write": 12*beat, "tidy": 11*beat,
                 "deliver": -3, "hop": -5*beat, "peek": -12*beat,
                 "worry": 6, "nap": 10, "stretch": -8*beat}.get(action, -2*beat)
    wing_lift = {"fly": 38*swing+14, "wave": 37*beat, "hop": 25*beat,
                 "shuffle": 18*swing, "held": 14*swing+10, "tickle": 16*beat,
                 "stretch": 20*beat}.get(action, 2*swing)
    # A short, split tail and two distinct toes keep the silhouette legible at 22 dp.
    tail = group(f'rotate({3*swing+wing_lift*.23} 48 81)',
                 path('M53 78 Q34 74 13 56 L20 77 13 75 Q29 94 51 94Z', PLUM, INK, 2),
                 path('M17 61 45 82 21 76Z', IRIS),
                 path('M19 79 44 88 29 87Z', '#a591ad'))
    legs = []
    for x, off in [(57,-1),(72,1)]:
        step = off * (4*swing if action in {"deliver","shuffle","tidy"} else 0)
        toe = 4+4*beat if airborne else 0
        legs.append(path(f'M{x} 95 Q{x+step-2} 101 {x+step} {108-toe} l-5 2 M{x+step} {108-toe} l6 1', 'none', INK, 3))
    belly = path('M33 72 Q39 57 57 53 Q68 46 80 49 Q100 53 99 73 Q97 94 80 101 Q56 110 40 95 Q33 87 33 72Z', CREAM, INK, 2.1)
    belly_fold = path('M38 86 Q47 96 66 97 L88 92 Q72 108 52 101 Q41 97 38 86Z', WHEAT)
    blink = i == 7 and action in {"idle","ponder","deliver","peek"}
    eye = (path('M81 52 q4 5 8 -1', 'none', INK, 2.7) if sleeping or blink else
           dot(85,52,4.2,INK)+dot(86.2,50.6,1.05,'#fffdf1'))
    if action == 'worry':
        eye += path('M80 46 l7 -2', 'none', INK, 2)
    head = group(f'rotate({head_turn} 77 67)',
                 # The folded triangular crown is the one sharp corner on the otherwise round head.
                 path('M50 61 Q51 47 60 40 L51 29 Q63 31 69 35 L63 22 Q77 26 84 34 Q99 37 102 49 L102 59 Q97 70 82 75 Q68 78 58 72', CREAM, INK, 2.1),
                 path('M65 25 79 35 71 35Z', WHEAT),
                 path('M102 50 L115 56 102 61 97 59Z', PEACH, INK, 1.8),
                 path('M102 56 l10 0', 'none', '#985a48', 1.2),
                 path('M77 61 q5 2 10 -1 q-2 6 -8 5Z', '#efc0a3'), eye)
    # The wing folds like an envelope. A solid ink seal echoes the period of Do.
    wing = group(f'rotate({wing_lift} 65 68)',
                 path('M68 66 Q69 75 62 83 Q54 94 30 92 L37 84 25 87 Q31 75 46 70 Q58 65 68 66Z', IRIS, INK, 2),
                 path('M29 85 57 76 66 68 Q61 81 51 87 L34 91 40 84Z', '#95809e'),
                 path('M34 82 56 75 64 68', 'none', '#e1d4e6', 1.6),
                 dot(57,78,2.1,PLUM))
    if action == 'write':
        head += group(f'rotate({head_turn} 77 67)',
                      path('M113 49 116 51 105 77 101 81 101 75Z', WHEAT, INK, 1.4),
                      path('m101 75 4 2 -4 4Z', INK))
    chest = path('M84 81 l-4 4 m10 -5 -3 3', 'none', '#c79765', 1.5)
    paper = ''
    if action in {'deliver','write','tidy'}:
        # Local work prop: sealed envelope in the beak, or a flat sheet at the toes.
        if action == 'deliver':
            paper = group(f'rotate({7+4*swing} 106 59)', path('M96 60 h23 v16 H96Z', WHEAT, INK, 1.6),
                          path('m97 61 10 8 11 -8', 'none', INK, 1.2), dot(107,69,1.7,PEACH))
        else:
            paper = group(f'translate({3*swing if action=="tidy" else 4} {-19 if action=="write" else 0})',
                          path('M84 103 105 99 115 106 91 110Z', '#fff8e6', INK, 1.5),
                          path('m94 105 10 -2', 'none', PLUM, 1.3))
    body = group(f'translate(0 {3 if sleeping else -lift-beat}) rotate({body_roll} 62 96)',
                 group(f'translate(0 {108*(1-(.84 if sleeping else 1))}) scale(1 {.84 if sleeping else 1})',
                       tail, *legs, belly, belly_fold, head, chest, wing,
                       paper if action=='deliver' else ''))
    extras = ''
    if action == 'ponder':
        for j in range(3):
            if i >= 2+j*2:
                extras += f'<circle cx="{96+j*8}" cy="{33-j*4}" r="2" fill="none" stroke="{PLUM}" stroke-width="1.5"/>'
    if action in {'wave','shuffle'}:
        x = 25 if action=='wave' else 106
        y = 45 - 6*beat
        extras += path(f'M{x} {y-6} q1 5 5 6 -4 1 -5 6 -1 -5 -5 -6 4 -1 5 -6Z', WHEAT, INK, 1.2)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">'
            + body + extras + (paper if action!='deliver' else '') + '</svg>')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    animations = {}
    for action, period in PERIOD.items():
        cols = 5
        cell = SIDE * DENSITY
        sheet = Image.new("RGBA", (cols*cell, 2*cell))
        for i in range(FRAMES):
            png = cairosvg.svg2png(bytestring=pose(action,i).encode(),output_width=cell,output_height=cell)
            frame = Image.open(BytesIO(png)).convert('RGBA')
            sheet.paste(frame, (i%cols*cell, i//cols*cell))
        sheet.save(OUT/f'{action}.png', optimize=True)
        animations[action] = dict(sheet=f'{action}.png', frameW=cell, frameH=cell, cols=cols,
                                  box=dict(x=0,y=0,w=SIDE,h=SIDE), loop=action not in {'peek','tickle','stretch'},
                                  frames=[dict(i=i,ms=period//FRAMES) for i in range(FRAMES)])
    states = dict(idle='idle',thinking='ponder',working='write',juggling='shuffle',sweeping='tidy',
                  notification='wave',attention='hop',error='worry',carrying='deliver',sleeping='nap',
                  waking='stretch',roam='fly')
    pack = dict(schema=1,id='paper-pip',name='纸啾',author='deepOperation',source='deepOperation',
                pixelArt=False,scale=DENSITY,canvas=dict(w=SIDE,h=SIDE),
                anchor=dict(x=65,baseline=110),contentBox=dict(x=13,y=22,w=103,h=89),
                hitBoxes=dict(default=dict(x=12,y=20,w=105,h=92)),animations=animations,
                states={k:[v] for k,v in states.items()},roam=dict(anim='fly',faces='right'),
                reactions=dict(tapLeft='peek',tapRight='peek',tickle='tickle',annoyed='worry',drag='held'),
                idlePool=dict(anims=[dict(anim='idle',ms=2600,weight=3),dict(anim='peek',ms=950,weight=1)]),
                sleep=dict(afterMs=60000))
    (OUT/'pack.json').write_text(json.dumps(pack,ensure_ascii=False,indent=2)+'\n')


if __name__ == '__main__':
    main()
