import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {template,createGear,operate,pool,potentialCost,potentialValueOf,targetedRerollQuote,BAG_SLOT} from '../dist/js/progression/gear.js'
import {targetedRerollCost,POTENTIAL_VALUES} from '../dist/js/progression/gear-numbers.js'
import {workshop,gearState,gearInput} from '../dist/js/ui/gear-panel.js'
const fresh=level=>{const g=new Adventure(null);g.ensureLevel(level);g.s.tuna=1e9;g.s.pien=100000;return g}
const add=(s,slot,level,quality=0)=>createGear(s,template(slot,null,level,quality))
// A revealed item pinned to a chosen tier (tier-up gating is a
// separate system; the targeted reroll only reads the current tier).
const revealed=(s,slot,level,tier)=>{const o=add(s,slot,level);operate(s,'reveal',o.id,[],()=>0);o.potential=tier;return o}

test('v56.37 pricing: base table at Lv<=100 for all four tiers x 1/2/3 picks, sub-100 floor is x1',()=>{
 const BASE=[[30,60,100],[60,120,200],[90,180,300],[150,300,500]]
 for(let tier=0;tier<4;tier++)for(let picks=1;picks<=3;picks++){
   assert.equal(targetedRerollCost(tier,100,picks),BASE[tier][picks-1],'tier '+tier+' picks '+picks)
   assert.equal(targetedRerollCost(tier,1,picks),BASE[tier][picks-1])
   assert.equal(targetedRerollCost(tier,99,picks),BASE[tier][picks-1])
 }
})

test('v56.37 pricing: xxRome level-factor examples hold, non-round levels ceil',()=>{
 assert.equal(targetedRerollCost(3,100,3),500)  // Lv100 Legendary 3 picks
 assert.equal(targetedRerollCost(3,150,3),750)  // Lv150 Legendary 3 picks
 assert.equal(targetedRerollCost(3,300,3),1500) // Lv300 Legendary 3 picks
 assert.equal(targetedRerollCost(3,560,3),2800) // Lv560 Legendary 3 picks
 assert.equal(targetedRerollCost(2,250,2),450)  // Lv250 Unique 2 picks = 180 x 2.5
 assert.equal(targetedRerollCost(1,37,1),60)    // Lv37 Epic 1 pick (floor x1)
 assert.equal(targetedRerollCost(3,101,1),152)  // 150 x 1.01 = 151.5 -> 152
 assert.equal(targetedRerollCost(1,133,2),160)  // 120 x 1.33 = 159.6 -> 160
 assert.equal(targetedRerollCost(0,101,3),101)  // 100 x 1.01 = 101
 assert.equal(targetedRerollCost(4,100,1),null)
 assert.equal(targetedRerollCost(0,100,0),null)
 assert.equal(targetedRerollCost(0,100,4),null)
})

test('v56.37 quote: the shipped quote path prices real items (Lv250 Unique 2 picks = 450)',()=>{
 const {s}=fresh(300)
 const o=revealed(s,4,250,2)
 const q=targetedRerollQuote(o,['crit','speed'])
 assert.equal(q.cost,450)
 assert.deepEqual(q.picks,['crit','speed'])
 const epic=revealed(s,4,37,1)
 assert.equal(targetedRerollQuote(epic,['crit']).cost,60)
})

test('v56.37 mechanics: guaranteed picks appear exactly once each at tier values; unpicked slots roll from the pool',()=>{
 const {s}=fresh(300)
 const o=revealed(s,4,250,2)
 o.pity=2
 const before=s.pien
 const r=operate(s,'targeted',o.id,[['crit','crit','speed']],()=>0)
 assert.ok(r)
 assert.deepEqual(o.pending,['crit','crit','speed']) // 3 picks = all 3 lines, duplicates honoured
 assert.equal(s.pien,before-750) // Lv250 Unique 3 picks
 assert.equal(o.potential,2) // tier unchanged
 assert.equal(o.pity,2) // tier-up pity untouched
 assert.equal(potentialValueOf(o,'crit'),POTENTIAL_VALUES.crit[2]) // tier value, read live
 // Keep flow: current lines survive, pending clears.
 const linesBefore=[...o.lines]
 assert.ok(operate(s,'keep',o.id))
 assert.deepEqual(o.lines,linesBefore);assert.equal(o.pending,null)
 // One pick: the other two slots come from the pool (rng 0 draws the
 // pool's first entry, critDamage, for slot 4).
 const r2=operate(s,'targeted',o.id,[['crit']],()=>0)
 assert.ok(r2)
 assert.deepEqual(o.pending,['crit','critDamage','critDamage'])
 assert.ok(o.pending.every(k=>pool(o).includes(k)))
 // Take-new flow installs the pending set.
 assert.ok(operate(s,'accept',o.id))
 assert.deepEqual(o.lines,['crit','critDamage','critDamage'])
})

test('v56.37 bag Attack % cap is enforced on the picks, and the roll cap still holds with a pick seeded',()=>{
 const {s}=fresh(300)
 const bag=revealed(s,BAG_SLOT,300,3)
 const before=s.pien
 assert.equal(targetedRerollQuote(bag,['attack','attack']),null)
 assert.equal(operate(s,'targeted',bag.id,[['attack','attack']],()=>0),null)
 assert.equal(s.pien,before);assert.equal(bag.pending,null) // fail closed, no charge
 // One Attack % pick + an rng that draws Attack % for both fills:
 // the natural max-1 cap redraws them, so exactly one survives.
 const r=operate(s,'targeted',bag.id,[['attack']],()=>0.999)
 assert.ok(r)
 assert.equal(bag.pending.length,3)
 assert.equal(bag.pending.filter(k=>k==='attack').length,1)
 assert.equal(s.pien,before-450) // Lv300 Legendary 1 pick = 150 x 3
 // Non-Attack duplicates on a bag are fine.
 assert.ok(operate(s,'keep',bag.id))
 const r2=operate(s,'targeted',bag.id,[['dropRate','dropRate']],()=>0)
 assert.ok(r2)
 assert.deepEqual(bag.pending.slice(0,2),['dropRate','dropRate'])
})

test('v56.37 fail closed: invalid picks, unrevealed item, open pending roll and insufficient Pien charge nothing',()=>{
 const {s}=fresh(300)
 const o=revealed(s,4,250,2)
 for(const bad of [['bossDamage'],[],['crit','crit','crit','crit'],'crit',null,[42]]){
   const before=s.pien
   assert.equal(operate(s,'targeted',o.id,[bad],()=>0),null,JSON.stringify(bad))
   assert.equal(s.pien,before);assert.equal(o.pending,null)
 }
 const unrevealed=add(s,4,100)
 assert.equal(unrevealed.potential,-1)
 assert.equal(operate(s,'targeted',unrevealed.id,[['crit']],()=>0),null)
 // An open pending roll (from a normal reroll) blocks a targeted roll.
 assert.ok(operate(s,'reroll',o.id,[],()=>0))
 const pendingBefore=[...o.pending],pienBefore=s.pien
 assert.equal(operate(s,'targeted',o.id,[['crit']],()=>0),null)
 assert.equal(s.pien,pienBefore);assert.deepEqual(o.pending,pendingBefore)
 assert.ok(operate(s,'keep',o.id))
 // Insufficient Pien: quote is 225 for 1 pick here; hold one less.
 s.pien=224
 assert.equal(operate(s,'targeted',o.id,[['crit']],()=>0),null)
 assert.equal(s.pien,224);assert.equal(o.pending,null)
})

test('v56.37 normal reroll behaviour is unchanged',()=>{
 const {s}=fresh(300)
 const o=revealed(s,4,250,2)
 const before=s.pien
 assert.ok(operate(s,'reroll',o.id,[],()=>0))
 assert.equal(s.pien,before-potentialCost(o,'reroll'))
 assert.equal(potentialCost(o,'reroll'),3)
 assert.equal(o.pending.length,3)
 assert.ok(o.pending.every(k=>pool(o).includes(k)))
 assert.equal(o.potential,2)
})

test('v56.37 panel: picker lists the pool, shows per-pick prices and the live quote; gearInput drives a targeted roll',()=>{
 const g=fresh(300),{s}=g
 const o=revealed(s,4,250,2)
 const v={...gearState(),tab:'potential',selected:o.id,picks:['crit','speed']}
 const html=workshop(s,o,v)
 assert.match(html,/Targeted reroll · 450 Pien/)
 assert.match(html,/1 pick · 225 Pien · 2 picks · 450 Pien · 3 picks · 750 Pien/)
 assert.match(html,/data-do="gear:pickStat:crit"/)
 assert.match(html,/data-do="gear:targeted"/)
 // Panel-state flow: pick through gearInput, then fire the action.
 const v2={...gearState(),tab:'potential',selected:o.id}
 gearInput(g,v2,'pickStat','crit')
 gearInput(g,v2,'pickStat','crit')
 assert.deepEqual(v2.picks,['crit','crit'])
 const pienBefore=s.pien
 gearInput(g,v2,'targeted')
 assert.equal(v2.message,'Choose one complete set')
 assert.deepEqual(v2.picks,[]) // picks clear after a paid roll
 assert.deepEqual(o.pending.slice(0,2),['crit','crit']) // the guarantee leads; the last line is Adventure's own rng draw
 assert.equal(o.pending.length,3)
 assert.ok(pool(o).includes(o.pending[2]))
 assert.equal(s.pien,pienBefore-450) // 2 picks at Lv250 Unique
})
