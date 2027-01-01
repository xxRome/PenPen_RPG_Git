import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {values} from '../dist/js/progression/progression.js'
import {template,createGear,baseStats,operate,starPercent,maxStars,maxPoints,available,starQuote,scrollQuote,scrollKeys,itemStats,statBreakdown,referenceIncome,price,potentialCost,maxPotential,findGear,quickSellProtected,enhanceAttackBonus} from '../dist/js/progression/gear.js'
import {rollQuality,lootTables} from '../dist/js/progression/loot.js'
import {STAR_FLAT_PER_STAR} from '../dist/js/progression/gear-numbers.js'
import {workshop,gearState} from '../dist/js/ui/gear-panel.js'
const fresh=level=>{const g=new Adventure(null);g.ensureLevel(level);g.s.tuna=1e9;g.s.pien=1000;return g}
const clone=structuredClone
const add=(s,slot,level,quality=0)=>createGear(s,template(slot,null,level,quality))
test('star boundaries, exact cumulative rewards, cap beyond level 1000, and fixed 2% odds',()=>{
 const expected=[[1,1,1],[3,1,1],[4,.8,2],[5,.8,2],[6,.6,3],[10,.6,3],[11,.4,4],[15,.4,4],[16,.2,5],[20,.2,5],[21,.1,6],[25,.1,6],[26,.05,8],[30,.05,8],[31,.02,10],[83,.02,10],[10000,.02,10]]
 for(const [n,chance,percent] of expected){const q=starQuote({level:1000,stars:n-1});assert.equal(q.chance,chance);assert.equal(q.percent,percent);assert.equal(starPercent(n)-starPercent(n-1),percent)}
 for(const [n,b] of [[0,0],[3,3],[5,7],[10,22],[15,42],[20,67],[25,97],[30,137],[31,147],[35,187],[83,667]])assert.equal(starPercent(n),b)
 for(const [level,n] of [[1,3],[150,15],[200,19],[337,29],[338,30],[349,30],[350,31],[400,35],[1000,83],[10000,803]])assert.equal(maxStars({level}),n)
})
test('star failure at 31 consumes only Tuna, Potential pity untouched, v56.36 hard pity guarantees the 50th attempt at 2%, rolled success below 2% still lands, cap enforced and survives save',()=>{
 const {s}=fresh(400),o=add(s,0,400);o.spent=maxPoints(o);o.scrollTouched=true;o.scrollBps={attack:600*o.spent};o.stars=30
 const cost=starQuote(o).cost,prior=s.tuna
 // v56.36 pin move (by design): this test previously pinned "no pity" with
 // 100 straight failures at 2%. The 2% threshold is now 50 — 49 rolled
 // failures show rising star pity, and the 50th attempt succeeds WITHOUT
 // rolling (rng .02 would fail the roll). o.pity (Potential) never moves.
 for(let i=1;i<50;i++)assert.match(operate(s,'star',o.id,[],()=>.02).message,new RegExp('Failed · All stars retained · Pity '+i+' of 50'))
 assert.equal(o.stars,30);assert.equal(o.starPity,49);assert.equal(s.tuna,prior-49*cost);assert.equal(o.pity,0)
 assert.match(operate(s,'star',o.id,[],()=>.02).message,/Success · 31 stars · Pity guarantee/)
 assert.equal(o.stars,31);assert.equal(o.starPity,0);assert.equal(s.tuna,prior-50*cost);assert.equal(o.pity,0)
 assert.match(operate(s,'star',o.id,[],()=>.01999).message,/Success/);assert.equal(o.stars,32);assert.equal(o.starPity,0)
 assert.match(workshop(s,o,{...gearState(),tab:'stars'}),/2% success/)
 while(o.stars<maxStars(o))assert.ok(operate(s,'star',o.id,[],()=>0))
 const wallet=s.tuna;assert.equal(operate(s,'star',o.id,[],()=>0),null);assert.equal(s.tuna,wallet)
 assert.deepEqual(findGear(new Adventure(clone(s)).s,o.id),o)
})
test('scroll strength stores exact percentages; since v41.00 every stat uses ceil/min-+1 per component (was Attack-only in v38.33, combined round-once for other stats)',()=>{
 const {s}=fresh(150)
 for(let slot=0;slot<7;slot++)for(const level of [1,30,150]){
  const o=add(s,slot,level,2),base=baseStats(o),key=scrollKeys(o)[0]
  assert.equal(scrollQuote(o,'notAStat',0,0),null);assert.deepEqual(scrollKeys(o),Object.keys(base))
  for(let i=0;i<maxPoints(o);i++)assert.ok(operate(s,'scroll',o.id,[key,2,2],()=>0))
  assert.equal(o.scrollBps[key],600*maxPoints(o));assert.equal(available(o),0)
  assert.equal(operate(s,'scroll',o.id,[key,2,2],()=>0),null)
  while(o.stars<maxStars(o))assert.ok(operate(s,'star',o.id,[],()=>0))
  for(const [k,b] of Object.entries(base))assert.equal(itemStats(o).flat[k],b+enhanceAttackBonus(b,o.scrollBps[k]||0)+enhanceAttackBonus(b,100*starPercent(o.stars))+o.stars*STAR_FLAT_PER_STAR) // v41.00 (spec §7): scroll/star components are each ceil/min-+1 for EVERY stat (the v38.33 Attack-only rule generalised; the old combined round-once for other stats is retired); v56.06 (xxRome): the star component also carries the flat +STAR_FLAT_PER_STAR per star (scrolls unchanged)
  for(const r of statBreakdown(o))assert.equal(r.total,r.base+r.scrolled+r.starred)
 }
})
test('new Potential caps, paid tier/reroll, failure guarantee, pending acceptance and percentage regeneration',()=>{
 const {s}=fresh(150)
 for(const [level,cap] of [[1,0],[29,0],[30,1],[59,1],[60,2],[99,2],[100,3],[150,3]]){
  const o=add(s,6,level);assert.equal(maxPotential(o),cap)
  assert.ok(operate(s,'reveal',o.id,[],()=>0))
  for(let i=0;i<cap;i++){let prior=s.pien;assert.ok(operate(s,'tier',o.id,[],()=>0));assert.equal(s.pien,prior-[2,3,5][i])}
  assert.equal(operate(s,'tier',o.id,[],()=>0),null)
  let prior=s.pien;assert.ok(operate(s,'reroll',o.id,[],()=>.5));assert.equal(s.pien,prior-potentialCost(o,'reroll'));assert.ok(operate(s,'accept',o.id))
 }
 const belt=add(s,6,150);belt.potential=3;belt.lines=['hpRegen','hpRegen','mpRegen'];s.profiles[0].kit[6]=belt.id
 const v=values(s);assert.equal(v.hpRegen,v.hp*.02);assert.equal(v.mpRegen,v.mp*.01)
 const w=add(s,0,150);operate(s,'reveal',w.id,[],()=>0)
 for(let i=0;i<3;i++){operate(s,'tier',w.id,[],()=>.99);assert.equal(w.potential,0)}
 operate(s,'tier',w.id,[],()=>.99);assert.equal(w.potential,1)
 s.pien=0;assert.equal(operate(s,'reroll',w.id,[],()=>0),null)
})
test('rarity thresholds and distribution; equipment drop chance unchanged; income and prices nondecreasing',()=>{
 assert.deepEqual(Object.values(lootTables).map(t=>t.chance),[.04,.18,1])
 for(const [kind,expected] of [['regular',[70,25,4,1,0,0]],['elite',[20,45,25,8,2,0]],['boss',[0,0,45,35,15,5]]]){
  const counts=Array(6).fill(0);for(let i=0;i<10000;i++)counts[rollQuality(kind,150,()=>(i+.5)/10000)]++
  assert.deepEqual(counts,expected.map(x=>x*100))
  for(const level of [1,59,60,99,100])for(let i=0;i<100;i++){const q=rollQuality(kind,level,()=>(i+.5)/100);assert.ok(q<=(level<60?3:level<100?4:5))}
 }
 let old=0;for(let level=1;level<=1000;level++){const income=referenceIncome(level);assert.ok(income>=old);old=income;assert.equal(price({level,slot:0,quality:0}),Math.round(income*.35))}
})
test('v32.3 save migration retains paid counts, legacy above-cap stars and tier, redirects obsolete scroll stats and stays idempotent',()=>{
 const {s}=fresh(150);delete s.gearBalanceVersion
 const w=add(s,0,150),a=add(s,4,150),low=add(s,0,1)
 Object.assign(w,{spent:19,failed:0,stars:17,bonus:{attack:19*9*8},potential:3,lines:['attack','attack','speed'],pity:0})
 Object.assign(a,{spent:5,failed:2,stars:1,bonus:{hp:5*9*5*8},scrollTouched:true})
 Object.assign(low,{potential:3,lines:['attack','speed','critDamage'],pending:['speed','speed','speed']})
 const savedIds=s.gear.map(o=>o.id),wallet=[s.tuna,s.pien]
 const m=new Adventure(clone(s)).s,weapon=findGear(m,w.id),gloves=findGear(m,a.id),legacy=findGear(m,low.id)
 assert.deepEqual(m.gear.map(o=>o.id),savedIds);assert.deepEqual([m.tuna,m.pien],wallet)
 assert.equal(weapon.stars,17);assert.equal(weapon.spent,19);assert.equal(available(weapon),0);assert.deepEqual(weapon.scrollBps,{attack:11400});assert.equal(operate(m,'star',weapon.id,[],()=>0),null)
 assert.deepEqual(gloves.scrollBps,{defense:3000});assert.equal(gloves.failed,2);assert.ok(quickSellProtected(m,gloves))
 assert.equal(legacy.potential,3);assert.deepEqual(legacy.pending,low.pending);assert.ok(operate(m,'accept',legacy.id));assert.ok(operate(m,'reroll',legacy.id,[],()=>0))
 assert.deepEqual(new Adventure(clone(m)).s.gear,m.gear)
})
