import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {home} from '../dist/js/world/network.js'

function make(id,stage=home){
  const g=new Adventure(null,()=>{},()=>.9)
  Object.assign(g.s,{level:150,id,stage})
  g.recalculate()
  g.load()
  g.s.mp=g.maxMP
  g.s.hp=g.maxHP
  return g
}
function advance(g,n){
  for(let i=0;i<n;i++)g.step(1/60)
}
import {updateCastLabel} from '../dist/js/ui/cast-label.js'
import {cameraTarget} from '../dist/js/render/renderer.js'

function target(g){
  g.startTrainingDummy()
  advance(g,305)
  const t=g.trainingDummy
  Object.assign(g.player,{x:t.x-95,y:0,dir:1})
}
function label(g){
  const el={hidden:true,dataset:{},style:{}}
  updateCastLabel(el,g)
  return el.hidden?'':el.textContent
}
test('Lv150 cast HUD covers all 72 skills and uses the current step',()=>{
  const slots=['MT1','ST','MT2','Buff 1','Buff 2','Ultimate','Basic Attack','Mobility']
  const chains=[
    {6:4},{0:2,6:4},{1:4,6:4,7:5},{6:3},{0:6,1:7,6:7},
    {1:3,6:3,7:3},{0:4,1:3,6:4},{6:8},{0:2,1:5,6:5}
  ]
  for(let id=0;id<9;id++)for(let slot=0;slot<8;slot++){
    const g=make(id)
    target(g)
    if(slot===6)g.attack()
    else if(slot===7)g.mobility({right:true})
    else if(slot===2){g.attack();advance(g,2)} // v57.00: B no longer casts on press — an attack lets the auto-cast fire, and its showCast(2) label replaces the Basic Attack label within the same steps
    else g.special(slot)
    const max=chains[id][slot]
    assert.equal(label(g),slots[slot]+(max?' 1/'+max:''),id+'/'+slot)
    const el={dataset:{},style:{}}
    updateCastLabel(el,g)
    assert.equal(el.style.color,id===4?'#e2e5e9':[0,2,3,6].includes(id)?'#96dcff':'#ffadcf')
  }
})
test('held attacks progress and wrap, failed casts stay silent, swaps clear text',()=>{
  const g=make(0)
  g.s.mp=0
  g.special(5)
  assert.equal(label(g),'')
  const seen=[]
  for(let i=0;i<240&&seen.length<5;i++){
    g.step(1/60,{attack:true})
    const cur=label(g)
    if(cur&&seen.at(-1)!==cur)seen.push(cur)
  }
  assert.deepEqual(seen,[1,2,3,4,1].map(i=>'Basic Attack '+i+'/4'))
  g.select(1)
  assert.equal(label(g),'')
  g.showCast(0)
  advance(g,80)
  assert.equal(label(g),'')
})
test('camera centres in both directions, respects map edges and retains blink anchor',()=>{
  for(const w of [605,900,1500,1830]){
    for(const dir of [-1,1])assert.equal(cameraTarget({x:2000,dir},w,4000),2000-w/2)
    assert.equal(cameraTarget({x:0},w,4000),0)
    assert.equal(cameraTarget({x:4000},w,4000),4000-w)
    assert.equal(cameraTarget({x:2500,action:{type:'blink',sx:2000}},w,4000),2000-w/2)
  }
})
