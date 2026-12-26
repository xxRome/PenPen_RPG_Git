// v50.00 (xxRome, Tutorial design chat): Singapore Icons Promenade.
// The acceptance checklist from the implementation spec, driven
// through the real Adventure: fresh spawn, gated stations in order,
// star lock, allowance math, the two REAL carry-overs (toast/teh
// stock + the Lv2 level-up with its AP/SP spent), sim stripping on
// exit, skip path, veteran handling and route-map travel rules.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages,canFastTravel,stop,coast} from '../dist/js/world/network.js'
import {TUT_ID,STATIONS,DECK_Y,SKIP_Y,tutorialComplete} from '../dist/js/world/tutorial.js'
import {tutBuy,tutScroll,tutStar,tutPotential,TUT_ALLOWANCE,beginTutorial} from '../dist/js/progression/tutorial.js'
import {tutInteractOpen,tutOnMenu,tutAction} from '../dist/js/ui/tutorial-ui.js'
import {findGear} from '../dist/js/progression/gear.js'
import {ap,sp,allocatedAP,profile} from '../dist/js/progression/progression.js'
import {ground} from '../dist/js/world/plane.js'

const ticks=(g,n=3,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
// A brand-new game begins via the app entry point (beginTutorial),
// exactly as first boot / reset do in app.js.
const newGame=()=>{const g=new Adventure(null,()=>{});beginTutorial(g);return g}
function playthrough(){
  const g=newGame()
  const t=()=>g.s.tutorial
  // Station 1: class switch
  g.select(2);ticks(g);assert.equal(t().step,1)
  // Station 2: Pen Ah on the deck, then drop through and walk right
  Object.assign(g.player,{x:710,y:DECK_Y,upper:true,grounded:true,z:.5})
  const node=g.node;assert.equal(node?.service,'tut-penah')
  tutInteractOpen(g,'tut-penah')
  assert.equal(t().penah,true);assert.equal(t().gearIds.length,3)
  // v50.07: the Practice Weapon arrives ALREADY EQUIPPED on every
  // profile the moment Pen Ah hands it over (the cap too).
  assert.ok(g.s.profiles.every(pr=>pr.kit[0]===t().weaponId))
  assert.ok(g.s.profiles.every(pr=>pr.kit[3]===t().gearIds[1]))
  Object.assign(g.player,{x:950,y:ground(.5),upper:false,grounded:true})
  ticks(g);assert.equal(t().step,2)
  // Station 3: kill the 3 training mobs — no EXP/Tuna may be paid
  for(const m of [...g.enemies])g.strike(m,1e6)
  assert.equal(g.s.tuna,0);assert.equal(g.s.xp,0);assert.equal(g.s.level,1)
  ticks(g);assert.equal(t().step,3)
  // Station 4: allowance is exact; stalls cap at 50 each
  assert.equal(g.s.tuna,TUT_ALLOWANCE)
  assert.match(tutBuy(g,'f0',51),/at most 50/)
  tutBuy(g,'f0',50);tutBuy(g,'d0',50)
  assert.equal(g.s.tuna,0)
  g.assign(0,'f0');g.assign(1,'d0')
  assert.equal(g.tonic(0),true);assert.equal(g.tonic(1),true)
  ticks(g);assert.equal(t().step,4)
  assert.equal(g.s.stock.f0,49);assert.equal(g.s.stock.d0,49)
  // Station 5 (v50.07): NO equip step — the weapon has been equipped
  // since Station 2. See it on the Gear page, sell the boot, done.
  tutOnMenu(g,'gear')
  assert.match(tutAction(g,'sellboot'),/tut-shop/)
  assert.equal(t().soldBoot,true)
  ticks(g);assert.equal(t().step,5)
  // Station 6: the REAL level — Lv2, spend all 5 AP and all
  // spendable SP (Basic caps at the character level: 2 of 3 SP at
  // Lv2; the last point banks for Lv3 — the game's real cap rule)
  assert.equal(g.s.level,2)
  assert.equal(ap(g.s),5);assert.equal(sp(g.s),3)
  for(let i=0;i<5;i++)g.allocate(i%5,1)
  for(let i=0;i<3;i++)g.train(6,1)
  assert.equal(ap(g.s),0);assert.equal(sp(g.s),1)
  ticks(g);assert.equal(t().step,6)
  // Station 7: star is LOCKED until 3/3 scroll slots are used
  assert.equal(tutStar(g),'locked')
  tutScroll(g);tutScroll(g);tutScroll(g)
  assert.equal(findGear(g.s,t().weaponId).spent,3)
  tutStar(g);tutStar(g);tutStar(g);tutPotential(g)
  assert.equal(findGear(g.s,t().weaponId).stars,3)
  ticks(g);assert.equal(t().step,7)
  // Station 8: read the board, fast-travel to start, portal back
  tutInteractOpen(g,'tut-prog');assert.equal(t().routeRead,true)
  assert.equal(tutAction(g,'travelstart'),'close')
  assert.equal(g.player.x,250)
  assert.equal(g.zone.exits[0].tut,'shuttle')
  Object.assign(g.player,{x:250,y:ground(.5),upper:false,grounded:true,z:.5})
  g.interact()
  assert.equal(t().returned,true);assert.equal(g.player.x,3380)
  ticks(g);assert.equal(t().step,8)
  // Station 9: both preview panels
  tutAction(g,'intl','a');tutAction(g,'intl','b')
  ticks(g);assert.equal(t().step,9)
  // Station 10: graduation — 4 mobs + the boss, then the exit portal
  assert.equal(g.enemies.filter(m=>m.hp>0).length,5)
  for(const m of [...g.enemies])g.strike(m,1e6)
  assert.equal(t().bossDead,true)
  Object.assign(g.player,{x:3965,y:ground(.5),upper:false,grounded:true,z:.5})
  g.interact()
  return g
}
test('zone record: Promenade is a 4000x1500 plane25d map before Punggol Coast',()=>{
  const z=stages[TUT_ID]
  assert.equal(z.name,'Singapore Icons Promenade')
  assert.equal(z.plane25d,true);assert.equal(z.tutorial,true)
  assert.equal(z.length,4000);assert.equal(z.backgroundHeight,1500);assert.equal(z.floorTop,.849)
  assert.ok(z.exits.every(e=>e.dest===coast))
  assert.equal(STATIONS.length,10)
})
test('fresh save spawns on the Promenade at Station 1 with empty stock',()=>{
  const g=newGame()
  assert.equal(g.s.stage,TUT_ID);assert.equal(g.s.x,250)
  assert.equal(g.s.tutorial.step,0);assert.equal(g.s.tutorial.done,false)
  assert.equal(g.s.stock.f0,0);assert.equal(g.s.stock.d0,0)
  assert.deepEqual(g.s.slots,['f1','d1','f0','d0'])
})
test('station gates clamp the player until the objective completes',()=>{
  const g=newGame()
  Object.assign(g.player,{x:1000,y:ground(.5),grounded:true,z:.5})
  ticks(g)
  assert.equal(g.player.x,STATIONS[0].gate-30)
})
test('full playthrough: exit state is Lv2, AP/SP kept, sim stripped, stock real',()=>{
  const g=playthrough()
  const s=g.s
  assert.equal(s.stage,coast)
  assert.equal(s.level,2)
  assert.equal(allocatedAP(s).reduce((a,b)=>a+b,0),5)
  assert.equal(Object.values(profile(s).learned).reduce((a,b)=>a+b,0),2)
  assert.equal(sp(s),1) // the banked point persists too
  assert.equal(s.stock.f0,49);assert.equal(s.stock.d0,49)
  assert.equal(s.tutorial.done,true);assert.equal(s.tutorial.skipped,false);assert.equal(s.tutorial.guide,true)
  assert.ok(!s.gear.some(o=>o.id===s.tutorial.weaponId))
  assert.ok(stop(s,TUT_ID),'the Promenade is a visited stop after exit')
})
test('replay grants nothing twice: no second level, no second allowance',()=>{
  const g=playthrough()
  // Travel back to the Promenade (visited) and walk the stations again.
  assert.equal(canFastTravel(g.s,TUT_ID),true)
  g.fastTravel(TUT_ID)
  assert.equal(g.s.stage,TUT_ID)
  assert.equal(g.s.level,2);assert.equal(g.s.tutorial.allowance,true)
  assert.equal(g.enemies.filter(m=>m.hp>0).length,0)
})
test('skip portal: confirm path lands on Punggol Coast at Lv1, marked skipped',()=>{
  const kinds=[]
  const g=new Adventure(null,k=>kinds.push(k));beginTutorial(g)
  // v50.03: the Skip portal stands on its high platform — the
  // confirm path starts from ON the platform, not the ground.
  Object.assign(g.player,{x:250,y:SKIP_Y,upper:true,grounded:true,z:.5})
  g.interact()
  assert.ok(kinds.includes('facility'),'skip asks for confirmation first')
  assert.equal(g.s.stage,TUT_ID)
  assert.equal(tutAction(g,'skipgo'),'skipgo')
  g.interact()
  assert.equal(g.s.stage,coast);assert.equal(g.s.level,1)
  assert.equal(g.s.tutorial.done,true);assert.equal(g.s.tutorial.skipped,true)
})
test('exit portal is locked until the graduation boss dies',()=>{
  const g=newGame()
  g.s.tutorial.step=9 // walk the final station without the boss kill
  Object.assign(g.player,{x:3965,y:ground(.5),grounded:true,z:.5})
  g.interact()
  assert.equal(g.s.stage,TUT_ID)
})
test('veteran saves: tutorial counts complete, Promenade becomes visitable',()=>{
  const donor=new Adventure(null,()=>{})
  const save=JSON.parse(JSON.stringify(donor.s))
  delete save.tutorial
  save.level=50;save.stage=coast;save.x=405
  const g=new Adventure(save,()=>{})
  // Pre-v50 saves carry no tutorial state: they count as complete
  // (tutorialComplete) and the Promenade is travel-able, without the
  // constructor mutating the save.
  assert.equal(g.s.tutorial,undefined)
  assert.equal(tutorialComplete(g.s),true)
  assert.equal(canFastTravel(g.s,TUT_ID),true)
})
test('route travel INTO other plane25d stages stays barred',()=>{
  const g=new Adventure(null,()=>{})
  assert.equal(canFastTravel(g.s,1001),false)
})
