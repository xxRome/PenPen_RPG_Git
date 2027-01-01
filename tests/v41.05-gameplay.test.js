import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {home,activeMapIds,stages} from '../dist/js/world/network.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
import {spell} from '../dist/js/progression/progression.js'
import {tryMT2} from '../dist/js/combat/combat.js' // v57.00: the MT2 auto-cast trigger, used to fire B in the two tests below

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
test('Castling Drift keeps every grounded save reloadable',()=>{
  const g=make(8,0),start=g.player.x
  g.mobility({right:true})
  for(let i=0;i<40;i++){
    g.step(1/120)
    assert.ok(Number.isFinite(g.s.x))
    const saved=JSON.parse(JSON.stringify(g.s))
    const restored=new Adventure(saved)
    assert.equal(restored.s,saved)
    assert.equal(restored.s.level,150)
    assert.equal(restored.s.motionCD,g.s.motionCD)
  }
  assert.ok(g.player.x>start)
})
test('fixed cooldowns use equipment CDR in both panel and cast',()=>{
  for(let id=0;id<9;id++)for(const slot of [0,2,3,4,5]){
    const g=make(id),base=spell(g.s,slot).cooldown
    if(!base)continue
    Object.assign(g.s.gear[0],{potential:3,lines:['cdr']})
    g.recalculate()
    const expected=Math.round(base*(100-g.stats.cdr))/100
    assert.ok(expected<base)
    assert.equal(spell(g.s,slot).cooldown,expected)
    if(slot===2){ // v57.00: B no longer casts on press — fire it through the auto-cast trigger against the training dummy and read the cooldown it sets
      g.startTrainingDummy();advance(g,305)
      const t=g.trainingDummy;Object.assign(g.player,{x:t.x-95,y:0,dir:1})
      g.mt2Pulse=g.time;assert.ok(tryMT2(g),'B auto-cast fired')
      assert.equal(g.skillCD[2],expected,id+'/2')
      continue
    }
    g.special(slot)
    assert.equal(slot?g.skillCD[slot]:g.cooldowns[id],expected,id+'/'+slot)
  }
})
test('switching classes separates timers without bypassing Pinkypen cooldowns',()=>{
  for(const slot of [3,4]){
    const g=make(8)
    g.special(slot)
    advance(g,120)
    g.select(0)
    assert.equal(g.skillCD[slot],0)
    advance(g,60)
    const b=new Adventure(JSON.parse(JSON.stringify(g.s)))
    b.select(8)
    assert.ok(Math.abs(b.skillCD[slot]-27)<.001)
    const mp=b.s.mp
    b.special(slot)
    assert.equal(b.s.mp,mp)
  }
})
test('loading a map retains both buff timers without paying again',()=>{
  for(let id=0;id<9;id++)for(const slot of [3,4]){
    const g=make(id)
    g.special(slot)
    advance(g,120)
    const before=g.s.boosts[slot-3],mp=g.s.mp
    assert.ok(before>0)
    g.load()
    assert.equal(g.s.boosts[slot-3],before)
    assert.equal(g.s.mp,mp)
    if(id===1)assert.ok(g.kit.state[slot===3?'assist':'supply'].source)
    advance(g,120)
    assert.ok(Math.abs(g.s.boosts[slot-3]-before+2)<.001)
  }
})
test('ground dummy takes Penman falls and ignores zero contacts',()=>{
  for(const slot of [0,2,5]){
    const g=make(4)
    g.startTrainingDummy()
    advance(g,305)
    const t=g.trainingDummy
    assert.equal(t.y,0)
    g.onTrainingHit(0,true,t.mob)
    assert.equal(t.lines,0)
    Object.assign(g.player,{x:t.x-95,y:0,dir:1})
    if(slot===2){g.mt2Pulse=g.time;assert.ok(tryMT2(g),'B auto-cast fired')}else g.special(slot) // v57.00: Bed Drop auto-casts — the falls still land on the dummy
    advance(g,360)
    assert.ok(t.damage>0,'slot '+slot)
  }
  const g=make(4)
  g.startTrainingDummy({placement:'platform'})
  advance(g,305)
  assert.ok(g.trainingDummy.y<0)
})
test('all active maps load and respect their population limits',()=>{
  for(const stage of activeMapIds){
    const g=make(0,stage)
    g.step(1/60)
    if(stages[stage].dungeon)assert.equal(new Adventure(structuredClone(g.s)).s.stage,stages[stage].hub)
    else assert.equal(g.wave.length,mobMaxFor(stage))
  }
})

test('rejected saves are distinguishable from a legitimate new game',()=>{
  const g=new Adventure()
  assert.equal(g.rejectedSave,false)
  const saved=JSON.parse(JSON.stringify(g.s))
  assert.equal(new Adventure(saved).rejectedSave,false)
  assert.equal(new Adventure({...saved,x:null}).rejectedSave,true)
})
