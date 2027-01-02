import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {restore} from '../dist/js/progression/progression.js'
import {catalogue,items,supplySellPrice} from '../dist/js/progression/supplies.js'
import {tickAirportBuffs,DUTY_FREE_BUFF_SECONDS,DUTY_FREE_BASE_DAMAGE_PCT,dutyFreeBaseDamagePct} from '../dist/js/world/t3.js'

// v58.01 (xxRome, gate chat 2027-01-02): "For the duty free drink
// for pvg, keep it as moutai, added on to each country's alcoholic
// drink. Buff shall be: base damage +5%." + "Basically, every
// single duty free store shall sell the exact same things."
// Moutai is therefore a FOURTH item in the ONE shared 'dutyfree'
// catalogue (a61, 50,000 Tuna, Lv200, MP-slot bag drink) — not a
// PVG-only item — and its 300s buff adds +5% to baseDamage's %
// layer while airportBuffs.moutai runs.

const fresh=()=>new Adventure(null,()=>{},dice(43))
function atVendor(vendor,tuna=1000000,level=560){
  const g=new Adventure(null,()=>{},dice(43))
  if(vendor)Object.defineProperty(g,'vendor',{value:vendor,configurable:true})
  g.s.tuna=tuna;g.s.level=level
  return g
}

test('v58.01: Moutai is the fourth item of the one shared Duty Free catalogue',()=>{
  const df=catalogue.filter(i=>i.shop==='dutyfree')
  assert.deepEqual(df.map(i=>[i.id,i.name,i.price,i.buff,i.level]),[
    ['a48','Tiger Beer',10000,'beer',200],['a44','Soju',15000,'soju',200],
    ['a45','Sake',30000,'sake',200],['a61','Moutai',50000,'moutai',200]])
  const m=items.a61
  assert.equal(m.resource,'mp');assert.equal(m.pic,'moutai');assert.equal(m.pct,undefined)
  assert.equal(m.buffLabel,'Base Damage +5% · 5 min')
  assert.ok(existsSync(new URL('../dist/assets/icons/consumables/moutai.webp',import.meta.url)),'moutai icon installed')
  assert.equal(supplySellPrice(m),17500) // shared 35% sell-back
  // sold at the dutyfree vendor at the ruled price — the same list
  // every airport's Duty Free PenPen reads — and nowhere else
  const dfShop=atVendor('dutyfree')
  assert.equal(dfShop.price('a61'),50000)
  assert.ok(dfShop.buy('a61',1));assert.equal(dfShop.s.stock.a61,1)
  assert.equal(atVendor('dfs').buy('a61',1),false)
  assert.equal(atVendor('pvg-baijiu').buy('a61',1),false) // not a PVG drinks-menu item
  assert.equal(atVendor('dutyfree',1000000,199).buy('a61',1),false) // Lv200 gate
})

test('v58.01: drinking Moutai sets airportBuffs.moutai=300 and baseDamage rises by exactly 5% until expiry',()=>{
  const g=fresh();g.ensureLevel(250)
  g.s.stock.a61=2
  const base=g.baseDamage
  assert.equal(dutyFreeBaseDamagePct(g.s),0)
  assert.equal(g.use('a61'),true)
  assert.equal(g.s.stock.a61,1)
  assert.equal(g.s.airportBuffs.moutai,DUTY_FREE_BUFF_SECONDS)
  assert.equal(DUTY_FREE_BASE_DAMAGE_PCT,5)
  assert.equal(dutyFreeBaseDamagePct(g.s),5)
  const boosted=g.baseDamage
  assert.ok(Math.abs(boosted/base-1.05)<1e-9,'baseDamage x1.05 while the buff runs: '+base+' -> '+boosted)
  // refresh, never stack: a second drink restores 300s, still +5%
  tickAirportBuffs(g.s,120)
  assert.equal(g.s.airportBuffs.moutai,180)
  assert.equal(g.use('a61'),true)
  assert.equal(g.s.airportBuffs.moutai,DUTY_FREE_BUFF_SECONDS)
  assert.ok(Math.abs(g.baseDamage/base-1.05)<1e-9,'refreshed, not stacked to +10%')
  // expiry returns baseDamage to the unbuffed value
  tickAirportBuffs(g.s,DUTY_FREE_BUFF_SECONDS)
  assert.equal(g.s.airportBuffs.moutai,0)
  assert.ok(Math.abs(g.baseDamage-base)<1e-9,'back to base after expiry')
  // usable at full MP (buff drink, no restore gate), like the others
  const h=fresh();h.ensureLevel(250);h.s.stock.a61=1;h.s.mp=h.maxMP
  assert.equal(h.use('a61'),true)
})

test('v58.01: the moutai timer sanitises on restore; legacy saves gain it at 0',()=>{
  const s=fresh().s
  s.airportBuffs={moutai:222}
  restore(s)
  assert.equal(s.airportBuffs.moutai,222)
  const legacy=fresh().s;delete legacy.airportBuffs;restore(legacy)
  assert.equal(legacy.airportBuffs.moutai,0)
})
