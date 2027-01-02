import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {home} from '../dist/js/world/network.js'
import {tryMT2} from '../dist/js/combat/combat.js'

// v58.02 (xxRome, live-play report via the ultimate-skills audit
// chat): MT2 (B) only auto-cast on the FIRST keydown of a held
// repeat/channel skill (Ah Pen V barrage, Pen Ah V). The mt2Pulse
// was written only when a fresh cast started, so while the key
// stayed down the pulse went stale after 0.75s and MT2 could never
// fire again until release + re-press. Fix: game.js step() refreshes
// g.mt2Pulse every frame while an attack input is actively held
// (input.attack / barrage / acousticMT1 / acousticST / chaos /
// heldSlot 0 or 1 — the same sources that pulse on a fresh press;
// never D, buffs, mobility or B), right before tryMT2. These tests
// drive the real step() input path against the training dummy; a
// fire is counted when skillCD[2] jumps back up to ~8. MP is
// refilled per frame to isolate the trigger (channel MP drain is
// not what is on trial).

function dummyArena(id){
  const g=new Adventure(null,()=>{},()=>.9)
  Object.assign(g.s,{level:150,id,stage:home})
  g.recalculate();g.load();g.s.mp=g.maxMP;g.s.hp=g.maxHP
  g.startTrainingDummy()
  for(let i=0;i<305;i++)g.step(1/60)
  Object.assign(g.player,{x:g.trainingDummy.x-95,y:0,dir:1})
  return g
}
function hold(g,input,seconds){
  const fires=[];let prev=g.skillCD[2]||0;const t0=g.time
  for(let i=0,n=Math.round(seconds*60);i<n;i++){
    g.s.mp=g.maxMP
    g.step(1/60,input)
    const cd=g.skillCD[2]||0
    if(cd>prev+1)fires.push(+(g.time-t0).toFixed(2))
    prev=cd
  }
  return fires
}

test('v58.02: holding Ah Pen V (barrage) for 21s fires MT2 at ~0s, ~8s, ~16s on ONE hold',()=>{
  const fires=hold(dummyArena(0),{barrage:true},21)
  assert.equal(fires.length,3,'fires: '+fires)
  assert.ok(fires[0]<1&&Math.abs(fires[1]-8)<1&&Math.abs(fires[2]-16)<1,'fire times: '+fires)
})

test('v58.02: holding Pen Ah V for 21s fires MT2 three times on ONE hold',()=>{
  const fires=hold(dummyArena(1),{barrage:true},21)
  assert.equal(fires.length,3,'fires: '+fires)
  assert.ok(Math.abs(fires[1]-8)<1&&Math.abs(fires[2]-16)<1,'fire times: '+fires)
})

test('v58.02: held Z and held X still fire MT2 on the 8s cycle (no regression)',()=>{
  assert.equal(hold(dummyArena(0),{attack:true},18).length,3)
  assert.equal(hold(dummyArena(0),{heldSlot:0},18).length,3)
})

test('v58.02: releasing the key mid-cooldown stops MT2 — no fire after the 0.75s grace',()=>{
  const g=dummyArena(0)
  assert.equal(hold(g,{barrage:true},4).length,1)
  assert.deepEqual(hold(g,{},12),[])
})

test('v58.02: non-attack holds never pulse — B held, movement, mobility, standing, buff tap',()=>{
  assert.deepEqual(hold(dummyArena(0),{heldSlot:2},10),[]) // holding B itself is not attacking
  assert.deepEqual(hold(dummyArena(0),{right:true},10),[])
  assert.deepEqual(hold(dummyArena(0),{mobility:true},10),[])
  assert.deepEqual(hold(dummyArena(0),{},10),[])
  const g=dummyArena(0);g.special(3) // a buff press writes no pulse
  assert.deepEqual(hold(g,{},10),[])
})

test('v58.02: v57.00 gates still hold — no mob in range and MP < 14 hold MT2 ready',()=>{
  const g=dummyArena(0);g.player.x-=2000
  assert.deepEqual(hold(g,{barrage:true},10),[])
  const h=dummyArena(0);h.mt2Pulse=h.time;h.s.mp=5
  assert.equal(tryMT2(h),false)
  h.s.mp=14
  assert.equal(tryMT2(h),true)
})

test('v58.02: mt2Pulse stays on the game object — a save with live buffs boots clean without it',()=>{
  const g=dummyArena(0);hold(g,{barrage:true},2)
  assert.equal(typeof g.mt2Pulse,'number')
  assert.ok(!('mt2Pulse' in g.s))
  g.s.airportBuffs.sake=200 // a live Duty Free buff timer on the save
  const saved=JSON.parse(JSON.stringify(g.s))
  assert.ok(!JSON.stringify(saved).includes('mt2Pulse'))
  const booted=new Adventure(saved)
  assert.equal(booted.s.airportBuffs.sake,200)
  booted.step(1/60,{}) // boots and steps with the live buff, no throw
})
