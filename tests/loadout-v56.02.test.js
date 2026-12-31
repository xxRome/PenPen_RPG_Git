// v56.02 (xxRome, Loadout chat): starting-loadout pack — Kaya Toast /
// Teh O on Shift / Ctrl from the start, the starter weapon re-equipped
// on tutorial exit, the starter weapon as a special Lv1 Mythic (fresh
// games AND a one-time migration for existing saves), and one icon
// per equipment type (weapon = banana + avocado).
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,statSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {STATIONS,DECK_Y} from '../dist/js/world/tutorial.js'
import {beginTutorial,tutorialLeave} from '../dist/js/progression/tutorial.js'
import {tutInteractOpen} from '../dist/js/ui/tutorial-ui.js'
import {starterWeapon,artKey,findGear} from '../dist/js/progression/gear.js'
import {weaponBaseAttack} from '../dist/js/progression/gear-numbers.js'
import {ground} from '../dist/js/world/plane.js'

const ticks=(g,n=3,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
const newGame=()=>{const g=new Adventure(null,()=>{});beginTutorial(g);return g}

test('fresh game: starter weapon is a Lv1 Mythic, equipped for all; armour stays Common',()=>{
  const g=newGame(),s=g.s,w=starterWeapon(s)
  assert.ok(w,'a starter weapon exists')
  assert.equal(w.level,1);assert.equal(w.quality,5)
  assert.equal(w.templateId,'0-all-1-5')
  assert.equal(weaponBaseAttack(1,5),19) // (10+1) x 1.7 Mythic budget, vs 11 Common
  assert.ok(Math.abs(g.baseDamage-57.6)<.001,'Lv1 Base Damage 57.6 with the Mythic starter, was 54.4')
  assert.ok(s.profiles.every(pr=>pr.kit[0]===w.id),'equipped by default on every profile')
  assert.equal(s.starterMythicVersion,1)
  for(const o of s.gear)if(o.slot!==0)assert.equal(o.quality,0,'starter armour stays Common')
})

test('fresh game: Kaya Toast on Shift, Teh O on Ctrl from the start',()=>{
  const g=newGame()
  assert.deepEqual(g.s.slots,['f0','d0','f1','d1'])
})

test('tutorial exit re-equips the starter weapon after the Practice Weapon is stripped',()=>{
  const g=newGame(),s=g.s,t=()=>s.tutorial
  g.select(2);ticks(g);assert.equal(t().step,1)
  Object.assign(g.player,{x:STATIONS[1].x,y:DECK_Y,upper:true,grounded:true,z:.5})
  tutInteractOpen(g,'tut-penah')
  assert.ok(s.profiles.every(pr=>pr.kit[0]===t().weaponId),'practice weapon equipped during the tutorial')
  ticks(g);assert.equal(t().step,2)
  for(const m of [...g.enemies])g.strike(m,1e6)
  ticks(g);assert.equal(t().done,true)
  Object.assign(g.player,{x:3965,y:ground(.5),upper:false,grounded:true,z:.5})
  g.interact() // exit portal -> tutorialLeave
  const w=starterWeapon(s)
  assert.ok(w&&!s.gear.some(o=>o.id===t().weaponId),'practice gear is gone')
  assert.ok(s.profiles.every(pr=>pr.kit[0]===w.id),'starter weapon equipped again on every profile')
  assert.equal(w.quality,5)
})

test('skip after the practice handover also lands with the starter weapon equipped',()=>{
  const g=newGame(),s=g.s
  g.select(1);ticks(g)
  Object.assign(g.player,{x:STATIONS[1].x,y:DECK_Y,upper:true,grounded:true,z:.5})
  tutInteractOpen(g,'tut-penah')
  tutorialLeave(g) // the departure game.js runs on any Promenade exit
  const w=starterWeapon(s)
  assert.ok(s.profiles.every(pr=>pr.kit[0]===w.id))
})

test('existing save: one-time migration upgrades ONLY the starter weapon, preserving enhancements',()=>{
  const g=newGame(),s=structuredClone(g.s),w0=starterWeapon(s)
  // Roll the save back to its pre-v56.02 state: Common starter, no marker,
  // with real enhancement progress on the starter that must survive.
  Object.assign(w0,{quality:0,templateId:'0-all-1-0',spent:2,scrollTouched:true,scrollBps:{attack:600},stars:1})
  delete s.starterMythicVersion
  const migrated=new Adventure(s).s,w=findGear(migrated,w0.id)
  assert.equal(migrated.starterMythicVersion,1)
  assert.equal(w.quality,5);assert.equal(w.templateId,'0-all-1-5')
  assert.equal(w.spent,2);assert.equal(w.stars,1,'scrolls and stars preserved')
  // Idempotent: a second load changes nothing at all.
  assert.deepEqual(new Adventure(structuredClone(migrated)).s.gear,migrated.gear)
})

test('existing save: a higher-level weapon is NOT the starter and keeps its quality',()=>{
  const g=newGame(),s=structuredClone(g.s)
  s.level=20
  s.gear.push({id:99,slot:0,level:10,quality:2,spent:0,failed:0,scrollTouched:false,scrollBps:{},stars:0,potential:-1,lines:[],pity:0,pending:null,owner:null,templateId:'0-all-10-2'})
  s.serial=99
  delete s.starterMythicVersion
  const migrated=new Adventure(s).s
  assert.equal(findGear(migrated,99).quality,2)
  assert.equal(starterWeapon(migrated).quality,5)
})

test('icons: one art key per equipment type, weapon is the banana + avocado pair, files installed',()=>{
  const fake=(slot,level=1)=>({slot,level,quality:0})
  assert.equal(artKey(fake(0)),'weapon')
  assert.equal(artKey(fake(1)),'top');assert.equal(artKey(fake(2)),'bottom')
  assert.equal(artKey(fake(3)),'hat');assert.equal(artKey(fake(4)),'gloves')
  assert.equal(artKey(fake(5)),'shoes');assert.equal(artKey(fake(6)),'belt')
  assert.equal(artKey(fake(7,300)),'bag-tote') // levelled bags keep their own icons
  for(const k of ['weapon','top','bottom','hat','gloves','shoes','belt','bag']){
    const p=new URL('../dist/assets/icons/equipment/'+k+'.webp',import.meta.url)
    assert.ok(existsSync(p)&&statSync(p).size>1000,k+'.webp installed')
  }
})
