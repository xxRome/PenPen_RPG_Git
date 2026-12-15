"""Prepare NEL batch-one panoramas. Pillow required.
Usage: python tools/prepare_nel_batch1.py PACKAGE_ROOT ART_SOURCE_DIRECTORY
Only the five authorized panoramas and thumbnails are overwritten.
"""
from pathlib import Path
import sys, json
from PIL import Image, ImageFilter, ImageOps
root=Path(sys.argv[1]); art=Path(sys.argv[2])
assets=[
 ('punggol','a_wide_highly_detailed_anime_style_semi_realis.png',4000,769,383,'Punggol',702),
 ('sengkang','a_highly_detailed_wide_panoramic_semi_realistic_a.png',4000,780,365,'Sengkang',702),
 ('buangkok','a_highly_detailed_vibrant_semi_realistic_anime_s.png',3200,862,402,'Buangkok',702),
 ('central','a_wide_richly_detailed_semi_realistic_anime_styl.png',3200,808,160,'Hougang Central',702),
 ('serangoon','a_highly_detailed_crisp_anime_style_painterly.png',2400,987,365,'Serangoon NEL',738),
]
metadata=[]
for key,file,width,bottom,roof,label,target in assets:
    src=art/f'{key}.png'
    with Image.open(src) as im:
        native=im.size
        scene=im.convert('RGB').crop((0,0,im.width,bottom))
    h=round(scene.height*width/scene.width)
    scaled=scene.resize((width,h),Image.Resampling.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1,percent=45,threshold=3))
    extra=1800-h
    if extra<0: raise ValueError((key,h))
    out=Image.new('RGB',(width,1800))
    if extra: out.paste(ImageOps.flip(scaled.crop((0,0,width,extra))), (0,0))
    out.paste(scaled,(0,extra))
    path=root/f'dist/assets/maps/panoramas/{key}-panorama.webp'
    out.save(path,lossless=True,method=4)
    thumb_path=root/f'dist/assets/maps/thumbnails/{key}.webp'
    with Image.open(thumb_path) as prev: thumb_size=prev.size
    thumb=ImageOps.fit(out,thumb_size,Image.Resampling.LANCZOS,centering=(.5,.73))
    thumb.save(thumb_path,lossless=True,method=4)
    metadata.append(dict(key=key,name=label,source=f'{key}.png',native=list(native),target=[width,1800],curb=bottom,roof=roof,upperExtension=extra,estimatedTallestWorldHeight=round((bottom-roof)*width/native[0]),targetHeight=target,bytes=path.stat().st_size))
    print(key,metadata[-1],flush=True)
(art/'asset_metadata.json').write_text(json.dumps(metadata,indent=2)+'\n')
(root/'docs/ART_METADATA_v30.5.json').write_text(json.dumps(metadata,indent=2)+'\n')
