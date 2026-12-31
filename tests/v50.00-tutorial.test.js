// v50.12 (xxRome, Tutorial design chat): TUTORIAL v2 — the
// 10-station tutorial is scrapped. Exactly three steps: switch
// PenPens, talk to Pen Ah (Practice Weapon arrives equipped,
// v50.07), kill the 3 training mobs. Completion grants Kaya Toast
// x50 + Teh O x50 DIRECTLY (one-time per save) and unlocks the exit
// portal; the player starts Punggol Coast at Lv1 (the old Lv2 grant
// went with the AP/SP station). Driven through the real Adventure:
// fresh spawn, gated steps in order, grant-once, sim stripping on
// exit, skip path, veteran handling, old-save migration and
// route-map travel rules.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages,canFastTravel,stop,coast} from '../dist/js/world/network.js'
import {TUT_ID,STATIONS,DECK_Y,SKIP_Y,tutorialComplete} from '../dist/js/world/tutorial.js'
import {beginTutorial,tutorialObjective} from '../dist/js/progression/tutorial.js'
import {tutInteractOpen,tutAction} from '../dist/js/ui/tutorial-ui.js'
import {ground} from '../dist/js/world/plane.js'

const ticks=(g,n=3,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
// A brand-new game begins via the app entry point (beginTutorial),
// exactly as first boot / reset do in app.js.
const newGame=()=>{const g=new Adventure(null,()=>{});beginTutorial(g);return g}
function playthrough(){
  const g=newGame()
  const t=()=>g.s.tutorial
  // Step 1: class switch
  g.select(2);ticks(g);assert.equal(t().step,1)
  // Step 2: Pen Ah on the deck — talking to her completes the step
  Object.assign(g.player,{x:STATIONS[1].x,y:DECK_Y,upper:true,grounded:true,z:.5})
  const node=g.node;assert.equal(node?.service,'tut-penah')
  tutInteractOpen(g,'tut-penah')
  assert.equal(t().penah,true);assert.equal(t().gearIds.length,3)
  // v50.07: the Practice Weapon arrives ALREADY EQUIPPED on every
  // profile the moment Pen Ah hands it over (the cap too).
  assert.ok(g.s.profiles.every(pr=>pr.kit[0]===t().weaponId))
  assert.ok(g.s.profiles.every(pr=>pr.kit[3]===t().gearIds[1]))
  ticks(g);assert.equal(t().step,2)
  // Step 3: kill the 3 training mobs — no EXP/Tuna may be paid
  assert.equal(g.enemies.filter(m=>m.tut&&m.hp>0).length,3)
  for(const m of [...g.enemies])g.strike(m,1e6)
  assert.equal(g.s.tuna,0);assert.equal(g.s.xp,0);assert.equal(g.s.level,1)
  ticks(g)
  // Completion: the 50/50 is granted directly, the portal is open,
  // and there is NO level grant — Punggol Coast starts at Lv1.
  assert.equal(t().step,3);assert.equal(t().done,true);assert.equal(t().stocked,true)
  assert.equal(g.s.stock.f0,50);assert.equal(g.s.stock.d0,50)
  assert.equal(g.s.level,1)
  // Exit portal: walk there and leave
  Object.assign(g.player,{x:3965,y:ground(.5),upper:false,grounded:true,z:.5})
  g.interact()
  return g
}
test('zone record: Promenade is a 4000x1500 plane25d map before Punggol Coast, 3 stations only',()=>{
  const z=stages[TUT_ID]
  assert.equal(z.name,'Singapore Icons Promenade')
  assert.equal(z.plane25d,true);assert.equal(z.tutorial,true)
  assert.equal(z.length,4000);assert.equal(z.backgroundHeight,1500);assert.equal(z.floorTop,.849)
  assert.ok(z.exits.every(e=>e.dest===coast))
  assert.equal(STATIONS.length,3)
  // The removed stations' props are gone from the zone entirely.
  const removed=['tut-hawker','tut-drinks','tut-shop','tut-board','tut-scroll','tut-star','tut-pot','tut-prog','tut-portal']
  assert.ok(!z.nodes.some(n=>removed.includes(n.service)),'no dead props from removed stations')
})
test('fresh save spawns on the Promenade at step 1 with empty stock',()=>{
  const g=newGame()
  assert.equal(g.s.stage,TUT_ID);assert.equal(g.s.x,250)
  assert.equal(g.s.tutorial.step,0);assert.equal(g.s.tutorial.done,false)
  assert.equal(g.s.stock.f0,0);assert.equal(g.s.stock.d0,0)
  // v56.02: starter order — Kaya Toast on Shift, Teh O on Ctrl from the start.
  assert.deepEqual(g.s.slots,['f0','d0','f1','d1'])
})
test('station gates clamp the player until the objective completes',()=>{
  const g=newGame()
  Object.assign(g.player,{x:1000,y:ground(.5),grounded:true,z:.5})
  ticks(g)
  assert.equal(g.player.x,STATIONS[0].gate-30)
})
test('full playthrough: exit state is Lv1, stock 50/50 real, sim stripped',()=>{
  const g=playthrough()
  const s=g.s
  assert.equal(s.stage,coast)
  assert.equal(s.level,1)
  assert.equal(s.stock.f0,50);assert.equal(s.stock.d0,50)
  assert.equal(s.tutorial.done,true);assert.equal(s.tutorial.skipped,false)
  assert.ok(!s.gear.some(o=>o.id===s.tutorial.weaponId))
  assert.ok(stop(s,TUT_ID),'the Promenade is a visited stop after exit')
})
test('completion grant fires exactly once; revisits grant nothing, spawn nothing, gate nothing',()=>{
  const g=playthrough()
  assert.equal(canFastTravel(g.s,TUT_ID),true)
  g.fastTravel(TUT_ID)
  assert.equal(g.s.stage,TUT_ID)
  ticks(g,10)
  assert.equal(g.s.stock.f0,50);assert.equal(g.s.stock.d0,50)
  assert.equal(g.enemies.filter(m=>m.hp>0).length,0)
  assert.match(tutorialObjective(g),/Punggol Coast/)
})
test('skip portal: confirm path lands on Punggol Coast at Lv1, marked skipped, grants nothing',()=>{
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
  assert.equal(g.s.stock.f0,0);assert.equal(g.s.stock.d0,0)
})
test('exit portal is locked until the three steps are done',()=>{
  const g=newGame()
  Object.assign(g.player,{x:3965,y:ground(.5),grounded:true,z:.5})
  g.interact()
  assert.equal(g.s.stage,TUT_ID)
  // Mid-flow (combat step, no kills) it is still locked.
  const t=g.s.tutorial;t.step=2;t.penah=true
  g.interact()
  assert.equal(g.s.stage,TUT_ID);assert.equal(t.done,false)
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
// An old-flow (pre-v50.12) in-progress save: the full old field set
// at a given step, loaded through the real constructor so
// restoreTutorial's migration runs.
function oldSave(step,extra={},stock){
  const g=newGame()
  const save=JSON.parse(JSON.stringify(g.s))
  save.tutorial={step,done:false,skipped:false,guide:false,startId:save.id,
    penah:step>=1,kills:step>=2?3:0,allowance:step>=3,boughtToast:0,boughtTeh:0,
    usedToast:false,usedTeh:false,gearSeen:false,soldBoot:false,
    levelGranted:step>=5,scroll:0,star:0,pot:false,
    routeRead:false,routeTravelled:false,returned:false,
    intlA:false,intlB:false,gradKills:0,bossDead:false,skipOk:false,
    gearIds:[],weaponId:0,bootId:0,...extra}
  if(stock){save.stock.f0=stock[0];save.stock.d0=stock[1]}
  return new Adventure(save,()=>{})
}
test('migration: old save past combat completes on the first tick, 50/50 granted once',()=>{
  const g=oldSave(5)
  ticks(g,5)
  assert.equal(g.s.tutorial.done,true)
  assert.equal(g.s.tutorial.step,3)
  assert.equal(g.s.stock.f0,50);assert.equal(g.s.stock.d0,50)
  ticks(g,10) // and never again
  assert.equal(g.s.stock.f0,50);assert.equal(g.s.stock.d0,50)
})
test('migration: old save that already bought its 50/50 is not granted twice',()=>{
  const g=oldSave(4,{boughtToast:50,boughtTeh:50},[49,49])
  ticks(g,5)
  assert.equal(g.s.tutorial.done,true)
  assert.equal(g.s.stock.f0,49);assert.equal(g.s.stock.d0,49)
})
test('migration: old save mid-combat keeps its step and kill count, mobs topped up',()=>{
  const g=oldSave(2,{kills:1})
  assert.equal(g.s.tutorial.step,2)
  assert.equal(g.s.tutorial.kills,1)
  assert.equal(g.s.tutorial.done,false)
  ticks(g,3)
  assert.equal(g.enemies.filter(m=>m.tut&&m.hp>0).length,2)
})
test('migration: a completed old save stays complete and is granted nothing',()=>{
  const g=newGame()
  const save=JSON.parse(JSON.stringify(g.s))
  save.tutorial={step:10,done:true,skipped:false,guide:true,startId:save.id,
    penah:true,kills:3,allowance:true,boughtToast:50,boughtTeh:50,
    usedToast:true,usedTeh:true,gearSeen:true,soldBoot:true,
    levelGranted:true,scroll:3,star:3,pot:true,
    routeRead:true,routeTravelled:true,returned:true,
    intlA:true,intlB:true,gradKills:5,bossDead:true,skipOk:false,
    gearIds:[],weaponId:0,bootId:0}
  save.stock.f0=49;save.stock.d0=49
  const g2=new Adventure(save,()=>{})
  assert.equal(g2.s.tutorial.done,true)
  ticks(g2,5)
  assert.equal(g2.s.stock.f0,49);assert.equal(g2.s.stock.d0,49)
})
test('route travel INTO other plane25d stages stays barred',()=>{
  const g=new Adventure(null,()=>{})
  assert.equal(canFastTravel(g.s,1001),false)
})
