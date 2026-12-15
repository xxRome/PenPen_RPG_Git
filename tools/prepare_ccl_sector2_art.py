"""Prepare provisional standalone CCL Sector 2 sources. Requires Pillow.
Usage: python tools/prepare_ccl_sector2_art.py GAME_ROOT SOURCE_DIR
The source art is proportionally scaled to full world width. The foreground
road below the approximate curb is cropped; extra height is sky-only artwork
from the same source, crossfaded into the top sky/canopy band. No landmarks are
stretched or cropped horizontally. Source heights are visual estimates.
"""
from pathlib import Path
import hashlib
import json
import sys
from PIL import Image, ImageOps, ImageFilter

# Curb and roof positions measured approximately in the 1870 x 841 sources.
MAPS = [
    ('hawpar', 4000, 1800, 813, 395, 702),
    ('kent', 4000, 2400, 790, 520, 858),
    ('onenorth', 4000, 2400, 784, 424, 858),
    ('buona', 4000, 2400, 785, 392, 902),
    ('holland', 3200, 1800, 776, 496, 702),
    ('botanic', 4000, 1800, 808, 550, 738),
]

def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def prepare(root, source):
    metadata = []
    for key, width, height, curb, roof, target in MAPS:
        src = source / f'{key}.png'
        with Image.open(src) as im:
            native = im.size
            if native != (1870, 841):
                raise ValueError(f'{key}: unexpected native size {native}')
            scene = im.convert('RGB').crop((0, 0, native[0], curb))
            sky = im.convert('RGB').crop((750, 0, native[0], 285))
        scaled_h = round(curb * width / native[0])
        scaled = scene.resize((width, scaled_h), Image.Resampling.LANCZOS)
        scaled = scaled.filter(ImageFilter.UnsharpMask(radius=1, percent=30, threshold=3))
        extra = height - scaled_h
        if extra < 0:
            raise ValueError(f'{key}: source too tall')
        if extra:
            # Re-use only the source's blue/cloud sky, not buildings or roads.
            # Preserve the full panorama width and natural landmark proportions.
            fade = 180
            out = Image.new('RGB', (width, height))
            out.paste(ImageOps.fit(sky, (width, extra + fade), Image.Resampling.LANCZOS, centering=(.5, .35)), (0, 0))
            mask = Image.new('L', (1, scaled_h), 255)
            for y in range(fade):
                mask.putpixel((0, y), round(255 * (y / fade)))
            out.paste(scaled, (0, extra), mask.resize((width, scaled_h)))
        else:
            out = scaled
        path = root / f'dist/assets/maps/panoramas/{key}-panorama.webp'
        out.save(path, 'WEBP', quality=88, method=6)
        thumb = root / f'dist/assets/maps/thumbnails/{key}.webp'
        ImageOps.fit(out, (430, 235), Image.Resampling.LANCZOS, centering=(.5, .85)).save(thumb, 'WEBP', quality=85, method=6)
        metadata.append(dict(key=key, source=src.name, native=list(native), target=[width,height], sourceSHA256=sha(src), panoramaSHA256=sha(path), sourceCurb=curb, sourceRoof=roof, upperSkyExtension=extra, estimatedLandmarkHeight=round((curb-roof)*width/native[0]), targetLandmarkHeight=target, bytes=path.stat().st_size, format='WebP Q88 method 6', status='provisional'))
        print(key, metadata[-1]['estimatedLandmarkHeight'], 'target',target, 'sky extension',extra, flush=True)
    (root/'docs/ART_METADATA_v30.9.json').write_text(json.dumps(metadata, indent=2)+'\n')
    return metadata

if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    prepare(*map(Path, sys.argv[1:]))
