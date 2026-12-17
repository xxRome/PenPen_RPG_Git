"""Compare supplied offline preview and production game at all tier boundaries.
Usage: python tools/check_penman_v35_2.py path/to/reference.html output_directory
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
levels=[1,10,20,30,40,50,60,80,100,150,200]
keys=[('Z',6,1),('X',0,10),('V',1,20),('B',2,20),('A',3,20),('S',4,30),('D',5,60),('C',7,10)]
errors=[];cases=[];pairs=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 r=b.new_page(viewport={'width':1440,'height':1000});r.on('pageerror',lambda e:errors.append('reference: '+str(e)))
 r.set_content(ref,wait_until='load',timeout=30000);r.wait_for_function('!!window.arenaTest')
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

 # Compare representative frames at every unique visual tier, including each combo stage.
 for lv in levels:
  for key,slot,unlock in keys:
   if lv<unlock:continue
   # Each rank/tier is tested in the native engine, with actual world-space targets.
   q.evaluate("""([lv,slot])=>{const g=window.g=new P.Adventure(null,()=>{},()=>.99);g.ensureLevel(lv);g.select(4);Object.assign(g.player,{x:1400,y:0,dir:1,immune:1e9,attack:0,grounded:true,vy:0});g.map={...g.map,platforms:[],solids:[],coins:[],chests:[],stamps:[]};g.s.mp=g.maxMP;g.patrol=()=>{};g.loot=()=>{};const m=g.enemies[0];g.enemies=[100,200,310,-115].map((x,i)=>({...m,id:100+i,x:1400+x,y:0,base:0,w:i===2?99:74,boss:i===2,hp:1e12,max:1e12,stun:0,bound:0,reserved:false,speed:0}));Object.assign(view,{preview:true,x:726,w:1348,h:758,scale:1,cssScale:1,floorY:644,y:0});}""",[lv,slot])
   r.evaluate("""lv=>{document.querySelector('#level').value=String(lv);arenaTest.reset();const g=arenaTest.game;g.player.x=674;g.player.dir=1;g.enemies=[100,200,310,-115].map((x,i)=>arenaTest.makeDummy(674+x,i===2));g.s.mp=g.maxMP;}""",lv)
   count=(2 if lv<20 else 3) if slot==6 else 2 if slot==0 else 3 if slot==1 else 1
   for step in range(count):
    refLock=r.evaluate("""key=>{if(!arenaTest.cast(key,{right:true}))throw Error('reference cast failed '+key);return arenaTest.game.player.attack;}""",key)
    lock=q.evaluate("""slot=>{const before=g.dream.effects.length;g.s.mp=g.maxMP;if(slot===6)g.attack();else if(slot===7)g.mobility({right:true});else g.special(slot);if(g.dream.effects.length===before)throw Error('production cast failed '+slot);return g.player.attack;}""",slot)
    n=30 if slot in (3,4,7) else max(5,round(lock*.72*120))
    nr=30 if slot in (3,4,7) else max(5,round(refLock*.72*120))
    r.evaluate("""n=>{for(let i=0;i<n;i++)arenaTest.tick(1/120,{});arenaTest.render()}""",nr)
    q.evaluate("""n=>{for(let i=0;i<n;i++)g.step(1/120,{});const c=view.c;c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,1348,758);c.save();c.translate(-view.x,644);g.dream.paintBackground(c,{left:view.x,top:-644,width:1348,height:758});c.strokeStyle='#414148';c.beginPath();c.moveTo(view.x,0);c.lineTo(view.x+1348,0);c.stroke();view.battle(g);c.restore()}""",n)
    cases.append([lv,key,step+1])
    # Retain representative comparisons for each tier and stage (including Lv80 ultimate).
    if lv in [1,10,20,30,40,50,60,80,100,150]:
     imgs=[]
     for page in (r,q):
      data=page.evaluate("document.querySelector('canvas').toDataURL('image/png')")
      im=Image.open(BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGB');im.thumbnail((270,152));imgs.append(im.copy())
     pairs.append((f'Lv{lv} {key}{step+1}',*imgs))
    if step+1<count:
     r.evaluate("""()=>{const g=arenaTest.game;for(let i=0,n=Math.ceil(g.player.attack*120)+2;i<n;i++)arenaTest.tick(1/120,{})}""")
     q.evaluate("""()=>{for(let i=0,n=Math.ceil(g.player.attack*120)+2;i<n;i++)g.step(1/120,{})}""")
  print('rendered level',lv,flush=True)
 for width,height in [(390,844),(844,390),(1280,720)]:
  q.set_viewport_size({'width':width,'height':height})
  q.evaluate("""([w,h])=>{const g=window.g=new P.Adventure(null,()=>{},()=>.99);g.ensureLevel(150);g.select(4);g.player.x=g.zone.length*.72;g.player.y=-160;g.player.grounded=false;g.player.dir=-1;g.s.mp=g.maxMP;g.special(5);for(let i=0;i<92;i++)g.step(1/120,{});view.preview=false;Object.assign(view.canvas.style,{width:w+'px',height:h+'px'});view.resize();view.frame(g,0);g.player.x-=190;view.frame(g,.16);if(view.canvas.clientWidth!==w||view.canvas.clientHeight!==h)throw Error('viewport')}""",[width,height])
  q.locator('canvas').screenshot(path=str(out/f'viewport-{width}x{height}.png'))
 print('viewport renders complete',flush=True)
 b.close()
 for j in range(0,len(pairs),12):
  subset=pairs[j:j+12]; sheet=Image.new('RGB',(560, len(subset)*174),'#15151b');draw=ImageDraw.Draw(sheet)
  for i,(name,a,b) in enumerate(subset):
   y=i*174;draw.text((5,y+3),name+' | reference / production',fill='white');sheet.paste(a,(5,y+19));sheet.paste(b,(285,y+19))
  sheet.save(out/f'comparison-{j//12+1:02d}.jpg',quality=88)
 (out/'results.json').write_text(json.dumps({'cases':cases,'errors':errors,'viewports':3},indent=2));print('cases',len(cases),'errors',errors,flush=True);assert not errors
