"""Render native launcher assets from the artwork shown in Flutter settings."""
from pathlib import Path

from PIL import Image, ImageDraw


def render(app):
    res = app / 'android/app/src/main/res'
    catalog = app / 'ios/Runner/Assets.xcassets'
    harmony = app / 'ohos/AppScope/resources/base/media'
    entry = app / 'ohos/entry/src/main/resources/base/media'

    # Keep the system IDs stable for installations that already selected an icon.
    for variant in ('mist', 'night', 'frost'):
        art = Image.open(app / f'assets/do/launcher-{variant}.jpg').convert('RGB')
        suffix = '' if variant == 'mist' else '_' + variant
        ios_suffix = '' if variant == 'mist' else variant.title()

        def write(path, shape):
            with Image.open(path) as existing:
                size = existing.width
            if shape == 'adaptive':
                # The launcher crops the central 72 units of its 108-unit layer.
                side = round(size * 2 / 3)
                visible = art.resize((side, side), Image.Resampling.LANCZOS)
                pad = (size - side) // 2
                image = Image.new('RGB', (size, size))
                image.paste(visible, (pad, pad))
                # Stretch only the outermost texels into the parallax overscan.
                end = pad + side
                image.paste(visible.crop((0, 0, 1, side)).resize((pad, side)), (0, pad))
                image.paste(visible.crop((side-1, 0, side, side)).resize((size-end, side)), (end, pad))
                image.paste(image.crop((0, pad, size, pad+1)).resize((size, pad)), (0, 0))
                image.paste(image.crop((0, end-1, size, end)).resize((size, size-end)), (0, end))
            else:
                image = art.resize((size, size), Image.Resampling.LANCZOS)
                if shape in ('round', 'rounded'):
                    mask = Image.new('L', (size * 3, size * 3))
                    radius = size * (1.5 if shape == 'round' else .65)
                    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size*3-1, size*3-1), radius, fill=255)
                    image.putalpha(mask.resize(image.size, Image.Resampling.LANCZOS))
            image.save(path)

        for ending, shape in [('', 'rounded'), ('_round', 'round'), ('_foreground', 'adaptive')]:
            for path in res.glob(f'mipmap-*/ic_launcher{suffix}{ending}.png'):
                write(path, shape)
        for path in (catalog / f'AppIcon{ios_suffix}.appiconset').glob('*.png'):
            write(path, 'square')
        for path in (catalog / f'LaunchIcon{variant.title()}.imageset').glob('*.png'):
            write(path, 'rounded')
        prefix = '' if variant == 'mist' else variant + '_'
        write(harmony / f'{prefix}foreground.png', 'rounded')
        if variant == 'mist':
            write(entry / 'foreground.png', 'rounded')
            for name in ('icon', 'start_icon'):
                write(entry / f'{name}.png', 'rounded')


if __name__ == '__main__':
    render(Path(__file__).resolve().parents[1] / 'upstream/dsh-go/app')
