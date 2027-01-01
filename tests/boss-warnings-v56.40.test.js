// v56.40 — boss warning visuals (xxRome, 2027-01-01; amendment in
// boss-mechanics/BOSS_ATTACKS_STANDARD.md):
//  - The Ball warning draws a TRACKING trajectory line in BOTH
//    systems (campaign standard + fake-2.5D dungeon kit). Aim stays
//    taken at the fire moment; the line is a live read of the SAME
//    ballAim formula every fire path uses, so displayed = delivered.
//  - Twin Shot: ball 2 gets its own line across its 0.6 s gap.
//  - Vertical: warning footprint + strike span the FULL height —
//    lowest surface -> arena top — via verticalColumnSpan (2D) and
//    the extended expedition column (2.5D paint; its geometry is
//    pinned here at the span level the painter reads).
// Hitboxes, damage, cadence, warning durations and sounds are
// unchanged — the pre-existing boss suites pin those.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages} from '../dist/js/world/network.js'
import {dice} from '../dist/js/core/data.js'
import {BALL_VELOCITY,BALL_LIFE_SECONDS,ballAim,trajectoryEnd,verticalColumnSpan} from '../dist/js/progression/boss-attacks.js'
import {ground,ledge} from '../dist/js/world/plane.js'
import {dungeons} from '../dist/js/world/international.js'

const DT=1/60
const near=(a,b,tol=1e-9)=>Math.abs(a-b)<=tol

test('v56.40 module: ballAim is the legacy fire formula, verbatim',()=>{
  for(const [m,p] of [
    [{x:1000,y:-100,w:120},{x:400,y:0}],
    [{x:250,y:0,w:96},{x:900,y:-185}],
    [{x:3000,y:-370,w:150},{x:3000,y:0}],
  ]){
    const aim=ballAim(m,p)
    assert.equal(aim.x,m.x);assert.equal(aim.y,m.y-m.w*.5)
    assert.ok(near(aim.angle,Math.atan2(p.y-35-(m.y-m.w*.5),p.x-m.x)),'angle matches the pre-v56.40 inline formula')
  }
  assert.equal(BALL_LIFE_SECONDS,2.95,'the life on every standard Ball shot')
})

test('v56.40 module: trajectoryEnd — full travel, else the arena edge',()=>{
  const box={x0:0,x1:4000,y0:-940,y1:0},full=BALL_VELOCITY*BALL_LIFE_SECONDS
  assert.ok(near(full,1023.65,1e-6),'velocity x life = 347 x 2.95')
  const open=trajectoryEnd(1000,-160,0,full,box)
  assert.ok(near(open.len,full)&&near(open.x,1000+full)&&near(open.y,-160),'unobstructed: the full travel distance')
  const edge=trajectoryEnd(1000,-160,0,full,{...box,x1:1500})
  assert.ok(near(edge.len,500)&&near(edge.x,1500),'arena edge shortens the line')
  const top=trajectoryEnd(1000,-160,-Math.PI/2,full,box)
  assert.ok(near(top.y,-940)&&near(top.len,780),'straight up stops at the arena top')
  const floor=trajectoryEnd(1000,-160,Math.PI/2,full,box)
  assert.ok(near(floor.y,0)&&near(floor.len,160),'straight down stops at the ground')
  const back=trajectoryEnd(1000,-160,Math.PI,full,{...box,x0:900})
  assert.ok(near(back.x,900)&&near(back.len,100),'backwards stops at the left edge')
})

test('v56.40 module: verticalColumnSpan — lowest surface to the top',()=>{
  // No platforms: ground (y=0) is both lowest and highest surface;
  // the column still reaches the arena top.
  assert.deepEqual(verticalColumnSpan({platforms:[]},940),{y0:-940,y1:0})
  // Platforms above the ground never move the base off the lowest
  // surface, and the top stays at the arena top...
  assert.deepEqual(verticalColumnSpan({platforms:[{y:-185},{y:-370}]},940),{y0:-940,y1:0})
  // ...unless a platform rises past it, in which case the column
  // reaches 48 px past that highest platform.
  assert.deepEqual(verticalColumnSpan({platforms:[{y:-1200}]},940),{y0:-1248,y1:0})
  assert.deepEqual(verticalColumnSpan({},940),{y0:-940,y1:0},'a map with no platform list is safe')
})

// Drive one campaign boss fight headlessly (the v55.12 pattern):
// boss pinned at its spawn anchor, player re-placed each step.
function bossFight(stageId,seconds,place){
  const base=new Adventure(null,()=>{},dice(71)).s
  const zone=stages[stageId]
  Object.assign(base,{stage:stageId,x:zone.length-800,level:60,hp:999999,bossHP:zone.bossHealth,bossCleared:false,bossRespawn:0})
  const g=new Adventure(base,()=>{},dice(71))
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,zone.name+' boss spawns')
  const anchor=boss.x
  g.enemies=[boss];g.started=true
  g.hurt=()=>{}
  const frames=[]
  for(let i=0;i<Math.round(seconds/DT);i++){
    boss.x=anchor
    if(place)place(g,boss,anchor);else{g.player.x=anchor-300;g.player.y=0}
    g.time+=DT;g.patrol(DT)
    frames.push({t:g.time,ballLine:boss.ballLine?{...boss.ballLine}:null,ballWindup:boss.ballWindup,
      warn:boss.warn?{type:boss.warn.type,ball:!!boss.warn.ball}:null,twinT:boss.twinT??null,
      shots:g.shots.length,px:g.player.x,py:g.player.y,bx:boss.x,by:boss.y,bw:boss.w})
  }
  return {g,boss,zone,frames}
}

test('v56.40 campaign Ball-only boss (Punggol Coast): line rides the wind-up clock',()=>{
  const {frames}=bossFight(9,12)
  const lit=frames.filter(f=>f.ballLine)
  assert.ok(lit.length>30,'the line is painted across the 1.0 s wind-up (~60 frames): '+lit.length)
  for(const f of lit){
    assert.ok(f.ballWindup>0,'line only while winding up')
    assert.ok(near(f.ballLine.prog,1-f.ballWindup/1,.02),'prog tracks the wind-up clock')
    assert.equal(f.ballLine.flash,f.ballWindup<=.2,'flash only in the final 0.2 s')
  }
  assert.ok(frames.some(f=>!f.ballLine&&f.ballWindup===0),'no line outside the warning')
})

test('v56.40 campaign pattern boss (Clarke Quay): Ball line on the Ball warning only',()=>{
  const {frames}=bossFight(7,12)
  const ballWarn=frames.filter(f=>f.warn?.type==='ball')
  assert.ok(ballWarn.length>10,'a Ball warning window occurs')
  assert.ok(ballWarn.every(f=>f.ballLine),'every Ball-warning frame carries the line')
  const vertWarn=frames.filter(f=>f.warn?.type==='vertical')
  assert.ok(vertWarn.length>10,'a Vertical warning window occurs')
  assert.ok(vertWarn.every(f=>!f.ballLine),'the Vertical warning (no overlap on this kit) paints no Ball line')
  const progs=ballWarn.map(f=>f.ballLine.prog)
  assert.ok(Math.max(...progs)>.9&&Math.min(...progs)<.1,'prog sweeps the warning window')
})

test('v56.40 Twin Shot (Serangoon CCL): ball 2 gets its own line across the gap',()=>{
  const {frames}=bossFight(38,20)
  const gap=frames.filter(f=>f.twinT!=null)
  assert.ok(gap.length>5,'the 0.6 s twin gap occurs (~36 frames): '+gap.length)
  assert.ok(gap.every(f=>f.ballLine),'every twin-gap frame carries ball 2\'s line')
  for(const f of gap)assert.ok(near(f.ballLine.prog,1-f.twinT/.6,.03),'gap prog tracks the twin clock')
  // The two balls of the slot both leave: count shots across the run.
  assert.ok(frames.at(-1).shots>=4,'twin slots fired pairs of balls')
})

test('v56.40 overlap kit (Dhoby Ghaut NSL): the concurrent Ball lines during the Vertical warning',()=>{
  const {frames}=bossFight(125,20)
  const over=frames.filter(f=>f.warn?.type==='vertical'&&f.warn.ball)
  assert.ok(over.length>5,'an overlap Vertical warning occurs')
  assert.ok(over.every(f=>f.ballLine),'the concurrent Ball paints its line through the Vertical warning')
})

test('v56.40 dungeon kit: Ball line on the kit warning, full-height column span data',()=>{
  const events=[]
  const g=new Adventure(null,(k,v)=>events.push([k,v]),dice(3))
  Object.assign(g.s,{stage:1001,x:2040,level:560,seed:43})
  g.recalculate();g.load();g.s.hp=g.maxHP;g.s.mp=g.maxMP;g.s.pien=100
  g.s.dungeonClears={[dungeons[0].id]:{normal:true,hard:true,chaos:false,bestRank:'B'}}
  assert.ok(g.enterDungeon(dungeons[0].id,'normal'))
  const strikeDead=m=>{if(typeof m.z==='number')g.player.z=m.z;g.strike(m,1e12)}
  const position=(x,z=.5)=>Object.assign(g.player,{x,y:ground(z),z,grounded:true,upper:false})
  for(let room=1;room<=3;room++){
    for(const m of [...g.enemies])strikeDead(m)
    position(3825);assert.ok(g.interact())
  }
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,'boss room reached')
  const seen=[]
  for(let i=0;i<Math.round(8/DT);i++){
    g.s.hp=g.maxHP;g.player.immune=0
    position(boss.x+250,.5)
    g.step(DT,{})
    seen.push({warn:boss.warning?.type??null,ballLine:boss.ballLine?{...boss.ballLine}:null})
    if(seen.filter(f=>f.warn==='vertical').length>30)break
  }
  const ballWarn=seen.filter(f=>f.warn==='ball')
  assert.ok(ballWarn.length>30,'a dungeon Ball warning window occurs: '+ballWarn.length)
  assert.ok(ballWarn.every(f=>f.ballLine),'every dungeon Ball-warning frame carries the line')
  assert.ok(seen.filter(f=>f.warn!=='ball').every(f=>!f.ballLine),'no line outside the Ball warning')
  const progs=ballWarn.map(f=>f.ballLine.prog)
  assert.ok(Math.max(...progs)>.9&&Math.min(...progs)<.1,'dungeon line prog sweeps the warning')
  // The painter's full-height span inputs: the column now runs from
  // y=0 (lowest lane) to -backgroundHeight, past the upper ledge.
  assert.equal(g.zone.backgroundHeight,1500)
  assert.ok(-g.zone.backgroundHeight<ledge&&ledge<0,
    'the upper platform ledge ('+ledge+') sits inside the painted column span')
})
