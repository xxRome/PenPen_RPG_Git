"""Preview art preparation. Usage: python tools/prepare_ccl_sector1_preview.py GAME_ROOT SOURCE_DIR.
Two provisional generated PNGs; two baseline WebPs are temporary legacy art.
No generated composite sheets or painted gameplay platforms are installed.
"""
from pathlib import Path
import hashlib,json,sys
from PIL import Image,ImageOps,ImageFilter
root,source=map(Path,sys.argv[1:3]);meta=[]
for key,h,filename,roof,target in [('harbour-cc',2400,'harbour-cc.png',460,858),('telok',2400,'telok.png',255,858),('keppel',1800,'keppel-legacy.webp',None,702),('pasir',1800,'pasir-legacy.webp',None,702)]:
    src=source/filename
    with Image.open(src) as im:
        native=im.size
        out=ImageOps.fit(im.convert('RGB'),(4000,h),Image.Resampling.LANCZOS,centering=(.5,1))
        if roof is not None:out=out.filter(ImageFilter.UnsharpMask(radius=1,percent=30,threshold=3))
    path=root/f'dist/assets/maps/panoramas/{key}-panorama.webp'
    out.save(path,'WEBP',quality=88,method=6)
    ImageOps.fit(out,(430,235),Image.Resampling.LANCZOS,centering=(.5,.9)).save(root/f'dist/assets/maps/thumbnails/{key}.webp','WEBP',quality=85,method=6)
    scale=max(4000/native[0],h/native[1])
    meta.append(dict(key=key,status='provisional new art' if roof is not None else 'temporary resized legacy artwork',native=list(native),target=[4000,h],sourceSHA256=hashlib.sha256(src.read_bytes()).hexdigest(),estimatedTallestWorldHeight=round((native[1]-roof)*scale) if roof is not None else None,targetHeight=target,bytes=path.stat().st_size,format='WebP Q88 method 6',proportionalResize=True))
(root/'docs/ART_METADATA_v30.8-preview.json').write_text(json.dumps(meta,indent=2)+'\n')
print(json.dumps(meta,indent=2))
