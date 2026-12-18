import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {heroes} from '../dist/js/core/data.js'
import {nativeSpell,spell,values,attackSpeed,recoveryInterval,ST_BALANCE} from '../dist/js/progression/progression.js'
import {statsPanel} from '../dist/js/ui/panels.js'
import {createGear,template} from '../dist/js/progression/gear.js'
import {techniques} from '../dist/js/progression/techniques.js'
import {rehearsal} from '../dist/js/combat/rehearsal.js'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),`${a} != ${b}`)
const fresh=()=>new Adventure(null,()=>{},()=>.5)
test('stats displays actual basic attack seconds including class, training, gear and buffs',()=>{
 const g=fresh();g.ensureLevel(150)
 for(let id=0;id<9;id++){
  g.select(id)
  const check=()=>{const t=spell(g.s,6).recovery;close(t,id===1?.34:id===7?.636*1.65:recoveryInterval(heroes[id].rate,attackSpeed(g.s,values(g.s)))*(id===0?.30/.62:id===5?.79:id===6?.82:id===7?1.65:1));assert.ok(statsPanel(g).includes(`Attack Speed: <b>${t.toFixed(2)} Seconds</b>`));assert.match(statsPanel(g),/Lower seconds = faster attacks/);return t}
  const base=check();const gear=createGear(g.s,template(4,null,150));gear.potential=3;gear.lines=['speed','speed','speed'];g.s.profiles[id].kit[4]=gear.id
  if(id===1||id===7)close(check(),base);else assert.ok(check()<base)
  const buff=techniques[id].findIndex(m=>m.stat==='speed');if(id===0){const before=check();g.s.boosts[0]=10;close(spell(g.s,6).recovery,before*.85);g.s.boosts[0]=0}else if(buff>=0){const before=check();g.s.boosts[buff-3]=10;assert.ok(check()<before);g.s.boosts[buff-3]=0}
 }
})
test('ST has a higher total per target and repeatable DPS at every playable stage and shared haste',()=>{
 const g=fresh();g.ensureLevel(200)
 for(let level=20;level<=200;level++)for(let id=0;id<9;id++){
  const s={...g.s,id,level,boosts:[0,0]};const [mt,st,mt2]=[0,1,2].map(slot=>([1,5,6].includes(id)?nativeSpell:spell)(s,slot))
  assert.equal(st.targets,1);assert.ok(st.power>=mt2.power*ST_BALANCE.mt2CastLead-1e-8,`${id}/${level}/MT2`)
  assert.ok(st.power>mt.power)
  if(id===7)continue // approved v9 slower ST, tested against native reference factors separately
  for(const haste of [0,4,10,70,150,300])assert.ok(st.power/recoveryInterval(st.baseInterval,haste)>=ST_BALANCE.mt1DpsLead*mt.power/recoveryInterval(mt.baseInterval,haste)-1e-8,`${id}/${level}/${haste}`)
 }
})
test('ST locks onto one target even when several enemies overlap',()=>{
 for(let id=0;id<9;id++){
  const g=rehearsal(id,1,150);g.kit?.reset();if(id===2)g.chaosExecution.reset();if(id===4)g.dream.reset();if(id===7)g.pengy.reset();const m=g.enemies[0];g.events=[];g.visuals=[];g.player.attack=0;g.skillCD[1]=0;g.s.mp=g.maxMP
  m.hp=m.max=1e10;g.enemies=[m,{...m,id:1,x:m.x+1},{...m,id:2,x:m.x+2}];g.special(1)
  if(id===1)assert.equal(g.kit.state.lastTargetId,m.id);else if(g.kit){const a=g.kit.effects.at(-1);assert.deepEqual(id===0?a.targets:a.group??a.targets.map(t=>t.m),[m])}else if(id===2)assert.equal(g.chaosExecution.active.targetRef,m);else if(id===3)assert.equal(g.acoustic.effects.at(-1).focus,m);else if(id===7)assert.deepEqual(g.pengy.effects.at(-1).targets,[m]);else if(id===4)assert.deepEqual(g.dream.effects.at(-1).group,[m]);else assert.equal(g.visuals.at(-1).targets.length,1)
  const h=spell(g.s,1);for(let i=0;i<Math.ceil(h.recovery*120)+1;i++)g.step(1/120,{})
  assert.equal(g.enemies.filter(x=>x.hp<1e10).length,1)
 }
})
