"""Prepare the five requested source compositions without distorting them.
Usage: python tools/prepare_ccl_sector1_art.py GAME_ROOT SOURCE_DIR
Requires Pillow. Source files are distributed separately, not in the game patch.
"""
from pathlib import Path
import hashlib
import json
import sys
from PIL import Image, ImageOps, ImageFilter

# Roof/top and street-line coordinates are visual estimates in source pixels.
MAPS = [
    ('harbour-cc', 2400, 'singapore_harbourfront_at_blue_hour.png', 443, 805, 858),
    ('keppel', 1800, 'keppel_waterfront_heritage_panorama.png', 231, 754, 702),
    ('telok', 2400, 'telok_blangah_hillside_vista.png', 347, 882, 858),
    ('labrador', 1800, 'labrador_park_creek_gate_and_fort.png', 271, 747, 702),
    ('pasir', 1800, 'pasir_panjang_heritage_markets_and_harbor.png', 380, 757, 702),
]

def prepare(root, source):
    metadata = []
    for key, height, filename, roof, street, target in MAPS:
        src = source / filename
        with Image.open(src) as im:
            native = im.size
            scale = max(4000 / native[0], height / native[1])
            out = ImageOps.fit(im.convert('RGB'), (4000, height), Image.Resampling.LANCZOS, centering=(.5, 1))
            out = out.filter(ImageFilter.UnsharpMask(radius=1, percent=30, threshold=3))
        path = root / f'dist/assets/maps/panoramas/{key}-panorama.webp'
        out.save(path, 'WEBP', quality=88, method=6)
        thumb = root / f'dist/assets/maps/thumbnails/{key}.webp'
        ImageOps.fit(out, (430,235), Image.Resampling.LANCZOS, centering=(.5,.9)).save(thumb, 'WEBP', quality=85, method=6)
        metadata.append(dict(key=key, source=filename, native=list(native), target=[4000,height], sourceSHA256=hashlib.sha256(src.read_bytes()).hexdigest(), panoramaSHA256=hashlib.sha256(path.read_bytes()).hexdigest(), estimatedStreetToLandmarkHeight=round((street-roof)*scale), estimatedBottomToLandmarkHeight=round((native[1]-roof)*scale), targetLandmarkHeight=target, estimatedStreetOffsetFromBottom=round((native[1]-street)*scale), bytes=path.stat().st_size, format='WebP Q88 method 6', proportionalResize=True))
    (root/'docs/ART_METADATA_v30.8.json').write_text(json.dumps(metadata,indent=2)+'\n')
    return metadata

if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    print(json.dumps(prepare(*map(Path,sys.argv[1:])),indent=2))
