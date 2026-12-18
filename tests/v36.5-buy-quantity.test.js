import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {items} from '../dist/js/progression/supplies.js'

function atShop(vendor,tuna=1000){
  const g=new Adventure(null)
  Object.defineProperty(g,'vendor',{value:vendor,configurable:true})
  g.s.tuna=tuna
  return g
}
test('buying food with a quantity charges qty × price and adds qty to stock',()=>{
  const g=atShop('hp'),s=g.s,price=items.f0.price,before=s.stock.f0
  assert.equal(g.buy('f0',5),true)
  assert.equal(s.stock.f0,before+5)
  assert.equal(s.tuna,1000-5*price)
})
test('buying drinks with a quantity works the same at the drinks stall',()=>{
  const g=atShop('mp'),s=g.s,price=items.d0.price,before=s.stock.d0
  assert.equal(g.buy('d0',3),true)
  assert.equal(s.stock.d0,before+3)
  assert.equal(s.tuna,1000-3*price)
})
test('buy without a quantity still buys exactly one (existing callers)',()=>{
  const g=atShop('hp'),s=g.s,before=s.stock.f0
  assert.equal(g.buy('f0'),true)
  assert.equal(s.stock.f0,before+1)
  assert.equal(s.tuna,1000-items.f0.price)
})
test('invalid or unaffordable quantities buy nothing at all',()=>{
  const g=atShop('hp',10),s=g.s,before=s.stock.f0
  for(const qty of [0,-2,2.5,NaN,Infinity])assert.equal(g.buy('f0',qty),false,'qty '+qty)
  assert.equal(g.buy('f0',3),false) // 3 × 4 Tuna > 10 Tuna: no partial purchase
  assert.equal(s.stock.f0,before)
  assert.equal(s.tuna,10)
})
test('quantity buying still respects vendor type and level locks',()=>{
  const g=atShop('hp')
  assert.equal(g.buy('d0',2),false) // drinks are not sold at the hawker stall
  assert.equal(g.buy('f10',2),false) // Laksa unlocks above a new player's level
  assert.equal(g.buy('nope',2),false)
})
test('shop UI flow is tap price → quantity popup → confirm buy',()=>{
  const app=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
  const panels=readFileSync(new URL('../dist/js/ui/panels.js',import.meta.url),'utf8')
  assert.match(app,/openBuyQty\(i\)/) // tapping a price opens the popup instead of buying one
  assert.match(app,/data-buy-qty/) // popup is a quantity form
  assert.match(app,/type="number"/) // player types how many
  assert.match(app,/Confirm buy/) // explicit confirm step
  assert.match(app,/g\.buy\(id,qty\)/) // confirm passes the typed quantity through
  assert.match(panels,/choose a quantity, then confirm to buy/)
})
