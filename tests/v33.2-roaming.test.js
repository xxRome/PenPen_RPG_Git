import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {activeMapIds,stages} from '../dist/js/world/network.js'
import {layout,dice} from '../dist/js/core/data.js'
import {ROAMING,initRoaming,walkMob,mobTerritory,displaceMob} from '../dist/js/combat/mob-movement.js'

const fresh=(random=dice(71))=>new Adventure(null,()=>{},random)
const mob=(id=0)=>initRoaming({id,seed:4321,x:500,base:0,left:460,right:540,territory:{left:135,right:1800},speed:100,dir:1,aggro:false})
const tick=(m,seconds,playerX=1000)=>{for(let i=0;i<Math.round(seconds*60);i++)walkMob(m,playerX,1/60,m.aggro&&!m.confused)}
test('all regular mobs have brief spawn pauses, varied speeds, and independent random streams',()=>{
  const mobs=Array.from({length:100},(_,i)=>mob(i));let count=0
  for(const m of mobs){
    assert.equal(m.roamState,'spawn');assert.ok(m.roamTime>=ROAMING.spawnMin&&m.roamTime<=ROAMING.spawnMax)
    assert.ok(m.roamSpeed>=.85&&m.roamSpeed<=1.15);tick(m,.1);assert.equal(m.x,500)
    tick(m,.5);assert.equal(m.roamState,'walk');if(m.x!==500)count++
  }
  assert.ok(count>95);assert.ok(new Set(mobs.map(m=>m.roamSpeed)).size>90)
  assert.deepEqual(mob(1),mob(1));assert.notEqual(mob(1).roamSeed,mob(2).roamSeed)
})
test('roaming leaves original patrol, includes random pauses and smooth acceleration',()=>{
  const m=mob(9);let min=m.x,max=m.x,paused=0,walking=0
  for(let i=0;i<60*120;i++){
    const old=m.x,v=m.roamVelocity;walkMob(m,1000,1/60,false)
    assert.ok(m.x>=135&&m.x<=1800)
    assert.ok(Math.abs(m.x-old)<=m.speed*m.roamSpeed/60+1e-8)
    if(m.roamState==='walk'&&Math.abs(m.roamVelocity)>0)walking++
    if(m.roamState==='idle'&&m.roamVelocity===0)paused++
    min=Math.min(min,m.x);max=Math.max(max,m.x)
  }
  assert.ok(min<460&&max>540);assert.ok(paused>60&&walking>60)
  const start=mob();Object.assign(start,{roamState:'walk',roamTime:4,roamTurn:20,roamTarget:1600})
  walkMob(start,1000,.05,false);assert.ok(start.roamVelocity>0&&start.roamVelocity<start.speed*start.roamSpeed)
})
test('every map spawn roams within its original supporting territory, including protected town lanes',()=>{
  let n=0
  for(const id of activeMapIds){const z=stages[id],map=layout(id)
    for(const [i,spot] of map.spawns.entries()){
      const territory=mobTerritory(map,z,spot),m=initRoaming({...spot,id:i,seed:Math.imul(i+1,91771)^id,speed:90,dir:1,territory})
      for(let t=0;t<200;t++){walkMob(m,2000,.05,false);assert.ok(m.x>=territory.left-1e-8&&m.x<=territory.right+1e-8,z.name)}
      n++
    }
  }
  // Mob-spawns pass (xxRome, 2026-12-23): the floor tracks the tuned
  // totals in dist/js/world/mob-spawns.js (3,572 spawns game-wide, down
  // from 4,000+ under the old per-record populations).
  assert.ok(n>3500)
})
test('damage overrides both spawn and idle pauses, with no combat RNG consumed by roaming',()=>{
  let draws=0;const g=fresh(()=>{draws++;return .9}),m=g.enemies.find(e=>e.base===0&&!e.elite)
  g.enemies=[m];g.player.immune=1e6;g.player.x=m.territory.right;g.player.y=0
  m.x=m.territory.left+100;m.speed=100;m.roamState='idle';m.roamTime=2;m.roamVelocity=0
  const before=m.x,d=draws;g.patrol(.1);assert.equal(m.x,before);assert.equal(draws,d)
  g.strike(m,0,0,1);assert.equal(m.aggro,false)
  g.strike(m,1,0,1);assert.equal(m.aggro,true);g.patrol(.1);assert.ok(Math.abs(m.x-before-15.6)<1e-8)
  const n=mob(2);n.aggro=true;const x=n.x;walkMob(n,1000,.1,true);assert.ok(n.x>x)
})
test('respawn starts fresh, without aggro or stale velocity, and template is untouched',()=>{
  const g=fresh(),m=g.enemies.find(e=>e.base===0&&!e.elite),template=g.wave.find(e=>e.id===m.id)
  assert.equal(template.roamState,undefined);g.player.immune=1e6;g.addBoss=()=>{}
  m.roamVelocity=80;g.strike(m,1e10,0,1);assert.equal(m.aggro,true)
  for(let i=0;i<185;i++)g.step(1/60,{}) // fork x1.3 pass: respawn is 3s (was 4s/240 steps) — land just after it, inside the spawn pause
  const r=g.enemies.find(e=>e.id===m.id&&e.hp>0)
  assert.ok(r&&r!==m);assert.equal(r.aggro,false);assert.equal(r.roamState,'spawn');assert.equal(r.roamVelocity,0);assert.equal(r.x,template.x)
  assert.equal(template.roamState,undefined);assert.equal(template.aggro,false)
})
test('displacement uses the platform territory even while unprovoked, and bosses retain arena limits',()=>{
  const m=mob();displaceMob(m,9999);assert.equal(m.x,1800);displaceMob(m,-9999);assert.equal(m.x,135)
  const boss={...mob(),boss:true,x:500,left:460,right:540,dir:1};walkMob(boss,1000,.2,false);assert.equal(boss.x,520)
  walkMob(boss,1000,2,true);assert.equal(boss.x,540);displaceMob(boss,-1000);assert.equal(boss.x,460)
})
test('stun and reservation freeze roaming, without clearing damage-triggered pursuit',()=>{
  const g=fresh(),m=g.enemies.find(e=>e.base===0);g.enemies=[m];g.player.immune=1e6
  Object.assign(m,{roamState:'walk',roamTime:4,roamTurn:10,roamVelocity:60,roamTarget:m.territory.right,stun:1})
  const x=m.x;g.patrol(.1);assert.equal(m.x,x);assert.equal(m.roamVelocity,0);assert.equal(m.roamTime,4)
  m.stun=0;m.reserved=true;g.patrol(.1);assert.equal(m.x,x);assert.equal(m.roamTime,4)
  m.reserved=false;g.player.x=m.territory.right;g.strike(m,1,0,1);g.patrol(.1);assert.equal(m.aggro,true);assert.ok(m.x>x)
})
