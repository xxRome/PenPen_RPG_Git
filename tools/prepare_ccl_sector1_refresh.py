"""Prepare the five Sector 1 refresh panoramas; Pillow required.
Usage: python tools/prepare_ccl_sector1_refresh.py GAME_ROOT SOURCE_DIR
Original artwork is never overwritten; proportional full-width resizing,
curb cropping and a blended upper sky extension preserve landmark proportions.
"""
from pathlib import Path
import hashlib
import json
import sys
from PIL import Image, ImageOps, ImageFilter

# Native size, final size, approximate curb and principal roof coordinates.
MAPS = [
    ('harbour-cc', (1619,971), (4000,2400), 900, 536, 858),
    ('keppel', (1870,841), (4000,1800), 754, 231, 702),
    ('telok', (1920,819), (4000,2400), 770, 288, 858),
    ('labrador', (1870,841), (4000,1800), 747, 271, 702),
    ('pasir', (1870,841), (4000,1800), 757, 380, 702),
]

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def prepare(root, source):
    metadata = []
    for key, native, (width,height), curb, roof, target in MAPS:
        src=source/f'{key}.png'
        with Image.open(src) as im:
            if im.size != native: raise ValueError(f'{key}: unexpected source dimensions {im.size}')
            rgb=im.convert('RGB')
        scaled_h=round(curb*width/native[0])
        scene=rgb.crop((0,0,native[0],curb)).resize((width,scaled_h),Image.Resampling.LANCZOS)
        scene=scene.filter(ImageFilter.UnsharpMask(radius=1,percent=25,threshold=3))
        extra=height-scaled_h
        if extra<0: raise ValueError(f'{key}: source too tall')
        if extra:
            # Use a single sky-only crop, crossfaded to the original top band.
            # No repeated/tiled buildings, no geometric distortion of landmarks.
            fade=min(120,scaled_h//8)
            sky=rgb.crop((round(native[0]*.48),0,round(native[0]*.88),round(native[1]*.22)))
            out=Image.new('RGB',(width,height))
            out.paste(ImageOps.fit(sky,(width,extra+fade),Image.Resampling.LANCZOS),(0,0))
            mask=Image.new('L',(1,scaled_h),255)
            for y in range(fade): mask.putpixel((0,y),round(255*y/fade))
            out.paste(scene,(0,extra),mask.resize((width,scaled_h)))
        else: out=scene
        path=root/f'dist/assets/maps/panoramas/{key}-panorama.webp'
        out.save(path,'WEBP',quality=88,method=6)
        thumb=root/f'dist/assets/maps/thumbnails/{key}.webp'
        ImageOps.fit(out,(430,235),Image.Resampling.LANCZOS,centering=(.5,.85)).save(thumb,'WEBP',quality=85,method=6)
        metadata.append(dict(key=key,source=src.name,native=list(native),target=[width,height],sourceSHA256=sha(src),panoramaSHA256=sha(path),sourceCurb=curb,sourceRoof=roof,upperSkyExtension=extra,estimatedLandmarkHeight=round((curb-roof)*width/native[0]),targetLandmarkHeight=target,bytes=path.stat().st_size,format='WebP Q88 method 6',status='new generation' if key in ('harbour-cc','telok') else 'reframed v30.8 original'))
        print(key,metadata[-1]['estimatedLandmarkHeight'], 'target',target,'sky extension',extra,flush=True)
    (root/'docs/ART_METADATA_v30.10.1.json').write_text(json.dumps(metadata,indent=2)+'\n')

if __name__=='__main__':
    if len(sys.argv)!=3: raise SystemExit(__doc__)
    prepare(*map(Path,sys.argv[1:]))
