import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {blankStop} from '../dist/js/world/journey.js'
import {spell} from '../dist/js/progression/progression.js'
import {bottomOff} from '../dist/js/combat/pinkypen-skills.js'

// v37.26 — Pinkypen full-kit alignment audit (the checks v36.8/v37.25
// did not already cover): both facings, X boss grip-crush, V facing
// window + boss priority, tier scaling of areas/counts, combo timeout
// cleanup, cooldown data the hotbar displays.
const at=(stage,level,extra={})=>{
  const s=new Adventure(null,()=>{},dice(71)).s
  Object.assign(s,blankStop(),{stage,level,xp:0,finished:true,id:8,mp:9999},extra)
  const g=new Adventure(s,()=>{},dice(71))
  g.s.mp=9999
  return g
}
const steps=(g,n,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
function loneTarget(g,dx=300,hp=100000000){
  const m=g.enemies.find(e=>e.hp>0&&!e.boss)
  for(const e of g.enemies)if(e!==m)Object.assign(e,{x:g.player.x-1500*dx/Math.abs(dx),y:e.y})
  Object.assign(m,{x:g.player.x+dx,y:g.player.y,hp,max:hp})
  g.player.dir=dx>0?1:-1
  return m
}

test('Z works facing left: projectile travels left, lands on the ground line, hits on arrival',()=>{
  const g=at(1,60),m=loneTarget(g,-150),hp0=m.hp
  assert.ok(g.kit.cast(6))
  steps(g,10)
  assert.equal(m.hp,hp0,'no hit before arrival (left)')
  let pr=null
  for(let i=0;i<200&&!pr;i++){g.step(1/60,{});const q=g.kit.projectiles.find(p=>p.kind==='z');if(q&&q.phase==='settle')pr=q}
  assert.ok(pr,'projectile settled (left)')
  assert.ok(pr.x<g.player.x,'travelled left')
  const bottom=pr.y+bottomOff(pr.w*(pr.sqx??1),pr.h*(pr.sqy??1),pr.rot,pr.pad) // v37.30: measure the DRAWN bottom (impact squash applied), as the painter renders it
  assert.ok(Math.abs(bottom-pr.ground)<=0.6,'bottom on ground line (left): '+bottom+' vs '+pr.ground)
  steps(g,20)
  assert.ok(m.hp<hp0,'hit landed after arrival (left)')
})

test('X boss grip-crush: boss is crushed in place, never lifted or piled',()=>{
  const g=at(1,60)
  const boss=g.enemies.find(e=>e.boss)||g.enemies[0]
  boss.boss=true
  const mob=g.enemies.find(e=>e!==boss&&e.hp>0)
  for(const e of g.enemies)if(e!==boss&&e!==mob)Object.assign(e,{x:g.player.x-1500,y:e.y})
  Object.assign(mob,{x:g.player.x+160,y:g.player.y,hp:100000,max:100000})
  Object.assign(boss,{x:g.player.x+320,y:g.player.y,hp:100000000,max:100000000})
  g.player.dir=1
  g.patrol=()=>{} // freeze mob AI: any boss movement from here is the kit's doing
  const bx0=boss.x,bhp0=boss.hp
  assert.ok(g.kit.cast(0))
  assert.ok(!g.kit.xPile.includes(boss),'boss not in the lift pile')
  let minY=boss.y
  for(let i=0;i<40;i++){g.step(1/60,{});minY=Math.min(minY,boss.y)} // lift completes; crush lines resolve
  assert.ok(boss.hp<bhp0,'boss took grip-crush damage at lift')
  // with mob AI frozen, a lifted boss would sit at the cluster point
  // (player.x+215, 200+px up); a crushed one stays where it stood
  assert.ok(minY>g.player.y-120,'boss never rose to the lift cluster height: minY '+minY+' vs player y '+g.player.y)
  assert.ok(Math.abs(boss.x-bx0)<5,'boss stayed in place under the crush: '+boss.x+' vs '+bx0)
  steps(g,200)
  assert.equal(g.kit.xPhase,'idle','X cycle cleaned up with a boss present')
})

test('V refuses targets behind her and prefers a boss over a nearer mob',()=>{
  const g=at(1,60)
  loneTarget(g,-300) // only a target behind (facing +1)
  g.player.dir=1
  assert.equal(g.kit.cast(1),false,'no session for a target behind')
  const g2=at(1,60)
  const mob=loneTarget(g2,150)
  const boss=g2.enemies.find(e=>e!==mob)
  boss.boss=true
  Object.assign(boss,{x:g2.player.x+420,y:g2.player.y,hp:100000000,max:100000000})
  g2.player.dir=1
  assert.ok(g2.kit.cast(1))
  assert.equal(g2.kit.vSess.target,boss,'boss priority over the nearer mob')
})

test('tier scaling: B board widens and D set grows with tier',()=>{
  const g20=at(1,20); assert.ok(g20.kit.cast(2)); const w20=g20.kit.bState.W // B unlocks at 20 (tier III)
  const g150=at(1,150); assert.ok(g150.kit.cast(2)); const w150=g150.kit.bState.W
  assert.ok(w150>w20,'board width scales with tier: '+w20+' -> '+w150)
  const gd=at(1,150); assert.ok(gd.kit.cast(5))
  assert.ok(gd.kit.dState.objs.length>=5,'tier VII D set has 5+ objects: '+gd.kit.dState.objs.length)
})

test('Z combo state times out cleanly (no stale stage on the next cast)',()=>{
  const g=at(1,60)
  loneTarget(g,200)
  assert.ok(g.kit.cast(6))
  steps(g,30)
  assert.ok(g.kit.chainStage>0,'chain armed after a cast')
  steps(g,60*6) // well past the combo window
  assert.equal(g.kit.chainStage,0,'chain reset after the window expired')
})

test('cooldown data the hotbar shows matches the kit design',()=>{
  const g=at(1,60)
  assert.equal(spell(g.s,2).cooldown,8,'B cooldown 8s') // v57.00: the MT2 standard cooldown (was 4s)
  assert.equal(spell(g.s,5).cooldown,40,'D cooldown 40s')
  assert.ok(g.kit.cast(2)); assert.equal(Math.round(g.skillCD[2]),8,'B skillCD set') // v57.00: 8s
  steps(g,60*9) // v57.00: 9s of steps so the 8s cooldown fully elapses (was 7s for the old 4s)
  assert.ok(g.skillCD[2]<=0,'B skillCD elapsed')
  const g2=at(1,60)
  assert.ok(g2.kit.cast(3)); assert.ok(g2.s.boosts[0]>0,'A buff timer running (hotbar buff display)')
  assert.ok(g2.kit.cast(4)); assert.ok(g2.s.boosts[1]>0,'S buff timer running')
})

test('C dashes the tier distance facing left too',()=>{
  const g=at(1,60)
  g.player.dir=-1
  const x0=g.player.x
  assert.ok(g.mobility())
  steps(g,25)
  assert.ok(g.player.x<x0-300,'dashed left: '+(g.player.x-x0))
})
