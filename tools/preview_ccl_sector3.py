"""Create static artwork and platform-overlay previews (not live gameplay).
Usage: python tools/preview_ccl_sector3.py GAME_ROOT LAYOUT_JSON OUTPUT_DIR
"""
import sys,json
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont

def main(root,layouts,out):
    rows=json.loads(layouts.read_text())
    font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',22) if Path('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf').exists() else ImageFont.load_default()
    width=1300; panels=[]
    for row in rows:
        z=row['zone']; key=z['bg']; im=Image.open(root/f'dist/assets/maps/panoramas/{key}-panorama.webp').convert('RGB'); im.thumbnail((width,780),Image.Resampling.LANCZOS)
        panel=Image.new('RGB',(width,im.height+40),'#151b24');panel.paste(im,((width-im.width)//2,40));ImageDraw.Draw(panel).text((14,7),f"{z['name']} | {z['length']} × {z['backgroundHeight']} px",font=font,fill='white');panels.append(panel)
    allim=Image.new('RGB',(width,sum(p.height for p in panels)),'#151b24');y=0
    for panel in panels: allim.paste(panel,(0,y));y+=panel.height
    allim.save(out/'PenPen_RPG_v30.10_Panoramas.jpg',quality=91)
    cw,ch=440,248; label=40; grid=Image.new('RGB',(cw*3,(ch*2+label)*len(rows)),'#151b24');d=ImageDraw.Draw(grid)
    for i,row in enumerate(rows):
        z=row['zone']; h=z['backgroundHeight']; im=Image.open(root/f"dist/assets/maps/panoramas/{z['bg']}-panorama.webp").convert('RGB');d.text((12,i*(ch*2+label)+6),f"{z['name']} — street / upper tier (static overlay)",font=font,fill='white');
        for j,x in enumerate([0,(z['length']-1348)//2,z['length']-1348]):
            for k,foot in enumerate([0,min(p['y'] for p in row['map']['platforms'])]):
                bottom=h+foot+100; top=bottom-758; crop=Image.new('RGB',(1348,758),'#293f56');crop.paste(im.crop((x,max(0,top),x+1348,min(h,bottom))),(0,max(0,-top)))
                pd=ImageDraw.Draw(crop);pd.line((0,h-top,1348,h-top),fill='#ffcf79',width=5)
                for p in row['map']['platforms']:
                    yy=h+p['y']-top
                    if 0<=yy<758:pd.line((p['x']-x,yy,p['x']+p['w']-x,yy),fill='#ffcf79',width=7)
                grid.paste(crop.resize((cw,ch),Image.Resampling.LANCZOS),(j*cw,i*(ch*2+label)+label+k*ch))
    grid.save(out/'PenPen_RPG_v30.10_Camera_Previews.jpg',quality=92)
if __name__=='__main__': main(*map(Path,sys.argv[1:]))
