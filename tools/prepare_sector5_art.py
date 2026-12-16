"""Install generated Sector 5 art. Usage: python prepare_sector5_art.py GAME_ROOT SOURCE_DIR.
Five full panoramas; Downtown is an explicitly provisional panel-derived composition.
"""
from pathlib import Path
import hashlib, json, sys
from PIL import Image, ImageOps, ImageFilter
import numpy as np

MAPS = {
    'dhoby-cc': ('dhoby-cc.png', (4000,2400), 520),
    'cityhall': ('cityhall.png', (4000,1800), 264),
    'raffles': ('raffles.png', (4000,2400), 340),
    'marina': ('marina.png', (4000,2400), 343),
    'bayfront': ('bayfront.png', (4000,2400), 400),
    'downtown': ('downtown-panel.png', (4000,2400), 565),
}
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()

def downtown(source, sky, size):
    # Remove the poster frame and all station header/overlay regions. The
    # remaining signs are inside the generated environmental painting.
    tile=source.crop((625,565,1228,737))
    w,h=size
    tile=tile.resize((w,round(tile.height*w/tile.width)), Image.Resampling.LANCZOS)
    ext=h-tile.height
    if ext<=0: raise ValueError('Unexpected panel aspect ratio')
    # Borrow the clean upper-sky section from the Raffles generation.
    # Blend its bottom edge over a narrow band, instead of propagating
    # individual pixels upward across the full sky (which creates streaks).
    # Append a dry foreground strip from the same Raffles painting.
    ground=sky.crop((0,round(sky.height*.92),sky.width,sky.height)).resize((w,200),Image.Resampling.LANCZOS)
    ext=h-tile.height-ground.height
    patch=sky.crop((730,0,sky.width,round(sky.height*.35))).resize((w,ext),Image.Resampling.LANCZOS)
    a=np.asarray(patch,dtype=np.float32).copy()
    # Use central sky samples for a broadly consistent twilight transition.
    b=np.asarray(tile,dtype=np.float32)
    mean=b[:5,w//5:4*w//5].mean(axis=(0,1))
    ramp=np.clip((np.arange(ext,dtype=np.float32)-(ext-100))/100,0,1)**2
    a=a*(1-ramp[:,None,None])+mean[None,None,:]*ramp[:,None,None]
    out=Image.new('RGB',size);out.paste(Image.fromarray(np.uint8(np.clip(a,0,255))),(0,0));out.paste(tile,(0,ext));out.paste(ground,(0,h-ground.height))

    return out,ext

def prepare(root, source_dir):
    metadata=[]
    for key,(filename,size,roof) in MAPS.items():
        path=source_dir/filename
        with Image.open(path) as src:
            native=src.size; source=src.convert('RGB')
        if key=='downtown':
            with Image.open(source_dir/'raffles.png') as sky:pano,extension=downtown(source,sky.convert('RGB'),size)
            band=round((size[1]-extension)/size[1]*100,1)
            status='provisional low-resolution environmental panel with added sky; standalone generation failed'
        else:
            pano=ImageOps.fit(source,size,Image.Resampling.LANCZOS,centering=(.5,1))
            scale=max(size[0]/native[0],size[1]/native[1]);band=round((native[1]-roof)*scale/size[1]*100,1);extension=0
            status='standalone generated illustration; provisional architectural likeness and proportions'
        p=root/f'dist/assets/maps/panoramas/{key}-panorama.webp';t=root/f'dist/assets/maps/thumbnails/{key}.webp'
        pano.save(p,'WEBP',quality=88,method=6)
        ImageOps.fit(pano,(430,235),Image.Resampling.LANCZOS,centering=(.5,1)).save(t,'WEBP',quality=85,method=6)
        metadata.append(dict(key=key,source=filename,native=list(native),target=list(size),sourceSHA256=sha(path),panoramaSHA256=sha(p),thumbnailSHA256=sha(t),targetLandmarkBandPct=35,estimatedLandmarkBandPct=band,upperSkyExtensionPx=extension,status=status,format='WebP Q88 method 6; thumbnail Q85 method 6'))
        print(key,native,'->',size,band,flush=True)
    (root/'docs/ART_METADATA_v30.13.json').write_text(json.dumps(metadata,indent=2)+'\n')
if __name__=='__main__': prepare(Path(sys.argv[1]),Path(sys.argv[2]))
