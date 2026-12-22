import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {blankStop} from '../dist/js/world/journey.js'
import {bottomOff} from '../dist/js/combat/pinkypen-skills.js'

// v37.30 — from the full tier audit (180 node checks across levels
// 1/10/20/30/60/100/150, all passing after this fix): the ONE real bug
// was the impact frame itself. zImpact/fallImpact anchored the sprite
// with UNSQUASHED dims while the render already applied the impact
// squash (1.09 x 0.88), so big sprites floated up to ~12px for exactly
// one frame before the settle update re-anchored them. Both sites now
// anchor with the squashed dims, like the settle update does.
const at=(stage,level,extra={})=>{
  const s=new Adventure(null,()=>{},dice(71)).s
  Object.assign(s,blankStop(),{stage,level,xp:0,finished:true,id:8,mp:9999},extra)
  const g=new Adventure(s,()=>{},dice(71))
  g.s.mp=9999; g.patrol=()=>{}
  return g
}
function loneTarget(g,dx=300,hp=1e12){
  const m=g.enemies.find(e=>e.hp>0&&!e.boss)
  for(const e of g.enemies)if(e!==m)Object.assign(e,{x:g.player.x-1500,y:e.y})
  Object.assign(m,{x:g.player.x+dx,y:g.player.y,hp,max:hp})
  g.player.dir=dx>0?1:-1
  return m
}

test('Z settle bottom is on the ground from the impact frame itself, at every tier',()=>{
  for(const lv of [1,20,60,100,150]){
    const g=at(1,lv); loneTarget(g,260)
    g.kit.cast(6)
    let worst=0
    for(let i=0;i<60*8;i++){
      g.step(1/60,{attack:true,heldSlot:'z'})
      for(const pr of g.kit.projectiles){
        if(pr.kind==='z'&&pr.phase==='settle'){
          const dev=Math.abs(pr.y+bottomOff(pr.w*(pr.sqx??1),pr.h*(pr.sqy??1),pr.rot,pr.pad)-pr.ground)
          if(dev>worst)worst=dev
        }
      }
    }
    assert.ok(worst<=0.6,'Lv'+lv+' worst settle deviation '+worst.toFixed(2)+'px')
  }
})

test('X hold->smash join is continuous (v37.33, orchestrator §7): no single-frame snap when the pile launches (v38.23: throw replaced by the diagonal smash)',()=>{
  const g=at(1,60)
  const mobs=g.enemies.filter(e=>!e.boss).slice(0,5)
  mobs.forEach((m,i)=>Object.assign(m,{x:g.player.x+140+i*40,y:g.player.y,hp:1e12,max:1e12}))
  for(const e of g.enemies)if(!mobs.includes(e))Object.assign(e,{x:g.player.x-1500,y:e.y})
  g.player.dir=1
  g.kit.cast(0)
  const prev=new Map(); let joinStep=-1,worstAtJoin=0,worstInFlight=0,step=0
  for(let i=0;i<60*4;i++){
    g.step(1/60,{})
    step++
    if(g.kit.xPhase==='smash'&&joinStep<0)joinStep=step
    if(joinStep>0){
      let worst=0
      for(const m of mobs){const p0=prev.get(m); if(p0)worst=Math.max(worst,Math.hypot(m.x-p0.x,m.y-p0.y))}
      if(step<=joinStep+1)worstAtJoin=Math.max(worstAtJoin,worst)
      else if(step<=joinStep+4)worstInFlight=Math.max(worstInFlight,worst)
    }
    for(const m of mobs)prev.set(m,{x:m.x,y:m.y})
    if(joinStep>0&&step>joinStep+4)break
  }
  assert.ok(joinStep>0,'smash happened')
  // the join must be no jumpier than the flight itself (pre-fix the join
  // spiked to ~30px against a ~12px/step flight; the heap's own speed is
  // legitimate motion, a one-frame offset snap is not)
  assert.ok(worstAtJoin<=worstInFlight+3,'join displacement '+worstAtJoin.toFixed(1)+'px vs flight '+worstInFlight.toFixed(1)+'px/step')
})

test('B falling objects are anchored on the ground from their impact frame too',()=>{
  const g=at(1,150); loneTarget(g,300)
  g.kit.cast(2) // B collapse drops + finale fall via spawnFall
  let worst=0,seen=false
  for(let i=0;i<60*10;i++){
    g.step(1/60,{})
    for(const pr of g.kit.projectiles){
      if(pr.kind==='fall'&&pr.phase==='settle'){
        seen=true
        const dev=Math.abs(pr.y+bottomOff(pr.w*(pr.sqx??1),pr.h*(pr.sqy??1),pr.rot,pr.pad)-pr.ground)
        if(dev>worst)worst=dev
      }
    }
  }
  assert.ok(seen,'fall objects settled')
  assert.ok(worst<=0.6,'worst fall settle deviation '+worst.toFixed(2)+'px')
})
