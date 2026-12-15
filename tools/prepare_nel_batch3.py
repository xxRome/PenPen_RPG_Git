"""Prepare approved standalone artwork without changing its composition.
Usage: python tools/prepare_nel_batch3.py GAME_ROOT SOURCE_DIRECTORY
Source names: dhoby.png, outram.png, harbour.png.
"""
from pathlib import Path
import json,sys,hashlib
from PIL import Image,ImageOps,ImageFilter
root,source=map(Path,sys.argv[1:3]); meta=[]
for key,width,roof,target in [('dhoby',3200,532,738),('outram',3200,490,738),('harbour',2400,643,738)]:
    src=source/f'{key}.png'
    with Image.open(src) as im:
        native=im.size
        # Source aspect ratios are within rounding tolerance of target.
        out=ImageOps.fit(im.convert('RGB'),(width,1800),Image.Resampling.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1,percent=35,threshold=3))
    path=root/f'dist/assets/maps/panoramas/{key}-panorama.webp'
    out.save(path,'WEBP',quality=88,method=6)
    ImageOps.fit(out,(430,235),Image.Resampling.LANCZOS,centering=(.5,.9)).save(root/f'dist/assets/maps/thumbnails/{key}.webp','WEBP',quality=85,method=6)
    meta.append(dict(key=key,native=list(native),target=[width,1800],sourceSHA256=hashlib.sha256(src.read_bytes()).hexdigest(),estimatedTallestWorldHeight=round((native[1]-roof)*1800/native[1]),targetHeight=target,bytes=path.stat().st_size,format='WebP Q88 method 6'))
(root/'docs/ART_METADATA_v30.7.1.json').write_text(json.dumps(meta,indent=2)+'\n')
print(json.dumps(meta,indent=2))
