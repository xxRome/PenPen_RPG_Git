// v50.07 (xxRome, Tutorial design chat): HOTFIX — the Practice Weapon
// is equipped by default the moment Pen Ah hands it over at Station 2,
// and Station 5 has NO equip-the-weapon sub-step (no objective, no
// highlight, no gating). Station 5 = open the Gear page to see the
// already-equipped weapon -> sell the Old Boot -> done.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {DECK_Y} from '../dist/js/world/tutorial.js'
import {beginTutorial,tutorialObjective,tutorialTarget,tutScroll,tutStar,tutPotential} from '../dist/js/progression/tutorial.js'
import {tutInteractOpen,tutOnMenu,tutAction} from '../dist/js/ui/tutorial-ui.js'
import {findGear} from '../dist/js/progression/gear.js'
import {ground} from '../dist/js/world/plane.js'

const ticks=(g,n=3,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
const newGame=()=>{const g=new Adventure(null,()=>{});beginTutorial(g);return g}

test('Station 2 handover: weapon is in the equipped slot immediately',()=>{
  const g=newGame();const t=()=>g.s.tutorial
  g.select(2);ticks(g);assert.equal(t().step,1)
  Object.assign(g.player,{x:710,y:DECK_Y,upper:true,grounded:true,z:.5})
  tutInteractOpen(g,'tut-penah')
  assert.equal(t().penah,true)
  assert.ok(t().weaponId>0)
  // Every profile wears the Practice Weapon in slot 0 right away —
  // no Inventory visit, no equip action.
  assert.ok(g.s.profiles.every(pr=>pr.kit[0]===t().weaponId))
  assert.equal(findGear(g.s,t().weaponId).slot,0)
})

test('Station 5: no equip objective or highlight; Gear view + boot sale completes it',()=>{
  const g=newGame();const t=()=>g.s.tutorial
  g.select(2);ticks(g)
  Object.assign(g.player,{x:710,y:DECK_Y,upper:true,grounded:true,z:.5})
  tutInteractOpen(g,'tut-penah')
  Object.assign(g.player,{x:950,y:ground(.5),upper:false,grounded:true})
  ticks(g);assert.equal(t().step,2)
  t().step=4 // walk straight to Station 5 (earlier stations covered by the v50.00 playthrough)
  // The objective is the Gear page, and it says the weapon is ALREADY
  // equipped — there is no equip sub-step to show or gate on.
  assert.match(tutorialObjective(g),/already equipped/)
  assert.doesNotMatch(tutorialObjective(g),/equip the Practice Weapon/i)
  assert.deepEqual(tutorialTarget(g),{hud:'#gear'})
  // Station does NOT complete on the view alone, nor on the sale alone.
  tutOnMenu(g,'gear');assert.equal(t().gearSeen,true)
  ticks(g);assert.equal(t().step,4)
  assert.deepEqual(tutorialTarget(g),{node:'tut-shop'})
  assert.match(tutAction(g,'sellboot'),/tut-shop/)
  assert.equal(t().soldBoot,true)
  ticks(g);assert.equal(t().step,5)
})

test('Station 7 knock-on: booths work on the default-equipped weapon',()=>{
  const g=newGame();const t=()=>g.s.tutorial
  g.select(2);ticks(g)
  Object.assign(g.player,{x:710,y:DECK_Y,upper:true,grounded:true,z:.5})
  tutInteractOpen(g,'tut-penah')
  // Weapon equipped from Station 2, never unequipped or re-equipped:
  // scroll/star/potential all resolve it by id exactly as before.
  assert.equal(tutStar(g),'locked')
  tutScroll(g);tutScroll(g);tutScroll(g)
  assert.equal(findGear(g.s,t().weaponId).spent,3)
  tutStar(g);tutStar(g);tutStar(g);tutPotential(g)
  const w=findGear(g.s,t().weaponId)
  assert.equal(w.stars,3);assert.ok(w.potential!==undefined)
  assert.ok(g.s.profiles.every(pr=>pr.kit[0]===t().weaponId))
})
