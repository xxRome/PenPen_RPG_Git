"""Compare Pengy v9 and production game at all tier boundaries.
Usage: python tools/check_pengy_v36.py path/to/reference.html output_directory
Uses a test-only module wrapper and resident assets, not the live hosting site or localhost.
"""
import base64, json, mimetypes, sys, os, re, subprocess
from pathlib import Path
from urllib.parse import urlparse, unquote
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
from io import BytesIO

root=Path(__file__).resolve().parents[1]/'dist'
ref=Path(sys.argv[1]).read_text().replace('<script>','<script>window.requestAnimationFrame=()=>0;',1)
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
levels=[1,10,20,30,60,80,100,150,200]
keys=[('Z',6,1),('X',0,10),('V',1,20),('B',2,20),('A',3,20),('S',4,30),('D',5,60),('C',7,10)]
errors=[];cases=[];pairs=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 r=b.new_page(viewport={'width':1440,'height':1000});r.on('pageerror',lambda e:errors.append('reference: '+str(e)))
 r.set_content(ref,wait_until='load',timeout=30000);r.wait_for_function('window.PengyTest && ultimateBackdrop.complete && ultimateBackdrop.naturalWidth > 0')
 r.evaluate("""()=>{const knock=document.querySelector('#knock');knock.checked=false;knock.dispatchEvent(new Event('change'));if(document.querySelector('#numbers'))document.querySelector('#numbers').checked=false;}""")
 q=b.new_page(viewport={'width':1440,'height':1000});q.on('pageerror',lambda e:errors.append('production: '+str(e)))
 # Administrator blocks real and intercepted HTTP navigation. Build a test-only
 # module wrapper with original module bodies and resident asset bytes.
 js=root/'js'
 modules={};visiting=set()
 def dataurl(file):
  return 'data:'+(mimetypes.guess_type(str(file))[0] or 'application/octet-stream')+';base64,'+base64.b64encode(file.read_bytes()).decode()
 def bundle(rel):
  if rel in modules:return
  if rel in visiting:raise RuntimeError('Cycle '+rel)
  visiting.add(rel);f=js/rel;t=f.read_text()
  def dep(spec):
   path=(f.parent/spec).resolve().relative_to(js.resolve()).as_posix();bundle(path);return path
  def imports(m):
   names=m[1].strip();path=dep(m[2]);names=re.sub(r'\s+as\s+',':',names)
   return 'const {'+names+'}=M['+json.dumps(path)+'];'
  t=re.sub(r'^import\s*\{([^}]+)\}\s*from\s*[\'"]([^\'"]+)[\'"];?$',imports,t,flags=re.M)
  def reexport(m):
   path=dep(m[2]);out=[]
   for part in m[1].split(','):
    names=re.split(r'\s+as\s+',part.strip());out.append('const '+names[-1]+'=M['+json.dumps(path)+']['+json.dumps(names[0])+'];')
   return '\n'.join(out)
  t=re.sub(r'^export\s*\{([^}]+)\}\s*from\s*[\'"]([^\'"]+)[\'"];?$',reexport,t,flags=re.M)
  t=re.sub(r'^export\s*\{[^}]+\};?$', '',t,flags=re.M)
  t=re.sub(r'^export\s+(?=(?:async\s+)?(?:function|class|const|let|var)\b)','',t,flags=re.M)
  if rel=='combat/scoopen-adapter.js':
   replacement='const TEXTURE_DATA='+json.dumps({k:dataurl(root/'assets/skills/scoopen'/f'{k}.png') for k in ['ice','rose','aurora']})
   t=re.sub(r'^const TEXTURE_DATA=.*$',lambda _:replacement,t,flags=re.M)
  if rel=='combat/penman-adapter.js':
   assets={x.relative_to(root/'assets/skills/penman').as_posix():dataurl(x) for x in (root/'assets/skills/penman').rglob('*.webp')}
   t=t.replace("path=>new URL('../../assets/skills/penman/'+path,import.meta.url).href","path=>({"+','.join(json.dumps(k)+':'+json.dumps(v) for k,v in assets.items())+"})[path]")
  if rel=='combat/penman-skills.js':t=t.replace("new URL('../assets/' + path, import.meta.url).href","path")
  if rel=='combat/pengy-art.js':t=t.replace("new URL('../../assets/skills/pengy/materials/penthouse-ultimate.webp',import.meta.url).href",json.dumps(dataurl(root/'assets/skills/pengy/materials/penthouse-ultimate.webp')))
  # Use Node's true module namespace, rather than guessing exported names.
  names=json.loads(subprocess.check_output(['node','--input-type=module','-e','console.log(JSON.stringify(Object.keys(await import('+json.dumps(f.as_uri())+'))))'],text=True))
  modules[rel]='M['+json.dumps(rel)+']=(()=>{\n'+t+'\nreturn {'+','.join(names)+'};\n})();'
  visiting.remove(rel)
 for entry in ['core/game.js','render/renderer.js','render/art-cache.js','progression/progression.js','progression/classes.js']:bundle(entry)
 q.set_content('<canvas id="canvas" width="1348" height="758"></canvas>')
 q.add_script_tag(content='window.M=Object.create(null);\n'+'\n'.join(modules.values()))
 wanted=q.evaluate("""()=>{const a=M['render/art-cache.js'];return [...a.sharedAssets(),...a.mapAssets(M['world/network.js'].coast)]}""")
 mapping={url:dataurl(root/url) for _,url in wanted if not url.startswith('data:')}
 q.evaluate("""async mapping=>{const {Adventure}=M['core/game.js'],{Renderer}=M['render/renderer.js'],{ArtCache}=M['render/art-cache.js'],{spell}=M['progression/progression.js'],{mobility}=M['progression/classes.js'];const cache=new ArtCache({decode:async(key,url)=>{const im=new Image();im.src=mapping[url]||url;await im.decode();return im}});await Promise.all([cache.loadShared(),cache.activate(M['world/network.js'].coast)]);const art=cache.art;window.P={Adventure,Renderer,spell,mobility,art};const c=document.querySelector('canvas');c.style.width='1348px';c.style.height='758px';window.view=new Renderer(c,art);Object.assign(view,{preview:true,x:0,w:1348,h:758,scale:1,cssScale:1,floorY:644,y:0});}""",mapping)
 print('production modules and artwork loaded',flush=True)

 # Skill icons derived from the approved procedural materials.
 if os.environ.get('PENGY_REGENERATE_ICONS')=='1':
  for slot,typ in enumerate(['mac','cake','stand','whisk','crown','cake','layer','cream']):
   data=q.evaluate("typ=>M['combat/pengy-art.js'].pengyMaterial(typ,6).toDataURL()",typ)
   im=Image.open(BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGBA');im=im.crop(im.getbbox());im.thumbnail((116,116),Image.Resampling.LANCZOS)
   icon=Image.new('RGBA',(128,128));icon.alpha_composite(im,((128-im.width)//2,(128-im.height)//2));icon.save(root/f'assets/icons/abilities/7-{slot}.webp',lossless=True)
 # Native engine and renderer at both directions and all unique visual bands.
 for lv in levels:
  for key,slot,unlock in keys:
   if lv<unlock:continue
   for direction in [1,-1]:
    q.evaluate("""([lv,d])=>{const g=window.g=new P.Adventure(null,()=>{},()=>.99);g.ensureLevel(lv);g.select(7);Object.assign(g.player,{x:1400,y:0,dir:d,immune:1e9,attack:0,grounded:true,vy:0});g.map={...g.map,platforms:[],solids:[],coins:[],chests:[],stamps:[]};g.s.mp=g.maxMP;g.patrol=()=>{};g.loot=()=>{};const m=g.enemies[0];g.enemies=[100,165,245,-115].map((x,i)=>({...m,id:100+i,x:1400+d*x,y:0,base:0,w:i===2?92:53,boss:i===2,hp:1e12,max:1e12,stun:0,bound:0,reserved:false,speed:0}));Object.assign(view,{preview:true,x:726,w:1348,h:758,scale:1,cssScale:1,floorY:644,y:0});g.pengy.setViewport({left:726,top:-644,width:1348,height:758});}""",[lv,direction])
    count=(2 if lv<10 else 3 if lv<20 else 4) if slot==6 else 1
    for stage in range(count):
     lock=q.evaluate("""slot=>{g.s.mp=g.maxMP;let before=g.pengy.effects.at(-1);if(slot===6)g.attack();else if(slot===7)g.mobility();else g.special(slot);if(g.pengy.effects.at(-1)===before)throw Error('cast failed '+slot);return g.player.attack;}""",slot)
     phases=[.24,.52,.71,.84,.96,1.15] if slot==1 and lv==150 and direction==1 else [.60,.95]
     prev=0
     for phase in phases:
      elapsed=round(lock*phase*120);n=elapsed-prev;prev=elapsed
      q.evaluate("""n=>{for(let i=0;i<n;i++)g.step(1/120,{});const c=view.c;c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,1348,758);c.save();c.translate(-view.x,644);g.pengy.paintBackground(c);c.strokeStyle='#414148';c.beginPath();c.moveTo(view.x,0);c.lineTo(view.x+1348,0);c.stroke();view.battle(g);c.restore()}""",n)
      if lv==150 and direction==1 and (slot==1 or phase==.60):
       im=Image.open(BytesIO(base64.b64decode(q.evaluate("document.querySelector('canvas').toDataURL('image/png')").split(',')[1]))).convert('RGB');im.thumbnail((1000,563));im.save(out/f'Lv{lv}-{key}-{stage+1}-{phase:.2f}.jpg',quality=91)
     cases.append([lv,key,direction,stage+1])
     if stage+1<count:q.evaluate("()=>{for(let i=0,n=Math.ceil(g.player.attack*120)+2;i<n;i++)g.step(1/120,{})}")
   print('rendered',lv,key,flush=True)
 for width,height in [(390,844),(844,390),(1280,720)]:
  q.set_viewport_size({'width':width,'height':height})
  for slot in [1,2,5,7]:
   q.evaluate("""([w,h,slot])=>{const g=window.g=new P.Adventure(null,()=>{},()=>.99);g.ensureLevel(150);g.select(7);const pl=g.map.platforms[Math.floor(g.map.platforms.length/2)];g.player.x=pl?pl.x+pl.w/2:g.zone.length*.55;g.player.y=pl?.y??0;g.player.grounded=true;g.player.dir=1;g.player.immune=1000;g.s.mp=g.maxMP;g.patrol=()=>{};g.loot=()=>{};const m=g.enemies[0];g.enemies=[{...m,x:g.player.x+90,y:g.player.y,w:92,hp:1e12,max:1e12,boss:true,speed:0}];view.preview=false;Object.assign(view.canvas.style,{width:w+'px',height:h+'px'});view.resize();view.frame(g,0);if(slot===7)g.mobility({right:true});else g.special(slot);for(let i=0,n=Math.ceil(g.player.attack*.70*120);i<n;i++)g.step(1/120,{});view.frame(g,.16);if(view.canvas.clientWidth!==w||view.canvas.clientHeight!==h)throw Error('viewport');}""",[width,height,slot])
   q.locator('canvas').screenshot(path=str(out/f'viewport-{width}x{height}-slot{slot}.png'))
 for key,slot,unlock in keys:
  i=[6,0,1,2,3,4,5,7].index(slot)
  r.evaluate("""i=>{const a=PengyTest;a.setLevel(150);a.reset();a.clear();a.add(false,350);a.add(true,410);a.ready();if(!a.cast(i))throw Error('reference failed');a.advance(fx.at(-1).dur*.60);a.draw()}""",i)
  im=Image.open(BytesIO(base64.b64decode(r.evaluate("document.querySelector('canvas').toDataURL('image/png')").split(',')[1]))).convert('RGB');im.thumbnail((1000,563));im.save(out/f'reference-{key}.jpg',quality=91)
 b.close()
 (out/'results.json').write_text(json.dumps({'cases':cases,'errors':errors,'viewport_cases':12,'reference_samples':8},indent=2));print('cases',len(cases),'errors',errors,flush=True);assert not errors
