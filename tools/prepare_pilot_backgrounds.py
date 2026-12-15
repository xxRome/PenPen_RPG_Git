"""Prepare the four v30.4 panorama panels (Pillow; no runtime dependency).
Pass the original 1774 x 887 source sheet and the package root.
Crop gutters and excess asphalt; keep all focal landmark groups.
"""
from pathlib import Path
from PIL import Image, ImageOps
import sys

source, root = Path(sys.argv[1]), Path(sys.argv[2])
scene = Image.open(source).convert('RGB')
if scene.size != (1774, 887):
    raise ValueError('Expected the original 1774 x 887 four-scene sheet')
# Crop modestly to adapt composition to the target. For tall / compact
# frames, use a mild vertical aspect adjustment instead of repeating sky
# or cutting out the landmark groups. The street edge is the bottom edge.
settings = {
    'labrador': ((1, 21, 884, 420), (4000, 1800)),
    'coast': ((916, 2, 1750, 421), (3200, 1800)),
    'onenorth': ((36, 444, 860, 851), (4000, 2400)),
    'little': ((889, 444, 1520, 853), (2400, 1800)),
}
for name, (crop, size) in settings.items():
    frame = scene.crop(crop)
    background = frame.resize(size, Image.Resampling.LANCZOS)
    folder = root / 'dist/assets/maps'
    background.save(folder / 'panoramas' / f'{name}-panorama.webp', quality=87, method=6)
    old = Image.open(folder / 'thumbnails' / f'{name}.webp')
    thumbnail = ImageOps.fit(background, old.size, Image.Resampling.LANCZOS, centering=(.5,.72))
    thumbnail.save(folder / 'thumbnails' / f'{name}.webp', quality=88, method=6)
