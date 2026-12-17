from pathlib import Path
import base64,json,re,posixpath
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'dist';imports={}
output=Path(__import__('os').environ.get('PENPEN_HUD_OUTPUT','/tmp'));output.mkdir(parents=True,exist_ok=True)
for f in (root/'js').rglob('*.js'):
 rel=str(f.relative_to(root));text=f.read_text()
 text=re.sub(r"(from\s*['\"])(\.[^'\"]+)(['\"])",lambda m:m[1]+posixpath.normpath(posixpath.join(posixpath.dirname(rel),m[2]))+m[3],text)
 if rel=='js/core/app.js':
  text=text.split('\nboot().catch(')[0]+'''\ng=new Adventure(null,onEvent);view={reset:false,frame(){},resize(){}};artCache={ready:()=>true,activate:()=>Promise.resolve(),preloadNeighbors(){}};bind();$('hud').hidden=false;$('splash').hidden=true;ui();window.testGame=()=>g.s;window.testSelect=(id)=>{g.select(id);ui()};window.testReady=true;'''
 imports[rel]='data:text/javascript;base64,'+base64.b64encode(text.encode()).decode()
html=(root/'index.html').read_text();html=re.sub(r'<link[^>]+>','',html);html=html.replace('<script type="module" src="js/core/app.js"></script>','<script type="module">import "js/core/app.js";</script>')
css=(root/'css/style.css').read_text();font=base64.b64encode((root/'assets/fonts/Nunito_700Bold.woff2').read_bytes()).decode();css=css.replace('../assets/fonts/Nunito_700Bold.woff2','data:font/woff2;base64,'+font)
html=html.replace('</head>','<style>'+css+'</style><script>const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}});</script><script type="importmap">'+json.dumps({'imports':imports})+'</script></head>')
# Actual UI code, isolated from the network and simulation canvas.
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=10000)
 page=b.new_page(viewport={'width':1280,'height':800});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,timeout=15000);page.wait_for_function('window.testReady===true',timeout=7000)
 page.evaluate('document.fonts.ready')
 # Reuse real UI artwork for the isolated captures (no world simulation).
 art={str(f.relative_to(root)):'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for d in ['characters','icons'] for f in (root/'assets'/d).rglob('*.webp')}
 page.evaluate('''(assets)=>{const update=()=>{for(const im of document.images){const src=im.getAttribute('src');if(assets[src])im.src=assets[src]}};new MutationObserver(update).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});update()}''',art)
 page.evaluate("document.querySelector('#world').style.background='linear-gradient(#476b8c,#253c50)'")
 def rects():return page.evaluate('''()=>Object.fromEntries(['statusGroup','identity','familyLabel','shortcuts','location','objective','money','dock','movement','actions','barStack','hotbar','interact','party'].map(id=>{let e=document.getElementById(id),r=e.getBoundingClientRect();return [id,[...['x','y','width','height'].map(k=>Math.round(r[k]*10)/10),getComputedStyle(e).display]]}))''')
 for w,h in [(1280,800),(1091,651),(1090,651),(1100,650),(844,390),(820,322),(780,300),(932,430),(740,360),(667,375),(568,320),(480,320),(390,844),(320,568),(1280,800)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(80)
  d=rects(); print(w,h,json.dumps(d),flush=True)
  compact=w<=1090 or h<=650;assert (d['party'][4]=='none')==compact;assert d['familyLabel'][4]!='none';assert page.locator('#familyLabel').inner_text().startswith('Change PenPen')
  x,y,W,H,_=d['identity'];X,Y,labelW,labelH,_=d['familyLabel'];assert X>=x and Y>=y and X+labelW<=x+W+.5 and Y+labelH<=y+H+.5,(w,h,'label clipped',d)
  if compact:
   def intersects(a,b):
    x,y,w,h,_=d[a];X,Y,W,H,_=d[b];return x<X+W-.5 and x+w>X+.5 and y<Y+H-.5 and y+h>Y+.5
   for a,other in [('statusGroup','shortcuts'),('statusGroup','location'),('shortcuts','location'),('money','location'),('money','objective'),('location','objective'),('statusGroup','objective'),('shortcuts','objective'),('movement','barStack'),('actions','barStack'),('movement','actions')]:assert not intersects(a,other),(w,h,a,other,d)
   for k in ['statusGroup','shortcuts','location','objective','money','movement','actions','barStack','interact']:
    x,y,W,H,_=d[k];assert x>=-1 and y>=-1 and x+W<=w+1 and y+H<=h+1,(w,h,k,d[k])
  # Check touch controls stay in viewport, all hotbar slots are present.
  assert page.locator('#hotbar button').count()==14
  mini=(w>h and compact) or (h>=w and w<=740)
  visible=page.locator('#hotbar button:visible').count()
  assert visible==(6 if mini else 14),(w,h,visible)
  if mini:
   assert abs(d['statusGroup'][1]-d['shortcuts'][1])<=.5,(w,h,d)
   assert d['hotbar'][3]<=45,(w,h,d['hotbar'])
   assert d['hotbar'][2]<=260,(w,h,d['hotbar'])
   assert d['identity'][3]==39,(w,h,d['identity'])
   assert page.locator('#hotbar [data-item="2"]').is_visible()
   for slot in range(6):
    assert page.locator(f'#dock [data-skill="{slot}"]:visible').count()>=1,slot
  if (w,h)==(820,322):page.screenshot(path=str(output/'v34.7_HUD_Short_Landscape.png'))
  if (w,h)==(844,390):
   page.screenshot(path=str(output/'v34.7_HUD_Landscape.png'));page.locator('#identity').click();assert page.locator('#sheet').get_attribute('data-mode')=='classes';assert page.locator('.roster .entry').count()==9
   page.screenshot(path=str(output/'v34.7_Family_Landscape.png'));assert page.evaluate('document.querySelector("#modal").scrollWidth<=document.querySelector("#modal").clientWidth+1');page.locator('[data-do=choose2]').click();page.locator('[data-do=equip]').click();assert page.evaluate('testGame().id')==2
   print('family selected',flush=True);page.evaluate("testSelect(0);document.querySelector('#toast').textContent=''")
  if (w,h)==(390,844):page.screenshot(path=str(output/'v34.7_HUD_Portrait.png'))
  if (w,h)==(1280,800):
   assert page.locator('#party .swap').count()==9
   page.screenshot(path=str(output/'v34.7_HUD_Desktop.png'))
 for w,h in [(844,390),(568,320),(390,844),(320,568)]:
  page.set_viewport_size({'width':w,'height':h});page.evaluate("""()=>{document.querySelector('#hero').textContent='Pinkypen';document.querySelector('#locationName').textContent='Serangoon CCL';document.querySelector('#tuna').textContent='999.99T';document.querySelector('#questText').textContent='Defeat the Grandmaster and collect all the items';document.querySelector('#progress').textContent='999 / 1000';const track=document.querySelector('#track');track.className='circleTrack';track.innerHTML='<i></i>'.repeat(29)}""")
  d=rects()
  for a,other in [('statusGroup','shortcuts'),('shortcuts','location'),('money','location'),('money','objective'),('location','objective'),('statusGroup','objective'),('shortcuts','objective')]:assert not intersects(a,other),(w,h,a,other,d)
 # Exercise actual Controls menu, including duplicate side assignments and all extra slots.
 page.set_viewport_size({'width':844,'height':390});page.evaluate('testSelect(0)');page.locator('#guide').click()
 for index,value in enumerate(['2','3','4','5','f0','d0']):page.locator(f'select[data-quick="{index}"]').select_option(value)
 page.get_by_role('button',name='Resume',exact=True).click()
 for w,h in [(844,390),(568,320),(480,320),(390,844),(320,568)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(60);d=rects()
  assert page.locator('#hotbar button:visible').count()==10,(w,h,d)
  for slot in range(6):assert page.locator(f'#dock [data-skill="{slot}"]:visible').count()>=1,slot
  for idx in range(2,6):assert page.locator(f'#hotbar [data-quick="{idx}"]').is_visible(),idx
  for a,other in [('movement','barStack'),('actions','barStack'),('movement','actions')]:assert not intersects(a,other),(w,h,a,other,d)
  for k in ['barStack','hotbar','movement','actions']:
   x,y,W,H,_=d[k];assert x>=-1 and y>=-1 and x+W<=w+1 and y+H<=h+1,(w,h,k,d[k])
  for rect in page.locator('#hotbar button:visible').evaluate_all('(els)=>els.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})'):
   x,y,W,H=rect;assert x>=0 and y>=0 and x+W<=w+1 and y+H<=h+1 and W>=29.9 and H>=29.9,(w,h,rect)
  if (w,h)==(568,320):page.screenshot(path=str(output/'v34.7_HUD_Assigned_Shortcuts.png'))
  print('custom shortcuts',w,h,'passed',flush=True)
 page.set_viewport_size({'width':844,'height':390});page.locator('#guide').click();page.locator('select[data-quick="1"]').select_option('2');page.get_by_role('button',name='Resume',exact=True).click()
 assert page.locator('#hotbar button:visible').count()==11
 for slot in range(6):assert page.locator(f'#dock [data-skill="{slot}"]:visible').count()>=1
 page.set_viewport_size({'width':1280,'height':800});assert page.locator('#hotbar button:visible').count()==14
 print('errors',errors,flush=True);assert not errors
 b.close()
