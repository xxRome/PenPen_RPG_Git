import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {potentials,pool,slots,template,createGear,scrollQuote,operate,available,maxPoints,maxStars,referenceIncome,starPercent,starQuote,baseStats,starBonus,itemStats,findGear,quickSellProtected,enhanceAttackBonus,kitStats,potentialValueOf} from '../dist/js/progression/gear.js'
import {values} from '../dist/js/progression/progression.js'
import {workshop,gearState} from '../dist/js/ui/gear-panel.js'
import {STAR_FLAT_PER_STAR} from '../dist/js/progression/gear-numbers.js'
const clone=x=>JSON.parse(JSON.stringify(x))
const fresh=()=>{const g=new Adventure(null);g.ensureLevel(200);g.s.tuna=1e9;g.s.pien=100;return g}
const add=(g,slot=0,level=50,quality=0)=>createGear(g.s,template(slot,0,level,quality))
test('exact revised potential values and all four implemented slot pools',()=>{
  // v58.05 authorized 2027-01-02: POTENTIAL_VALUES gains tunaGain
  // [10,15,20,20] (the Bag's ladder, xxRome's ruling) for the new Top
  // line; the Top key set gains tunaGain + critDamage.
  const expected={attack:[3,5,7,9],hp:[4,6,9,12],mp:[4,6,9,12],defense:[4,6,9,12],evasion:[4,6,9,12],crit:[2,4,6,8],critDamage:[3,5,8,12],speed:[3,5,8,12],cdr:[2,4,6,8],hpRegen:[.25,.5,.75,1],mpRegen:[.25,.5,.75,1],tunaGain:[10,15,20,20]}
  assert.deepEqual(potentials,expected)
  assert.deepEqual(slots.slice(0,4),['Weapon','Top','Bottom','Hat'])
  const keys=[['attack','critDamage','speed'],['hp','mp','defense','hpRegen','mpRegen','critDamage','tunaGain'],['hp','mp','defense','evasion','crit','hpRegen','mpRegen'],['hp','defense','evasion','crit','cdr']]
  const g=fresh()
  for(let slot=0;slot<4;slot++)for(let t=0;t<4;t++){
    const o=add(g,slot)
    assert.deepEqual([...new Set(pool(o,t))].sort(),keys[slot].filter(k=>expected[k][t]).sort())
  }
})
test('all scroll strengths and grades consume one point, preserve price and amount and survive reload',()=>{
  const g=fresh(),s=g.s
  for(let strength=0;strength<3;strength++)for(let grade=0;grade<3;grade++){
    const o=add(g),q=scrollQuote(o,'attack',strength,grade)
    assert.deepEqual(q,{key:'attack',points:1,percent:[2,4,6][strength],bps:[200,400,600][strength],amount:enhanceAttackBonus(baseStats(o).attack,[200,400,600][strength]),cost:Math.round(referenceIncome(o.level)*(16/2.2)*(strength+1)/3*[.35,1,2.2][grade]/60),chance:[.3,.6,1][grade]}) // v38.33 (xxRome formula): the quoted Attack scroll gain is ceil with minimum +1, not round-once
    assert.ok(operate(s,'scroll',o.id,['attack',strength,grade],()=>0));assert.equal(o.spent,1);assert.equal(o.scrollBps.attack,q.bps)
    assert.equal(available(o),maxPoints(o)-1);assert.ok(quickSellProtected(s,o))
    const reloaded=new Adventure(clone(s));assert.deepEqual(findGear(reloaded.s,o.id),o)
  }
  const o=add(g);operate(s,'scroll',o.id,['attack',2,0],()=>.99);assert.equal(o.failed,1);operate(s,'recover',o.id);assert.equal(o.failed,0);assert.ok(quickSellProtected(s,o))
  for(let i=0;i<maxPoints(o);i++)assert.ok(operate(s,'scroll',o.id,['attack',2,2],()=>0))
  assert.equal(available(o),0);assert.equal(o.scrollBps.attack,600*maxPoints(o));assert.equal(operate(s,'scroll',o.id,['attack',2,2],()=>0),null)
  assert.ok(operate(s,'star',o.id,[],()=>0));assert.equal(o.stars,1)
  assert.deepEqual(findGear(new Adventure(clone(s)).s,o.id),o)
})
test('weapon and armor use cumulative rising percentage star bonuses and dynamic caps',()=>{
  const g=fresh()
  for(const level of [1,10,20,50,100,150,200,400,1000])for(let q=0;q<6;q++)for(let slot=0;slot<7;slot++){
    const o=add(g,slot,level,q),max=maxStars(o)
    assert.equal(max,3+Math.floor(level/12.5))
    for(let n=0;n<=max;n++)for(const [k,b] of Object.entries(baseStats(o)))assert.equal(starBonus(o,n)[k],enhanceAttackBonus(b,starPercent(n)*100)+n*STAR_FLAT_PER_STAR) // v41.00 (spec §7): the ceil/min-+1 enhancement floor now applies to EVERY stat, not just Attack (generalised from the v38.33 Attack-only rule); v56.06 (xxRome): stars ALSO add the flat +STAR_FLAT_PER_STAR per star on top of the % gain
  }
  const o=add(g);o.stars=2
  assert.match(workshop(g.s,o,{...gearState(),tab:'stars'}),/Gain on success · \+1% base stats/)
})
test('old hat lines, pending rolls, existing scrolls, stars and pity survive upgrade; new rolls use revised pool',()=>{
  const g=fresh(),o=add(g,3),w=add(g),s=g.s
  Object.assign(o,{potential:1,lines:['mp','mpRegen','defense'],pending:['mpRegen','mp','mp'],pity:2,spent:5,failed:1,bonus:{hp:45},stars:2,scrollTouched:true})
  Object.assign(w,{spent:3,bonus:{attack:27},stars:2,scrollTouched:true})
  const raw=clone(s);delete raw.enhancementVersion;delete raw.gearBalanceVersion
  const m=new Adventure(raw),hat=findGear(m.s,o.id),weapon=findGear(m.s,w.id)
  assert.equal(m.s.enhancementVersion,1);assert.equal(hat.spent,5);assert.equal(hat.failed,1);assert.equal(hat.stars,2);assert.deepEqual(hat.lines,o.lines);assert.deepEqual(hat.pending,o.pending);assert.deepEqual(weapon.scrollBps,{attack:800});assert.equal(weapon.stars,2)
  assert.deepEqual(itemStats(hat).lines,{mp:6,mpRegen:.5,defense:6})
  assert.match(workshop(m.s,hat,{...gearState(),tab:'potential'}),/Legacy line/)
  assert.ok(operate(m.s,'accept',hat.id));assert.deepEqual(hat.lines,o.pending)
  assert.deepEqual(findGear(new Adventure(clone(m.s)).s,hat.id),hat)
  for(const k of ['mp','mpRegen'])assert.ok(!pool(hat).includes(k))
  assert.ok(operate(m.s,'reroll',hat.id,[],()=>.999));assert.ok(hat.pending.every(k=>pool(hat).includes(k)))
  assert.ok(operate(m.s,'accept',hat.id));assert.ok(hat.lines.every(k=>pool(hat).includes(k)))
})
test('v58.05: Top tunaGain lines flow through kitStats into values().tunaGain',()=>{
  const g=fresh(),s=g.s
  // The Lv1 plastic bag supplies the flat tunaGain base (2) that the
  // percent lines multiply — the same stat() path every % line uses.
  const bag=add(g,7,1,0);assert.ok(operate(s,'equip',bag.id))
  assert.equal(values(s).tunaGain,2)
  const top=add(g,1,50,0)
  top.potential=3;top.lines=['tunaGain','tunaGain','tunaGain']
  assert.equal(potentialValueOf(top,'tunaGain'),20) // Legendary, the Bag's ladder
  assert.ok(operate(s,'equip',top.id))
  assert.equal(kitStats(s).lines.tunaGain,60) // 3 x 20 from the Top alone (bag has no lines)
  assert.equal(values(s).tunaGain,Math.round(2*(1+60/100))) // 3 — the Top lines raised it from 2
  // And the lines survive a reload (tunaGain is in the Top pool now,
  // so restoreGear's valid() accepts them as ordinary lines).
  const reloaded=new Adventure(clone(s)),kept=findGear(reloaded.s,top.id)
  assert.deepEqual(kept.lines,['tunaGain','tunaGain','tunaGain'])
  assert.equal(values(reloaded.s).tunaGain,3)
})
test('v58.05: Belt cdr lines hit values().cdr under the 50 cap; Belt attack lines sum as Attack %',()=>{
  const g=fresh(),s=g.s
  const belt=add(g,6,50,0)
  belt.potential=3;belt.lines=['cdr','cdr','cdr']
  assert.ok(operate(s,'equip',belt.id))
  assert.equal(kitStats(s).lines.cdr,24) // 3 x 8
  assert.equal(values(s).cdr,24)
  belt.lines=['attack','attack','attack']
  assert.equal(kitStats(s).lines.attack,27) // 3 x 9 — sums into the Attack % total like every slot
  const beltOnly=add(g,6,50,0);beltOnly.potential=0
  assert.equal(pool(beltOnly,0).filter(k=>k==='cdr').length,20) // Rare pool carries the full weight
  assert.equal(pool(beltOnly,0).filter(k=>k==='attack').length,15)
})
