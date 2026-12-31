import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {items,catalogue,supplySellPrice,sellAllQuote} from '../dist/js/progression/supplies.js'
import {SELL_RATE,sellPrice,price,template} from '../dist/js/progression/gear.js'

// v56.24 (xxRome): sell button for potions/supplies + Sell All.
// One sell rate (SELL_RATE in gear.js) prices BOTH sell paths off the
// catalogue price; selling is a panel action (not shop-gated); Sell
// All skips stacks assigned to a supply slot (s.slots holds ids, so
// an assigned item's whole stack is kept).

function atShop(vendor,tuna=100000,level=560){
  const g=new Adventure(null)
  if(vendor)Object.defineProperty(g,'vendor',{value:vendor,configurable:true})
  g.s.tuna=tuna;g.s.level=level
  return g
}

test('one shared sell rate: gear sellPrice and supplySellPrice both read SELL_RATE',()=>{
  assert.equal(SELL_RATE,.35)
  const o={...template(0,null,100,2)}
  assert.equal(sellPrice(o),Math.floor(price(o)*SELL_RATE))
  for(const item of catalogue)assert.equal(supplySellPrice(item),Math.floor(item.price*SELL_RATE),item.id)
})

test('supply sell prices: 35% of catalogue, floored (food, drink, elixir, airport local)',()=>{
  assert.equal(supplySellPrice(items.f0),Math.floor(items.f0.price*.35)) // Kaya Toast
  assert.equal(supplySellPrice(items.d0),Math.floor(items.d0.price*.35)) // Teh O
  assert.equal(supplySellPrice(items.x0),350) // Duty-Free Grand Elixir: floor(1000 × .35)
  assert.equal(supplySellPrice(items.a0),210) // Bibimbap (ICN K-Food): floor(600 × .35) — v56.27 kitchen catalogue price
})

test('buy 10 of a drink, sell 3 back, then sell the rest: stock and Tuna track exactly',()=>{
  const g=atShop('mp'),s=g.s,id='d2',unit=supplySellPrice(items[id]) // Teh, price 30 -> 10 (v56.27: SG rate 1% = 2 Tuna)
  assert.equal(unit,10)
  const t0=s.tuna
  assert.equal(g.buy(id,10),true)
  assert.equal(s.stock[id],10);assert.equal(s.tuna,t0-10*items[id].price)
  assert.equal(g.sell(id,3),true)
  assert.equal(s.stock[id],7);assert.equal(s.tuna,t0-10*items[id].price+3*unit)
  assert.equal(g.sell(id,7),true) // the rest, via max quantity
  assert.equal(s.stock[id],0);assert.equal(s.tuna,t0-10*items[id].price+10*unit)
  // sell at 0 stock: no-op, no negative stock, no Tuna
  assert.equal(g.sell(id,1),false)
  assert.equal(s.stock[id],0);assert.equal(s.tuna,t0-10*items[id].price+10*unit)
})

test('sell guards: more than owned, bad quantities and unknown ids all refuse',()=>{
  const g=atShop(null),s=g.s
  s.stock.f2=4
  const t0=s.tuna
  for(const qty of [0,-1,2.5,NaN,Infinity,5])assert.equal(g.sell('f2',qty),false,'qty '+qty)
  assert.equal(g.sell('nope',1),false)
  assert.equal(s.stock.f2,4);assert.equal(s.tuna,t0)
})

test('selling is not shop-gated: it works with no vendor at all (panel action)',()=>{
  const g=new Adventure(null),s=g.s
  const t0=s.tuna,before=s.stock.f0
  assert.equal(g.sell('f0',5),true)
  assert.equal(s.stock.f0,before-5);assert.equal(s.tuna,t0+5*supplySellPrice(items.f0))
})

test('selling the last unit of an assigned supply leaves the assignment intact at 0',()=>{
  const g=new Adventure(null),s=g.s
  assert.ok(s.slots.includes('d0')) // Teh O is a starter assignment
  assert.equal(g.sell('d0',s.stock.d0),true)
  assert.equal(s.stock.d0,0)
  assert.ok(s.slots.includes('d0')) // assignment survives, exactly like using the last one
})

test('a DFS-bought item sells at 35% of CATALOGUE price, not of the discounted price',()=>{
  const g=atShop('dfs'),s=g.s
  const t0=s.tuna
  assert.equal(g.price('x0'),750) // DFS buys at 25% off the 1000 catalogue price
  assert.equal(g.buy('x0',1),true)
  assert.equal(s.tuna,t0-750);assert.equal(s.stock.x0,1)
  assert.equal(g.sell('x0',1),true)
  assert.equal(s.tuna,t0-750+350) // 350 = 35% of catalogue 1000, NOT floor(750 × .35) = 262
  assert.equal(s.stock.x0,0)
})

test('airport local-menu items sell at the same 35% of catalogue',()=>{
  const g=atShop('icn-kfood'),s=g.s
  const t0=s.tuna
  assert.equal(g.buy('a0',2),true) // Bibimbap, only at its own shop
  assert.equal(g.sell('a0',1),true)
  // v56.27: bought at the airport's 1.5x markup (900), sold back at
  // 35% of the 600 catalogue (kitchen) price — the markup is not
  // refunded, the same rule as the DFS discount above.
  assert.equal(s.stock.a0,1);assert.equal(s.tuna,t0-2*900+210)
})

test('Sell All quote: unassigned stacks only, exact units and Tuna',()=>{
  const g=new Adventure(null),s=g.s
  // default save: f0/d0/f1/d1 stocked AND assigned (starter slots)
  s.stock.f2=7;s.stock.d5=4
  const q=sellAllQuote(s)
  assert.deepEqual(q.ids,['f2','d5'])
  assert.equal(q.units,11)
  assert.equal(q.total,7*supplySellPrice(items.f2)+4*supplySellPrice(items.d5))
})

test('Sell All lands the quote: assigned stacks untouched at full count, the rest 0',()=>{
  const g=new Adventure(null),s=g.s
  s.stock.f2=7;s.stock.d5=4
  const q=sellAllQuote(s),t0=s.tuna
  const paid=g.sellAllSupplies()
  assert.deepEqual(paid,q)
  assert.equal(s.stock.f2,0);assert.equal(s.stock.d5,0)
  assert.equal(s.stock.f0,50);assert.equal(s.stock.d0,50);assert.equal(s.stock.f1,10);assert.equal(s.stock.d1,10)
  assert.deepEqual(s.slots,['f0','d0','f1','d1'])
  assert.equal(s.tuna,t0+q.total)
})

test('Sell All with everything assigned (or nothing stocked) sells nothing and pays nothing',()=>{
  const g=new Adventure(null),s=g.s
  const t0=s.tuna
  assert.equal(sellAllQuote(s).units,0) // a fresh save's whole stock is starter-assigned
  assert.equal(g.sellAllSupplies(),null)
  assert.equal(s.tuna,t0);assert.equal(s.stock.f0,50)
  for(const id of Object.keys(s.stock))s.stock[id]=0
  assert.equal(g.sellAllSupplies(),null)
  assert.equal(s.tuna,t0)
})

test('per-item Sell still works on assigned items (only Sell All respects assignments)',()=>{
  const g=new Adventure(null),s=g.s
  assert.ok(s.slots.includes('f0'))
  assert.equal(g.sell('f0',3),true)
  assert.equal(s.stock.f0,47)
})

test('a pre-existing save boots with its stock untouched by the update',()=>{
  const g=new Adventure(null),s=g.s
  s.stock.f7=33;s.stock.d9=21;s.tuna=12345
  const snapshot=JSON.parse(JSON.stringify(s))
  const reloaded=new Adventure(snapshot)
  assert.deepEqual(reloaded.s.stock,snapshot.stock)
  assert.equal(reloaded.s.tuna,12345)
})

test('UI wiring: Sell in both panels, quantity popup with confirm, Sell All quote+confirm',()=>{
  const src=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8')
  const app=src('js/core/app.js'),panels=src('js/ui/panels.js'),gearPanel=src('js/ui/gear-panel.js'),guide=src('field-guide.html')
  assert.match(panels,/data-do="sell:/) // shop-panel rows
  assert.match(panels,/data-do="sellAll"/) // shop-panel footer
  assert.match(gearPanel,/data-do="sell:/) // bag Potions tab
  assert.match(gearPanel,/data-do="sellAll"/)
  assert.match(app,/openSellQty\(i\)/) // tapping Sell opens the quantity popup
  assert.match(app,/data-sell-qty/) // popup is a quantity form
  assert.match(app,/Confirm sale/) // explicit confirm step
  assert.match(app,/g\.sell\(id,qty\)/) // confirm passes the typed quantity through
  assert.match(app,/openSellAll\(\)/)
  assert.match(app,/g\.sellAllSupplies\(\)/)
  assert.ok(!gearPanel.includes('No potions are sold.')) // the retired sentence
  assert.ok(!guide.includes('Potions are not sold.'))
})
