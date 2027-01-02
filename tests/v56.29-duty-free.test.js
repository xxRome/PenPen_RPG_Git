import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Adventure} from '../dist/js/core/game.js'
import {stages,dice} from '../dist/js/core/data.js'
import {restore,values} from '../dist/js/progression/progression.js'
import {catalogue,items,supplySellPrice} from '../dist/js/progression/supplies.js'
import {stepRegeneration} from '../dist/js/progression/regeneration.js'
import {tickAirportBuffs,DUTY_FREE_BUFF_SECONDS} from '../dist/js/world/t3.js'
import {PEN_ID,HND_ID,ICN_ID} from '../dist/js/world/airports.js'
import {T3_ID} from '../dist/js/world/t3.js'
import {storefrontPhrase} from '../dist/js/ui/storefront-hint.js'

// v56.29 (xxRome, Duty Free amendment to the airport shop
// cleanup): the five-store standing lineup returns — Duty Free
// (a NEW alcohol-only shop, vendor 'dutyfree') · Food · Drinks ·
// Heritage · Souvenir at every intl airport; Tiger Beer / Soju /
// Sake are bag consumables granting 300s buffs; Soju/Sake keep
// their v56.27 ids and become buff items; KR/JP drinks reshuffle
// (Mango Bingsu / Melon Soda in, Sikhye / Ceremonial Matcha to
// 90%); HND Sweets -> Japanese Heritage, ICN Traditional Craft ->
// Korean Heritage; the approved v2 Haneda panorama is installed.

const fresh=()=>new Adventure(null,()=>{},dice(43))
function atVendor(vendor,tuna=1000000,level=560){
  const g=new Adventure(null,()=>{},dice(43))
  if(vendor)Object.defineProperty(g,'vendor',{value:vendor,configurable:true})
  g.s.tuna=tuna;g.s.level=level
  return g
}

test('v56.29: standing lineup — five stores at every intl airport, Heritage renames, T3 exceptions stand',()=>{
  const want={
    [PEN_ID]:[['pen-nasikandar','Nasi Kandar PenPen'],['dutyfree','Duty Free PenPen'],['pen-cendol','Cendol PenPen'],['craft','Heritage PenPen']],
    [HND_ID]:[['hnd-sushi','Sushi PenPen'],['dutyfree','Duty Free PenPen'],['hnd-tea','Tea House PenPen'],['craft','Japanese Heritage PenPen']],
    [ICN_ID]:[['dutyfree','Duty Free PenPen'],['icn-kfood','K-Food PenPen'],['craft','Korean Heritage PenPen'],['icn-bingsu','Bingsu Cafe PenPen']]
  }
  for(const id of [PEN_ID,HND_ID,ICN_ID]){
    const z=stages[id],shops=z.nodes.filter(n=>n.shop)
    assert.deepEqual(shops.map(n=>[n.shop,n.name]),want[id],id)
    assert.ok(!shops.some(n=>n.shop==='dfs'),id+': the old DFS reseller must not return')
    for(const n of z.nodes)assert.ok(storefrontPhrase(n),id+' '+(n.shop||n.service))
    // the craft vendor is untouched by the renames
    assert.equal(shops.find(n=>n.shop==='craft').x,{[PEN_ID]:5425,[HND_ID]:5365,[ICN_ID]:4780}[id],id)
  }
  // Duty Free placement + art: PEN/ICN restore their retired
  // sprites at their pre-v56.27 spots; HND stands at the old
  // Ramen bay in the DFS PenPen's art.
  const pen=stages[PEN_ID].nodes.find(n=>n.shop==='dutyfree')
  assert.deepEqual([pen.x,pen.art],[4225,'pen-pen-dutyfree'])
  const icn=stages[ICN_ID].nodes.find(n=>n.shop==='dutyfree')
  assert.deepEqual([icn.x,icn.art],[3645,'pen-icn-dutyfree'])
  const hnd=stages[HND_ID].nodes.find(n=>n.shop==='dutyfree')
  assert.deepEqual([hnd.x,hnd.art],[4270,'pen-dfs'])
  const hndCraft=stages[HND_ID].nodes.find(n=>n.shop==='craft')
  assert.equal(hndCraft.art,'pen-hnd-heritage')
  for(const art of ['pen-pen-dutyfree','pen-icn-dutyfree','pen-hnd-heritage'])
    assert.ok(existsSync(new URL('../dist/assets/airport/'+art+'.webp',import.meta.url)),art)
  assert.ok(!existsSync(new URL('../dist/assets/airport/pen-hnd-sweets.webp',import.meta.url)),'Sweets sprite retired')
  // T3 keeps xxRome's exceptions: DFS = Duty Free, Kopi = Drinks,
  // Bags in the Souvenir slot, no Heritage, no Food store, and no
  // new 'dutyfree' vendor.
  const t3=stages[T3_ID]
  assert.ok(!t3.nodes.some(n=>n.shop==='dutyfree'||n.shop==='craft'))
  assert.ok(t3.nodes.some(n=>n.shop==='dfs')&&t3.nodes.some(n=>n.shop==='bags'))
})

test('v56.29: Haneda panorama is the approved duty-free v2 file, byte for byte',()=>{
  const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
  const installed=new URL('../dist/assets/maps/panoramas/haneda-airport-panorama.webp',import.meta.url)
  const approved=new URL('../../duty-free-hnd/haneda-airport-dutyfree-v2.webp',import.meta.url)
  assert.equal(hash(installed),hash(approved))
})

test('v56.29: Duty Free catalogue — exactly Tiger Beer / Soju / Sake at the ruled prices',()=>{
  const df=catalogue.filter(i=>i.shop==='dutyfree')
  // v58.01 authorized 2027-01-02: Moutai (a61, 50,000) joins this same shared list as its fourth item — pinned in v58.01-moutai.test.js; this v56.29 pin keeps the original three at their ruled prices.
  assert.deepEqual(df.filter(i=>i.id!=='a61').map(i=>[i.name,i.price,i.buff,i.level]),[
    ['Tiger Beer',10000,'beer',200],['Soju',15000,'soju',200],['Sake',30000,'sake',200]])
  for(const i of df){
    assert.equal(i.resource,'mp',i.id+' slots like an MP pot (Ctrl / E)')
    assert.equal(i.pct,undefined,i.id+' is not an MP restore any more')
    assert.ok(existsSync(new URL('../dist/assets/icons/consumables/'+i.pic+'.webp',import.meta.url)),i.pic)
  }
  // Soju and Sake keep their v56.27 ids and icons — only the
  // effect changed, so existing stock becomes the buff version.
  assert.equal(items.a44.name,'Soju');assert.equal(items.a44.pic,'soju')
  assert.equal(items.a45.name,'Sake');assert.equal(items.a45.pic,'sake')
  // sell-back: the spec is silent, so the shared v56.24 rate
  // applies — 35% of catalogue, like every other supply.
  assert.equal(supplySellPrice(items.a48),3500)
  assert.equal(supplySellPrice(items.a44),5250)
  assert.equal(supplySellPrice(items.a45),10500)
})

test('v56.29: Duty Free buys at the ruled prices, only at the dutyfree vendor',()=>{
  const df=atVendor('dutyfree')
  assert.equal(df.price('a48'),10000);assert.equal(df.price('a44'),15000);assert.equal(df.price('a45'),30000)
  assert.ok(df.buy('a48',1));assert.ok(df.buy('a44',2));assert.ok(df.buy('a45',1))
  assert.equal(df.s.tuna,1000000-10000-30000-30000)
  assert.deepEqual([df.s.stock.a48,df.s.stock.a44,df.s.stock.a45],[1,2,1])
  // not the old DFS reseller: T3's DFS does not stock them, and
  // no kitchen or drinks menu sells them any more
  assert.equal(atVendor('dfs').buy('a48',1),false)
  assert.equal(atVendor('kitchen-kr').buy('a44',1),false)
  assert.equal(atVendor('icn-bingsu').buy('a44',1),false)
  assert.equal(atVendor('hnd-tea').buy('a45',1),false)
  // the level gate is the proposal's Lv200
  assert.equal(atVendor('dutyfree',1000000,199).buy('a48',1),false)
})

test('v56.29: KR/JP drinks reshuffle — new 60% drinks in, Sikhye/Matcha to 90%, ladders unchanged',()=>{
  assert.deepEqual(catalogue.filter(i=>i.kitchen==='kr'&&i.resource==='mp').map(i=>[i.name,i.pct,i.price]),
    [['Banana Milk',30,300],['Mango Bingsu',60,600],['Sikhye',90,900]])
  assert.deepEqual(catalogue.filter(i=>i.kitchen==='jp'&&i.resource==='mp').map(i=>[i.name,i.pct,i.price]),
    [['Sencha',30,300],['Melon Soda',60,600],['Ceremonial Matcha',90,900]])
  for(const pic of ['mango-bingsu','melon-soda','tiger-beer'])
    assert.ok(existsSync(new URL('../dist/assets/icons/consumables/'+pic+'.webp',import.meta.url)),pic)
  // kitchen at base, airport at 1.5x — the v56.27 rule, unchanged
  const kr=atVendor('kitchen-kr');assert.equal(kr.price('a46'),600);assert.equal(kr.price('a43'),900)
  const bingsu=atVendor('icn-bingsu');assert.equal(bingsu.price('a46'),900);assert.equal(bingsu.price('a43'),1350)
  assert.ok(bingsu.buy('a46',1));assert.equal(bingsu.s.stock.a46,1)
  const jp=atVendor('kitchen-jp');assert.equal(jp.price('a47'),600);assert.equal(jp.price('a18'),900)
  const tea=atVendor('hnd-tea');assert.equal(tea.price('a47'),900);assert.equal(tea.price('a18'),1350)
})

test('v56.29: drinking a Duty Free item starts its 300s buff; re-drinking refreshes, never stacks',()=>{
  const g=fresh();g.ensureLevel(250)
  g.s.stock.a44=2;g.s.stock.a45=1;g.s.stock.a48=1
  const crit0=values(g.s).crit,cdr0=values(g.s).cdr
  assert.equal(g.use('a44'),true)
  assert.equal(g.s.stock.a44,1)
  assert.equal(g.s.airportBuffs.soju,DUTY_FREE_BUFF_SECONDS)
  assert.equal(values(g.s).crit,crit0+15) // Soju +15pp in the stat totals
  assert.equal(g.use('a45'),true)
  assert.equal(values(g.s).cdr,cdr0+10) // Sake +10pp, both buffs run together
  assert.equal(values(g.s).crit,crit0+15)
  // timers tick down on the airport clock; a re-drink refreshes
  tickAirportBuffs(g.s,120)
  assert.equal(g.s.airportBuffs.soju,180)
  assert.equal(g.use('a44'),true)
  assert.equal(g.s.airportBuffs.soju,DUTY_FREE_BUFF_SECONDS)
  assert.equal(values(g.s).crit,crit0+15) // refreshed, NOT stacked to +30
  assert.equal(g.s.stock.a44,0)
  assert.equal(g.use('a44'),false) // out of stock: refused cleanly
  // a buff drink is usable at full MP — no restore gate
  g.s.mp=g.maxMP
  assert.equal(g.use('a48'),true)
  assert.equal(g.s.airportBuffs.beer,DUTY_FREE_BUFF_SECONDS)
})

test('v56.29: buff drinks assign to the MP supply slots and fire from the slot key path',()=>{
  const g=fresh();g.ensureLevel(250)
  g.s.stock.a48=1
  assert.equal(g.assign(1,'a48'),true) // Ctrl slot (an MP slot)
  assert.equal(g.assign(3,'a48'),true) // E slot swaps it over
  assert.equal(g.s.slots[3],'a48')
  assert.equal(g.assign(0,'a48'),false) // HP slots refuse, like any MP item
  assert.equal(g.tonic(3),true)
  assert.equal(g.s.airportBuffs.beer,DUTY_FREE_BUFF_SECONDS)
  assert.equal(g.s.stock.a48,0)
})

test('v56.29: Tiger Beer regenerates +40% of max HP every 3 seconds while the buff runs',()=>{
  const g=fresh();g.ensureLevel(250)
  g.stats={...g.stats,hpRegen:0,mpRegen:0} // isolate the Tiger rate from passive regen
  g.s.airportBuffs.beer=DUTY_FREE_BUFF_SECONDS
  g.s.hp=1
  const before=g.s.hp
  stepRegeneration(g,3)
  assert.equal(g.s.hp-before,Math.floor(g.maxHP*.4))
  // and nothing without the buff
  const h=fresh();h.ensureLevel(250)
  h.stats={...h.stats,hpRegen:0,mpRegen:0}
  h.s.hp=1;stepRegeneration(h,3)
  assert.equal(h.s.hp,1)
})

test('v56.29: a pre-existing save keeps its Soju/Sake stock — the same stacks, now buff items',()=>{
  const s=fresh().s
  s.stock={...s.stock,a44:3,a45:2,a48:0}
  s.airportBuffs={matcha:5,soju:123}
  restore(s)
  assert.equal(s.stock.a44,3);assert.equal(s.stock.a45,2)
  assert.equal(items.a44.buff,'soju');assert.equal(items.a45.buff,'sake')
  assert.deepEqual(Object.keys(s.stock).sort(),catalogue.map(i=>i.id).sort())
  // the buff timers sanitise with the rest of airportBuffs
  assert.equal(s.airportBuffs.soju,123);assert.equal(s.airportBuffs.beer,0);assert.equal(s.airportBuffs.sake,0)
  const legacy=fresh().s;delete legacy.airportBuffs;restore(legacy)
  assert.deepEqual(legacy.airportBuffs,{matcha:0,latte:0,well:0,beer:0,soju:0,sake:0,moutai:0}) // v58.01 authorized 2027-01-02: + moutai key (0 for legacy saves)
})
