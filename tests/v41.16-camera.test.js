import test from 'node:test'
import assert from 'node:assert/strict'
import {Renderer} from '../dist/js/render/renderer.js'

test('Void Reaver holds the current view through both passes and resumes smoothing',()=>{
  for(const dir of [-1,1])for(const w of [605,1350]){
    const view={w,h:750,floorY:600,x:900,y:-100}
    const p={y:0,action:{type:'phantomPursuit',sx:2000}}
    for(const offset of [0,120,500,120,0]){
      p.x=2000+dir*offset
      Renderer.prototype.trackCamera.call(view,p,4000,1/60)
      assert.deepEqual([view.x,view.y],[900,-100])
    }
    view.reset=true
    p.x+=dir*500
    Renderer.prototype.trackCamera.call(view,p,4000,0)
    assert.equal(view.x,2000-w/2)
    p.action=null
    p.x=2100
    Renderer.prototype.trackCamera.call(view,p,4000,1/60)
    assert.ok(view.x>2000-w/2&&view.x<2100-w/2)
  }
})
