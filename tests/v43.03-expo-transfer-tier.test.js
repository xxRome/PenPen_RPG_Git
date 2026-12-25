// v43.03 Expo EWL transfer portal move (xxRome): the hub's DTL
// transfer totem stood at centre ground (x:2000,y:0), where it
// rendered behind the hub's shops. It now stands on Tier 1 at the
// left, anchored on the tier's left segment — a deliberate exception
// to the v43.00 'transfers at centre ground' rule, for this portal
// only. The Expo DTL side (id 61) does not move; portal pairs are
// not mirrored in this game.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout,dice} from '../dist/js/core/data.js'
import {lock,neighbor} from '../dist/js/world/network.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'

const fresh=()=>new Adventure(null,()=>{},dice(71))
function saveAt(id,level,extra={}){
  const s=fresh().s
  return Object.assign(s,blankStop(),{stage:id,level,xp:0,x:1000,y:0,finished:true,returned:true,...extra})
}
function ride(stage,x,y){
  const g=fresh()
  Object.assign(g.s,blankStop(),{stage,level:200,xp:0,x,y,finished:true,returned:true})
  g.load()
  Object.assign(g.player,{x,y,grounded:true,action:null,motion:null})
  return g
}

test('v43.03: the hub DTL totem stands on Tier 1 left, fully supported by the left segment',()=>{
  const t=stages[77].exits.find(e=>e.transfer)
  // v43.08 (xxRome): centre nudged 380 -> 360 (the segment's left
  // edge) for the portal-overlap fix; spawnX follows.
  assert.deepEqual(t,{x:360,y:-195,step:2,dest:61,transfer:true,spawnX:360,name:'Expo DTL'})
  // Tier 1's left segment (rows [6,38] of 4000 at spacing 195) must
  // fully contain the structure (±120) and the trigger (±95) — the
  // Bayfront anchoring care (v42.16).
  const seg=layout(77).platforms.find(p=>p.y===t.y)
  assert.equal(seg.x,240);assert.equal(seg.x+seg.w,1520)
  assert.ok(seg.x<=t.x-120&&t.x+120<=seg.x+seg.w,'structure contained')
  assert.ok(seg.x<=t.x-95&&t.x+95<=seg.x+seg.w,'trigger contained')
})

test('v43.03: every other Expo EWL portal/node and the Expo DTL side are unchanged',()=>{
  const z=stages[77]
  // v43.08 (xxRome): the Changi exit gains boardDy:76 — its board
  // drops below the Tier 1 totem's art (portal-overlap fix). The
  // portal's position/trigger/destination are unchanged.
  assert.deepEqual(z.exits.find(e=>e.step===-1),{x:244,y:0,step:-1,boardDy:76,name:'Changi Airport EWL'})
  // v43.06 (xxRome): the outbound stand gains spawnX:3595 so Grab
  // return rides (Pasir Ris -> hub) land at the stand — see the
  // v43.06 test file. Position/dest/flag/name unchanged from v43.00.
  assert.deepEqual(z.exits.find(e=>e.grab),{x:3824,y:0,step:3,dest:79,grab:true,spawnX:3595,name:'Grab to Pasir Ris EWL'})
  assert.deepEqual(z.nodes.find(n=>n.service==='rest'),{service:'rest',name:'Expo Rest Area',x:1250,y:0,expoRest:true})
  assert.equal(z.nodes.filter(n=>n.shop).length,4)
  // The Expo DTL side of the pair keeps its v43.00 shape exactly.
  const t61=stages[61].exits.find(e=>e.transfer)
  assert.deepEqual(t61,{x:3824,y:0,step:2,dest:77,transfer:true,spawnX:3595,name:'Expo EWL'})
  const left61=stages[61].exits.find(e=>e.step===-1)
  assert.equal(left61.x,244);assert.equal(neighbor(61,-1),60)
  // No other transfer totem in the game stands above ground: the
  // centre-ground rule still holds everywhere else.
  // v44.06 SUPERSEDES this for the four TOWN-side totems (xxRome's
  // fix for the v43.08 flag): Tampines 59, Paya Lebar 19, Bugis 63
  // and Buona Vista 25 move up to Tier 1 (see the v44.06 test).
  // Their EWL twins (80/86/90/98) and Tanah Merah (82) stay at y=0.
  for(const id of [80,86,90,98,82]){
    for(const e of stages[id].exits)if(e.transfer)assert.equal(e.y,0,stages[id].name)
  }
  for(const id of [59,19,63,25]){
    const t=stages[id].exits.find(e=>e.transfer)
    assert.equal(t.x,3000,stages[id].name);assert.ok(t.y<0,stages[id].name)
  }
})

test('v43.03: rides both ways — Tier 1 to Expo DTL, and the return lands on Tier 1',()=>{
  const out=ride(77,360,-195)
  assert.equal(out.portal?.name,'Expo DTL')
  assert.equal(lock(out.s,2),'') // the pair stays the open EWL entry
  assert.ok(out.interact())
  assert.equal(out.s.stage,61);assert.equal(out.s.x,3595);assert.equal(out.s.y,0)
  const back=ride(61,3824,0)
  assert.equal(back.portal?.name,'Expo EWL')
  assert.ok(back.interact())
  // v43.08: the return landing follows the totem's nudge (spawnX 360).
  assert.equal(back.s.stage,77);assert.equal(back.s.x,360);assert.equal(back.s.y,-195)
  // The arrival spot is real floor: the tier-1 left segment is under it.
  const seg=layout(77).platforms.find(p=>p.y===-195)
  assert.ok(seg.x<=back.s.x&&back.s.x<=seg.x+seg.w)
})
