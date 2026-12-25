import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {activeMapIds,stages} from '../dist/js/world/network.js'
import {layout,dice} from '../dist/js/core/data.js'
import {mobTerritory,displaceMob} from '../dist/js/combat/mob-movement.js'

const fresh=()=>new Adventure(null,()=>{},dice(71))
const setup=()=>{
  const g=fresh(),m=g.enemies.find(e=>e.base===0&&!e.elite)
  Object.assign(m,{x:800,left:760,right:840,hp:1e6,max:1e6,speed:100,dir:1,style:0})
  g.enemies=[m];g.player.x=1400;g.player.y=0;g.player.immune=1e6;g.started=true
  return {g,m}
}
const hit=(g,m,amount=10)=>g.strike(m,amount,0,1,false,{...g.attackStats,crit:0})
const walk=(g,seconds)=>{for(let i=0;i<Math.round(seconds*60);i++){g.time+=1/60;g.patrol(1/60)}}

test('unhit regular mobs roam even near the player; zero damage does not aggro',()=>{
  const {g,m}=setup();g.player.x=650;m.dir=1
  g.patrol(.1);assert.equal(m.x,800);assert.equal(m.aggro,false)
  hit(g,m,0);assert.equal(m.aggro,false)
  walk(g,4);assert.ok(m.x>=m.territory.left&&m.x<=m.territory.right)
})
test('damage initiates persistent pursuit outside old patrol bounds and proximity radius',()=>{
  const {g,m}=setup();hit(g,m);assert.equal(m.aggro,true);assert.equal(m.hp,999990)
  walk(g,1);assert.ok(m.x>m.right);assert.ok(Math.abs(m.x-956)<1e-6)
  walk(g,4);assert.equal(m.x,1400)
  g.player.x=450;walk(g,7);assert.equal(m.x,450)
  walk(g,1);assert.equal(m.x,450)
})
test('multiple damaged mobs converge and overlap without blocking, spreading or overshoot',()=>{
  const {g,m}=setup();const second={...m,id:200,x:1600,left:1560,right:1640,speed:137,dir:-1,elite:true}
  const third={...m,id:201,x:1250,left:1210,right:1290,speed:70}
  const untouched={...m,id:202,x:1000,left:960,right:1040}
  g.enemies=[m,second,third,untouched];for(const e of [m,second,third])hit(g,e)
  walk(g,5);assert.deepEqual([m.x,second.x,third.x],[1400,1400,1400]);assert.equal(untouched.aggro,false)
  assert.ok(untouched.x>=untouched.territory.left&&untouched.x<=untouched.territory.right)
  g.player.x=1000;walk(g,5);assert.deepEqual([m.x,second.x,third.x],[1000,1000,1000])
})
test('stun, bind via stun, reservation and confusion interrupt pursuit without clearing aggro',()=>{
  const {g,m}=setup();hit(g,m);m.stun=1;m.bound=1
  walk(g,.5);assert.equal(m.x,800);assert.equal(m.aggro,true)
  m.stun=0;m.bound=0;m.reserved=true;walk(g,.5);assert.equal(m.x,800)
  m.reserved=false;m.confused=1;walk(g,.5);assert.ok(m.x<800);assert.equal(m.aggro,true)
  const before=m.x;m.confused=0;walk(g,.5);assert.ok(m.x>before)
})
test('all active map spawn territories include original spawn and stay on safe physical lanes',()=>{
  let count=0
  for(const id of activeMapIds){
    const zone=stages[id],map=layout(id)
    for(const spot of map.spawns){
      const t=mobTerritory(map,zone,spot);count++
      assert.ok(t.left<=spot.x&&spot.x<=t.right,`${zone.name}: spawn outside territory`)
      if(zone.plane25d&&!spot.upper){assert.ok(spot.z>=0&&spot.z<=1)}else if(spot.y<0){
        const ledge=map.platforms.find(a=>a.y===spot.y&&spot.x>=a.x&&spot.x<=a.x+a.w)
        assert.ok(ledge&&t.left>=ledge.x&&t.right<=ledge.x+ledge.w,zone.name)
        if(zone.town)for(const pt of [...(zone.nodes??[]),...map.chests]){
          if(pt.y===spot.y&&pt.x>=ledge.x&&pt.x<=ledge.x+ledge.w){
            assert.ok(pt.x+165<=t.left+1e-8||pt.x-165>=t.right-1e-8,`${zone.name}: protected corridor`)
          }
        }
      }
    }
  }
  assert.ok(count>1000)
})
test('elevated mob stops at ledge edge; push and pull use pursuit bounds',()=>{
  const g=fresh(),m=g.enemies.find(e=>e.base<0);g.enemies=[m];g.player.immune=100
  Object.assign(m,{hp:1e6,max:1e6,speed:100,style:0});hit(g,m)
  g.player.x=g.zone.length;g.player.y=0
  walk(g,100);assert.equal(m.x,m.territory.right)
  displaceMob(m,g.zone.length+1000);assert.equal(m.x,m.territory.right)
  displaceMob(m,-1000);assert.equal(m.x,m.territory.left)
  assert.ok(m.y<=m.base)
})
test('a real projectile provokes only the enemy it damages, and reflected damage also provokes',()=>{
  const {g,m}=setup(),other={...m,id:100,x:1800,left:1760,right:1840}
  g.enemies.push(other);g.player.x=700;g.player.y=0;g.player.dir=1;m.y=0
  g.shoot({x:700,y:-35,vx:700,vy:0,amount:10,range:300,limit:1,noAim:true})
  g.projectiles(.2);assert.equal(m.aggro,true);assert.equal(other.aggro,false)
  g.strike(other,10,0,1,true);assert.equal(other.aggro,true)
})
test('dead mobs respawn unprovoked and loading resets transient aggro',()=>{
  const g=fresh(),m=g.enemies.find(e=>!e.elite&&e.base===0),id=m.id
  hit(g,m);assert.equal(m.aggro,true);assert.equal(g.wave[id].aggro,false)
  hit(g,m,1e10);g.player.immune=100;g.addBoss=()=>{}
  for(let i=0;i<250;i++)g.step(1/60,{})
  const replacement=g.enemies.find(e=>e.id===id&&e.hp>0)
  assert.ok(replacement&&replacement!==m);assert.equal(replacement.aggro,false)
  hit(g,replacement);g.load();assert.ok(g.enemies.every(e=>!e.aggro))
})
test('boss retains proximity activation and original arena bounds',()=>{
  const {g,m}=setup();Object.assign(m,{boss:true,aggro:false,x:800,left:760,right:840,speed:100,cool:100})
  g.player.x=900;g.patrol(.1);assert.ok(m.x>800);assert.equal(m.aggro,false)
  hit(g,m);g.player.x=2000;walk(g,5);assert.equal(m.x,840)
})
test('unprovoked ranged mobs do not shoot; aggroed mobs fire only in range',()=>{
  const {g,m}=setup();Object.assign(m,{style:3,cool:0,speed:0});g.player.x=1000
  g.patrol(.1);assert.equal(g.shots.length,0)
  hit(g,m);g.player.x=1400;g.patrol(.1);assert.equal(g.shots.length,0)
  g.player.x=1000;g.patrol(.1);assert.equal(g.shots.length,1);assert.equal(g.shots[0].source,m)
})
test('actual melee hit keeps per-cast damage target cap when many mobs overlap',()=>{
  const {g,m}=setup();g.select(2);g.ensureLevel(150);g.player.x=1200;g.player.dir=1;g.player.attack=0
  const targets=Array.from({length:20},(_,i)=>({...m,id:200+i,x:1250,y:0,base:0,aggro:false,hp:1e9,max:1e9}))
  g.enemies=targets;g.attack();for(let i=0;i<20;i++)g.step(1/120,{})
  const damaged=targets.filter(e=>e.hp<1e9);assert.equal(damaged.length,6)
  assert.ok(damaged.every(e=>e.aggro));assert.ok(targets.filter(e=>e.hp===1e9).every(e=>!e.aggro))
  const labels=g.effects.filter(e=>e.kind==='damage');assert.equal(new Set(labels.map(e=>e.anchor)).size,damaged.length)
})
