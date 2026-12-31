// v50.03 (xxRome, Tutorial design chat): the tutorial fix pack.
// 1) Skip Tutorial portal raised onto a high platform above spawn
//    (top = 1.5x the single-jump apex above ground; double-jump
//    reachable, single-jump not).
// 2) Station 2 completes on talking to Pen Ah alone — no
//    drop-through / walk-off requirement.
// Items 3-4 of the pack (the consumables highlight chain and the
// Teh O soft-lock fix) are SUPERSEDED by v50.12's Tutorial v2: the
// consumables station is gone, so the chain, the MP-draining
// trainer and the drink failsafe went with it — the last test here
// pins that the training mobs are plain again.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {STATIONS,SKIP_Y,DECK_Y} from '../dist/js/world/tutorial.js'
import {platformsByMap} from '../dist/js/world/international-platforms.js'
import {beginTutorial} from '../dist/js/progression/tutorial.js'
import {tutInteractOpen} from '../dist/js/ui/tutorial-ui.js'
import {ground} from '../dist/js/world/plane.js'

const ticks=(g,n=3,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
const newGame=()=>{const g=new Adventure(null,()=>{});beginTutorial(g);return g}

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
  Object.assign(g.player,{x:STATIONS[1].x,y:DECK_Y,upper:true,grounded:true,z:.5})
  tutInteractOpen(g,'tut-penah')
  assert.equal(g.s.tutorial.penah,true)
  ticks(g) // never drops through, never walks off, never leaves the deck
  assert.equal(g.player.upper,true)
  assert.equal(g.s.tutorial.step,2)
})

test('v50.12: the 3 training mobs are plain — no MP drain (its drink step is gone)',()=>{
  const g=newGame()
  g.select(2);ticks(g)
  Object.assign(g.player,{x:STATIONS[1].x,y:DECK_Y,upper:true,grounded:true,z:.5})
  tutInteractOpen(g,'tut-penah')
  ticks(g);assert.equal(g.s.tutorial.step,2)
  assert.equal(g.enemies.filter(m=>m.tut).length,3)
  assert.equal(g.enemies.filter(m=>m.mpDrain>0).length,0)
})
