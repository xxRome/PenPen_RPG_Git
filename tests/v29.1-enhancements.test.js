import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {potentials,pool,slots,template,createGear,scrollQuote,operate,available,maxPoints,maxStars,baseStats,starBonus,itemStats,findGear,quickSellProtected} from '../dist/js/progression/gear.js'
import {workshop,gearState} from '../dist/js/ui/gear-panel.js'
const clone=x=>JSON.parse(JSON.stringify(x))
const fresh=()=>{const g=new Adventure(null);g.ensureLevel(200);g.s.tuna=1e9;g.s.pien=100;return g}
const add=(g,slot=0,level=50,quality=0)=>createGear(g.s,template(slot,0,level,quality))
test('exact revised potential values and all four implemented slot pools',()=>{
  const expected={attack:[3,6,9,12],hp:[4,7,10,15],mp:[4,7,10,15],defense:[4,7,10,15],evasion:[4,7,10,15],crit:[3,6,9,12],critDamage:[0,0,9,15],speed:[3,5,10,20],cdr:[3,6,9,12],hpRegen:[0,5,10,20],mpRegen:[0,5,10,20]}
  assert.deepEqual(potentials,expected)
  assert.deepEqual(slots,['Weapon','Top','Bottom','Hat'])
  const keys=[['attack','critDamage','speed'],['hp','mp','defense','hpRegen','mpRegen'],['hp','mp','defense','evasion','crit','hpRegen','mpRegen'],['hp','defense','evasion','crit','cdr']]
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
    assert.deepEqual(q,{key:'attack',points:1,amount:[2,5,9][strength]*3,cost:[40,100,180][strength]*3*[1,4,16][grade],chance:[.3,.6,1][grade]})
    assert.ok(operate(s,'scroll',o.id,['attack',strength,grade],()=>0));assert.equal(o.spent,1);assert.equal(o.bonus.attack,q.amount)
    assert.equal(available(o),maxPoints(o)-1);assert.ok(quickSellProtected(s,o))
    const reloaded=new Adventure(clone(s));assert.deepEqual(findGear(reloaded.s,o.id),o)
  }
  const o=add(g);operate(s,'scroll',o.id,['attack',2,0],()=>.99);assert.equal(o.failed,1);operate(s,'recover',o.id);assert.equal(o.failed,0);assert.ok(quickSellProtected(s,o))
  for(let i=0;i<maxPoints(o);i++)assert.ok(operate(s,'scroll',o.id,['attack',2,2],()=>0))
  assert.equal(available(o),0);assert.equal(o.bonus.attack,9*3*maxPoints(o));assert.equal(operate(s,'scroll',o.id,['attack',2,2],()=>0),null)
  assert.ok(operate(s,'star',o.id,[],()=>0));assert.equal(o.stars,1)
  assert.deepEqual(findGear(new Adventure(clone(s)).s,o.id),o)
})
test('weapon marginal star bonus strictly rises across levels and rarities; armor unchanged',()=>{
  const g=fresh()
  for(const level of [1,10,20,50,100,150,200])for(let q=0;q<6;q++){
    const o=add(g,0,level,q),b=baseStats(o).attack,first=Math.max(1,Math.ceil(b*.02))
    assert.equal(starBonus(o,0).attack,0)
    for(let n=1;n<=maxStars(o);n++){
      const bonus=starBonus(o,n).attack
      assert.equal(bonus-starBonus(o,n-1).attack,first+n-1)
      assert.ok(bonus>=Math.max(n,Math.ceil(b*n*.02)))
    }
    for(let slot=1;slot<4;slot++){
      const a=add(g,slot,level,q),n=maxStars(a)
      for(const [k,b] of Object.entries(baseStats(a)))assert.equal(starBonus(a,n)[k],Math.max(n,Math.ceil(b*n*.02)))
    }
  }
  const o=add(g);o.stars=2
  assert.match(workshop(g.s,o,{...gearState(),tab:'stars'}),/Gain on success · Attack \+3/)
})
test('old hat lines, pending rolls, existing scrolls, stars and pity survive upgrade; new rolls use revised pool',()=>{
  const g=fresh(),o=add(g,3),w=add(g),s=g.s
  Object.assign(o,{potential:1,lines:['mp','mpRegen','defense'],pending:['mpRegen','mp','mp'],pity:2,spent:5,failed:1,bonus:{hp:45},stars:2,scrollTouched:true})
  Object.assign(w,{spent:3,bonus:{attack:27},stars:2,scrollTouched:true})
  const raw=clone(s);delete raw.enhancementVersion
  const m=new Adventure(raw),hat=findGear(m.s,o.id),weapon=findGear(m.s,w.id)
  assert.equal(m.s.enhancementVersion,1);assert.deepEqual(hat,o);assert.deepEqual(weapon,w)
  assert.deepEqual(itemStats(hat).lines,{mp:7,mpRegen:5,defense:7})
  assert.match(workshop(m.s,hat,{...gearState(),tab:'potential'}),/Legacy line/)
  assert.ok(operate(m.s,'accept',hat.id));assert.deepEqual(hat.lines,o.pending)
  assert.deepEqual(findGear(new Adventure(clone(m.s)).s,hat.id),hat)
  for(const k of ['mp','mpRegen'])assert.ok(!pool(hat).includes(k))
  assert.ok(operate(m.s,'reroll',hat.id,[],()=>.999));assert.ok(hat.pending.every(k=>pool(hat).includes(k)))
  assert.ok(operate(m.s,'accept',hat.id));assert.ok(hat.lines.every(k=>pool(hat).includes(k)))
})
