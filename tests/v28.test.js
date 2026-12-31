import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {starter,stockDefault,items} from '../dist/js/progression/supplies.js'
import {defaults} from '../dist/js/ui/controls.js'

test('v28 fresh adventures have exactly 50 Kaya Toast and 50 Teh O',()=>{
  const expected={f0:50,d0:50,f1:10,d1:10}
  assert.deepEqual(stockDefault,expected)
  assert.deepEqual(starter,Object.keys(expected))
  for(const [id,name] of Object.entries({f0:'Kaya Toast',d0:'Teh O',f1:'Big Pau',d1:'Kopi O'}))
    assert.equal(items[id].name,name)
  const g=new Adventure(null)
  assert.deepEqual(Object.fromEntries(Object.entries(g.s.stock).filter(([,n])=>n>0)),expected)
  assert.equal(g.s.stock.d2,0)
  // v56.27: d15 (Teh C Kosong Peng) was one of the 8 removed SG
  // drinks — it no longer exists in the catalogue or the bag at all.
  assert.equal(g.s.stock.d15,undefined);assert.equal(items.d15,undefined)
  assert.deepEqual(g.s.slots,starter)
  assert.deepEqual([defaults.potion0,defaults.potion1,defaults.potion2,defaults.potion3],['Shift','Control','KeyQ','KeyE'])
  assert.match(readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8'),/act==='fresh'[^\n]+new Adventure\(null,onEvent\)/)
})

test('v28 reload preserves depleted supplies; new game gets a separate fresh bag',()=>{
  const g=new Adventure(null)
  g.s.stock.f0=0
  g.s.stock.d0=17
  g.s.stock.f1=2
  g.s.stock.d1=0
  const saved=JSON.parse(JSON.stringify(g.s))
  const reload=new Adventure(saved)
  assert.deepEqual(reload.s.stock,g.s.stock)
  const fresh=new Adventure(null)
  assert.equal(fresh.s.stock.f0,50)
  assert.equal(fresh.s.stock.d0,50)
  assert.equal(fresh.s.stock.f1,10)
  assert.equal(fresh.s.stock.d1,10)
  assert.equal(reload.s.stock.f0,0)
  assert.equal(reload.s.stock.d0,17)
})
