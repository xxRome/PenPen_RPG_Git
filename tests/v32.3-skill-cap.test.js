import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {learn,skillLevelCap,skillSpendable,sp,profile,spell,unlock} from '../dist/js/progression/progression.js'
import {skillsPanel} from '../dist/js/ui/panels.js'
import {defaults} from '../dist/js/ui/controls.js'
const fresh=level=>{const g=new Adventure(null,()=>{},()=>.5);g.ensureLevel(level);return g}
test('all seven shared slots follow character level, unlocks and available SP',()=>{
 for(const level of [1,2,9,10,19,20,29,30,59,60,100,150,152,200,500]){
  const g=fresh(level),s=g.s
  for(let i=0;i<8;i++){
   const expected=i<7&&level>=unlock(i)?level:0
   assert.equal(skillLevelCap(s,i),expected)
   const spend=Math.min(sp(s),expected)
   assert.equal(skillSpendable(s,i),spend)
   assert.equal(learn(s,i,999999),spend>0)
   assert.equal(profile(s).learned[i]||0,spend)
   assert.ok(sp(s)>=0)
   assert.equal(learn(s,i,1),false)
   if(spend)assert.ok(learn(s,i,-999999))
  }
  assert.equal(sp(s),4*(level-1)) // v57.02: SP per level 3 -> 4
 }
})
test('level up expands cap immediately; shared allocation and max buttons follow the limit',()=>{
 const g=fresh(60),s=g.s
 g.train(0,999);assert.equal(spell(s,0).points,60);assert.equal(sp(s),176) // v57.02: 236-60
 const html=skillsPanel(g,defaults)
 assert.match(html,/Skill Lv\. 61 \/ 61 · MAX/)
 assert.match(html,/data-do="skill:0:0"[^>]*disabled/)
 assert.match(html,/data-do="skill:0:1"[^>]*disabled/)
 assert.match(html,/data-do="skill:1:60"[^>]*>Max/)
 g.ensureLevel(61);assert.equal(skillSpendable(s,0),1)
 g.train(0,999);assert.equal(spell(s,0).points,61)
 for(let id=0;id<9;id++){g.select(id);assert.equal(spell(s,0).cap,61);assert.equal(spell(s,0).points,61)}
 g.train(1,61);g.train(2,61);assert.equal(sp(s),57);assert.equal(spell(s,2).points,61) // v57.02: the 4/level pool (240 at Lv61) lets slot 2 reach its cap — it was pool-starved at 58 under 3/level
 g.train(0,-1);assert.equal(sp(s),58) // v57.02: 57+1 refunded
 g.train(2,999);assert.equal(spell(s,2).points,61) // v57.02: already at cap — the refunded point cannot push past it
})
test('older over-cap allocations refund only excess; valid saves round-trip without changing equipment or AP',()=>{
 const g=fresh(60),s=structuredClone(g.s)
 delete s.skillCapVersion
 s.sharedBuild.learned={0:145,1:20,6:12}
 const migrated=new Adventure(s,()=>{},()=>.5)
 assert.deepEqual(profile(migrated.s).learned,{0:60,1:20,6:12})
 assert.equal(sp(migrated.s),144) // v57.02: Lv60 budget 177 -> 236; clamped learned spend 92, so 236-92
 assert.equal(migrated.s.skillCapVersion,1)
 assert.deepEqual(migrated.s.gear,g.s.gear)
 assert.deepEqual(profile(migrated.s).stats,profile(g.s).stats)
 const again=new Adventure(structuredClone(migrated.s))
 assert.deepEqual(profile(again.s),profile(migrated.s));assert.equal(sp(again.s),144) // v57.02: as above
})
test('skill stages and timing are independent of SP; attack and buff SP benefits remain intact',()=>{
 const g=fresh(150)
 for(const slot of [0,1,2,3,4,5,6]){
  const before=spell(g.s,slot)
  g.train(slot,150)
  const after=spell(g.s,slot)
  assert.equal(after.points,150);assert.equal(after.cap,150)
  for(const key of ['rank','lines','targets','recovery','cooldown'])assert.equal(after[key],before[key])
  if(before.move?.stat)assert.ok(after.duration>before.duration)
  else assert.ok(after.power>before.power)
  g.train(slot,-150)
 }
})
