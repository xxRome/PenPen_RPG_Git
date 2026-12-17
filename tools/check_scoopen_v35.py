"""Compare supplied offline preview and production game at all tier boundaries.
Usage: python tools/check_scoopen_v35.py path/to/reference.html output_directory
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
 r.set_content(ref,wait_until='load',timeout=30000);r.wait_for_function('!!window.arenaTest')
 r.evaluate("""()=>{const knock=document.querySelector('#knock');knock.checked=false;knock.dispatchEvent(new Event('change'));document.querySelector('#numbers').checked=false;}""")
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
  # Use Node's true module namespace, rather than guessing exported names.
  names=json.loads(subprocess.check_output(['node','--input-type=module','-e','console.log(JSON.stringify(Object.keys(await import('+json.dumps(f.as_uri())+'))))'],text=True))
  modules[rel]='M['+json.dumps(rel)+']=(()=>{\n'+t+'\nreturn {'+','.join(names)+'};\n})();'
  visiting.remove(rel)
 for entry in ['core/game.js','render/renderer.js','render/art-cache.js','progression/progression.js','progression/classes.js']:bundle(entry)
 q.set_content('<canvas id="canvas" width="1348" height="758"></canvas>')
 q.add_script_tag(content='window.M=Object.create(null);\n'+'\n'.join(modules.values()))
 wanted=q.evaluate("""()=>{const a=M['render/art-cache.js'];return [...a.sharedAssets(),...a.mapAssets(M['world/network.js'].coast)]}""")
 mapping={url:dataurl(root/url) for _,url in wanted if not url.startswith('data:')}
 q.evaluate("""async mapping=>{const {Adventure}=M['core/game.js'],{Renderer}=M['render/renderer.js'],{ArtCache}=M['render/art-cache.js'],{spell}=M['progression/progression.js'],{mobility}=M['progression/classes.js'];const cache=new ArtCache({decode:async(key,url)=>{const im=new Image();im.src=mapping[url]||url;await im.decode();return im}});await Promise.all([cache.loadShared(),cache.activate(M['world/network.js'].coast)]);const art=cache.art;window.P={Adventure,Renderer,spell,mobility,art};const c=document.querySelector('canvas');window.view=new Renderer(c,art);Object.assign(view,{preview:true,x:0,w:1348,h:758,scale:1,cssScale:1,floorY:644,y:0});}""",mapping)
 print('production modules and artwork loaded',flush=True)
 # Control setup: identical save, native actors, fixed positions and the reference world width.
 # The real game uses the full actual world length; this harness only matches the reference viewport.
 for lv in levels:
  for direction in (1,-1):
   for key,slot,unlock in keys:
    if lv<unlock:continue
    cfg=r.evaluate("""([lv,d,slot])=>{const sel=document.querySelector('#level');sel.value=String(lv);arenaTest.reset();const a=arenaTest,g=a.game;Object.assign(g.player,{x:674,y:0,dir:d});g.enemies=[a.makeDummy(674+d*100,false),a.makeDummy(674+d*200,false),a.makeDummy(674+d*310,true),a.makeDummy(674-d*115,false)];return {s:JSON.parse(JSON.stringify(g.s)),enemies:g.enemies.map(({x,y,w,boss,id})=>({x,y,w,boss:!!boss,id})),h:slot===7?a.mobility(g.s):a.spell(g.s,slot)} }""",[lv,direction,slot])
    q.evaluate("""([cfg,d])=>{const g=window.g=new P.Adventure(cfg.s,()=>{},()=>.99);g.zone={...g.zone,length:1348,lesson:null,boss:null};g.map={...g.map,platforms:[],solids:[],coins:[],chests:[],stamps:[]};Object.assign(g.player,{x:674,y:0,dir:d,immune:1e9,attack:0,grounded:true,vy:0});g.s.attackCD=0;g.s.motionCD=0;g.s.boosts.fill(0);g.cooldowns.fill(0);g.skillCD.fill(0);g.s.mp=g.maxMP;g.effects=[];g.visuals=[];g.shots=[];g.events=[];g.patrol=()=>{};g.loot=()=>{};g.lesson=()=>{};g.enemies=cfg.enemies.map((m,i)=>({...g.enemies[i],...m,hp:1e12,max:1e12,base:m.y,stun:0,bound:0,reserved:false,speed:0,skin:'drone'}));}""",[cfg,direction])
    ph=q.evaluate("""slot=>slot===7?P.mobility(g.s):P.spell(g.s,slot)""",slot)
    fields=['distance','rise','cooldown','cost'] if slot==7 else ['power','lines','targets','range','recovery','cooldown','delay','tick','mp','value','duration']
    for field in fields:
     if field in cfg['h'] and field in ph and cfg['h'][field] is not None:
      if abs(cfg['h'][field]-ph[field])>1e-7*max(1,abs(cfg['h'][field])):raise AssertionError((lv,direction,key,field,cfg['h'][field],ph[field]))
    count=(2 if lv<30 else 3) if key=='Z' else 1
    for step in range(count):
     a=r.evaluate("""([key,d,slot])=>{const a=arenaTest,g=a.game;a.cast(key,{left:d<0,right:d>0});const f=g.acoustic.effects.at(-1);return [0,1,2,5,6].includes(slot)?Object.fromEntries(['slot','k','tier','seed','accent','beat','stage','dir','x','y','foot','range','lock','life','lines','model','speakerX','speakerY','speakerRelease','times'].filter(k=>f[k]!==undefined).map(k=>[k,f[k]])):null}""",[key,direction,slot])
     c=q.evaluate("""([slot,d])=>{g.s.mp=g.maxMP;if(slot===6)g.attack();else if(slot===7)g.mobility({left:d<0,right:d>0});else g.special(slot);const f=g.acoustic.effects.at(-1);return [0,1,2,5,6].includes(slot)?Object.fromEntries(['slot','k','tier','seed','accent','beat','stage','dir','x','y','foot','range','lock','life','lines','model','speakerX','speakerY','speakerRelease','times'].filter(k=>f[k]!==undefined).map(k=>[k,f[k]])):null}""",[slot,direction])
     assert a==c or a is not None and c is not None and all((abs(v-c[k])<1e-7 if isinstance(v,(int,float)) and not isinstance(v,bool) else all(abs(x-y)<1e-7 for x,y in zip(v,c[k])) and len(v)==len(c[k]) if isinstance(v,list) else v==c[k]) for k,v in a.items()),(lv,direction,key,step,a,c)
     # Sample a representative active frame, then finish recovery for the next Z.
     n=22 if slot in [6,7] else 60 if slot in [3,4] else max(8,round((ph['delay']+(ph['lines']-1)*ph['tick']*.6)*120))
     if key=='Z':n=min(n,max(1,round(a['lock']*120)-1))
     for page,expr in [(r,"n=>{for(let i=0;i<n;i++)arenaTest.tick(1/120,{});arenaTest.render()}"),(q,"n=>{for(let i=0;i<n;i++)g.step(1/120,{});const c=view.c;c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,1348,758);c.save();c.translate(0,644);c.strokeStyle='#414148';c.beginPath();c.moveTo(0,0);c.lineTo(1348,0);c.stroke();view.battle(g);c.restore()}")]:page.evaluate(expr,n)
     # Save representative screenshot pair per skill/tier/step in each direction.
     # Scale for contact sheet; originals are not embedded in the game.
     if True:
      imgs=[]
      for page in (r,q):
       data=page.evaluate("document.querySelector('canvas').toDataURL('image/png')")
       im=Image.open(BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGB');im.thumbnail((404,228));imgs.append(im.copy())
      pairs.append((f'Lv{lv} {key}'+(f'{step+1}' if key=='Z' else '')+(' right' if direction==1 else ' left'),*imgs))
     cases.append([lv,direction,key,step+1,n])
     if key=='Z' and step+1<count:
      r.evaluate("()=>{const a=arenaTest,g=a.game;for(let i=0,n=Math.ceil(g.player.attack*120)+2;i<n;i++)a.tick(1/120,{})}")
      q.evaluate("()=>{for(let i=0,n=Math.ceil(g.player.attack*120)+2;i<n;i++)g.step(1/120,{})}")
    print('case',lv,direction,key,'ok',flush=True)
 # Real world geometry smoke, camera scroll and phone viewport.
 q.set_viewport_size({'width':844,'height':390})
 q.evaluate("""()=>{const g=window.g=new P.Adventure(null,()=>{},()=>.99);g.ensureLevel(150);g.select(3);g.player.x=g.zone.length*.7;g.player.dir=-1;g.s.mp=g.maxMP;g.special(5);for(let i=0;i<80;i++)g.step(1/120,{});view.preview=false;Object.assign(view.canvas.style,{width:'844px',height:'390px'});view.resize();view.frame(g,0);if(view.canvas.clientWidth!==844||view.canvas.clientHeight!==390)throw Error('viewport');if(g.acoustic.effects[0].worldWidth!==g.zone.length)throw Error('world width');}""")
 print('real map/camera phone viewport rendered',flush=True)
 b.close()
 assert not errors,errors
 # A readable contact sheet per group (all tested representative frames).
 for start in range(0,len(pairs),16):
  group=pairs[start:start+16];cols=2;cw=808;rh=250
  im=Image.new('RGB',(cw*cols,rh*((len(group)+cols-1)//cols)),(21,23,30));d=ImageDraw.Draw(im)
  for i,(label,a,c) in enumerate(group):
   x=(i%cols)*cw;y=(i//cols)*rh;d.text((x+8,y+5),label+' | reference (left), production (right)',fill='white');im.paste(a,(x,y+22));im.paste(c,(x+404,y+22))
  im.save(out/f'comparison-{start//16+1:02d}.jpg',quality=88)
 (out/'results.json').write_text(json.dumps({'cases':cases,'errors':errors,'pairs':len(pairs)},indent=2))
 print('PASSED',len(cases),'paired cases',len(pairs),'screenshot pairs',flush=True)
