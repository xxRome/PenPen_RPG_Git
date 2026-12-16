"""Install the three approved WebP sources. Usage: script GAME_ROOT SOURCE_DIR."""
from pathlib import Path
import sys
from PIL import Image, ImageOps

MAPS = {
    'labrador': ('Labrador Park MapBackground.webp', (4000, 1800)),
    'telok': ('Telok Blangah MapBackground.webp', (4000, 2400)),
    'pasir': ('Pasir Panjang MapBackground.webp', (4000, 1800)),
}

def prepare(root: Path, source_dir: Path):
    for key, (filename, size) in MAPS.items():
        with Image.open(source_dir / filename) as source:
            # Preserve the full composition; fit removes only fractional edge pixels.
            if abs(source.width / source.height / (size[0] / size[1]) - 1) > 0.002:
                raise ValueError(f'Unexpected source aspect ratio: {filename}: {source.size}')
            pano = ImageOps.fit(source.convert('RGB'), size, Image.Resampling.LANCZOS,
                                centering=(0.5, 1.0))
        pano.save(root / f'dist/assets/maps/panoramas/{key}-panorama.webp', 'WEBP', quality=88, method=6)
        ImageOps.fit(pano, (430, 235), Image.Resampling.LANCZOS, centering=(0.5, 1.0)).save(
            root / f'dist/assets/maps/thumbnails/{key}.webp', 'WEBP', quality=85, method=6)

if __name__ == '__main__':
    prepare(Path(sys.argv[1]), Path(sys.argv[2]))
