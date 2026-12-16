"""Install five user-supplied Sector 4 backgrounds. Usage: GAME_ROOT SOURCE_DIR.
No image synthesis, nonuniform scaling, or gameplay modifications.
"""
import hashlib
import json
import sys
from pathlib import Path
from PIL import Image, ImageOps

MAPS = {
    'stadium': ('Stadium MapBackground(1).webp', (4000, 2400), 30),
    'nicoll': ('NicollHighway MapBackground(1).webp', (4000, 2400), 30),
    'promenade': ('Promenade MapBackground(1).webp', (4000, 2400), 35),
    'esplanade': ('Esplanade MapBackground.webp', (4000, 1800), 35),
    'bras': ('BrasBasah MapBackground(1).webp', (3200, 1800), 35),
}

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def prepare(root, source_dir):
    metadata = []
    for key, (filename, size, ratio) in MAPS.items():
        path = source_dir / filename
        with Image.open(path) as source:
            native = source.size
            if source.format != 'WEBP':
                raise ValueError(f'Expected WebP: {path}')
            # Bottom-aligned proportional crop: preserve foreground and all horizontal landmarks.
            if source.width / source.height > size[0] / size[1] * 1.002:
                raise ValueError(f'Unexpected wide source: {filename}')
            pano = ImageOps.fit(source.convert('RGB'), size, Image.Resampling.LANCZOS,
                                centering=(0.5, 1.0))
        p = root / f'dist/assets/maps/panoramas/{key}-panorama.webp'
        t = root / f'dist/assets/maps/thumbnails/{key}.webp'
        pano.save(p, 'WEBP', quality=88, method=6)
        ImageOps.fit(pano, (430, 235), Image.Resampling.LANCZOS, centering=(0.5, 1.0)).save(t, 'WEBP', quality=85, method=6)
        metadata.append(dict(key=key, source=filename, native=list(native), target=list(size),
                             sourceSHA256=sha(path), panoramaSHA256=sha(p), thumbnailSHA256=sha(t),
                             sourceTopCropPx=round(max(0,native[1]-native[0]*size[1]/size[0]),2),
                             targetLandmarkBandPct=ratio, status='user-supplied artwork installed',
                             format='WebP Q88 method 6; thumbnail Q85 method 6'))
        print(key, native, '->', size, flush=True)
    (root/'docs/ART_METADATA_v30.12.1.json').write_text(json.dumps(metadata, indent=2)+'\n')

if __name__ == '__main__':
    prepare(Path(sys.argv[1]), Path(sys.argv[2]))
