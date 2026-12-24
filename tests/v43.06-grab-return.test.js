// v43.06 Pasir Ris Grab return stand (xxRome): in v43.00 the Grab
// ride was one-way — Expo EWL -> Pasir Ris — and Pasir Ris had NO
// way back to the hub (its only line portal runs east to Tampines).
// Pasir Ris's left end (x:244, ground — where the outbound ride
// drops the player off) now carries the matching Grab return stand
// to Expo EWL, reusing the v43.00 Grab design (grabStand draws any
// exit with grab:true). The Grab connection is two-way; this
// supersedes the v43.00 one-way note.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,dice} from '../dist/js/core/data.js'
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

test('v43.06: Pasir Ris carries the Grab return stand at its left end; nothing else moved',()=>{
  const z=stages[79]
  assert.deepEqual(z.exits.find(e=>e.grab),{x:244,y:0,step:3,dest:77,grab:true,name:'Grab to Expo EWL'})
  // Still no left walk exit — the chain's neighbour links are untouched.
  assert.equal(z.exits.some(e=>e.step===-1),false)
  assert.equal(neighbor(79,-1),-1);assert.equal(neighbor(79,3),77);assert.equal(neighbor(79,1),80)
  // The Tampines portal (right end) keeps its v43.00 shape exactly.
  assert.deepEqual(z.exits.find(e=>e.step===1),{x:3824,y:0,step:1,name:'Tampines EWL'})
  // The hub side: only the outbound stand's spawnX pin is new (3595);
  // the Changi portal, the Tier 1 DTL totem (v43.03), the shops and
  // the rest node are unchanged.
  const hub=stages[77]
  assert.deepEqual(hub.exits.find(e=>e.grab),{x:3824,y:0,step:3,dest:79,grab:true,spawnX:3595,name:'Grab to Pasir Ris EWL'})
  // v43.08 (xxRome): totem nudged 380 -> 360 and the Changi exit
  // gains boardDy:76 (portal-overlap fix) — see the v43.08 test file.
  assert.deepEqual(hub.exits.find(e=>e.transfer),{x:360,y:-195,step:2,dest:61,transfer:true,spawnX:360,name:'Expo DTL'})
  assert.deepEqual(hub.exits.find(e=>e.step===-1),{x:244,y:0,step:-1,boardDy:76,name:'Changi Airport EWL'})
  assert.equal(hub.nodes.filter(n=>n.shop).length,4)
  assert.equal(hub.nodes.find(n=>n.service==='rest').name,'Expo Rest Area')
})

test('v43.06: lock rules — the return is open from Pasir Ris and bypasses nothing',()=>{
  // Standing in Pasir Ris (reachable only via the hub): open.
  const s=saveAt(79,200);s.stops[77]=Object.assign(blankStop(),{stage:77,returned:true})
  assert.equal(lock(s,3),'')
  // The grab rule alone opens it too (same as the outbound stand).
  assert.equal(lock(saveAt(79,200),3),'')
  // Outbound unchanged: open from the hub…
  assert.equal(lock(saveAt(77,200),3),'')
  // …and Pasir Ris still cannot be entered on foot from the hub.
  assert.match(lock(saveAt(77,200),1),/End of available campaign/)
})

test('v43.06: rides both ways — return lands at the hub Grab stand, outbound drop-off unchanged',()=>{
  const back=ride(79,244,0)
  assert.equal(back.portal?.name,'Grab to Expo EWL')
  assert.equal(lock(back.s,3),'')
  assert.ok(back.interact())
  assert.equal(back.s.stage,77)
  // At the hub's Grab stand (x 3824): spawnX 3595 lands just left of
  // it, off its ±95 trigger — the Expo DTL pair's landing pattern.
  assert.equal(back.s.x,3595);assert.equal(back.s.y,0)
  const out=ride(77,3824,0)
  assert.equal(out.portal?.name,'Grab to Pasir Ris EWL')
  assert.equal(lock(out.s,3),'')
  assert.ok(out.interact())
  assert.equal(out.s.stage,79)
  // v43.00 drop-off at Pasir Ris's left end, exactly as before.
  assert.equal(out.s.x,405);assert.equal(out.s.y,0)
})
