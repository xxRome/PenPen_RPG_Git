"""Build the v30.4.1 Coast art from the approved standalone PNG (Pillow).
Usage: python tools/prepare_coast_background.py SOURCE.png PACKAGE_ROOT
The source stays outside the playable package. No runtime dependency.
"""
from pathlib import Path
import sys
from PIL import Image, ImageOps


def prepare(source: Path, root: Path) -> None:
    with Image.open(source) as original:
        if original.size != (1672, 941):
            raise ValueError('Expected approved 1672 x 941 Punggol Coast source')
        scene = original.convert('RGB').crop((0, 0, 1672, 852))
    width, height = 3200, 1800
    scaled = scene.resize((width, round(scene.height * width / scene.width)), Image.Resampling.LANCZOS)
    extra = height - scaled.height
    # Extend only the plain blue sky at the top edge. The architecture and
    # greenery remain isotropically scaled; no landmark repetition or stretch.
    background = Image.new('RGB', (width, height))
    background.paste(scaled.crop((0, 0, width, 1)).resize((width, extra), Image.Resampling.NEAREST), (0, 0))
    background.paste(scaled, (0, extra))
    folder = root / 'dist/assets/maps'
    background.save(folder / 'panoramas/coast-panorama.webp', quality=88, method=6)
    thumb_path = folder / 'thumbnails/coast.webp'
    with Image.open(thumb_path) as previous:
        size = previous.size
    thumb = ImageOps.fit(background, size, Image.Resampling.LANCZOS, centering=(.5, .72))
    thumb.save(thumb_path, quality=88, method=6)


if __name__ == '__main__':
    prepare(Path(sys.argv[1]), Path(sys.argv[2]))
