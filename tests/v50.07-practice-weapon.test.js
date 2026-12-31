// v50.07 (xxRome, Tutorial design chat): HOTFIX — the Practice Weapon
// is equipped by default the moment Pen Ah hands it over at Station 2.
// v50.12: Tutorial v2 scrapped the stations that used to follow
// (Gearing & Selling, Enhancement Bay), so the old Station 5 /
// Station 7 tests are replaced: the handover pin stands, and the
// weapon now simply stays equipped through the combat step and is
// stripped with the rest of the practice gear on exit.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {STATIONS,DECK_Y} from '../dist/js/world/tutorial.js'
import {beginTutorial,tutorialObjective,tutorialTarget} from '../dist/js/progression/tutorial.js'
import {tutInteractOpen} from '../dist/js/ui/tutorial-ui.js'
import {findGear,baseStats,qualities} from '../dist/js/progression/gear.js'
import {ground} from '../dist/js/world/plane.js'

const ticks=(g,n=3,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
const newGame=()=>{const g=new Adventure(null,()=>{});beginTutorial(g);return g}
function toCombat(g){
  const t=()=>g.s.tutorial
  g.select(2);ticks(g);assert.equal(t().step,1)
  Object.assign(g.player,{x:STATIONS[1].x,y:DECK_Y,upper:true,grounded:true,z:.5})
  tutInteractOpen(g,'tut-penah')
  ticks(g);assert.equal(t().step,2)
  return g
}

test('Station 2 handover: weapon is in the equipped slot immediately',()=>{
  const g=newGame();const t=()=>g.s.tutorial
  g.select(2);ticks(g);assert.equal(t().step,1)
  Object.assign(g.player,{x:STATIONS[1].x,y:DECK_Y,upper:true,grounded:true,z:.5})
  tutInteractOpen(g,'tut-penah')
  assert.equal(t().penah,true)
  assert.ok(t().weaponId>0)
  // Every profile wears the Practice Weapon in slot 0 right away —
  // no Inventory visit, no equip action.
  assert.ok(g.s.profiles.every(pr=>pr.kit[0]===t().weaponId))
  assert.equal(findGear(g.s,t().weaponId).slot,0)
})

test('v56.05: the Practice Weapon is Mythic (quality 5, base Attack 19); cap and boot stay Common',()=>{
  const g=toCombat(newGame());const t=()=>g.s.tutorial
  const w=findGear(g.s,t().weaponId)
  assert.equal(w.quality,5)
  assert.equal(qualities[w.quality],'Mythic')
  // Derived, not just the field: Lv1 weapon base Attack =
  // (10+1) x 1.7 budget = 19 — the Mythic starter it stands in for.
  assert.equal(baseStats(w).attack,19)
  const [cap,boot]=t().gearIds.filter(id=>id!==t().weaponId).map(id=>findGear(g.s,id))
  assert.equal(cap.quality,0);assert.equal(boot.quality,0)
})

test('v50.12: after the handover the only step left is combat — no gear/shop/booth objectives',()=>{
  const g=toCombat(newGame());const t=()=>g.s.tutorial
  assert.match(tutorialObjective(g),/Move right to the training mobs/)
  assert.equal(tutorialTarget(g).hud,'[data-action="right"]')
  // The weapon stays equipped for the whole fight...
  for(const m of [...g.enemies])g.strike(m,1e6)
  assert.ok(g.s.profiles.every(pr=>pr.kit[0]===t().weaponId))
  ticks(g)
  assert.equal(t().done,true)
  // ...and the completion grant is the 50/50 stock, nothing else.
  assert.equal(g.s.stock.f0,50);assert.equal(g.s.stock.d0,50)
  assert.equal(g.s.level,1)
})

test('v50.12: practice gear is stripped on exit, the real stock stays',()=>{
  const g=toCombat(newGame());const t=()=>g.s.tutorial
  const weaponId=t().weaponId
  for(const m of [...g.enemies])g.strike(m,1e6)
  ticks(g);assert.equal(t().done,true)
  Object.assign(g.player,{x:3965,y:ground(.5),upper:false,grounded:true,z:.5})
  g.interact()
  assert.ok(!g.s.gear.some(o=>o.id===weaponId))
  assert.ok(g.s.profiles.every(pr=>pr.kit[0]!==weaponId))
  assert.equal(g.s.stock.f0,50);assert.equal(g.s.stock.d0,50)
})
