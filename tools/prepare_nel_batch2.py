"""Prepare batch-two panoramas and recompress previously lossless NEL art.
Usage: python tools/prepare_nel_batch2.py GAME_ROOT ART_SOURCE_DIRECTORY
Original source PNGs and the previous complete archive are retained separately.
"""
from pathlib import Path
import json,sys
from PIL import Image,ImageFilter,ImageOps
root=Path(sys.argv[1]); art=Path(sys.argv[2])
# Coordinates are visually measured on generated native images; roof is the
# highest principal attraction, not the highest incidental tree or cloud.
assets=[('boonkeng','Boon Keng',3200,670,183,702),('little','Little India',2400,728,164,738),('dhoby','Dhoby Ghaut NEL',3200,787,165,738),('quay','Clarke Quay',3200,823,218,702),('chinatown','Chinatown',2400,800,106,738)]
meta=[]
for key,label,width,ground,roof,target in assets:
    with Image.open(art/f'{key}.png') as im:
        native=im.size; scene=im.convert('RGB').crop((0,0,im.width,ground))
    h=round(scene.height*width/scene.width)
    scaled=scene.resize((width,h),Image.Resampling.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1,percent=40,threshold=3))
    extra=1800-h
    if extra<0:raise ValueError((key,h))
    # Extend the upper canvas with proportionally scaled sky artwork, then
    # crossfade only the top sky/canopy band. Buildings are never stretched.
    if extra:
        if key=='quay':
            with Image.open(art/f'{key}.png') as source:
                sky=source.convert('RGB').crop((750,0,1300,165))
        else:
            with Image.open(root/'docs/art-reference/punggol-coast-approved.png') as source:
                sky=source.convert('RGB').crop((720,0,source.width,440))
        fade=min(150,max(40,round(roof*width/native[0]*.55)))
        out=Image.new('RGB',(width,1800))
        out.paste(ImageOps.fit(sky,(width,extra+fade),Image.Resampling.LANCZOS,centering=(.5,.35)),(0,0))
        mask=Image.new('L',(1,h),255)
        for y in range(fade):mask.putpixel((0,y),round(255*(y/fade)**.7))
        out.paste(scaled,(0,extra),mask.resize((width,h)))
    else:out=scaled
    path=root/f'dist/assets/maps/panoramas/{key}-panorama.webp'
    out.save(path,format='WEBP',quality=88,method=6)
    thumb=root/f'dist/assets/maps/thumbnails/{key}.webp'
    with Image.open(thumb) as t: size=t.size
    ImageOps.fit(out,size,Image.Resampling.LANCZOS,centering=(.5,.78)).save(thumb,format='WEBP',quality=85,method=6)
    meta.append(dict(key=key,name=label,native=list(native),target=[width,1800],ground=ground,roof=roof,upperExtension=extra,estimatedTallestWorldHeight=round((ground-roof)*width/native[0]),targetHeight=target,bytes=path.stat().st_size,format='WebP Q88 method 6'))
    print(meta[-1],flush=True)
compression=[]
for key in ['coast','punggol','sengkang','buangkok','central','serangoon']:
    path=root/f'dist/assets/maps/panoramas/{key}-panorama.webp'; old=path.stat().st_size
    with Image.open(path) as im: img=im.convert('RGB');size=img.size
    img.save(path,format='WEBP',quality=88,method=6)
    compression.append(dict(key=key,dimensions=list(size),before=old,after=path.stat().st_size))
    print(compression[-1],flush=True)
record={'new':meta,'recompressed':compression}
(art/'asset_metadata.json').write_text(json.dumps(record,indent=2)+'\n')
(root/'docs/ART_METADATA_v30.6.json').write_text(json.dumps(record,indent=2)+'\n')
