import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {nativeSpell,spell,skillTable} from '../dist/js/progression/progression.js'
import {damagePosition,DAMAGE_STACK_SPACING,combatTextScale} from '../dist/js/render/renderer.js'
import {rehearsal} from '../dist/js/combat/rehearsal.js'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`)
const create=()=>new Adventure(null,()=>{},()=>.5)
test('all 495 skill samples retain line caps and unchanged tier anchor target counts/cooldowns',()=>{
// id8 slot 0 targets (v38.23): X grab cap +2/tier per the delta pack — targets are the new cap table, not the v31.3 baseline.
 const g=create(),rows=JSON.parse(readFileSync(new URL('../docs/SKILL_BASELINE_v31.3.json',import.meta.url)))
 assert.equal(rows.length,495)
 const stdB=level=>level>=150?[9,13]:level>=100?[8,11]:level>=80?[7,9]:level>=50?[6,7]:[5,5] // v57.00: the MT2 standard [lines, targets] by level (stage 0 mirrors the unlock row)
 for(const [id,level,slot,power,lines,targets,recovery,cooldown,span] of rows){
  const h=(id===1||id===7?nativeSpell:spell)({...g.s,id,level},slot)
  assert.ok(h.lines>=1&&h.lines<=12);assert.ok(h.power>0)
  if(![30,40,60,80].includes(level)&&id>=2&&!(id===2&&[0,1,2,5].includes(slot))){if(id!==6&&!(id===4&&(slot===2||slot===5))&&!(id===8&&slot===2)&&slot!==5)assert.equal(h.lines,slot===2?stdB(level)[0]:Math.min(12,lines));if(!(id===8&&slot===0)&&slot!==5)assert.equal(h.targets,slot===2?stdB(level)[1]:targets);if(slot===2||slot===5)close(h.cooldown,slot===2?8:40)} // v52.03: ulti cooldown is the flat standard 40s at every tier // v57.00: MT2 lines/targets/cooldown are the MT2 standard ladder and 8s at every tier (superseding the v31.3 baseline and the old 4s) // id4 slots 2/5 (v38.17): B waves and D lines follow the Penman pack tier ladders, not the v31.3 baseline // id8 slot 2 (v52.05): Big Chess lines are the fixed per-mob count B_LINES=6 (xxRome uniformity ruling), not the v31.3 baseline's nominal 2 // slot 5 (v56.41): D lines/targets follow the universal ulti standard ladder (6/8/10/12 lines, 8/12/16/20 targets), not the v31.3 baseline; the cap (<=12 lines) and 40s cooldown asserts above still cover D
  assert.ok(h.delay+h.tick*(h.lines-1)<=(id===0?Math.max(3.25,h.recovery):h.recovery)+1e-8)
  close(h.weights.reduce((s,w)=>s+h.power*w/h.weightSum,0),h.power)
 }
 assert.ok(skillTable.flat().every(h=>h[1]<=12))
})
test('12 individual numbers, uniform name-relative baseline spacing at multiple viewport scales, exact damage applied',()=>{
 const g=create(),m=g.enemies[0];m.hp=m.max=1000000
 const stats={...g.attackStats,crit:0}
 const cast=g.beginDamageCast()
 for(let i=0;i<12;i++)g.strike(m,100,0,1,false,stats,cast)
 assert.equal(m.hp,998800)
 const hits=g.effects.filter(f=>f.kind==='damage'&&f.life>0)
 assert.equal(hits.length,12);assert.equal(new Set(hits.map(f=>f.anchor)).size,1)
 for(const scale of [.5,1,2])for(let i=1;i<12;i++){
  const a=damagePosition(hits[i-1],g.time+.3,scale),b=damagePosition(hits[i],g.time+.3,scale)
  close((b.y-a.y)*scale,DAMAGE_STACK_SPACING*combatTextScale(scale)*scale);assert.equal(a.x,b.x)
 }
 g.strike(m,100,0,1,false,stats,cast);assert.equal(m.hp,998700)
 assert.equal(g.effects.filter(f=>f.kind==='damage'&&f.life>0).length,12)
 assert.equal(cast.targets.get(m).lines.length,12)
})
test('critical lines use separate skin and the same .8s lifetime without changing stack spacing',()=>{
 const g=create(),m=g.enemies[0];m.hp=m.max=1e6
 const cast=g.beginDamageCast()
 g.strike(m,100,0,1,false,{...g.attackStats,crit:100,critDamage:150},cast)
 g.strike(m,100,0,1,false,{...g.attackStats,crit:0},cast)
 const [a,b]=cast.targets.get(m).lines;assert.ok(a.critical);assert.equal(a.life,.8);assert.equal(b.life,.8)
 assert.equal(m.hp,999750);close(damagePosition(b,g.time,1).y-damagePosition(a,g.time,1).y,DAMAGE_STACK_SPACING)
})
test('all active attack casts keep their scheduled hits and use short tails except ultimates',()=>{
 for(let id=0;id<9;id++)for(const slot of [0,1,2,5]){
  if(id===2&&[0,1,2,5].includes(slot))continue // replaced by reference-specific timing tests
  const g=rehearsal(id,slot,150),f=g.visuals.at(-1),h=spell(g.s,slot)
  if(id===1){if(slot===2)assert.ok(g.kit.state.aircraft.length||g.kit.state.events.length,'Pen Ah B auto-cast deployed');else assert.equal(g.kit.state.casts.length,1);for(let i=0;i<760;i++)g.step(1/120,{});assert.ok(g.kit.state.hits>0);assert.equal(g.kit.state.projs.length,0);continue} // v57.00: Pen Ah's B auto-cast records no press cast — its signal is the deployed gunship/schedule
  if(g.kit){const a=g.kit.effects.at(-1);assert.equal(a.lines,h.lines);assert.ok(a.life>h.recovery);const before=g.enemies[0].hp,beforeSum=g.enemies.reduce((n,m)=>n+m.hp,0);for(let i=0;i<Math.ceil(a.life*120);i++)g.step(1/120,{});assert.ok(id===8&&(slot===2||slot===5)||id===0&&slot===2||id===6&&(slot===0||slot===2)?g.enemies.reduce((n,m)=>n+m.hp,0)<beforeSum:g.enemies[0].hp<before);continue} // v37.11: Ah Pen's washer only captures its forward zone — two of the four rehearsal mobs stand outside it, so the pack skill is checked on total damage like Pinkypen's area skills // v38.28: Pengu's Splash Splash is a travelling wave — the rehearsal dummy at +0.31 range sits in the dead zone between the origin and the first line's band (preview geometry), so X is checked on total damage too // v38.29: Big Splash's select zone is forward-only (pack §2.4) — rehearsal enemies[0] stands behind Pengu, so B is checked on total damage too
  if(id===7){const a=g.pengy.effects.at(-1);assert.equal(a.lines,h.lines);if(slot===1){/* v52.04: V's fx life is the sped-up collapse window — impact + .30 + (clearAt + .9)/3.29 + .25, with impact = busy - .42 and clearAt from buildVCollapse's authored plan ((busy + 3.0 - .95) - (impact + .30)); a.dur is the busy */const impact=a.dur-.42,clearAt=(a.dur+3.0-.95)-(impact+.30);assert.ok(Math.abs(a.life-(impact+.30+(clearAt+.9)/3.29+.25))<1e-6)}else assert.equal(a.life,h.recovery+[.5,3,2.9,0,0,2.6][slot]); /* v37.21: D's tail is busy + 2.6s by pack §19 (collapse + flood) */ /* v52.04: X's fx tail trimmed +.7 -> +.5 (light trim) */const before=g.enemies.reduce((n,m)=>n+m.hp,0);for(let i=0;i<Math.ceil(a.life*120);i++)g.step(1/120,{});assert.ok(g.enemies.reduce((n,m)=>n+m.hp,0)<before);continue} // v37.18: V's tail is busy + 3.0s by pack §20 (collapse physics + remains crumble-clear) — superseded for the fx LIFE by the v52.04 speed-up (the collapse plan itself is unchanged)
  if(id===3||id===4){const a=(id===4?g.dream:g.acoustic).effects.at(-1);assert.equal(a.lines,h.lines);assert.equal(a.times.length,id===4&&slot===1?1:h.lines);assert.ok(a.life>=a.finalAt);const before=g.enemies.reduce((n,m)=>n+m.hp,0);for(let i=0;i<Math.ceil(a.life*120);i++)g.step(1/120,{});assert.ok(g.enemies.reduce((n,m)=>n+m.hp,0)<before);continue}
  assert.ok(f&&f.lines<=12)
  const last=f.delay+(h.lines-1)*h.tick
  if(slot===5)assert.ok(f.duration-last>=.679)
  else close(f.duration-last,.14)
  // Actual events execute, not just display metadata.
  const before=g.enemies.reduce((a,m)=>a+m.hp,0)
  for(let i=0;i<Math.ceil((last+.3)*120);i++)g.step(1/120,{})
  assert.ok(g.enemies.reduce((a,m)=>a+m.hp,0)<before,`${id}/${slot}`)
 }
})
