import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {heroes} from '../dist/js/core/data.js'
import {nativeSpell,spell,values,attackSpeed,castFactors,recoveryInterval} from '../dist/js/progression/progression.js'
import {createGear,template} from '../dist/js/progression/gear.js'
import {techniques} from '../dist/js/progression/techniques.js'
import {rehearsal} from '../dist/js/combat/rehearsal.js'
import {flightAt} from '../dist/js/combat/skill-effects.js'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),`${a} != ${b}`)
const fresh=()=>{const g=new Adventure(null,()=>{},()=>.5);g.ensureLevel(150);return g}
test('the v52.03 standard clock governs seven casts at base, gear haste and cap',()=>{
 // v52.03: the nine per-class clocks are retired — every class reads the
 // same flat slot timings (X .60 / V .80 / B 1.00 / buffs .40 / D 1.50 /
 // Z .45) with recovery = the standard attack-speed scaling. Hero rates
 // remain distinct data (they feed other systems), they no longer set
 // cast clocks. Kujipen's custom slots stay covered by v34.3.
 const g=fresh();assert.deepEqual(heroes.slice(0,9).map(h=>h.rate),[.62,1,.48,.76,.96,.86,1.12,.70,.82]) // fork: Ah Nine (id 9) appended by her pack; legacy rates pinned unchanged
 assert.equal(new Set(heroes.map(h=>h.rate)).size,heroes.length) // v54: every roster class, all distinct — count derived from the roster
 const STD=[.6,.8,1,.4,.4,1.5,.45]
 const DCAST=[3.25,4.6,3.8,3,5,3,3.4,3,3] // v52.04: slot 5 (D) is the ulti band — per-class animation length in [3,5], not the v52.03 flat 1.5
 for(let id=0;id<9;id++){
  g.select(id);const s=g.s
  const old=Array.from({length:7},(_,slot)=>(g.kit||id===7?nativeSpell:spell)(s,slot))
  for(const slot of [0,1,2,3,4,5,6]){
   if(id===2&&[0,1,2,5].includes(slot))continue // custom clocks covered in v34.3
   const expected=slot===5?DCAST[id]:STD[slot]
   close(old[slot].baseInterval,expected);close(old[slot].recovery,recoveryInterval(expected,10))
  }
  const previous=s.profiles[id].kit.slice()
  const gear=createGear(s,template(4,null,150));gear.potential=3;gear.lines=['speed','speed','speed'];s.profiles[id].kit[4]=gear.id
  assert.equal(attackSpeed(s,values(s)),46)
  for(let slot=0;slot<7;slot++){
   if(id===2&&[0,1,2,5].includes(slot))continue
   const h=(g.kit||id===7?nativeSpell:spell)(s,slot);close(h.recovery,recoveryInterval(h.baseInterval,46));assert.ok(h.recovery<=old[slot].recovery)
   close(h.power,old[slot].power);if(slot>=2&&slot<=5)close(h.cooldown,old[slot].cooldown)
   assert.ok(h.delay+(h.lines-1)*(h.tick||0)<=h.recovery+1e-8) // v52.03: absolute standard delays + the tick-span cap keep every hit inside recovery
  }
  s.profiles[id].kit=previous
  // Native speed buffs independently affect the same clock.
  const buff=techniques[id].findIndex(m=>m.stat==='speed')
  if(buff>=0){s.boosts[buff-3]=10;assert.ok(spell(s,6).recovery<old[6].recovery);s.boosts[buff-3]=0}
 }
 assert.equal(recoveryInterval(.48,300),.18)
})
test('historical budgets match at unchanged tier anchors',()=>{
 const g=fresh(),old=JSON.parse(readFileSync(new URL('../docs/SKILL_BASELINE_v34.1.json',import.meta.url)))
 for(const {id,level,slot,spell:previous} of old){
  if(([3,4].includes(slot)&&level>=50&&level<80)|| (level>=30&&level<50||level>=60&&level<100)||id===7||id<2||id===4||id===2&&[0,1,2,5].includes(slot))continue // id4 (v38.17): Penman's budgets flow from the pack ladders through the shipped hierarchy normalizer — the v34.1 baseline predates the rework; per-cast totals are asserted by v35.2/v38.17 instead
  const h=([5,6].includes(id)?nativeSpell:spell)({...g.s,id,level,boosts:[0,0]},slot)
  for(const key of ['lines','targets','weightSum','duration']) // skill-numbers rework: 'power' is superseded — per-line % is now Skill Lv x Rate % (calibrated at Lv150 max Skill Lv, asserted by v38.35 + the diff table), not the v34.1 solver budget // v52.03: the timing keys (baseInterval/recovery/cooldown/delay/tick) are superseded game-wide by the flat timing standard, asserted by the clock test above — the v34.1 baseline timings no longer apply to any classif(previous[key]!==undefined&&!(id===4&&(slot===2&&['cooldown','lines'].includes(key)||slot===5&&['baseInterval','recovery','delay','tick','lines'].includes(key)))&&!(id===8&&slot===0&&key==='targets')&&!(id===6&&[0,2,6].includes(slot)&&key==='power')&&!(id===5&&[3,4].includes(slot)&&key==='duration')&&!(id===6&&[3,4].includes(slot)&&key==='duration')&&!(slot===5&&['lines','targets','weightSum'].includes(key)))close(h[key],previous[key]) // slot 5 lines/targets/weightSum (v56.41): D follows the universal ulti standard ladder (6/8/10/12 lines, 8/12/16/20 targets), not the v34.1 baseline // id8 slot 0 targets (v38.23): delta cap table // id4 lines (v38.17): B waves / D lines are pack-ladder values now // id6 power (v38.28/v38.29): the pack stage/line ladders (X, then V's 2-step Tier III chain) change the chain totals the hierarchy normalizer prices from, re-pricing Z/B/D stage powers by a shared factor — the v34.1 baseline predates the rework; per-cast totals are asserted by the batch gate tests // id5 buff durations (Pendy ladder cleanup): A/S durations follow the tier ladder 12/14/16/18/20 at tiers III-VII — the v34.1 baseline predates the extension past Lv50 // id6 buff durations (v38.30): Pengu A/S durations are the pack 5-rung tier ladder (12-16s), not the rank-capped baseline values
  if(slot!==5&&slot!==2)assert.deepEqual(h.weights,previous.weights) // v56.41: D weights arrays are rebuilt from the standard line counts // v57.00: slot 2's weights are uniform arrays of the standard line count (5/6/7/8/9), not the v34.1 baseline lengths
 }
})
test('actual casts capture the class clock and all hit events finish before recovery',()=>{
 for(let id=0;id<9;id++)for(const slot of [0,1,2,5,6]){
  const g=rehearsal(id,slot,150),h=spell(g.s,slot),f=g.visuals.at(-1)
  if(id===2&&slot===6){close(g.player.attack,h.comboSteps[0].recovery);assert.ok(g.twinFang.active);assert.ok(g.events.every(e=>e.at<=g.time+g.player.attack));continue}
  if(id===2&&[0,1,2,5].includes(slot)){close(g.player.attack,slot===2?0:h.recovery);assert.ok(slot===0?g.phantom.active:slot===1?g.chaosExecution.active:slot===2?g.areaSkills.starfall.effects.length:g.areaSkills.horizon.effects.length);continue} // v57.00: slot 2 auto-casts — no player attack lock (0), its effect still deploys // v37.7/v37.8: slots 2/5 live in their own modules now
  if(id===1){close(g.player.attack,slot===2?0:slot===0?.5:h.recovery);close(g.kit.state.busyUntil,slot===2?0:slot===0?.5:h.recovery);continue} // v57.00: slot 2's auto-cast sets neither a player lock nor a busy window // v50.31 (xxRome, via skill-names chat): Pen Ah's X stage-1 lockout is deliberately 0.50s (x1.25 on the v50.28 0.40s) in penah-skills.js — the controller lock, not the numbers-file recovery (0.4, unchanged)
  if(g.kit){const a=g.kit.effects.at(-1);if(id===6&&(slot===6||slot===0||slot===1||slot===2||slot===5)){close(g.player.attack,slot===2?0:a.dur);assert.ok(g.events.every(e=>e.at<=g.time+a.dur+1e-8));continue} // v57.00: Pengu's B auto-cast leaves the player unlocked (the pack stage duration remains the effect's own clock) // v38.27/v38.28/v38.29/v38.31: Pengu Z, X, V, B and D cast locks are the pack stage durations scaled by the stage cast-speed ratio (preview clocks), not the headline recovery
  close(g.player.attack,slot===2?0:(id===0||id===5)&&slot===5?(id===0?3.25:3):h.recovery);close(a.lock??a.dur,id===8&&slot===2?0:id===0&&slot===0?2.35*h.recovery/h.baseInterval:id===0&&slot===2?2.65:id===0&&slot===5?3.25:id===5&&slot===5?3:h.recovery);const timeline=Math.max(h.recovery,a.lock??0,a.life??0,a.dur??0);assert.ok((a.events||[]).every(t=>t<=timeline));assert.ok(g.events.every(e=>e.at<=g.time+timeline+1e-8));continue} // v57.00: slot 2 auto-casts impose no player attack lock; Pinkypen's B effect lock is 0 by design on the auto path (her press-path lock was the recovery)
  if(id===7){const a=g.pengy.effects.at(-1);close(g.player.attack,slot===2?0:h.recovery);close(a.dur,h.recovery);assert.ok(g.events.every(e=>e.at<=g.time+h.recovery+1e-8));continue} // v57.00: slot 2's auto-cast leaves the player unlocked; the effect's own duration is unchanged
  if(id===4){const a=g.dream.effects.at(-1);close(g.player.attack,slot===2?0:h.comboSteps?.[0].recovery??h.recovery);close(a.lock,slot===2?h.recovery:g.player.attack); /* v57.00: slot 2's auto-cast leaves the player unlocked; the effect's own lock stays the recovery */ assert.ok(g.events.every(e=>e.at<=g.time+((slot===2||slot===5)?a.finalAt:g.player.attack)+1e-8));continue} // v38.19: Bed Drop's six waves land over ~1.84s, past the 0.82s cast clock — the 3s cooldown, not the clock, gates recast (pack §6). v38.21: Goodnight ByeBye's events run to the finale impact at 0.74*T (pack §9), gated by its 40s cooldown
  if(id===3){const a=g.acoustic.effects.at(-1);close(g.player.attack,slot===2?0:slot===6?h.comboSteps[0].recovery:h.recovery);close(a.lock,slot===2?h.recovery:g.player.attack); /* v57.00: slot 2's auto-cast leaves the player unlocked; the effect's own lock stays the recovery */ if(slot!==6)assert.ok(g.events.every(e=>e.at<=g.time+h.recovery+1e-8));continue}
  close(g.player.attack,h.recovery);close(f.castRecovery,h.recovery)
  if(slot===6)continue
  assert.ok(g.events.every(e=>e.at<=g.time+h.recovery+1e-8))
  close(f.delay,h.delay);close(f.tick,h.tick)
  if(f.projectile==='airlift')for(let i=0;i<7;i++){
   const p=flightAt(f,[100,0],f.delay*.85,i,0);assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));assert.ok(p.visible)
  }
  const before=g.enemies.reduce((sum,m)=>sum+m.hp,0)
  for(let i=0;i<Math.ceil(h.recovery*120)+1;i++)g.step(1/120,{})
  assert.ok(g.enemies.reduce((sum,m)=>sum+m.hp,0)<before)
  assert.equal(g.events.length,0)
 }
})
test('buff cast recovery is captured before its own haste, fixed cooldown unchanged',()=>{
 for(let id=0;id<9;id++)for(const slot of [3,4]){
  const g=fresh();g.select(id);g.s.mp=g.maxMP
  const h=spell(g.s,slot);g.special(slot)
  if(id===6){const a=g.kit.effects.at(-1);close(g.player.attack,(slot===3?.7:.8)*h.recovery/h.baseInterval);close(a.dur,g.player.attack);close(g.skillCD[slot],h.cooldown);assert.equal(g.s.boosts[slot-3],0);g.enemies=[];g.player.immune=1e6;const steps6=Math.ceil(g.player.attack*120)+2;for(let i=0;i<steps6;i++)g.step(1/120,{});assert.ok(Math.abs(g.s.boosts[slot-3]-h.duration)<.05,'boost timer starts at cast end at full duration (decaying since)');continue} // v38.30: Pengu A/S are pack buff casts — the lock is the 0.7s/0.8s cast scaled by the cast-speed ratio, the fixed cooldown runs from cast start, and the buff timer starts at cast END
  close(g.player.attack,h.recovery);close(g.skillCD[slot],h.cooldown);close(g.s.boosts[slot-3],h.duration)
  if(id===1)close(g.kit.state.busyUntil,h.recovery);else if(g.kit)close(g.kit.effects.at(-1).lock??g.kit.effects.at(-1).dur,h.recovery);else if(id===7)close(g.pengy.effects.at(-1).dur,h.recovery);else if(id===4)assert.equal(g.dream.effects.at(-1).slot,slot);else assert.ok(g.visuals.at(-1).duration<=.48)
 }
})
