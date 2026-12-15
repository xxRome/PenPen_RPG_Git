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
  assert.match(source,/function ui\(force=true,now=performance\.now\(\)\)\{[\s\S]*?updateGateHint\(\)\s*const s=g\.s\s*if\(!hudRefresh\.due\(now,s,force\)\)return/)
  assert.match(source,/view\.frame\(g,dt\);ui\(false,now\)/)
  assert.match(source,/view\.frame\(g,0\);updateGateHint\(\)/)
})
test('off-screen chest effects are culled while visible and near-edge effects remain',()=>{
  let gradients=0,draws=0
  const c=new Proxy({
    createRadialGradient(){gradients++;return {addColorStop(){}}},
    drawImage(){draws++}
  },{get(obj,k){return k in obj?obj[k]:(()=>{})}})
  const view=Object.create(Renderer.prototype)
  Object.assign(view,{c,art:{chest:{}},x:900,w:900,h:720,scale:1,terrain:new Map([[1,{height:1228}],[2,{height:1228}]])})
  const g={time:0,s:{opened:[],stamps:[],found:[]},map:{stamps:[],coins:[],chests:[]},zone:{exits:[],nodes:[]}}
  function sample(x,opened=false){
    gradients=0;draws=0
    g.map.chests=x==null?[]:[{x,y:0}]
    g.s.opened=opened?[0]:[]
    view.environment(g)
    return [gradients,draws]
  }
  const empty=sample(null)
  assert.deepEqual(sample(100),empty)
  assert.deepEqual(sample(2200),empty)
  assert.deepEqual(sample(1100,true),empty)
  assert.ok(sample(1100)[0]>empty[0])
  assert.ok(sample(850)[0]>empty[0])
  assert.ok(sample(1850)[0]>empty[0])
})
test('exactly 32 panoramas change, every other asset stays byte-identical',()=>{
  const base=new URL('../',import.meta.url)
  const manifest=JSON.parse(readFileSync(new URL('docs/MANIFEST_v28.2.json',base),'utf8'))
  const assets=manifest.files.filter(f=>f.path.startsWith('dist/assets/'))
  assert.equal(assets.length,280)
  const changed=[]
  for(const f of assets){
    const buf=readFileSync(new URL(f.path,base))
    const hash=createHash('sha256').update(buf).digest('hex')
    if(hash!==f.sha256){
      assert.match(f.path,/^dist\/assets\/maps\/panoramas\/.*\.webp$/)
      assert.ok(!f.path.endsWith('/hougang-panorama.webp'))
      assert.ok(buf.length<=f.bytes*.95)
      changed.push(f.path)
    }
  }
  assert.equal(changed.length,32)
})
