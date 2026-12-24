// v42.31 (xxRome, 2026-12-24, from the Map Development chat): Bukit
// Panjang DTL gains a one-way taxi-stand portal to Downtown DTL — an
// LTA-style taxi stand with a blue ComfortDelGro Prius (the asset xxRome
// designated the default taxi portal design), installed as
// assets/shops/bukit-panjang-taxi-stand.webp, registered in sharedAssets
// as 'portal-taxi' and drawn by portals.js taxistand() at 420x196 with
// its base on the street, spanning x 3520-3940 (exit centre 3730).
// The exit is a portal step (step 4, dest Downtown), NOT a chain link:
// Bukit Panjang keeps right=null and Downtown gains no exit back.
// The gate is the east fork's own lock() branch: the taxi exit is
// accepted as an entry point alongside Bayfront's east portal, so the
// Bukit Panjang quota + boss first-clear + Lv160 conditions are
// literally shared and the taxi can never bypass the gate early.
// Arrival is Downtown's existing one (no Downtown change): #arrive
// finds no Downtown exit back to Bukit Panjang, so the player lands at
// the same left spawn (x=405) as arrivals from Bayfront.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {stages,dice} from '../dist/js/core/data.js'
import {dtlWest,dtlEast,bayfront,lock,neighbor,displayName} from '../dist/js/world/network.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {sharedAssets} from '../dist/js/render/art-cache.js'

const BP=dtlWest.at(-1),DT=dtlEast[0]
const fresh=()=>new Adventure(null,()=>{},dice(71))
function saveAt(id,level,extra={}){
  const s=fresh().s
  return Object.assign(s,blankStop(),{stage:id,level,xp:0,x:1000,y:0,finished:true,returned:true,...extra})
}
// From Bayfront, Bukit Panjang's record lives in stops[76]; standing AT
// Bukit Panjang, stop(s,76) IS the save, so the same cleared state is
// expressed as top-level fields there.
const westCleared={...blankStop(),killCount:stages[BP].target,bossCleared:true}
const atBP={killCount:stages[BP].target,bossCleared:true}

test('v42.31: Bukit Panjang carries the taxi exit; the chain links and Downtown are untouched',()=>{
  const z=stages[BP]
  const taxi=z.exits.find(e=>e.taxi)
  assert.deepEqual(taxi,{x:3730,y:0,step:4,dest:DT,code:'DT17',name:'Downtown',taxi:true})
  // The asset spans 3520-3940 at 420 wide around the exit centre.
  assert.equal(taxi.x-210,3520);assert.equal(taxi.x+210,3940)
  // Not a chain link: no right neighbour, and step 1 still dead-ends.
  assert.equal(z.right,undefined);assert.equal(neighbor(BP,1),-1)
  assert.equal(neighbor(BP,4),DT);assert.equal(neighbor(BP,-1),dtlWest.at(-2))
  // One-way: Downtown has no exit back to Bukit Panjang and no taxi.
  assert.ok(!stages[DT].exits.some(e=>e.dest===BP||e.taxi))
  assert.deepEqual(stages[DT].exits.map(e=>e.step),[-1,1])
  // Bayfront's two fork portals are unchanged.
  assert.deepEqual(stages[bayfront].exits.filter(e=>e.dest).map(e=>[e.dest,e.code]),[[62,'DT15'],[45,'DT17']])
})

test('v42.31: the taxi asset is installed and registered as a shared asset',()=>{
  assert.ok(existsSync(new URL('../dist/assets/shops/bukit-panjang-taxi-stand.webp',import.meta.url)))
  assert.deepEqual(sharedAssets().find(([k])=>k==='portal-taxi'),['portal-taxi','assets/shops/bukit-panjang-taxi-stand.webp'])
})

test('v42.31: the taxi shares the east gate — same lock messages, in the same order, as Bayfront\'s DT17 portal',()=>{
  // Before the west fork is touched: the quota message, from both doors.
  let g=new Adventure(structuredClone(saveAt(BP,150)),()=>{},dice(71))
  assert.equal(lock(g.s,4),'Complete the '+displayName(stages[BP])+' quota')
  g=new Adventure(structuredClone(saveAt(bayfront,150)),()=>{},dice(71))
  assert.equal(lock(g.s,3),'Complete the '+displayName(stages[BP])+' quota')
  // Quota met, boss standing: the boss message, from both doors.
  g=new Adventure(structuredClone(saveAt(BP,160,{killCount:stages[BP].target,bossCleared:false})),()=>{},dice(71))
  assert.equal(lock(g.s,4),'Defeat '+stages[BP].boss)
  g=new Adventure(structuredClone(saveAt(bayfront,160,{stops:{[BP]:{...blankStop(),killCount:stages[BP].target,bossCleared:false}}})),()=>{},dice(71))
  assert.equal(lock(g.s,3),'Defeat '+stages[BP].boss)
  // West cleared but under Lv160: the level message, from both doors.
  g=new Adventure(structuredClone(saveAt(BP,155,atBP)),()=>{},dice(71))
  assert.equal(lock(g.s,4),'Requires Lv. 160')
  g=new Adventure(structuredClone(saveAt(bayfront,155,{stops:{[BP]:westCleared}})),()=>{},dice(71))
  assert.equal(lock(g.s,3),'Requires Lv. 160')
  // All conditions met: the taxi opens exactly when Bayfront's portal does.
  g=new Adventure(structuredClone(saveAt(BP,160,atBP)),()=>{},dice(71))
  assert.equal(lock(g.s,4),'')
  g=new Adventure(structuredClone(saveAt(bayfront,160,{stops:{[BP]:westCleared}})),()=>{},dice(71))
  assert.equal(lock(g.s,3),'')
  // The taxi confers no entry from anywhere else: a save standing on
  // another west map still has no Downtown step at all.
  g=new Adventure(structuredClone(saveAt(dtlWest[0],160,{stops:{[BP]:westCleared}})),()=>{},dice(71))
  assert.equal(neighbor(dtlWest[0],4),-1)
})

test('v42.31: locked taxi refuses travel; unlocked taxi lands at Downtown\'s Bayfront arrival point',()=>{
  const stand=(g)=>{const e=g.zone.exits.find(x=>x.taxi);Object.assign(g.player,{x:e.x,y:e.y,grounded:true,action:null,motion:null})}
  // Locked (nothing cleared): interact refuses, stage unchanged, and
  // the prompt names the missing requirement.
  let g=new Adventure(structuredClone(saveAt(BP,150)),()=>{},dice(71))
  stand(g)
  assert.equal(g.prompt,'Complete the '+displayName(stages[BP])+' quota')
  assert.equal(g.interact(),false);assert.equal(g.s.stage,BP)
  // Unlocked: the ride lands at Downtown, street level, at x=405 —
  // the same arrival as Bayfront's east portal (pinned in v40.0).
  g=new Adventure(structuredClone(saveAt(BP,160,atBP)),()=>{},dice(71))
  stand(g)
  assert.equal(g.prompt,displayName(stages[DT]))
  assert.equal(g.interact(),true)
  assert.equal(g.s.stage,DT);assert.equal(g.s.x,405);assert.equal(g.s.y,0);assert.equal(g.s.line,'DT')
  // And the Bayfront arrival it must match:
  g=new Adventure(structuredClone(saveAt(bayfront,160,{stops:{[BP]:westCleared}})),()=>{},dice(71))
  const east=g.zone.exits.find(x=>x.step===3)
  Object.assign(g.player,{x:east.x,y:east.y,grounded:true,action:null,motion:null})
  assert.equal(g.interact(),true)
  assert.equal(g.s.stage,DT);assert.equal(g.s.x,405);assert.equal(g.s.y,0)
})
