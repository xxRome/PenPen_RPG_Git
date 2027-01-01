import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {nativeSpell,spell,values,unlock,recoveryInterval,ST_BALANCE,hierarchyFactor} from '../dist/js/progression/progression.js'
import {mobility} from '../dist/js/progression/classes.js'
import {skillsPanel} from '../dist/js/ui/panels.js'
import {defaults} from '../dist/js/ui/controls.js'
import {compact} from '../dist/js/core/numbers.js'
import {readFileSync} from 'node:fs'
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} != ${b}`)
const fresh=(id=0,level=150)=>{const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(id);return g}
const fields=['Damage per line','Number of lines','Mob Count','Base Delay (ms)']
const attacks=[6,0,1,2,5]
const old=JSON.parse(readFileSync(new URL('../docs/SKILL_BASELINE_REBALANCED35.json',import.meta.url))) // Rebalanced 35pct (2026-12-23): pair baseline re-captured from the post-rebalance build; the v34.1 baseline remains in docs for history // v41.00 (2026-12-23): re-captured again from the post-rescale build (whole-number %s on the x10 scale; D rows on the 5s-of-ST budget) — the file keeps its name as the pair's live snapshot
function setup(id,level,count=35,dir=1){
 const g=fresh(id,level),src=g.enemies[0]
 g.map={...g.map,platforms:[],solids:[],coins:[],stamps:[],chests:[]}
 Object.assign(g.player,{x:1400,y:0,dir,immune:1e6,attack:0,grounded:true,vy:0})
 g.enemies=Array.from({length:count},(_,i)=>({...src,id:100+i,x:1400+dir*(72+i*2),y:0,base:0,w:74,hp:1e13,max:1e13,speed:0,stun:0,bound:0,confused:0,cool:1e6}))
 g.patrol=()=>{};g.s.mp=g.maxMP;g.effects=[];return g
}
test('all nine skill panels show complete consistent metrics including locked skills, buffs, mobility and correct combo step count',()=>{
 for(const level of [1,10,20,150])for(let id=0;id<9;id++){
  const g=fresh(id,level),html=skillsPanel(g,defaults),steps=id===1?spell(g.s,6).combo.steps+2:id===0?spell(g.s,6).combo.steps:id===5?6:id===6?spell(g.s,6).combo.steps+spell(g.s,0).combo.steps+(spell(g.s,1).comboSteps?.length||0):id===8?spell(g.s,6).combo.steps+spell(g.s,0).combo.steps+spell(g.s,1).combo.steps:0,rows=(steps?8+steps-(id===0?1:[1,5].includes(id)?2:3):id===2?11+spell(g.s,6).combo.steps+(mobility(g.s).comboSteps.length-2):[3,7].includes(id)?7+spell(g.s,6).combo.steps:id===4?10+spell(g.s,6).combo.steps+Math.max(0,(spell(g.s,0).comboSteps?.length??0)-2)+Math.max(0,(spell(g.s,1).comboSteps?.length??0)-3):8)+1 // v56.39: +1 for the capstone F row on every panel // id2 rows track the Voidstep chain length (v37.6: 1 step at Lv1-19, 5 at the top; the constant assumed the old 2) // id4 (v38.17): Penman's Rev 3 ladders — X steps past the old 2 and V steps past the old 3 each add a panel row
  for(const field of fields){const alternate={'Damage per line':'Base damage reference','Number of lines':'Projectiles','Mob Count':'Penetration / area'}[field];assert.equal(html.split(field+'</dt>').length-1+(alternate?html.split(alternate+'</dt>').length-1:0)+(field==='Damage per line'?html.split('Damage per shot</dt>').length-1:0),rows,`${id}/${level}/${field}`)} // v50.46 (xxRome, via Skills Edit chat): Ah Pen's V window shows 'Damage per shot' instead of 'Damage per line' (hold-stream, 1 projectile = 1 hit) — counted in the same label family
  if(id===1)assert.equal(html.split('Base damage reference</dt>').length-1,steps)
  assert.equal(html.split('class="skillDescription"').length-1,9) // v56.39: 9 skill rows incl. capstone F
  assert.equal(html.split('class="comboStep"').length-1,steps?steps:id===2?spell(g.s,6).combo.steps+4+mobility(g.s).comboSteps.length:[3,7].includes(id)?spell(g.s,6).combo.steps:id===4?(spell(g.s,6).combo.steps+(spell(g.s,0).comboSteps?.length??0)+(spell(g.s,1).comboSteps?.length??0))+Math.max(0,5-(spell(g.s,0).comboSteps?.length??0)-(spell(g.s,1).comboSteps?.length??0)):0) // id2: Z steps + V's 4 stages (rendered even while V is locked; spell() only populates comboSteps from Lv20) + the Voidstep chain (5 at the top tiers since v37.6, was a flat +6 with the old 2-blink C) // id4 (v38.17): comboStep rows = the three Rev 3 chains' steps + locked X/V placeholder rows (5 baseline, replaced as the chains unlock)
  assert.equal(html.split('class="skillCooldown"').length-1,6) // v56.39: F's 60s cooldown is the sixth cooldown row // v37.10: X gained its real cooldown (2s then; v45.04: standardised to 1s — cooldownInfo renders a row for any non-zero cooldown, so the count is unchanged), so Ah Pen's panel shows 6 cooldown rows // v52.03: every class shows exactly the five standard cooldown rows (B 4s, D 40s, A 30s, S 30s, C 0.8s) — Ah Pen's X row is gone (CD none) and Pen Ah's B/A/S rows appear now that her spells carry the standard cooldowns (her panel showed 2)
  assert.ok(!html.includes('NaN')&&!html.includes('undefined')&&!html.includes('Infinity'))
  if(level===1)assert.match(html,/Unlock-level stats/)
 }
})
test('per-line coefficients reflect SP and actual unequal-hit weights; mobility metadata matches its attack type',()=>{
 const g=fresh(1),h=spell(g.s,1),amounts=h.weights.map(w=>h.power*w/h.weightSum),format=n=>n.toFixed(1)+'%'
 const html=skillsPanel(g,defaults)
 assert.ok(html.includes(format(amounts[0])))
 g.train(1,100);const upgraded=spell(g.s,1),u=upgraded.weights.map(w=>upgraded.power*w/upgraded.weightSum)
 assert.ok(skillsPanel(g,defaults).includes(format(u[0])))
 const moves=[66,101.5,.435,0,0,0,95,0,0];for(let id=0;id<9;id++){ // Rebalanced 35pct (2026-12-23): C factors retuned — Gale Recoil 66, Rocket Hop 101.5, Voidstep top factor .435, Pengu Slide 95
  g.select(id);const m=mobility(g.s);assert.equal(m.damage,moves[id]);assert.equal(m.targets,id===0?3:id===2?9:id===1||id===6?null:0)
  assert.ok(skillsPanel(g,defaults).includes(m.targets===null?'All in reach</dd>':`${m.targets}</dd>`))
 }
})
test('Kujipen combo displays each actual per-step multiplier, lines, target cap and unbuffed delay',()=>{
 for(const level of [1,10,20,30,60,100,150]){
  const g=fresh(2,level),h=spell(g.s,6),html=skillsPanel(g,defaults)
  // v52.11: the step lock (baseDelay) is displayed as the Cast time row in
  // seconds; the Base Delay (ms) row now shows the step's true wind-up
  // (c.delay) — the old pin asserted the lock under the Base Delay label.
  for(const c of h.comboSteps){assert.ok(html.includes('Combo '+c.step+'</b>'));assert.ok(html.includes(c.percent.toFixed(1)+'%</dd>'));assert.ok(html.includes('<dd>'+compact(c.baseDelay,2)+'s</dd>'));assert.ok(html.includes('<dd>'+Math.round(c.delay*1000)+'</dd>'));assert.equal(c.targets,h.combo.targets)}
  assert.deepEqual(h.comboSteps.map(c=>Math.round(c.baseDelay*1000)),[515,525,535,663].slice(0,h.combo.steps)) // v52.03: step durations are the standard .45/.45/.45/.5625; baseDelay = duration + the kit's breathing gap (65/75/85/100ms)
 }
})
test('ranged max-stage profiles and cooldowns use deliberate class-specific values',()=>{
 const expected=[[[5,4,450],[9,6,600],[6,1,800],[9,13,1000,8],[12,20,3250,40]],[[2,5,450],[5,14,600],[6,1,800],[9,13,1000,8],[12,20,4600,40]]] // v57.00: B (4th row) is the MT2 standard for both classes — 9 lines / 13 targets / CD 8 (was Ah Pen 3/9/4, Pen Ah 6/18/4) // v37.10: Ah Pen X (slot 0) is the cloud rain — 9 dive lines over 6 targets at tier VII. v37.11: B (slot 2) is the Laundry Cyclone — 3 wash-tick lines, pull cap 9, 4s cooldown. v37.13: D (slot 5) is the Bedroom Barrage — pack cooldown 30s // v50.39 (xxRome, via Skills Edit chat): Ah Pen V (slot 1) lines per hit halved — max-stage lines 12 -> 6 (targets/baseInterval unchanged) // v52.03: baseIntervals and B/D cooldowns are the flat standard for BOTH classes (Z .45, X .60, V .80, B 1.00/CD 4, D 1.50/CD 40 — Pen Ah's native profile previously carried her own 1000/960/1104/880/1300 clocks and 5.5/44 cooldowns); lines/targets unchanged // v52.04: D baseInterval is the ulti band (Ah Pen 3.25s barrage, Pen Ah 4.6s fleet show) // v56.41: D max-stage rows are the universal ulti standard for both classes — 12 lines / 20 targets (Ah Pen targets 25 -> 20; Pen Ah native lines 9 -> 12, targets 28 -> 20)
 for(let id=0;id<2;id++){const g=fresh(id);for(const [i,slot] of attacks.entries()){
  const h=nativeSpell(g.s,slot),row=expected[id][i];assert.deepEqual([h.lines,h.targets,Math.round(h.baseInterval*1000)],row.slice(0,3));if(row.length===4)assert.equal(h.cooldown,row[3]);assert.ok(h.power>0)
 }}
})
test('ranged pair retains expected throughput budget at unchanged evolution milestones, allowing only ST-floor MT caps',()=>{
 // Skill-numbers rework: pair throughput is asserted at the Lv150
 // calibration anchor with both slots at max Skill Lv, where the new
 // Rate-formula totals reproduce the pre-rework totals.
 for(const level of [150])for(const slot of attacks){
  if(level<unlock(slot))continue
  const fixed=slot===2||slot===5,rows=[0,1].map(id=>{const g=fresh(id,level);g.s.sharedBuild.learned={[slot]:150};return {s:g.s,h:nativeSpell(g.s,slot),boss:values(g.s).bossFactor}})
  const a=rows[0],buff=nativeSpell(a.s,3),uptime=level>=20?buff.duration/buff.cooldown:0,training=values(a.s).speed
  function rate(h,id,boss){const weight=slot===1?boss*(h.move?.boss||1):slot===6?1:Math.sqrt(h.targets);const period=fixed?h.cooldown:h.recovery;const gain=id===0&&!fixed&&uptime?(buff.name==='Kuji Help'?1+uptime*(1/(.85/1.25)-1):1+uptime*(h.recovery/recoveryInterval(h.baseInterval,training+buff.value)-1)):1;return h.power*weight/period*gain} // v37.12: Ah Pen's A is the Kuji Help buff now — attack speed x1.25 and recovery x0.85 while active (rate x1/0.68), not the old +speed stat
  const before=rows.reduce((n,r,id)=>n+rate(old.find(x=>x.id===id&&x.level===level&&x.slot===slot).spell,id,r.boss),0)
  const after=rows.map((r,id)=>rate(r.h,id,r.boss));const total=after[0]+after[1]
  // v36.9: MT2 may also be RAISED to the MT1 x1.15 floor (MT2 > MT1 rule),
  // so its pair throughput may grow by up to that floor ratio per class;
  // every other slot's pair throughput still never grows.
  // v57.00: slot 2 re-anchored — the universal MT2 base (200/1.00) replaces the old solver-era B bases and the cooldown doubles to 8s, so the pair's raw-layer total lands at 0.04837x the pre-standard baseline (measured); cap .055, floor .04 below.
  const growCap=slot===6?.22:slot===2?.055:slot===5?.05:slot===0?.11:slot===1?.12:1+1e-5 // v52.07 (numbers pack): the pair's raw-layer totals are CUT to the framework (measured vs the REBALANCED35 baseline: Z x0.196, X x0.091, V x0.106, B x0.192, D x0.036) — the caps below the old growth caps are the pack's deliberate cuts, re-anchored with headroom // epsilon widened from 1e-7: Rate % stored to 6dp // v52.03: slot 6 (Z) — the standard .45s press replaces Ah Pen's .62s and Pen Ah's 1.0s clocks, so the pair's raw power/recovery throughput grows x1.68275 with powers unchanged (measured; cap 1.69) // v52.03: slot 0 (X) — Pen Ah's X clock converges .96s -> .60s standard on top of the v50.31 tripling, so the pair total grows x3.68932 (measured; cap 3.7); Ah Pen's X share is timing-unchanged // v52.03: slot 2 (B) — Pen Ah's B cooldown converges 5.5s -> 4s standard, growing the pair total x1.17734 (measured; floor 1.19) on top of the ST-floor cap // v52.03: slot 1 (V) growCap 1.41 — pair total grows x1.39994 (measured) as Pen Ah's V clock converges 1.104s -> .80s
  assert.ok(total<=before*growCap,`${level}/${slot} ${total/before}`)
  // v36.9: the ladder trims inverted skills hard (Ah Pen's basic mirror
  // total was ~2.7x his MT1; Pen Ah's MT1 out-totalled her MT2), so the
  // anti-gutting floor for MT1/Basic is .25; MT2 keeps the .70 floor.
  if(slot===0)assert.ok(total>=before*.07);else if(slot===6)assert.ok(total>=before*.16);else if(slot===2)assert.ok(total>=before*.04);else if(slot===1)assert.ok(total>=before*.09,`${level}/${slot} total`) // v52.07: anti-gutting floors re-anchored under the measured cuts (X .091, Z .196, B .192, V .106 of the old baseline) // v50.39: slot 1's pair total deliberately grows (Ah Pen V per-hit x1.2898 in this layer; bounded by the 1.19 growCap above, measured 1.17524) — the old equality pin predates the deliberate change
  else if(slot!==5)assert.ok(Math.abs(total-before)<1e-3,`${level}/${slot} total`) // was close() at 1e-7 relative: Rate % stored to 6dp // v37.13: slot 5's total grows by the deliberate D cooldown change (bounded by the 4/3 growCap above)
  if(slot===1){const ratio=after[0]/after[1];assert.ok(ratio>=1.05&&ratio<=1.16,`${level}/${slot} pair ratio ${ratio}`)}else if(slot===5)assert.ok(Math.abs(after[0]/after[1]-1)<1e-2,'slot5 pair ratio') // v56.41: slot-5 ratio re-anchored to exactly 1 — both ultis now carry the IDENTICAL universal standard (Base 400 / Rate 2, 12 lines, 20 targets, 40s CD), so the power x sqrt(targets) rates are equal by construction (was 0.94808 on the fitted per-class budgets) // v52.07: pair ratios re-anchored to the fitted numbers (slot-1 measured 1.10576 — Ah Pen's V is now a 179%/shot stream priced like Pen Ah's chain; slot-5 measured 0.94808 — both ultis sit on the framework's identical 3,336-3,340 cast budget, the ratio is the targets/recovery residue) // v52.03: slot-5 ratio re-anchored to 1.18616 (measured) — both ultis now sit on the standard 40s cooldown (Ah Pen 30s -> 40s, Pen Ah 44s -> 40s), so the ratio is the pure power x sqrt(targets) ratio; powers unchanged // v52.03: slot-1 pair ratio re-anchored to [1.59, 1.69] (measured 1.64012) — both V clocks are now the standard .80s (Ah Pen .69s -> .80s slows his raw-layer rate, Pen Ah 1.104s -> .80s speeds hers); powers unchanged, and Ah Pen's live stream DPS is interval-priced, not recovery-priced (see the growCap note) // Rebalanced 35pct (2026-12-23): pair ratios re-anchored to the approved factor table (ST 6.5 vs 5.7 at the Lv100 reference; Lv150 native-layer ratios 1.5346 / 1.4005) — bounds guard drift from the new balance, not the retired pre-rebalance equality // widened from close() 1e-7: Rate % stored to 6dp // v37.12: the pair's ST equality was tuned against the old Windrunner buff model (12-16s/+speed stat). The pack's Kuji Help is a different buff (30s uptime, rate x1.4706 while active), so the buff-modelled pair now drifts within ~+/-11% by level (raw budgets unchanged) — bounded here, flagged to xxRome in the v37.12 report. v37.13: D's pack cooldown (30s vs the old 40s) scales Ah Pen's slot-5 rate by exactly 4/3 // v41.00 (2026-12-23): baseline re-captured from the post-rescale build and the slot-5 ratio re-anchored to 2.10209 — ultis left the DPM ladder for the 5s-of-ST burst budget (spec §6), and Pen Ah's old ulti sat further above her ST-implied budget than Ah Pen's, so her cut is deeper (÷14.8 vs ÷9.9 in sustained terms) // v41.04 (audit Item 1): baseline re-captured and ratio re-anchored to 1.73970 — D %s now follow the literal delivered reading (cast total = 5.0 x delivered V DPS at Lv100); Pen Ah's D rose x1.48 while Ah Pen's rose x1.22, so the pair ratio falls // v50.39 (xxRome, via Skills Edit chat): the slot-1 pair ratio bounds re-anchored to [1.90, 2.05] (measured 1.97247) — Ah Pen's V per-hit power deliberately rose x1.2898 in this raw layer while Pen Ah's V is unchanged; the live stream's sustained DPS falls (see the growCap note) // v50.46: the slot-1 pair ratio bounds re-anchored to [2.45, 2.56] (measured 2.50422) — Ah Pen's V per-line x1.25 again in this raw layer, Pen Ah's V unchanged; live sustained DPS x~1.00 (see the growCap note)
 }
})
test('actual ranged attacks use displayed line count, shared target cap and per-line power in both directions',()=>{
 for(const id of [0,1])for(const level of [1,20,60,150])for(const dir of [-1,1])for(const slot of attacks){
  if(level<unlock(slot))continue
  const g=setup(id,level,35,dir),h=spell(g.s,slot),seen=new Map(),strike=g.strike.bind(g)
  g.strike=(m,amount,...args)=>{if(!seen.has(m))seen.set(m,[]);seen.get(m).push(amount);return strike(m,amount,...args)}
  if(slot===6){g.combos[id]=2;g.attack()}else if(slot===2){assert.ok(g.kit.autoB(),'B auto-cast fired')}else g.special(slot) // v57.00: B fires through its auto-cast entry
  if(slot!==2)g.skillCD[2]=9999 // v57.00: keep the auto-cast out of the other slots' strike records (their casts pulse the trigger)
  for(let i=0;i<420;i++)g.step(1/120,{})
  if(id===1&&[2,5].includes(slot)){
    assert.ok(seen.size>0)
    for(const amounts of seen.values())for(const amount of amounts)close(amount,h.percent)
    continue
  }
  if(id===0&&slot===1){
    // v37.11: Solar Piercer is an open-ended hold-stream — every shot
    // pays the displayed per-line power at the stream's single target;
    // the shot count follows hold time, not the volley line count.
    assert.equal(seen.size,1,`${id}/${level}/${dir}/${slot}`)
    for(const amounts of seen.values()){assert.ok(amounts.length>0);for(const amount of amounts)close(amount,h.percent)}
    continue
  }
  if(id===0&&slot===0){
    // v50.37 (xxRome Rules 1-3, converted from distributed zone
    // strikes): BananaRain's first column contact pays the cast's full
    // displayed lines (h.lines strikes of power/lines) in one hit
    // event; at most h.targets mobs are paid. (Round 30/32's per-column
    // frac strikes — power/strikes/3 per stacked line, counts varying
    // with the columns crossed — are retired.)
    assert.ok(seen.size>0&&seen.size<=h.targets,`${id}/${level}/${dir}/${slot}`)
    for(const amounts of seen.values()){assert.equal(amounts.length,h.lines,`${id}/${level}/${dir}/${slot} lines`);for(const amount of amounts)close(amount,h.power/h.lines)}
    continue
  }
  if(id===0&&slot===5){
    // v50.37 (converted from distributed rain lobs): the first lob to
    // reach a mob pays all h.lines weighted lines in one hit event —
    // (lines-1) rain lines plus the finale-weighted last line (x5/3);
    // the finale blast is first contact for mobs no lob touched.
    // (v37.13/Round 32's per-lob rain/2 splits are retired.)
    const ws=(h.lines-1)+5/3,rain=h.power/ws,fin=rain*5/3
    assert.ok(seen.size>0,`${id}/${level}/${dir}/${slot}`)
    for(const amounts of seen.values()){assert.equal(amounts.length,h.lines,`${id}/${level}/${dir}/${slot} lines`);assert.equal(amounts.filter(a=>Math.abs(a-fin)<=1e-6*Math.max(1,fin)).length,1,`${id}/${level}/${dir}/${slot} finale line`);for(const amount of amounts)assert.ok(Math.abs(amount-rain)<=1e-6*Math.max(1,rain)||Math.abs(amount-fin)<=1e-6*Math.max(1,fin),`${id}/${level}/${dir}/${slot} amount ${amount}`)}
    continue
  }
  if(id===0&&slot===6){
    // Round 32: a BananaPew hit (the native lines summed) lands as 2
    // stacked lines of power/2 — totals unchanged.
    assert.ok(seen.size>0,`${id}/${level}/${dir}/${slot}`)
    for(const amounts of seen.values()){assert.equal(amounts.length,2,`${id}/${level}/${dir}/${slot}`);for(const amount of amounts)close(amount,h.power/2)}
    continue
  }
  if(id===0&&slot===2){
    // v50.37: the first wash tick pays all displayed lines in one
    // event per captured target. v57.00: the line count is the MT2
    // standard for the level (5/6/9 at Lv20/60/150 here).
    assert.ok(seen.size>0,`${id}/${level}/${dir}/${slot}`)
    for(const amounts of seen.values()){assert.equal(amounts.length,h.lines,`${id}/${level}/${dir}/${slot}`);for(const amount of amounts)close(amount,h.power/h.lines)}
    continue
  }
  assert.equal(seen.size,h.targets,`${id}/${level}/${dir}/${slot}`)
  for(const amounts of seen.values()){assert.equal(amounts.length,h.lines);for(let i=0;i<amounts.length;i++)close(amounts[i],h.power*h.weights[i]/h.weightSum)}
 }
})
