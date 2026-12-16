import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {damagePosition,damageLabel,orderCombatEffects} from '../dist/js/render/renderer.js'
import {DAMAGE_LIFETIME,DAMAGE_RISE_SPEED,damageOpacity} from '../dist/js/combat/damage-text.js'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`)
const setup=()=>{const g=new Adventure(null,()=>{},()=>.5),m=g.enemies[0];Object.assign(m,{hp:1e8,max:1e8,speed:0,cool:100});g.player.immune=100;return {g,m}}
const advance=(g,seconds)=>{for(let t=0;t<Math.round(seconds*100);t++)g.step(.01,{})}
const hit=(g,m,cast,crit=0)=>g.strike(m,100,0,1,false,{...g.attackStats,crit,critDamage:150},cast)
test('both damage types follow the approved immediate rise and linear fade timeline',()=>{
 const {g,m}=setup(),cast=g.beginDamageCast();hit(g,m,cast);hit(g,m,cast,100)
 const rows=cast.targets.get(m).lines
 for(const f of rows){assert.equal(f.life,.8);assert.equal(f.max,.8)}
 for(const [age,opacity] of [[0,1],[.16,1],[.32,1],[.48,2/3],[.64,1/3],[.8,0]]){
  for(const f of rows)for(const scale of [.4,1,2]){
   const before=damagePosition(f,0,scale),after=damagePosition(f,age,scale)
   near((before.y-after.y)*scale,37.5*age)
   near(damageOpacity(.8-age),opacity)
   const c={save(){},restore(){},strokeText(){},fillText(){}}
   damageLabel(c,{...f,life:.8-age},age,scale);near(c.globalAlpha,opacity)
  }
 }
 assert.equal(DAMAGE_LIFETIME,.8);assert.equal(DAMAGE_RISE_SPEED,37.5)
 advance(g,.79);assert.equal(g.effects.filter(f=>f.kind==='damage').length,2)
 advance(g,.02);assert.equal(g.effects.filter(f=>f.kind==='damage').length,0)
})
test('five rapid 12-line casts stay independent, preserve pitch and paint newest on top',()=>{
 const {g,m}=setup(),casts=[]
 for(let k=0;k<5;k++){
  if(k)advance(g,.18)
  const a=g.beginDamageCast();casts.push(a)
  for(let i=0;i<12;i++)hit(g,m,a,i%2?100:0)
 }
 const rows=g.effects.filter(f=>f.kind==='damage');assert.equal(rows.length,60)
 const sorted=orderCombatEffects(rows,g.time,1)
 for(let k=0;k<5;k++){
  const group=sorted.slice(k*12,k*12+12);assert.ok(group.every(f=>f.anchor.order===casts[k].order))
  for(let i=1;i<12;i++)near(damagePosition(group[i],g.time,1).y-damagePosition(group[i-1],g.time,1).y,23)
 }
 assert.equal(m.hp,1e8-5*6*250)
 advance(g,.1);assert.equal(g.effects.filter(f=>f.kind==='damage').length,48)
})
test('delayed hits have full individual lifetime and inherit their moving cast anchor',()=>{
 const {g,m}=setup(),cast=g.beginDamageCast();hit(g,m,cast);advance(g,.2);hit(g,m,cast,100)
 const [a,b]=cast.targets.get(m).lines;near(a.life,.6);near(b.life,.8)
 near(damagePosition(b,g.time,1).y-damagePosition(a,g.time,1).y,23)
 const y=damagePosition(b,g.time,1).y;advance(g,.2);near(y-damagePosition(b,g.time,1).y,7.5)
 advance(g,.41);assert.ok(!g.effects.includes(a));assert.ok(g.effects.includes(b))
})
