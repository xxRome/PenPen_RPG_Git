from pathlib import Path
import base64,json,re,posixpath
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'dist';imports={}
output=Path(__import__('os').environ.get('PENPEN_GEAR_OUTPUT','/tmp'));output.mkdir(parents=True,exist_ok=True)
for f in (root/'js').rglob('*.js'):
 rel=str(f.relative_to(root));text=f.read_text()
 text=re.sub(r"(from\s*['\"])(\.[^'\"]+)(['\"])",lambda m:m[1]+posixpath.normpath(posixpath.join(posixpath.dirname(rel),m[2]))+m[3],text)
 if rel=='js/combat/scoopen-adapter.js':
  textures={k:'data:image/png;base64,'+base64.b64encode((root/'assets/skills/scoopen'/f'{k}.png').read_bytes()).decode() for k in ['aurora','ice','rose']}
  text=re.sub(r'^const TEXTURE_DATA=.*$',lambda _: 'const TEXTURE_DATA='+json.dumps(textures),text,flags=re.M)
 if rel=='js/core/app.js':
  text=text.split('\nboot().catch(')[0]+'''\ng=new Adventure(null,onEvent);view={reset:false,frame(){},resize(){}};artCache={ready:()=>true,activate:()=>Promise.resolve(),preloadNeighbors(){}};bind();$('hud').hidden=false;$('splash').hidden=true;ui();window.testGame=()=>g.s;window.testSelect=(id)=>{g.select(id);ui()};window.testPopulate=async()=>{const {createGear,template,maxPoints,pool}=await import('js/progression/gear.js');g.ensureLevel(60);g.s.tuna=123456;g.s.pien=120;for(let i=0;i<48;i++){const o=createGear(g.s,template(i%7,null,[1,10,20,30,40,50,60,80][i%8],i%6));if(i%9===0){o.stars=2;o.spent=maxPoints(o);o.scrollTouched=true;o.scrollBps={};}if(i%11===0){o.potential=0;o.lines=Array(3).fill(pool(o)[0]);}}g.s.hp=Math.max(1,g.maxHP-100);ui();};window.testOpen=(kind)=>openMenu(kind);window.testClose=()=>closeMenu();window.testWorkshop=()=>workshop;window.testReady=true;'''
 imports[rel]='data:text/javascript;base64,'+base64.b64encode(text.encode()).decode()
html=(root/'index.html').read_text();html=re.sub(r'<link[^>]+>','',html);html=html.replace('<script type="module" src="js/core/app.js"></script>','<script type="module">import "js/core/app.js";</script>')
css=(root/'css/style.css').read_text();font=base64.b64encode((root/'assets/fonts/Nunito_700Bold.woff2').read_bytes()).decode();css=css.replace('../assets/fonts/Nunito_700Bold.woff2','data:font/woff2;base64,'+font)
html=html.replace('</head>','<style>'+css+'</style><script>const store=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}});</script><script type="importmap">'+json.dumps({'imports':imports})+'</script></head>')
# Actual UI code, isolated from the network and simulation canvas.
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],timeout=10000)
 page=b.new_page(viewport={'width':1280,'height':800});errors=[];page.on('pageerror',lambda e:(errors.append(str(e)),print('PAGEERROR:',str(e),flush=True)));page.on('console',lambda m:print('CONSOLE:',m.type,m.text[:250],flush=True) if m.type=='error' else None)
 page.set_content(html,timeout=15000);page.wait_for_function('window.testReady===true',timeout=7000)
 page.evaluate('document.fonts.ready')
 # Reuse real UI artwork for the isolated captures (no world simulation).
 art={str(f.relative_to(root)):'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for d in ['characters','icons'] for f in (root/'assets'/d).rglob('*.webp')}
 page.evaluate('''(assets)=>{const update=()=>{for(const im of document.images){const src=im.getAttribute('src');if(assets[src])im.src=assets[src]}};new MutationObserver(update).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});update()}''',art)
 page.evaluate("document.querySelector('#world').style.background='linear-gradient(#476b8c,#253c50)'")

 page.evaluate('testPopulate()')
 page.evaluate('testOpen("bag")')
 page.wait_for_selector('.manageGear')
 def bounds():
  return page.evaluate("""()=>{const sel=['#modal','#sheet','.gearNavigation','.manageLayout','.gearBrowse','.inventoryDetails'];return Object.fromEntries(sel.map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return [s,{x:r.x,y:r.y,w:r.width,h:r.height,sw:e.scrollWidth,cw:e.clientWidth,sh:e.scrollHeight,ch:e.clientHeight,visible:e.getClientRects().length>0}]}))}""")
 def check(w,h,mode):
  d=bounds();print(w,h,mode,json.dumps(d),flush=True)
  for sel in ['#modal','#sheet','.gearNavigation','.manageLayout','.gearBrowse','.inventoryDetails']:
   r=d[sel]
   if r['visible']:
    assert r['w']>0 and r['h']>0,(w,h,mode,sel,r)
    assert r['x']>=-1 and r['y']>=-1 and r['x']+r['w']<=w+1 and r['y']+r['h']<=h+1,(w,h,mode,sel,r)
    assert r['sw']<=r['cw']+2,(w,h,mode,sel,r)
  assert d['.gearBrowse']['visible']==(w>640 or mode=='list'),(w,h,mode,d)
  assert d['.inventoryDetails']['visible']==(w>640 or mode=='detail'),(w,h,mode,d)
 for w,h in [(1280,800),(1024,768),(844,390),(820,322),(667,375),(641,360),(640,360),(568,320),(480,320),(390,844),(320,568)]:
  page.set_viewport_size({'width':w,'height':h});page.evaluate('testClose();testOpen("bag")');check(w,h,'list')
  page.locator('.bagSlot').first.click();check(w,h,'detail')
  if (w,h)==(1280,800):page.screenshot(path=str(output/'v35.1_Inventory_Desktop.png'))
  if (w,h)==(844,390):page.screenshot(path=str(output/'v35.1_Inventory_Landscape.png'))
  if w<=640:
   page.locator('.detailBack button').click();check(w,h,'list')
   if (w,h)==(390,844):
    page.screenshot(path=str(output/'v35.1_Inventory_Mobile.png'));page.locator('.bagSlot').first.click();page.screenshot(path=str(output/'v35.1_Item_Mobile.png'));page.locator('.detailBack button').click()
  page.locator('.gearNavTabs [data-do=gear]').click();check(w,h,'list');page.locator('.loadout [data-do^="gear:pick:"]').first.click();check(w,h,'detail')
  if (w,h)==(1280,800):page.screenshot(path=str(output/'v35.1_Equipment_Desktop.png'))
  if (w,h)==(844,390):page.screenshot(path=str(output/'v35.1_Equipment_Landscape.png'))
  if (w,h)==(390,844):page.locator('.detailBack button').click();page.screenshot(path=str(output/'v35.1_Equipment_Mobile.png'))
 # Search, combined filter, clear and scroll retention on phone.
 page.set_viewport_size({'width':390,'height':844});page.evaluate('testClose();testOpen("bag")')
 page.locator('[data-do="gear:moreFilters"]').click();page.locator('[data-gear=rarityFilter]').select_option('5');assert page.locator('.bagSlot').count()>0;assert page.locator('.bagSlot:not(.rarity5)').count()==0
 page.locator('#bagQuery').fill('no-match-<script>');page.locator('.bagSearch button').click();assert page.locator('.bagSlot').count()==0;assert 'No matching' in page.locator('.gearBrowse .bagEmpty').inner_text();assert page.locator('#bagQuery').input_value()=='no-match-<script>'
 page.locator('[data-do="gear:clearFilters"]').click();assert page.locator('.bagSlot').count()>40
 page.locator('[data-do="gear:moreFilters"]').click();page.locator('.gearBrowse').evaluate('(e)=>e.scrollTop=e.scrollHeight');top=page.locator('.gearBrowse').evaluate('(e)=>e.scrollTop');assert top>0
 page.locator('.bagSlot').last.click();assert page.locator('.inventoryDetails').is_visible();page.locator('.detailBack button').click();assert abs(page.locator('.gearBrowse').evaluate('(e)=>e.scrollTop')-top)<4
 # Equipment, replacement filter, scroll action, sell protection.
 page.locator('.gearNavTabs [data-do=gear]').click();page.locator('.loadout [data-do^="gear:pick:"]').first.click();page.locator('[data-do="gear:slot:0"]').click();assert page.locator('[data-gear=filter]').input_value()=='0'
 page.locator('.bagSlot').first.click();page.locator('[data-do="gear:tab:scrolls"]').click();assert page.locator('[data-gear=grade]').is_visible();page.locator('[data-gear=grade]').select_option('2');page.locator('[data-do="gear:scroll"]').click();assert page.locator('.receipt').is_visible()
 page.locator('[data-do="gear:tab:potential"]').click();assert page.locator('.inventoryDetails').is_visible();page.locator('.detailBack button').click()
 page.locator('[data-do="gear:quickOpen"]').click();page.locator('[data-do="gear:quickPreview"]').click();assert page.locator('[data-do="gear:quickConfirm"]').is_visible();page.locator('[data-do="gear:quickCancel"]').click();assert page.locator('.bagSlot').count()>0
 # Real equip/unequip and safe sale actions through the actual click handler.
 page.locator('[data-do="gear:clearFilters"]').click();page.locator('[data-gear=filter]').select_option('0');page.locator('[data-gear=sort]').select_option('level')
 page.locator('.bagSlot:not([aria-label*=Locked]):not([aria-label*=Equipped])').first.click();chosen=page.evaluate('testWorkshop().selected');assert page.locator('.gearCompare').is_visible()
 page.screenshot(path=str(output/'v35.1_Comparison_Mobile.png'))
 page.locator('[data-do="gear:equip"]').click();assert page.evaluate('(id)=>testGame().profiles.every(p=>p.kit[0]===id)',chosen)
 assert page.locator('[data-do="gear:confirm"]').is_disabled()
 page.locator('[data-do="gear:equip"]').click();assert page.evaluate('testGame().profiles.every(p=>p.kit[0]===null)')
 page.locator('[data-do="gear:confirm"]').click();page.locator('[data-do="gear:cancel"]').click();assert page.evaluate('(id)=>testGame().gear.some(o=>o.id===id)',chosen)
 page.locator('[data-do="gear:confirm"]').click();page.locator('[data-do="gear:sell"]').click();assert not page.evaluate('(id)=>testGame().gear.some(o=>o.id===id)',chosen)
 assert page.locator('.gearBrowse').is_visible()
 page.locator('[data-do="gear:quickOpen"]').click();page.locator('[data-do="gear:quickPreview"]').click();q=page.evaluate('testWorkshop().quickPreview');assert q['count']>0
 page.locator('[data-do="gear:quickConfirm"]').click();assert page.evaluate('(ids)=>testGame().gear.every(o=>!ids.includes(o.id))',q['ids'])
 # Consumables use without leaving the inventory, and shortcut assignment.
 page.locator('[data-do="gear:bagTab:potions"]').click();page.locator('[data-do="gear:supply:f0"]').click();assert page.locator('.inventoryDetails').is_visible();page.locator('[data-do="use:f0"]').click();assert page.locator('.manageGear').is_visible();assert page.evaluate('testGame().stock.f0')==49
 page.locator('[data-do="put:f0:2"]').click();assert page.evaluate('testGame().slots[2]')=='f0'
 page.locator('.detailBack button').click();page.screenshot(path=str(output/'v35.1_Supplies_Mobile.png'))
 print('Interaction checks passed; errors:',errors,flush=True);assert not errors
 b.close()
