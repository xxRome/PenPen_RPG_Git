// v42.32 (xxRome, 2026-12-24, from the Portal Design per MRT Line
// chat): the locked per-line MRT portal models + the station sign /
// tooltip cleanup, both in portals.js.
//  - entrance() draws the portal model for the DESTINATION's line
//    (portal-nel white dome 420x201, portal-ccl orange canopy 420x174,
//    portal-dtl DT17-style white slab 420x161), base on the floor
//    line, replacing the code-drawn stairwell, which stays as the
//    load-failure fallback. Bus shelter, the taxi stand (v42.31),
//    the village home sign and shopfronts are excluded.
//  - The destination board and the hint pill merge into ONE two-line
//    teal board: line 1 keeps the code chips + line-suffixed
//    destination at their exact geometry, line 2 carries the pill's
//    string verbatim (Lv/type, lock reason in amber when locked, or
//    the Ride label). Elevated exits fold the old −304 tier sign in
//    as an ↑ L# prefix on line 2. The taxi's board gets the same
//    merge; the terminus boards keep wording, positions and shape.
//  - positionHint's "above" anchor moves to the merged board's top
//    (−264 + the same 16px gap the pill top had → −280).
// No network/save/data changes: every string shown before is still
// shown, and the render pins below record the actual canvas calls.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {stages,dice} from '../dist/js/core/data.js'
import {displayName} from '../dist/js/world/network.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {sharedAssets} from '../dist/js/render/art-cache.js'
import {portals} from '../dist/js/render/portals.js'

const fresh=()=>new Adventure(null,()=>{},dice(71))
function saveAt(id,level,extra={}){
  const s=fresh().s
  return Object.assign(s,blankStop(),{stage:id,level,xp:0,x:1000,y:0,finished:true,returned:true,...extra})
}
// A recording 2D context: captures tile fills (roundRect + fillStyle at
// fill time), texts (label, baseline, fill) and image draws (art key
// tag + local args), so the portal furniture can be pinned exactly.
function mockCtx(){
  const calls={rects:[],texts:[],images:[]}
  return {calls,globalAlpha:1,fillStyle:'',strokeStyle:'',lineWidth:1,font:'',textAlign:'',
    save(){},restore(){},translate(){},scale(){},rotate(){},beginPath(){},closePath(){},
    roundRect(x,y,w,h){this._r=[x,y,w,h]},
    fill(){calls.rects.push({r:this._r,fill:this.fillStyle})},
    fillRect(){},
    stroke(){},
    fillText(t,x,y,w){calls.texts.push({t,x,y,w,fill:this.fillStyle})},
    drawImage(img,x,y,w,h){calls.images.push({tag:img.tag,x,y,w,h})},
    createRadialGradient:()=>({addColorStop(){}}),
    createLinearGradient:()=>({addColorStop(){}}),
    measureText:t=>({width:t.length*11}),
    strokeText(){},clip(){},
    ellipse(){},moveTo(){},lineTo(){},arc(){}}
}
// Art stand-in: every key resolves to a tagged 100x100 image, so any
// sprite/front the renderer asks for "loads" and records its key.
function mockArt(){
  const imgs={}
  return new Proxy({},{get:(t,k)=>typeof k==='string'?(imgs[k]??={width:100,height:100,tag:k}):undefined})
}
function render(id,level,extra){
  const c=mockCtx()
  const g={s:saveAt(id,level,extra),zone:stages[id],time:0,plan:null,gate:3824}
  portals({c,art:mockArt(),x:-500,w:5000,floorY:900,y:0},g)
  return c.calls
}
const PILL_FILLS=['#113156','#49293a']

test('v42.32: the three locked portal models are installed and registered as shared assets',()=>{
  for(const line of ['nel','ccl','dtl']){
    assert.ok(existsSync(new URL('../dist/assets/shops/portal-'+line+'.webp',import.meta.url)),'portal-'+line+'.webp installed')
    assert.deepEqual(sharedAssets().find(([k])=>k==='portal-'+line),['portal-'+line,'assets/shops/portal-'+line+'.webp'])
  }
})

test('v42.32: every destination resolves to one of the line models — by dest.line, else code prefix',()=>{ // v44.00: NS joins the model set (portal-nsl)
  // The derivation entrance() uses: dest.line when the stage carries
  // one (all CC/DT stages), else the board's code (the exit code, or
  // NE14 for the code-less local stop, or the destination's own code).
  // v50.35: NE14 moved from Hougang Village to Hougang Central — the
  // Village is now the code-less home map, so the derivation gains
  // the dest.home case (home resolves via the same NE14 stand-in as
  // the local stop), mirroring portals.js.
  for(const z of stages){
    if(!z)continue
    // v43.11: interior maps (Changi Airport T3) are exempt — the T3
    // facade is its own terminal-front draw (t3Facade in portals.js),
    // never an entrance() line model.
    if(z.interior||z.plane25d)continue
    const key=z.line||(z.local||z.home?'NE14':z.code||'').slice(0,2)
    // v43.00: EW joins the model set (portal-ewl, green elevated).
    // v44.00: NS joins the model set (portal-nsl, red entrance).
    assert.ok(['NE','CC','DT','EW','NS'].includes(key),z.name+' resolves to '+key)
  }
  // Marina Bay wears an NS27 code but IS a Circle Line station: the
  // model must follow dest.line (CC), never the NS code prefix.
  assert.equal(stages[31].code,'NS27');assert.equal(stages[31].line,'CC')
})

test('v42.32: an NEL portal draws the white dome at 420x201 with the merged two-line board',()=>{
  const calls=render(2,200)
  const models=calls.images.filter(i=>i.tag==='portal-nel')
  assert.ok(models.length>=2,'both Sengkang exits wear the NEL model')
  for(const m of models)assert.deepEqual([m.x,m.y,m.w,m.h],[-210,-201,420,201])
  // Portal redesign: one standard board per entrance — 420x114 liquid
  // glass, −287..−173, no pill anywhere. (The glass fill records as a
  // gradient object in the mock, so boards are pinned by geometry.)
  const boards=calls.rects.filter(r=>r.r[0]===-210&&r.r[1]===-287&&r.r[2]===420&&r.r[3]===114)
  assert.ok(boards.length>=2,'standard boards drawn')
  assert.ok(!calls.rects.some(r=>PILL_FILLS.includes(r.fill)),'the navy/maroon pill is gone')
  assert.ok(calls.texts.some(t=>t.y===-253&&/^Lv\. /.test(t.t)),'top row carries the Lv/type line')
  assert.ok(calls.texts.some(t=>t.t===displayName(stages[3])), 'line 1 keeps the suffixed destination name')
})

test('v42.32: CCL and DTL portals draw their models at the pack sizes',()=>{
  const ccl=render(14,200).images.filter(i=>i.tag==='portal-ccl')
  assert.ok(ccl.length>=2);for(const m of ccl)assert.deepEqual([m.x,m.y,m.w,m.h],[-210,-174,420,174])
  // Downtown's two exits lead to a DT station (Telok Ayer) and a CCL
  // station (Bayfront) — one DTL model, at the pack size.
  const dtl=render(45,200).images.filter(i=>i.tag==='portal-dtl')
  assert.ok(dtl.length>=1);for(const m of dtl)assert.deepEqual([m.x,m.y,m.w,m.h],[-210,-161,420,161])
})

test('v42.32: the model follows the DESTINATION line at interchanges',()=>{
  // HarbourFront NE (an NE station) exits to HarbourFront CCL: the
  // portal wears the CCL canopy, while its NEL chain exit wears the dome.
  const calls=render(13,200)
  assert.ok(calls.images.some(i=>i.tag==='portal-ccl'),'CCL model for the CCL-bound portal')
  assert.ok(calls.images.some(i=>i.tag==='portal-nel'),'NEL model for the NEL chain exit')
  // From Bayfront, the Marina Bay exit leads to an NS27-coded station
  // that is on the Circle Line: CCL model, not an NS/exit-code guess.
  const bay=render(32,200)
  assert.ok(bay.images.some(i=>i.tag==='portal-ccl'),'Marina Bay portal wears the CCL model')
  assert.ok(bay.images.some(i=>i.tag==='portal-dtl'),'Downtown portal wears the DTL model')
})

test('v42.32: Bayfront\'s elevated DT15 exit folds the tier sign into line 2 as ↑ L1',()=>{
  const calls=render(32,200)
  assert.ok(calls.texts.some(t=>t.y===-253&&t.t.startsWith('↑ L1 · ')),'top row carries the ↑ L1 tier prefix')
  assert.ok(calls.texts.some(t=>t.t===displayName(stages[62])), 'line 1 keeps the Promenade DTL destination')
  assert.ok(!calls.rects.some(r=>r.fill==='#633619'), 'the separate brown tier sign at −304 is gone')
})

test('v42.32: a locked portal shows the lock sprite and the lock reason as the board top row',()=>{
  const calls=render(32,150)
  const reason='Complete the '+displayName(stages[76])+' quota'
  assert.ok(calls.images.some(i=>i.tag==='lock'),'lock sprite at the portal mouth')
  const line2=calls.texts.find(t=>t.y===-253&&t.t===reason)
  assert.ok(line2,'top row is the lock reason verbatim: '+reason)
  assert.equal(line2.fill,'#ffffff','board text is the redesign INK (white fill, dark-grey outline)')
  assert.ok(!calls.rects.some(r=>PILL_FILLS.includes(r.fill)),'no pill even when locked')
})

test('v42.32: the NE terminus boards keep their wording, positions and single-line shape',()=>{
  const calls=render(13,200)
  assert.ok(calls.rects.some(r=>r.r[0]===-210&&r.r[1]===-287&&r.r[2]===420&&r.r[3]===114),'terminus sign is the standard 420x114 board (portal redesign)')
  for(const label of ['NE terminus','End of line','Head right for CCL'])
    assert.ok(calls.texts.some(t=>t.t===label),'terminus text kept: '+label)
})

test('v42.32: the taxi stand keeps its artwork but its board gets the same merge',()=>{
  const calls=render(76,150)
  assert.ok(calls.images.some(i=>i.tag==='portal-taxi'),'taxi artwork unchanged (excluded from the model swap)')
  assert.ok(calls.rects.some(r=>r.r[0]===-210&&r.r[1]===-310&&r.r[2]===420&&r.r[3]===114),'one standard taxi board 420x114, bottom edge −196 (portal redesign)')
  const reason='Complete the '+displayName(stages[76])+' quota'
  const line2=calls.texts.find(t=>t.y===-276&&t.t===reason)
  assert.ok(line2,'taxi top row is the lock reason')
  assert.equal(line2.fill,'#ffffff')
  assert.ok(calls.texts.some(t=>t.t==='DT17')&&calls.texts.some(t=>t.t===displayName(stages[45])),'taxi line 1 keeps code + destination')
  assert.ok(!calls.rects.some(r=>PILL_FILLS.includes(r.fill)),'the taxi pill is gone too')
})
