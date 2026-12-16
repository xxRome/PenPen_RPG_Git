"""Build Sector 4 provisional art from the six selected standalone PNGs.
Run: python tools/prepare_sector4_art.py GAME_ROOT SOURCE_DIR
Uses full-width uniform resampling, curb alignment and a feathered sky extension.
"""
import sys, json, hashlib
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter, ImageDraw, ImageFont
MAPS=[
 ('mountbatten',3200,1800,.942,.526,'Three named landmarks present; Goodman and housing are approximate.'),
 ('stadium',4000,2400,.926,.360,'National Stadium and an approximate Indoor Stadium; Kallang Wave Mall is not recognisable.'),
 ('nicoll',4000,2400,.916,.277,'Flyover/bridge and waterfront present; Golden Mile Complex and The Concourse missing.'),
 ('promenade',4000,2400,.913,.147,'Singapore Flyer present; Suntec City and Fountain of Wealth missing; Esplanade and MBS substituted.'),
 ('esplanade',4000,1800,.933,.525,'Twin theatre domes present; Jubilee Bridge approximate; Merlion Park missing.'),
 ('bras',3200,1800,.900,.235,'Museum dome and chapel spire present; SMU not recognisable.')]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def prepare(root,source):
 out=[]
 for key,w,h,curb_f,roof_f,note in MAPS:
  p=source/(key+'.png'); im=Image.open(p).convert('RGB'); sw,sh=im.size
  curb=round(curb_f*sh); roof=round(roof_f*sh)
  scene=im.crop((0,0,sw,curb)).resize((w,round(curb*w/sw)),Image.Resampling.LANCZOS)
  extra=h-scene.height
  if extra<0:
   # remove only excess top sky, keep street aligned
   canvas=scene.crop((0,-extra,w,scene.height))
  elif extra:
   # One contiguous upper sky crop; soften transition to retain original land and buildings.
   fade=min(260,scene.height//5)
   sample=im.crop((round(sw*.30),0,round(sw*.78),round(sh*.23)))
   canvas=Image.new('RGB',(w,h)); canvas.paste(ImageOps.fit(sample,(w,extra+fade),Image.Resampling.LANCZOS),(0,0))
   mask=Image.new('L',(1,scene.height),255)
   for y in range(fade):
    t=y/fade;mask.putpixel((0,y),round(255*t*t*(3-2*t)))
   canvas.paste(scene,(0,extra),mask.resize((w,scene.height)))
  else:canvas=scene
  pano=root/f'dist/assets/maps/panoramas/{key}-panorama.webp'; thumb=root/f'dist/assets/maps/thumbnails/{key}.webp'
  canvas.save(pano,'WEBP',quality=88,method=6)
  ImageOps.fit(canvas,(430,235),Image.Resampling.LANCZOS,centering=(.5,1)).save(thumb,'WEBP',quality=85,method=6)
  estimate=round((curb-roof)*w/sw)
  out.append(dict(key=key,source=p.name,native=[sw,sh],target=[w,h],sourceSHA256=sha(p),panoramaSHA256=sha(pano),thumbnailSHA256=sha(thumb),upperSkyExtension=extra,sourceCurb=curb,sourceRoof=roof,estimatedPrincipalLandmarkHeight=estimate,estimatedLandmarkBandPct=round(100*estimate/h,1),targetLandmarkHeight=round(h*.35),status='provisional; visual review required',limitations=note))
  print(key,estimate,round(100*estimate/h,1),extra,flush=True)
 (root/'docs/ART_METADATA_v30.12.json').write_text(json.dumps(out,indent=2)+'\n')
if __name__=='__main__':prepare(*map(Path,sys.argv[1:]))
