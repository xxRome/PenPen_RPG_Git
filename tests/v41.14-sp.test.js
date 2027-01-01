import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {sp,ap} from '../dist/js/progression/progression.js'
import {skillsPanel} from '../dist/js/ui/panels.js'
import {defaults} from '../dist/js/ui/controls.js'

test('All trainable slots expose five-point controls and respect SP limits',()=>{
  const g=new Adventure(null)
  g.ensureLevel(60)
  const pool=sp(g.s),abilities=ap(g.s)
  for(let id=0;id<9;id++){
    g.select(id)
    const html=skillsPanel(g,defaults)
    for(let i=0;i<7;i++){
      for(const n of [-5,5])assert.ok(html.includes('data-do="skill:'+i+':'+n+'"'))
      g.train(i,5)
      assert.equal(sp(g.s),pool-5)
      g.train(i,-5)
      g.train(i,58)
      g.train(i,5)
      assert.equal(sp(g.s),pool-60)
      g.train(i,-57)
      g.train(i,-5)
      assert.equal(sp(g.s),pool)
      assert.equal(ap(g.s),abilities)
    }
  }
  g.train(0,60)
  g.train(1,60)
  g.train(2,55)
  g.train(2,5)
  assert.equal(sp(g.s),56) // v57.02: Lv60 pool is 236 at 4/level (was 177); the same 180 spent leaves 56
  assert.equal(g.s.sharedBuild.learned[2],60) // v57.02: slot 2 now reaches 60 (was pool-starved at 57)
})
