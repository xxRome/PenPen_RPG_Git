"""Prepare the approved semi-realistic Coast art. Requires Pillow.
Usage: python tools/prepare_coast_background_v30_4_3.py PACKAGE_ROOT
"""
from pathlib import Path
import sys
from PIL import Image, ImageFilter, ImageOps


def prepare(root: Path) -> None:
    source = root / 'docs/art-reference/punggol-coast-approved.png'
    with Image.open(source) as original:
        if original.size != (1672, 941):
            raise ValueError('Unexpected approved source dimensions')
        scene = original.convert('RGB').crop((0, 0, 1672, 886))
    width, height = 3200, 1800
    scaled_height = round(scene.height * width / scene.width)
    scaled = scene.resize((width, scaled_height), Image.Resampling.LANCZOS)
    scaled = scaled.filter(ImageFilter.UnsharpMask(radius=1.0, percent=50, threshold=3))
    extra = height - scaled_height
    if not 0 <= extra <= scaled_height:
        raise ValueError('Unexpected sky extension')
    background = Image.new('RGB', (width, height))
    if extra:
        # Reflect the upper edge to avoid stretching the existing tree canopy.
        background.paste(ImageOps.flip(scaled.crop((0, 0, width, extra))), (0, 0))
    background.paste(scaled, (0, extra))
    folder = root / 'dist/assets/maps'
    background.save(folder / 'panoramas/coast-panorama.webp', lossless=True, method=6)
    thumb_path = folder / 'thumbnails/coast.webp'
    with Image.open(thumb_path) as previous:
        size = previous.size
    thumb = ImageOps.fit(background, size, Image.Resampling.LANCZOS, centering=(.5, .72))
    thumb.save(thumb_path, lossless=True, method=6)


if __name__ == '__main__':
    prepare(Path(sys.argv[1]))
