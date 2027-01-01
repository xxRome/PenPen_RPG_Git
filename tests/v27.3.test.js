import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {stages} from '../dist/js/world/network.js'
import {blankStop} from '../dist/js/world/journey.js'
import {ap,sp,profile,values,spell,attributes} from '../dist/js/progression/progression.js'
import {starter,stockDefault,items} from '../dist/js/progression/supplies.js'
import {defaults,readKeys} from '../dist/js/ui/controls.js'
import {slots,buildBar} from '../dist/js/ui/hotbar.js'
import {statsPanel,skillsPanel} from '../dist/js/ui/panels.js'

const fresh=()=>new Adventure(null)
test('one family AP/SP pool, both attack types, seven trained slots',()=>{
  const g=fresh();g.ensureLevel(60)
  const before=values(g.s)
  g.allocate(3,25);g.allocate(0,15);g.allocate(4,7)
  g.train(0,12);g.train(6,9)
  assert.equal(ap(g.s),295-47);assert.equal(sp(g.s),236-21) // v57.02: SP per level 3 -> 4 (Lv60 pool 177 -> 236)
  const after=values(g.s)
  assert.ok(after.physical>before.physical);assert.ok(after.magicAttack>before.magicAttack)
  for(let i=0;i<9;i++){
    g.select(i)
    assert.deepEqual(profile(g.s).stats,[15,0,0,25,7])
    assert.equal(spell(g.s,0).points,12)
    assert.equal(spell(g.s,6).points,9)
    assert.equal(ap(g.s),248);assert.equal(sp(g.s),215) // v57.02: 236-21
  }
  g.allocate(3,99999);assert.equal(ap(g.s),0)
  g.allocate(3,-99999);assert.equal(ap(g.s),295-22)
  g.train(0,99999);assert.equal(sp(g.s),167);assert.equal(spell(g.s,0).points,60) // v57.02: 236-69
  g.train(0,-99999);assert.equal(sp(g.s),227) // v57.02: 236-9
  profile(g.s).stats.forEach((n,i)=>g.allocate(i,-n))
  profile(g.s).learned={}
  assert.equal(ap(g.s),295);assert.equal(sp(g.s),236) // v57.02: full Lv60 pool at 4/level
  g.select(0);assert.equal(ap(g.s),295);assert.equal(sp(g.s),236)
})
test('migrate currently selected legacy build once; preserve gear and consumables',()=>{
  const g=fresh();g.ensureLevel(30)
  const s=structuredClone(g.s)
  delete s.sharedBuildVersion;delete s.sharedBuild
  s.id=8
  s.profiles.forEach((p,i)=>{p.stats=[i,0,0,3,5,2];p.learned={0:i+1}})
  s.stock={f0:4,d15:2,d2:3,f1:1,d1:0};s.slots=['f0','d15','f1','d1']
  const kits=s.profiles.map(p=>p.kit)
  const m=new Adventure(s)
  assert.deepEqual(profile(m.s),{stats:[8,0,0,8,2],learned:{0:9}})
  assert.deepEqual(m.s.profiles.map(p=>p.kit),kits)
  assert.equal(m.s.stock.d0,0);assert.equal(m.s.stock.d2,3);assert.equal(m.s.stock.f0,4)
  // v56.27 (xxRome): d15 (Teh C Kosong Peng) is one of the 8 removed
  // SG drinks — its stock simply VANISHES on load and its supply
  // slot drops (restoreSlots refills the gap with the first unused
  // starter, d0); everything else is preserved exactly.
  assert.equal(m.s.stock.d15,undefined)
  assert.deepEqual(m.s.slots,['f0','d0','f1','d1'])
  const again=new Adventure(JSON.parse(JSON.stringify(m.s)))
  assert.deepEqual(profile(again.s),profile(m.s))
  assert.equal(ap(again.s),145-18);assert.equal(sp(again.s),116-9) // v57.02: Lv30 pool 87 -> 116 at 4/level
})
test('new supplies, unchanged key semantics, swapped HUD positions',()=>{
  const g=fresh()
  assert.deepEqual(starter,['f0','d0','f1','d1'])
  assert.deepEqual(stockDefault,{f0:50,d0:50,f1:10,d1:10})
  assert.equal(g.s.stock.f0,50);assert.equal(g.s.stock.d0,50)
  assert.equal(g.s.stock.f1,10);assert.equal(g.s.stock.d1,10)
  assert.equal(g.s.stock.d2,0);assert.equal(g.s.stock.d15,undefined) // v56.27: d15 removed from the catalogue
  assert.equal(Object.values(g.s.stock).reduce((a,b)=>a+b,0),120)
  assert.deepEqual(g.s.slots,starter)
  assert.deepEqual([defaults.potion0,defaults.potion1,defaults.potion2,defaults.potion3],['Shift','Control','KeyQ','KeyE'])
  assert.deepEqual(readKeys(JSON.stringify(defaults)),defaults)
  assert.deepEqual(slots.slice(0,2),['potion2','potion3'])
  assert.match(buildBar(),/^<button class="supply" data-item="2".*?<button class="supply" data-item="3"/)
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
  assert.match(html,/<div id="barStack">[\s\S]*?id="statusMeters"[\s\S]*?id="hpBar"[\s\S]*?id="mpBar"[\s\S]*?id="xpBar"[\s\S]*?id="hotbar"/)
  assert.match(html,/<div id="movement"[\s\S]*?data-item="0"[\s\S]*?data-item="1"/)
  assert.equal((html.match(/id="hpBar"/g)||[]).length,1)
})
test('same-level shared build survives Reborn and panel text reflects shared AP/SP',()=>{
  const g=fresh();g.ensureLevel(194);g.allocate(3,20);g.train(0,7) // v40.00: Reborn level is 194 (was 152)
  assert.match(statsPanel(g),/All nine PenPens share one allocation/)
  assert.match(skillsPanel(g,defaults),/All nine PenPens share SP by skill slot/)
  const saved=structuredClone(profile(g.s))
  const again=new Adventure(JSON.parse(JSON.stringify(g.s)))
  assert.deepEqual(profile(again.s),saved)
  assert.deepEqual(attributes,['Max HP','Max MP','Defense','Attack','Evasion'])
  for(const i of Object.keys(stages).map(Number))if(i!==again.s.stage)again.s.stops[i]={...blankStop(),bossCleared:!!stages[i].boss}
  // v43.00: Reborn is scrapped — there is no replay() anymore, so the
  // shared build trivially survives: profile identical, round stays 1.
  assert.equal(typeof again.replay,'undefined');assert.equal(again.s.round,1)
  assert.deepEqual(profile(again.s),saved)
})
