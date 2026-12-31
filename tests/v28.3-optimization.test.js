import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {HudRefresh,HUD_INTERVAL_MS} from '../dist/js/ui/hud-refresh.js'
import {Renderer} from '../dist/js/render/renderer.js'

const state={id:0,stage:9,level:1,line:'NE'}
test('HUD deadline throttles steady 60/90/120/144 Hz rendering without drift',()=>{
  for(const fps of [60,90,120,144]){
    const clock=new HudRefresh()
    let updates=0
    for(let i=0;i<fps*10;i++)if(clock.due(i*1000/fps,state))updates++
    assert.equal(updates,10000/HUD_INTERVAL_MS)
  }
})
test('HUD refreshes immediately on explicit actions and identity/level/map/line changes',()=>{
  const clock=new HudRefresh(),s={...state}
  assert.ok(clock.due(0,s))
  assert.equal(clock.due(1,s),false)
  assert.ok(clock.due(2,s,true))
  for(const [i,[key,value]] of Object.entries([['id',1],['level',2],['stage',3],['line','CC']])){
    s[key]=value
    assert.ok(clock.due(3+Number(i),s),key)
  }
  assert.equal(clock.due(8,s),false)
  assert.ok(clock.due(10000,s))
  assert.equal(clock.due(10001,s),false)
  assert.ok(clock.due(1,s),'clock reset')
})
test('app keeps gate hints and rendering outside the HUD deadline, direct calls force refresh',()=>{
  const source=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
  // v55.08: positionCastLabel joins the gate hint in the pre-deadline
  // block — the cast label tracks the player at full frame rate too.
  assert.match(source,/function ui\(force=true,now=performance\.now\(\)\)\{[\s\S]*?updateGateHint\(\)\s*positionCastLabel\(\$\('castLabel'\),view\)[\s\S]*?const s=g\.s\s*if\(!hudRefresh\.due\(now,s,force\)\)return/)
  assert.match(source,/view\.frame\(g,dt\);ui\(false,now\)/)
  assert.match(source,/view\.frame\(g,0\);updateGateHint\(\)/)
})
test('off-screen chest effects are culled while visible and near-edge effects remain',()=>{
  let gradients=0,fills=0,draws=0
  const c=new Proxy({
    createRadialGradient(){gradients++;return {addColorStop(){}}},
    fillRect(){fills++},
    drawImage(){draws++}
  },{get(obj,k){return k in obj?obj[k]:(()=>{})}})
  const view=Object.create(Renderer.prototype)
  Object.assign(view,{c,art:{chest:{}},x:900,w:900,h:720,scale:1,terrain:new Map([[1,{height:1228}],[2,{height:1228}]])})
  const g={time:0,s:{opened:[],stamps:[],found:[]},map:{platforms:[],stamps:[],coins:[],chests:[]},zone:{exits:[],nodes:[]}}
  function sample(x,opened=false){
    gradients=0;fills=0;draws=0
    g.map.chests=x==null?[]:[{x,y:0}]
    g.s.opened=opened?[0]:[]
    view.environment(g)
    // v56.31: the probe counts gradient creations PLUS fillRects.
    // shadow()/aura() now cache their gradients (PERF.md Lever 6), so
    // a visible chest no longer allocates a gradient every frame —
    // but it still PAINTS (2 fillRects), which is what this culling
    // pin actually guards.
    return [gradients+fills,draws]
  }
  const empty=sample(null)
  assert.deepEqual(sample(100),empty)
  assert.deepEqual(sample(2200),empty)
  assert.deepEqual(sample(1100,true),empty)
  assert.ok(sample(1100)[0]>empty[0])
  assert.ok(sample(850)[0]>empty[0])
  assert.ok(sample(1850)[0]>empty[0])
})
test('v29.1 non-CCL assets stay byte-identical; retired and rebuilt CCL panoramas may change',()=>{
  const base=new URL('../',import.meta.url)
  const manifest=JSON.parse(readFileSync(new URL('docs/MANIFEST_v29.1.json',base),'utf8'))
  const retired=['bras','esplanade','promenade','stadium','dakota','caldecott','cantonment','marina','bayfront',
    // v43.09: the 25 legacy NEL enemy skins retired by the NEL mob redo (xxRome) — files deleted, superseded by the <bg>-nel-* keys
    'bao','boatspirit','captain','cart','circuit','crab','crabling','delivery','digital','dragon','drain','guardian','jasmine','lantern','medic','mud','patch','pigeon','prata','rail','rivercrab','rooster','ticket','trouble','water']
  const assets=manifest.files.filter(f=>f.path.startsWith('dist/assets/'))
  assert.equal(assets.length,280)
  for(const f of assets){
    const key=f.path.split('/').at(-1).replace(/(?:-panorama)?\.webp$/,'').replace(/[1-5]$/,'')
    // v43.10: the CCL mob redo (xxRome) retires these 19 legacy enemy skins by exact path (key-based retirement would collide with live panoramas and stadium3/5)
    const retiredPaths=new Set(['drone','hawpar1','hawpar3','hawpar5','holland1','holland3','holland5','kent1','kent3','kent5','labrador1','labrador3','labrador5','marketrat','onenorth1','onenorth3','onenorth5','stadium1','trolley'].map(n=>'dist/assets/enemies/'+n+'.webp'))
    // v56.27 authorized 2027-01-01 (xxRome, airport shop cleanup): the
    // five consumable pool icons orphaned by the SG catalogue cleanup
    // (d11/d15/f11/f14/f15 — their drinks/items were removed) are
    // deleted; like the retired skins above they must stay absent.
    for(const n of ['d11','d15','f11','f14','f15'])retiredPaths.add('dist/assets/icons/consumables/'+n+'.webp')
    const inactive=retiredPaths.has(f.path)||(/^dist\/assets\/(maps|enemies)\//.test(f.path)&&retired.includes(key)&&f.path!=='dist/assets/enemies/stadium1.webp')
    const changed=(f.path.startsWith('dist/assets/maps/panoramas/')&&['labrador','hawpar','kent','onenorth','buona','holland','botanic','bishan','macpherson','paya','hougang'].includes(key))||(/^dist\/assets\/maps\//.test(f.path)&&['coast','little','labrador','onenorth','punggol','sengkang','buangkok','central','serangoon','boonkeng','dhoby','quay','chinatown','outram','harbour','hawpar','kent','buona','holland','botanic','bishan','lorong','serangoon-cc','taiseng','macpherson','paya','hougang'].includes(key)) // 2026-12-21: 'hougang' added — splash refreshed from the v11 panorama at xxRome's direction
    // Sector 4 reactivates these four map artwork keys; retired enemy keys remain absent.
    if(f.path.startsWith('dist/assets/maps/')&&['bras','esplanade','promenade','stadium','marina','bayfront'].includes(key)){assert.ok(readFileSync(new URL(f.path,base)).length>0);continue}
    if(inactive){assert.throws(()=>readFileSync(new URL(f.path,base)),{code:'ENOENT'});continue}
    if(changed||/^dist\/assets\/icons\/abilities\/[01567]-[0-7]\.webp$/.test(f.path))continue // v36.0–36.3 redesigned skill icons only
    // v56.02 authorized 2026-12-31 (xxRome, Loadout chat): equipment icons redesigned (one per type) — the MANIFEST_v29.1.json sha256/bytes entries for bag/bottom/hat/top updated to the new art; gloves/shoes/belt have no v29.1 entries
    const buf=readFileSync(new URL(f.path,base))
    assert.equal(createHash('sha256').update(buf).digest('hex'),f.sha256,f.path)
  }
})
