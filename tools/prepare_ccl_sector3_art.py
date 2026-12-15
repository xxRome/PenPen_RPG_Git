"""Prepare the six existing Sector 3 panoramas; Pillow required.
Usage: python tools/prepare_ccl_sector3_art.py GAME_ROOT SOURCE_DIR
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
    ('bishan', (1870,841), (4000,1800), 776, 456, 738),
    ('lorong', (1672,941), (3200,1800), 884, 508, 702),
    ('serangoon-cc', (1619,971), (4000,2400), 909, 519, 902),
    ('taiseng', (1619,971), (4000,2400), 923, 602, 858),
    ('macpherson', (1672,941), (3200,1800), 883, 493, 738),
    ('paya', (1619,971), (4000,2400), 913, 532, 902),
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
        metadata.append(dict(key=key,source=src.name,native=list(native),target=[width,height],sourceSHA256=sha(src),panoramaSHA256=sha(path),sourceCurb=curb,sourceRoof=roof,upperSkyExtension=extra,estimatedLandmarkHeight=round((curb-roof)*width/native[0]),targetLandmarkHeight=target,bytes=path.stat().st_size,format='WebP Q88 method 6',status='installed; visual approval pending'))
        print(key,metadata[-1]['estimatedLandmarkHeight'], 'target',target,'sky extension',extra,flush=True)
    (root/'docs/ART_METADATA_v30.10.json').write_text(json.dumps(metadata,indent=2)+'\n')

if __name__=='__main__':
    if len(sys.argv)!=3: raise SystemExit(__doc__)
    prepare(*map(Path,sys.argv[1:]))
