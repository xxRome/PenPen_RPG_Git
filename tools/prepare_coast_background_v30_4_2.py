"""Prepare the standalone v30.4.2 Punggol Coast source with Pillow.
Usage: python tools/prepare_coast_background_v30_4_2.py SOURCE.png PACKAGE_ROOT
"""
from pathlib import Path
import sys
from PIL import Image, ImageFilter, ImageOps


def prepare(source: Path, root: Path) -> None:
    with Image.open(source) as original:
        if original.size != (1672, 941):
            raise ValueError('Expected the 1672 x 941 pilot source')
        scene = original.convert('RGB').crop((0, 0, 1672, 934))
    width, height = 3200, 1800
    scaled = scene.resize((width, round(scene.height * width / scene.width)), Image.Resampling.LANCZOS)
    # Subtle edge enhancement after resizing; avoid excessive halos.
    scaled = scaled.filter(ImageFilter.UnsharpMask(radius=1.2, percent=75, threshold=3))
    extra = height - scaled.height
    background = Image.new('RGB', (width, height))
    if extra:
        background.paste(scaled.crop((0, 0, width, 1)).resize((width, extra), Image.Resampling.NEAREST), (0, 0))
    background.paste(scaled, (0, extra))
    folder = root / 'dist/assets/maps'
    # Lossless WebP: retain the processed detail without a second lossy encode.
    background.save(folder / 'panoramas/coast-panorama.webp', lossless=True, method=6)
    thumb_path = folder / 'thumbnails/coast.webp'
    with Image.open(thumb_path) as previous:
        size = previous.size
    thumb = ImageOps.fit(background, size, Image.Resampling.LANCZOS, centering=(.5, .72))
    thumb.save(thumb_path, lossless=True, method=6)


if __name__ == '__main__':
    prepare(Path(sys.argv[1]), Path(sys.argv[2]))
