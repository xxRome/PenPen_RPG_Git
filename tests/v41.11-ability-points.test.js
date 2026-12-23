import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {allocatedAP,ap,sp} from '../dist/js/progression/progression.js'
import {statsPanel} from '../dist/js/ui/panels.js'

test('Every AP row supports full and partial five-point refunds without changing SP',()=>{
  const g=new Adventure(null)
  g.ensureLevel(10)
  const budget=ap(g.s),skillBudget=sp(g.s)
  for(let i=0;i<5;i++){
    assert.ok(statsPanel(g).includes('data-do="stat:'+i+':-5"'))
    for(const investment of [0,3,5,8]){
      g.allocate(i,investment)
      g.allocate(i,-5)
      const left=Math.max(0,investment-5)
      assert.equal(allocatedAP(g.s)[i],left)
      assert.equal(ap(g.s),budget-left)
      assert.equal(sp(g.s),skillBudget)
      g.allocate(i,-left)
    }
  }
})
test('AP is preserved across save reload and family changes',()=>{
  const g=new Adventure(null)
  g.ensureLevel(20)
  g.allocate(3,11)
  const loaded=new Adventure(structuredClone(g.s))
  for(let i=0;i<9;i++){
    loaded.select(i)
    assert.equal(allocatedAP(loaded.s)[3],11)
    assert.equal(ap(loaded.s),84)
  }
})
