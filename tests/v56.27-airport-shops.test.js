import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {stages,dice} from '../dist/js/core/data.js'
import {blankStop} from '../dist/js/world/journey.js'
import {restore,values,attackBreakdown} from '../dist/js/progression/progression.js'
import {catalogue,items} from '../dist/js/progression/supplies.js'
import {craftShop,sellsGear,operate,BAG_SLOT} from '../dist/js/progression/gear.js'
import {AIRPORT_SOUVENIRS,AIRPORT_SOUVENIR_ATTACK,airportSouvenir} from '../dist/js/progression/dungeon-numbers.js'
import {airportSouvenirCount,airportSouvenirAttack,souvenirAttackTotal,signatureAttack} from '../dist/js/progression/dungeons.js'
import {PEN_ID,HND_ID,ICN_ID} from '../dist/js/world/airports.js'
import {T3_ID} from '../dist/js/world/t3.js'
import {storefrontPhrase} from '../dist/js/ui/storefront-hint.js'

// v56.27 (xxRome, airport shop cleanup): 4-shop airport lineup,
// the 6-item Local Kitchen standard at locked prices with the 1.5x
// airport markup, airport souvenirs in the Souvenir Attack total,
// Craft PenPens stocking Lv300 gear, the SG catalogue standard and
// the 8 removed SG drinks vanishing from saves.

const fresh=()=>new Adventure(null,()=>{},dice(43))
function saveAt(id,level,extra={}){
  const s=fresh().s
  return Object.assign(s,blankStop(),{stage:id,level,xp:0,x:1000,y:0,finished:true,returned:true,...extra})
}
const at=(g,x,y=0)=>{g.player.x=x;g.player.y=y;g.player.grounded=true;g.player.action=null;g.player.motion=null;return g}
function atVendor(vendor,tuna=100000,level=560){
  const g=new Adventure(null)
  if(vendor)Object.defineProperty(g,'vendor',{value:vendor,configurable:true})
  g.s.tuna=tuna;g.s.level=level
  return g
}

test('v56.27: SG catalogue — flat starters, +5% ladders, 1% = 2 Tuna, unlocks unchanged',()=>{
  assert.equal(items.f0.flat,150);assert.equal(items.f0.price,10) // Kaya Toast
  assert.equal(items.d0.flat,150);assert.equal(items.d0.price,10);assert.equal(items.d0.resource,'mp') // Teh O
  const foods=catalogue.filter(i=>i.resource==='hp'&&!i.shop&&i.id!=='x0')
  assert.equal(foods.length,11)
  assert.deepEqual(foods.slice(1).map(i=>[i.name,i.pct,i.price]),[
    ['Big Pau',10,20],['Curry Puff',15,30],['Cai Png',20,40],['Nasi Lemak',25,50],['Prata',30,60],
    ['Butter Chicken',35,70],['Chicken Rice',40,80],['Roasted Pork Rice',45,90],['Laksa',50,100],['Bak Kut Teh',55,110]])
  const drinks=catalogue.filter(i=>i.resource==='mp'&&!i.shop)
  assert.equal(drinks.length,16)
  assert.deepEqual(drinks.slice(1).map(i=>[i.name,i.pct,i.price]),[
    ['Kopi O',10,20],['Teh',15,30],['Kopi',20,40],['Teh C',25,50],['Kopi C',30,60],['Milo',35,70],
    ['Teh O Peng',40,80],['Kopi O Peng',45,90],['Teh Peng',50,100],['Kopi Peng',55,110],['Teh C Peng',60,120],
    ['Kopi C Peng',65,130],['Milo Peng',70,140],['Sugar Cane Juice',75,150],['Ice Lemon Tea',80,160]])
  // level unlocks unchanged from the pre-cleanup catalogue
  assert.equal(items.f10.level,27);assert.equal(items.d20.level,38);assert.equal(items.d8.level,14)
  // the Duty-Free Grand Elixir is untouched
  assert.equal(items.x0.price,1000);assert.equal(items.x0.pct,100)
})

test('v56.27: the 8 removed SG drinks are gone; seeded stock vanishes, survivors intact',()=>{
  for(const id of ['d6','d7','d15','d16','d18','d21','d22','d23'])assert.equal(items[id],undefined,id)
  const s=fresh().s
  s.stock={...s.stock,d6:7,d18:3,d21:9,d2:5,f0:12,x0:1}
  restore(s)
  // restoreBag rebuilds from the catalogue: removed ids leave no
  // key at all (the stacks vanish), survivors keep their counts.
  assert.equal(s.stock.d6,undefined);assert.equal(s.stock.d18,undefined);assert.equal(s.stock.d21,undefined)
  assert.equal(s.stock.d2,5);assert.equal(s.stock.f0,12);assert.equal(s.stock.x0,1)
  assert.deepEqual(Object.keys(s.stock).sort(),catalogue.map(i=>i.id).sort())
})

test('v56.27: Local Kitchen standard — 6 items per country, 30/60/90, locked 300/600/900, own icons',()=>{
  for(const cc of ['my','kr','jp']){
    const menu=catalogue.filter(i=>i.kitchen===cc)
    assert.equal(menu.length,6,cc)
    assert.deepEqual(menu.filter(i=>i.resource==='hp').map(i=>i.pct),[30,60,90],cc)
    assert.deepEqual(menu.filter(i=>i.resource==='mp').map(i=>i.pct),[30,60,90],cc)
    assert.deepEqual(menu.map(i=>i.price),[300,600,900,300,600,900],cc)
    for(const i of menu){
      assert.equal(i.level,200,cc+' '+i.id) // proposal: intl consumables stay Lv200
      assert.ok(!/^[fd]\d+$/.test(i.pic),i.id+' borrows a pool icon: '+i.pic)
      assert.ok(existsSync(new URL('../dist/assets/icons/consumables/'+i.pic+'.webp',import.meta.url)),i.pic)
    }
  }
  assert.deepEqual(catalogue.filter(i=>i.kitchen==='my').map(i=>i.name),
    ['Roti Canai','Nasi Kandar','Assam Laksa','Bandung Ais','Penang White Coffee','Teh Tarik'])
  // v56.29 (Duty Free amendment): Soju/Sake leave the menus (they
  // are Duty Free buff items now); Mango Bingsu / Melon Soda are
  // the new 60% drinks; Sikhye / Ceremonial Matcha move to 90%.
  assert.deepEqual(catalogue.filter(i=>i.kitchen==='kr').map(i=>i.name),
    ['Tteokbokki','Bibimbap','Kimchi Jiggae','Banana Milk','Mango Bingsu','Sikhye'])
  assert.deepEqual(catalogue.filter(i=>i.kitchen==='jp').map(i=>i.name),
    ['Nigiri Plate','Sushi Set','Tonkotsu Ramen','Sencha','Melon Soda','Ceremonial Matcha'])
  // continuing dishes keep their legacy ids, so their stock carries over
  assert.equal(items.a0.name,'Bibimbap');assert.equal(items.a27.name,'Nasi Kandar')
  assert.equal(items.a15.name,'Tonkotsu Ramen');assert.equal(items.a35.name,'Penang White Coffee')
})

test('v56.27: kitchen sells at base price; the airport Food/Drinks NPC sells the same item at 1.5x',()=>{
  const kitchen=atVendor('kitchen-my')
  assert.equal(kitchen.price('a28'),300)
  assert.equal(kitchen.buy('a28',2),true)
  assert.equal(kitchen.s.stock.a28,2);assert.equal(kitchen.s.tuna,100000-600)
  assert.equal(kitchen.buy('a0',1),false) // KR item at the MY kitchen: no
  const airport=atVendor('pen-nasikandar')
  assert.equal(airport.price('a28'),450);assert.equal(airport.price('a27'),900);assert.equal(airport.price('a39'),1350)
  assert.equal(airport.buy('a39',1),true);assert.equal(airport.s.tuna,100000-1350)
  assert.equal(airport.buy('a40',1),false) // drinks are the Cendol PenPen's, not Nasi Kandar's
  const drinks=atVendor('pen-cendol')
  assert.equal(drinks.price('a40'),450);assert.equal(drinks.buy('a40',1),true)
  const dfs=atVendor('dfs')
  assert.equal(dfs.buy('a28',1),false) // intl items never enter the DFS catalogue
  assert.equal(dfs.price('a28'),300) // and carry no DFS discount either (not sold there)
})

test('v56.27: hub Local Kitchen nodes carry the kitchen vendors',()=>{
  for(const [hub,kitchen] of [[1001,'kitchen-my'],[3001,'kitchen-kr'],[2001,'kitchen-jp']]){
    const node=stages[hub].nodes.find(n=>n.name==='Local kitchen')
    assert.equal(node.shop,kitchen,hub)
    assert.ok(storefrontPhrase(node))
  }
})

test('v56.27: airport lineup — exactly 4 shops per intl airport, Duty Free and HND Ramen gone, T3 untouched',()=>{
  // v56.29 supersedes the lineup half of this test: the standing
  // lineup is five stores (Duty Free returns as 'dutyfree'); the
  // rest of the v56.27 assertions below still hold as written.
  const lineup={1000:['pen-nasikandar','dutyfree','pen-cendol'],2000:['hnd-sushi','dutyfree','hnd-tea'],3000:['dutyfree','icn-kfood','icn-bingsu']}
  for(const id of [PEN_ID,HND_ID,ICN_ID]){
    const z=stages[id],shops=z.nodes.filter(n=>n.shop),services=z.nodes.filter(n=>n.service)
    assert.equal(shops.length,4,id) // Duty Free + Food + Drinks + Craft ('craft')
    assert.deepEqual(shops.filter(n=>n.shop!=='craft').map(n=>n.shop),lineup[id],id)
    assert.equal(shops.filter(n=>n.shop==='craft').length,1,id)
    assert.ok(!shops.some(n=>n.shop==='dfs'),id+' still has a Duty Free PenPen')
    assert.ok(!z.nodes.some(n=>n.shop==='hnd-ramen'))
    assert.deepEqual(services.map(n=>n.service).sort(),['airport-souvenir','t3-tickets'],id)
    for(const n of z.nodes)assert.ok(storefrontPhrase(n),id+' '+(n.shop||n.service))
  }
  const t3=stages[T3_ID]
  assert.ok(!t3.nodes.some(n=>n.shop==='craft'),'T3 must not gain a Craft NPC')
  assert.ok(t3.nodes.some(n=>n.shop==='dfs')&&t3.nodes.some(n=>n.shop==='bags'))
})

test('v56.27: Craft PenPens stock Level 300 gear at standard prices (proposal), bags excluded',()=>{
  const stock=craftShop()
  assert.equal(stock.length,7)
  assert.ok(stock.every(t=>t.level===300&&t.slot!==BAG_SLOT))
  const s=fresh().s;s.tuna=100000000
  const weapon=stock.findIndex(t=>t.slot===0)
  assert.ok(sellsGear('craft',stock[weapon]))
  const out=operate(s,'buy',weapon,[],Math.random,'craft')
  assert.ok(out&&out.item.level===300)
  assert.equal(operate(s,'buy',99,[],Math.random,'craft'),null)
})

test('v56.27: airport souvenir — price charged exactly, one-time, Attack in the Souvenir total, count stays /135',()=>{
  assert.deepEqual(AIRPORT_SOUVENIRS.map(v=>[v.key,v.price]),[['pen',500000],['icn',3000000],['hnd',6000000],['tpe',10000000],['pvg',15000000]]) // v58.00 authorized 2027-01-02: + Mini Oriental Pearl Tower at xxRome's locked 15M // v57.04: + Mini Taipei 101 at xxRome's locked 10M
  assert.equal(AIRPORT_SOUVENIR_ATTACK,20)
  for(const v of AIRPORT_SOUVENIRS)assert.ok(existsSync(new URL('../dist/assets/icons/consumables/'+v.pic+'.webp',import.meta.url)),v.pic)
  const g=new Adventure(saveAt(PEN_ID,400,{tuna:1000000}),()=>{},dice(7))
  const node=g.zone.nodes.find(n=>n.service==='airport-souvenir')
  at(g,node.x,-g.zone.tierY)
  assert.equal(g.node?.service,'airport-souvenir')
  const before=values(g.s).attack
  assert.equal(g.buyAirportSouvenir(),true)
  assert.equal(g.s.tuna,1000000-500000)
  assert.equal(g.s.airportSouvenirs.pen,true)
  assert.equal(airportSouvenirCount(g.s),1);assert.equal(airportSouvenirAttack(g.s),20)
  assert.equal(souvenirAttackTotal(g.s),signatureAttack(g.s)+20)
  assert.equal(values(g.s).attack,before+20)
  assert.equal(attackBreakdown(g.s).signature,souvenirAttackTotal(g.s))
  assert.equal(g.buyAirportSouvenir(),false) // one-time: a second purchase refuses
  assert.equal(g.s.tuna,500000)
  // a poor player is refused cleanly, and the panel-side def resolves per airport
  const poor=new Adventure(saveAt(ICN_ID,400,{tuna:10}),()=>{},dice(7))
  const pnode=poor.zone.nodes.find(n=>n.service==='airport-souvenir')
  at(poor,pnode.x,-poor.zone.tierY)
  assert.equal(poor.buyAirportSouvenir(),false)
  assert.equal(airportSouvenir(ICN_ID).price,3000000);assert.equal(airportSouvenir(HND_ID).price,6000000)
  // legacy save: restore() sanitises the field to strict booleans
  const legacy=fresh().s;delete legacy.airportSouvenirs;restore(legacy)
  assert.deepEqual(legacy.airportSouvenirs,{pen:false,icn:false,hnd:false,tpe:false,pvg:false}) // v58.00 authorized 2027-01-02: + pvg key // v57.04: + tpe key
})
