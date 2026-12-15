"""Build v30.3 world-sized backgrounds from original v30.2 panorama files.
Development-only; Pillow required. Run against pristine v30.2 assets, never
against already extended output. JSON input is the runtime stages list.
"""
import argparse, json, math, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

HEIGHT=1800
SKY=(91,171,224)
RESAMPLING=Image.Resampling.LANCZOS

def extend(src, width, theme, seed):
    # Work at half resolution for lightweight offline composition. Output is
    # one pixel per actual world unit; no repeated or stretched landmark panels.
    w=(width+1)//2; h=HEIGHT//2
    rng=random.Random(seed)
    src=src.convert('RGB')
    fh=round(src.height*w/src.width)
    base=src.resize((w,fh),RESAMPLING)
    seam=h-fh
    canvas=Image.new('RGB',(w,h),SKY)
    d=ImageDraw.Draw(canvas)
    for y in range(h):
        t=y/(h-1)
        d.line((0,y,w,y),fill=tuple(round(a+(b-a)*t) for a,b in zip(SKY,(192,222,234))))
    # Atmospheric clouds: blur the opacity, not the RGB, for clean edges.
    cloud=Image.new('L',(w,h)); cd=ImageDraw.Draw(cloud)
    for j in range(max(9,w//165)):
        x=rng.randint(-100,w+100); y=rng.randint(70,max(90,seam-40)); scale=rng.uniform(.75,1.6)
        for k in range(7):
            cx=x+round((k-3)*32*scale); cy=y-rng.randint(0,28)
            rx=round(rng.uniform(35,55)*scale); ry=round(rng.uniform(12,25)*scale)
            cd.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=175)
    canvas.paste((239,249,252),(0,0,w,h),cloud.filter(ImageFilter.GaussianBlur(4)))
    d=ImageDraw.Draw(canvas)
    leafy=theme in {'park','garden','heritage','campus'}
    # Extend actual scenery into the platform-height range, not just the sky.
    # Buildings and forest silhouettes are generic distant scenery, not landmarks.
    for layer in range(3):
        baseline=seam+round(35+layer*24)
        depth=[(153,194,207),(128,175,188),(109,159,169)][layer]
        if leafy or theme=='harbour':
            color=[(151,190,185),(123,172,164),(100,151,141)][layer]
            height=[310,230,140][layer]
            points=[(x,baseline-round(height*(.67+.25*math.sin(x/220+seed+layer)+.10*math.sin(x/86+layer)))) for x in range(-12,w+24,12)]
            d.polygon(points+[(w,h),(0,h)],fill=color)
            # Soft treetop shapes follow the hill contour.
            for x,y in points[::2]:
                radius=rng.randint(15,40); y+=rng.randint(-17,13)
                d.ellipse((x-radius,y-radius//2,x+radius,y+radius),fill=color)
            if leafy: continue
        # Layered residential/industrial skyline. Vary buildings and roofs; use
        # muted colors to keep collision platforms distinct from scenery.
        x=-rng.randint(0,60)
        while x<w:
            bw=rng.randint(47,110); bh=rng.randint(125,300) if layer==0 else rng.randint(90,220)
            if theme=='harbour': bh=round(bh*.70)
            top=baseline-bh
            face=tuple(max(0,min(255,c+rng.randint(-8,8))) for c in depth)
            shade=tuple(max(0,c-14) for c in face)
            d.rectangle((x,top,x+bw,baseline+100),fill=face)
            d.polygon([(x+bw-12,top),(x+bw,top+9),(x+bw,baseline+100),(x+bw-12,baseline+100)],fill=shade)
            if rng.random()<.5:
                d.rectangle((x+12,top-13,x+bw-15,top),fill=face)
            d.rectangle((x+2,top+3,x+bw-13,top+7),fill=tuple(min(255,c+17) for c in face))
            for yy in range(top+19,baseline,19):
                for xx in range(x+8,x+bw-16,16):
                    d.rectangle((xx,yy,xx+7,yy+8),fill=tuple(min(255,c+15) for c in face))
            x+=bw+rng.randint(12,35)
    # Feather the top edge only; do not distort or erase the landmarks.
    mask=Image.new('L',(w,fh),255); md=ImageDraw.Draw(mask)
    feather=min(22,max(5,fh//10))
    for y in range(feather):
        t=y/(feather-1);md.line((0,y,w,y),fill=round(255*t*t*(3-2*t)))
    canvas.paste(base,(0,seam),mask)
    return canvas.resize((width,HEIGHT),RESAMPLING)

def main():
    p=argparse.ArgumentParser();p.add_argument('maps',type=Path);p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
    a.output.mkdir(parents=True,exist_ok=True)
    for z in json.loads(a.maps.read_text()):
        key=z['bg'];out='serangoon-cc' if z['id']==38 else key
        src=a.source/(key+'-panorama.webp')
        with Image.open(src) as im:
            result=extend(im,z['length'],z['theme'],z['id'])
        result.save(a.output/(out+'-panorama.webp'),'WEBP',quality=88,method=4)
        print(z['name'],result.size,flush=True)
if __name__=='__main__':main()
