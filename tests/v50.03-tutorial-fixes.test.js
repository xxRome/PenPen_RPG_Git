// v50.03 (xxRome, Tutorial design chat): the tutorial fix pack.
// 1) Skip Tutorial portal raised onto a high platform above spawn
//    (top = 1.5x the single-jump apex above ground; double-jump
//    reachable, single-jump not).
// 2) Station 2 completes on talking to Pen Ah alone — no
//    drop-through / walk-off requirement.
// 3) Consumables equip phase is a guided highlight CHAIN (resolved
//    link-by-link in the UI layer; here the state machine's target
//    descriptor + the use-step order are pinned).
// 4) Teh O soft-lock fix: one Station 3 trainer drains MP on hit,
//    and a failsafe script-drains a full MP bar to ~60% the moment
//    the drink objective goes live.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {SKIP_Y,DECK_Y} from '../dist/js/world/tutorial.js'
import {platformsByMap} from '../dist/js/world/international-platforms.js'
import {beginTutorial,tutorialTarget} from '../dist/js/progression/tutorial.js'
import {tutInteractOpen} from '../dist/js/ui/tutorial-ui.js'
import {ground} from '../dist/js/world/plane.js'

const ticks=(g,n=3,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
const newGame=()=>{const g=new Adventure(null,()=>{});beginTutorial(g);return g}
// Walk Stations 1-2 the way the v50.00 playthrough does.
function toCombat(g){
  g.select(2);ticks(g);assert.equal(g.s.tutorial.step,1)
  Object.assign(g.player,{x:710,y:DECK_Y,upper:true,grounded:true,z:.5})
  tutInteractOpen(g,'tut-penah')
  ticks(g);assert.equal(g.s.tutorial.step,2)
  return g
}

test('skip platform: geometry is 1.5x single-jump height above ground, over spawn',()=>{
  assert.equal(SKIP_Y,ground(.5)-351) // 1.5 x 234px single-jump apex
  assert.ok(platformsByMap[133].some(([x,w,y])=>y===SKIP_Y&&x<=250&&250<=x+w),
    'a platform at SKIP_Y covers the spawn x')
  assert.ok(platformsByMap[133].some(([, ,y])=>y===DECK_Y),'the viewing deck is unchanged')
})

test('skip platform: a single jump cannot reach it, a double jump lands on it',()=>{
  const single=newGame()
  single.jump()
  for(let i=0;i<240&&!single.player.grounded;i++)single.step(1/60,{})
  assert.equal(single.player.upper,false)
  assert.equal(single.player.y,ground(.5))
  const dbl=newGame()
  dbl.jump()
  for(let i=0;i<240&&dbl.player.vy<0;i++)dbl.step(1/60,{}) // rise to first apex
  dbl.jump() // double jump at the apex
  for(let i=0;i<360&&!dbl.player.grounded;i++)dbl.step(1/60,{})
  assert.equal(dbl.player.upper,true)
  assert.equal(dbl.player.y,SKIP_Y)
})

test('skip portal is not usable from the ground under the platform',()=>{
  const g=newGame()
  Object.assign(g.player,{x:250,y:ground(.5),upper:false,grounded:true,z:.5})
  assert.equal(g.portal,undefined)
  Object.assign(g.player,{y:SKIP_Y,upper:true})
  assert.equal(g.portal?.tut,'skip')
})

test('station 2 completes on talking to Pen Ah alone (still on the deck)',()=>{
  const g=newGame()
  g.select(2);ticks(g);assert.equal(g.s.tutorial.step,1)
  Object.assign(g.player,{x:710,y:DECK_Y,upper:true,grounded:true,z:.5})
  tutInteractOpen(g,'tut-penah')
  assert.equal(g.s.tutorial.penah,true)
  ticks(g) // never drops through, never walks off, never leaves the deck
  assert.equal(g.player.upper,true)
  assert.equal(g.s.tutorial.step,2)
})

test('station 3: exactly one training mob drains MP on hit',()=>{
  const g=toCombat(newGame())
  const drainers=g.enemies.filter(m=>m.mpDrain>0)
  assert.equal(drainers.length,1)
  const mob=drainers[0],plain=g.enemies.find(m=>!m.mpDrain)
  Object.assign(g.player,{immune:0,shield:0,action:null,motion:null})
  g.s.hp=g.maxHP;g.s.mp=g.maxMP
  g.hurt(mob.x,1,mob)
  assert.equal(g.s.mp,g.maxMP-mob.mpDrain)
  const before=g.s.mp
  g.player.immune=0
  g.hurt(plain.x,1,plain)
  assert.equal(g.s.mp,before)
})

test('teh O failsafe: a full MP bar is script-drained to ~60% when the drink step goes live',()=>{
  const g=toCombat(newGame())
  const t=g.s.tutorial
  // Fast-forward to the drink step: stock bought, slots assigned,
  // toast about to be eaten with MP (re)filled to full by regen.
  t.step=3;t.boughtToast=50;t.boughtTeh=50
  g.s.stock.f0=50;g.s.stock.d0=50
  g.assign(0,'f0');g.assign(1,'d0')
  g.s.hp=10;g.s.mp=g.maxMP
  assert.equal(g.tonic(0),true) // eat the toast -> drink objective live
  ticks(g)
  assert.equal(t.usedToast,true);assert.equal(t.usedTeh,false)
  assert.equal(g.s.mp,Math.floor(g.maxMP*.6))
  // And the drink now works — no soft-lock.
  assert.equal(g.tonic(1),true)
  ticks(g);assert.equal(t.usedTeh,true)
})

test('teh O case B: arriving at the drink step already drained is left alone',()=>{
  const g=toCombat(newGame())
  const t=g.s.tutorial
  t.step=3;t.boughtToast=50;t.boughtTeh=50
  g.s.stock.f0=50;g.s.stock.d0=50
  g.assign(0,'f0');g.assign(1,'d0')
  g.s.hp=10;g.s.mp=5 // the MP-draining trainer did its job in Station 3
  assert.equal(g.tonic(0),true)
  ticks(g)
  assert.equal(t.usedToast,true)
  assert.ok(g.s.mp<g.maxMP*.6,'no failsafe drain when MP is already spent')
  assert.equal(g.tonic(1),true)
})

test('highlight chain: equip phase is the chain, then Shift, then Ctrl',()=>{
  const g=toCombat(newGame())
  const t=g.s.tutorial
  t.step=3;t.boughtToast=50;t.boughtTeh=50
  g.s.stock.f0=50;g.s.stock.d0=50
  // Both slots start on the second choices (f1/d1): the chain runs.
  assert.deepEqual(tutorialTarget(g),{chain:'supplies'})
  g.assign(0,'f0');g.assign(1,'d0')
  assert.deepEqual(tutorialTarget(g),{hud:'.supply[data-item="0"]'}) // Shift (food)
  g.s.hp=10;g.tonic(0);ticks(g,1)
  assert.deepEqual(tutorialTarget(g),{hud:'.supply[data-item="1"]'}) // Ctrl (drink)
})
