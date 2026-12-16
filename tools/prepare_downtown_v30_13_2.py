"""Install the supplied Downtown artwork. Usage: GAME_ROOT SOURCE_WEBP."""
import hashlib
import json
import sys
from pathlib import Path
from PIL import Image, ImageOps


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def prepare(root, source_path):
    target = (4000, 2400)
    with Image.open(source_path) as source:
        if source.format != 'WEBP':
            raise ValueError('Expected source WebP')
        native = source.size
        if abs((native[0] / native[1]) / (target[0] / target[1]) - 1) > 0.002:
            raise ValueError('Unexpected source aspect ratio')
        pano = ImageOps.fit(source.convert('RGB'), target, Image.Resampling.LANCZOS,
                            centering=(0.5, 1.0))
    p = root / 'dist/assets/maps/panoramas/downtown-panorama.webp'
    t = root / 'dist/assets/maps/thumbnails/downtown.webp'
    pano.save(p, 'WEBP', quality=88, method=6)
    ImageOps.fit(pano, (430, 235), Image.Resampling.LANCZOS,
                 centering=(0.5, 1.0)).save(t, 'WEBP', quality=85, method=6)
    meta = dict(key='downtown', source=source_path.name, native=list(native), target=list(target),
                conversion='proportional resize with negligible centered horizontal crop; no sky extension',
                sourceSHA256=sha(source_path), panoramaSHA256=sha(p), thumbnailSHA256=sha(t),
                status='user-supplied artwork installed', format='WebP Q88 method 6; thumbnail Q85 method 6')
    (root / 'docs/ART_METADATA_v30.13.2.json').write_text(json.dumps([meta], indent=2) + '\n')


if __name__ == '__main__':
    prepare(Path(sys.argv[1]), Path(sys.argv[2]))
