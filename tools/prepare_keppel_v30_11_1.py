"""Install approved Keppel PNG at exact game dimensions, without stretching architecture.
Usage: python tools/prepare_keppel_v30_11_1.py GAME_ROOT SOURCE_PNG
Requires Pillow. Crop upper sky and foreground road at curb (source 1663x946).
"""
from pathlib import Path
import sys
from PIL import Image, ImageOps

def prepare(root, source):
    with Image.open(source) as im:
        if im.size != (1663, 946):
            raise ValueError(f"Unexpected source dimensions: {im.size}")
        # 748 native pixels of height; 864 is the approximate ground/curb line.
        # Fractional crop maintains the exact target aspect ratio.
        box = (0, 864 - 1663 * 1800 / 4000, 1663, 864)
        pano = im.convert("RGB").resize((4000,1800), Image.Resampling.LANCZOS, box=box)
    pano.save(root / "dist/assets/maps/panoramas/keppel-panorama.webp", "WEBP", quality=88, method=6)
    ImageOps.fit(pano, (430,235), Image.Resampling.LANCZOS, centering=(0.5,0.85)).save(
        root / "dist/assets/maps/thumbnails/keppel.webp", "WEBP", quality=85, method=6)

if __name__ == "__main__":
    prepare(Path(sys.argv[1]), Path(sys.argv[2]))
