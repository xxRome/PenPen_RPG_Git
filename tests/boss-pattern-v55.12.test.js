// v55.12 — boss-attacks rollout Pack 1 (xxRome, Bosses & mechanics
// chat; spec boss-mechanics/FULL_ROLLOUT_PACK.md + BOSS_ATTACKS_
// STANDARD.md + BOSS_PLAN_ALL_LINES.md):
//  - BOSS_HP_MULTIPLE x60 -> x50, global (dungeon bosses included);
//    the v55.06 early x0.4 stacks on top.
//  - Hougang Central (1) + Boon Keng (10): Ball + Platform, 2-attack
//    pattern (Ball -> 3.5 s -> Platform -> 7 s rest, 10.5 s cycle).
//  - Clarke Quay (7): Ball + Vertical (1 zone x 140 px), 2-attack.
//  - Outram Park (12): all three, 3-attack pattern (13.5 s cycle).
//  - All six locked sounds wired (audio/boss-sounds.js), including
//    the Ball pair retrofitted onto the four v55.11 bosses.
// Damage probes pin the `amount` handed to hurt()/shoot() — the
// standard's damage numbers; hurt()'s own threat/reduction scaling
// downstream is shared, unchanged code (same convention as v55.11).
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages} from '../dist/js/world/network.js'
import {dice} from '../dist/js/core/data.js'
import {BOSS_HP_MULTIPLE,bossHP,mobHP} from '../dist/js/progression/mob-hp.js'
import {DUNGEON_HP} from '../dist/js/progression/dungeon-numbers.js'
import {BOSS_KITS,BALL_STANDARD_ZONE_IDS,BOSS_WARNING_SECONDS,patternSchedule,ballDamage,platformDamage,verticalDamage,
  platformFootprint,verticalZoneColumns,strikeHitsPlayer} from '../dist/js/progression/boss-attacks.js'
import {playBallWarning,playBallShot,playPlatformWarning,playPlatformStrike,playVerticalWarning,playVerticalStrike,playBossSound} from '../dist/js/audio/boss-sounds.js'

const DT=1/60
// Drive one boss fight headlessly (the v55.11 pinning pattern): boss
// pinned at its spawn anchor, player placed by `place` each step
// (default 300 px left of the boss on the ground, inside activation
// range, outside contact range). Records shots, hurt() calls (the
// strike damage amounts), 'boss' sound events, warning starts (with
// their locked footprints) and strike starts, all on the game clock.
function bossFight(stageId,seconds,place){
  const base=new Adventure(null,()=>{},dice(71)).s
  const zone=stages[stageId]
  Object.assign(base,{stage:stageId,x:zone.length-800,level:60,hp:999999,bossHP:zone.bossHealth,bossCleared:false,bossRespawn:0})
  const pending=[],events=[]
  const g=new Adventure(base,(kind,v)=>pending.push({kind,v}),dice(71))
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,zone.name+' boss spawns')
  const anchor=boss.x
  g.enemies=[boss];g.started=true
  const hurts=[];g.hurt=(x,dmg,src)=>hurts.push({t:g.time,dmg,x,src})
  const shots=[],warns=[],strikes=[];let seen=0,lastWarn=null,lastStrike=null
  const placePlayer=place||(()=>{g.player.x=anchor-300;g.player.y=0})
  for(let i=0;i<Math.round(seconds/DT);i++){
    boss.x=anchor;placePlayer(g,boss,anchor)
    g.time+=DT;g.patrol(DT)
    for(const e of pending.splice(0))events.push({t:g.time,...e})
    while(seen<g.shots.length){const s=g.shots[seen++];shots.push({t:g.time,amount:s.amount,speed:s.speed})}
    if(boss.warn&&boss.warn!==lastWarn){lastWarn=boss.warn;warns.push({t:g.time,type:boss.warn.type,fp:JSON.parse(JSON.stringify(boss.warn))})}
    if(!boss.warn)lastWarn=null
    if(boss.strike&&boss.strike!==lastStrike){lastStrike=boss.strike;strikes.push({t:g.time,type:boss.strike.type,dmg:boss.strike.dmg,fp:JSON.parse(JSON.stringify(boss.strike))})}
    if(!boss.strike)lastStrike=null
  }
  return {g,boss,zone,shots,hurts,events,warns,strikes,anchor}
}
const near=(a,b,tol)=>Math.abs(a-b)<=tol

test('v55.12: module — kits, schedules, damage, warning floor',()=>{
  // v55.13: the registry grows line by line (CCL added 25 kits); the
  // NEL four below stay exactly as Pack 1 shipped them. The full
  // 29-kit registry is pinned in boss-ccl-v55.13.test.js.
  assert.ok([1,7,10,12].every(id=>BOSS_KITS.has(id)),'the four NEL kits are registered')
  assert.deepEqual(BOSS_KITS.get(1).attacks,['ball','platform'])
  assert.deepEqual(BOSS_KITS.get(10).attacks,['ball','platform'])
  assert.deepEqual(BOSS_KITS.get(7).attacks,['ball','vertical'])
  assert.deepEqual(BOSS_KITS.get(12).attacks,['ball','platform','vertical'])
  const two=patternSchedule(BOSS_KITS.get(1)),three=patternSchedule(BOSS_KITS.get(12))
  assert.deepEqual(two.execs.map(e=>[e.type,e.at]),[['ball',0],['platform',3.5]])
  assert.equal(two.cycle,10.5)
  assert.deepEqual(three.execs.map(e=>[e.type,e.at]),[['ball',0],['platform',3.5],['vertical',6.5]])
  assert.equal(three.cycle,13.5)
  assert.equal(patternSchedule(BOSS_KITS.get(7)).cycle,10.5)
  assert.equal(BOSS_WARNING_SECONDS,1) // NEL warning
  assert.ok(BOSS_WARNING_SECONDS>=0.8,'never below the 0.8 s global floor')
  assert.equal(ballDamage(12),44);assert.equal(platformDamage(12),44)
  assert.equal(ballDamage(19),58);assert.equal(platformDamage(19),58)
  assert.equal(ballDamage(32),84);assert.equal(verticalDamage(32),126)
  // Outram Park: the formula at zone level 42 gives 104 / 104 / 156.
  // (The plan docs' per-boss table says 124/186 for Outram, which is
  // 20 + 2 x 52 — inconsistent with the locked formula at Lv42; the
  // formula governs, and the discrepancy is flagged in the ship
  // report for xxRome's ruling.)
  assert.equal(ballDamage(42),104);assert.equal(platformDamage(42),104);assert.equal(verticalDamage(42),156)
})

test('v55.12: boss HP x50 global — NEL table, CCL spot, dungeon derivation',()=>{
  assert.equal(BOSS_HP_MULTIPLE,50)
  assert.equal(bossHP(1),7500) // mobHP(1) 150 x 50
  assert.equal(stages[9].bossHealth,3000) // 150 x 50 x 0.4 early
  assert.equal(stages[3].bossHealth,3600)
  assert.equal(stages[2].bossHealth,4200)
  assert.equal(stages[8].bossHealth,4800)
  assert.equal(stages[1].bossHealth,9260) // Hougang Central: 463 x 50 x 0.4
  assert.equal(stages[10].bossHealth,35500) // Boon Keng: 710 x 50
  assert.equal(stages[7].bossHealth,238250) // Clarke Quay: 4765 x 50
  assert.equal(stages[12].bossHealth,433500) // Outram Park: 8670 x 50
  assert.equal(stages[33].bossHealth,650000) // HarbourFront CCL: 13000 x 50 (was 780000 at x60)
  const dun=stages[1013] // KOMTAR Tower boss room, Lv324, no line multiplier
  assert.ok(dun.plane25d&&dun.boss)
  assert.equal(dun.bossHealth,bossHP(dun.level)*DUNGEON_HP) // 675,079,200 — dungeons derive from bossHP too
  assert.equal(mobHP(19),710) // mob HP itself untouched
})

test('v55.12: geometry helpers — footprint, columns, hit tests',()=>{
  const zone=stages[7]
  assert.deepEqual(platformFootprint({platforms:[]},zone,{base:0,x:500}),{x0:0,x1:zone.length,top:0})
  const plat={platforms:[{x:100,y:-185,w:400}]}
  assert.deepEqual(platformFootprint(plat,zone,{base:-185,x:300}),{x0:100,x1:500,top:-185})
  const one=verticalZoneColumns(zone,BOSS_KITS.get(7),2000)
  assert.deepEqual(one,[{cx:2000,w:140}])
  assert.equal(verticalZoneColumns(zone,BOSS_KITS.get(7),30)[0].cx,70) // clamped off the left wall
  assert.equal(verticalZoneColumns(zone,BOSS_KITS.get(7),zone.length-30)[0].cx,zone.length-70)
  const three=verticalZoneColumns(zone,{verticalZones:3,verticalWidth:140},2000)
  assert.equal(three.length,3)
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)
    assert.ok(Math.abs(three[i].cx-three[j].cx)>=140+92,'zone spacing honours the 92 px gap')
  const pStrike={type:'platform',x0:0,x1:4000,top:0}
  assert.equal(strikeHitsPlayer({x:2000,y:0},pStrike),true) // standing on the swept row
  assert.equal(strikeHitsPlayer({x:2000,y:-185},pStrike),false) // one level up: safe
  assert.equal(strikeHitsPlayer({x:2000,y:-100},pStrike),false) // mid-jump above the band: safe
  const vStrike={type:'vertical',zones:[{cx:2000,w:140}]}
  assert.equal(strikeHitsPlayer({x:2000,y:-900},vStrike),true) // full-height column: jumping does not dodge
  assert.equal(strikeHitsPlayer({x:2200,y:0},vStrike),false)
})

test('v55.12: Hougang Central — Ball+Platform 2-attack pattern, damage 44/44',()=>{
  const {boss,zone,shots,hurts,events,warns,strikes}=bossFight(1,34)
  assert.equal(boss.max,9260)
  assert.equal(shots.length,3,'balls at ~4 / 14.5 / 25 s: '+shots.map(s=>s.t.toFixed(2)))
  for(const s of shots){assert.equal(s.amount,44);assert.ok(near(s.speed,347,.5))}
  for(let i=1;i<shots.length;i++)assert.ok(near(shots[i].t-shots[i-1].t,10.5,.1),`cycle ${shots[i].t-shots[i-1].t}`)
  const pStrikes=strikes.filter(s=>s.type==='platform')
  assert.equal(pStrikes.length,3)
  for(let i=0;i<3;i++){
    assert.equal(pStrikes[i].dmg,44)
    assert.ok(near(pStrikes[i].t-shots[i].t,3.5,.1),`platform lands 3.5 s after the ball (${pStrikes[i].t-shots[i].t})`)
    const w=warns.find(w=>w.type==='platform'&&Math.abs(w.t-(pStrikes[i].t-1))<.1)
    assert.ok(w,'platform warning starts 1.0 s before the strike')
    assert.deepEqual([w.fp.x0,w.fp.x1,w.fp.top],[0,zone.length,0],'footprint = the boss\'s ground row')
  }
  // The pinned player stands on the ground row: every strike hits once.
  assert.equal(hurts.length,3)
  for(const h of hurts)assert.equal(h.dmg,44)
  // Sounds ride the pattern: ballwarn -> ballfire -> platwarn -> platfire.
  const bossEv=events.filter(e=>e.kind==='boss').map(e=>e.v)
  assert.deepEqual(bossEv.slice(0,4),['ballwarn','ballfire','platwarn','platfire'])
  const bw=events.find(e=>e.kind==='boss'&&e.v==='ballwarn'),bf=events.find(e=>e.kind==='boss'&&e.v==='ballfire')
  assert.ok(near(bf.t-bw.t,1,.05),'ball warning sounds 1.0 s before the shot')
})

test('v55.12: Boon Keng — Ball+Platform pattern, damage 58/58, HP 35500',()=>{
  const {boss,shots,strikes,hurts}=bossFight(10,24)
  assert.equal(boss.max,35500)
  assert.equal(shots.length,2)
  for(const s of shots)assert.equal(s.amount,58)
  const pStrikes=strikes.filter(s=>s.type==='platform')
  assert.equal(pStrikes.length,2)
  for(const s of pStrikes)assert.equal(s.dmg,58)
  assert.equal(hurts.length,2)
  for(const h of hurts)assert.equal(h.dmg,58)
})

test('v55.12: Clarke Quay — Ball+Vertical, 1 zone x 140, damage 84/126',()=>{
  const {boss,shots,strikes,hurts,warns,events,anchor}=bossFight(7,24)
  assert.equal(boss.max,238250)
  assert.equal(shots.length,2)
  for(const s of shots)assert.equal(s.amount,84)
  const vStrikes=strikes.filter(s=>s.type==='vertical')
  assert.equal(vStrikes.length,2)
  for(let i=0;i<2;i++){
    assert.equal(vStrikes[i].dmg,126)
    assert.ok(near(vStrikes[i].t-shots[i].t,3.5,.1),'vertical lands 3.5 s after the ball')
    assert.equal(vStrikes[i].fp.zones.length,1)
    assert.equal(vStrikes[i].fp.zones[0].w,140)
    assert.equal(vStrikes[i].fp.zones[0].cx,anchor-300,'column centred on the player at warning start')
    const w=warns.find(w=>w.type==='vertical'&&Math.abs(w.t-(vStrikes[i].t-1))<.1)
    assert.ok(w,'vertical warning starts 1.0 s before the strike')
  }
  assert.equal(hurts.length,2) // pinned player stands in the column
  for(const h of hurts)assert.equal(h.dmg,126)
  const bossEv=events.filter(e=>e.kind==='boss').map(e=>e.v)
  assert.deepEqual(bossEv.slice(0,4),['ballwarn','ballfire','vertwarn','vertfire'])
})

test('v55.12: Clarke Quay — footprint locks at warning start (dodge + step-in probes)',()=>{
  // Dodge: step 400 px sideways the moment the warning appears; the
  // locked column must not follow, and the strike must miss.
  let dodged=null
  const run1=bossFight(7,13,(g,boss,anchor)=>{
    if(dodged===null){g.player.x=anchor-300;g.player.y=0}
    if(boss.warn?.type==='vertical'&&dodged===null)dodged=boss.warn.zones[0].cx
    if(dodged!==null)g.player.x=dodged+400
  })
  assert.ok(run1.strikes.some(s=>s.type==='vertical'),'a vertical strike landed')
  assert.equal(run1.hurts.length,0,'player who left the locked footprint is safe')
  assert.equal(run1.strikes.find(s=>s.type==='vertical').fp.zones[0].cx,dodged,'footprint never re-aimed')
  // Step-in: stand outside, step into the column while the strike is
  // live (0.3 s window) — exactly one hit.
  let cx=null
  const run2=bossFight(7,13,(g,boss,anchor)=>{
    if(cx===null){g.player.x=anchor-300;g.player.y=0}
    if(boss.warn?.type==='vertical'&&cx===null)cx=boss.warn.zones[0].cx
    if(cx!==null&&!boss.strike)g.player.x=cx+400
    if(boss.strike?.type==='vertical')g.player.x=cx
  })
  assert.equal(run2.hurts.length,1,'one hit for stepping into the live strike')
  assert.equal(run2.hurts[0].dmg,126)
})

test('v55.12: Hougang Central — leaving the band before the strike dodges it',()=>{
  // Cycle 1 on the ground: hit. Cycle 2: rise above the band when the
  // platform warning starts (y=-100, still inside activation range so
  // the pattern clock runs) — the strike executes but misses.
  let cycle=0,lastWarn=null
  const {strikes,hurts}=bossFight(1,24,(g,boss,anchor)=>{
    g.player.x=anchor-300
    if(boss.warn&&boss.warn!==lastWarn){lastWarn=boss.warn;if(boss.warn.type==='platform')cycle++}
    if(!boss.warn)lastWarn=null
    g.player.y=cycle>=2?-100:0
  })
  assert.equal(strikes.filter(s=>s.type==='platform').length,2,'both strikes executed')
  assert.equal(hurts.length,1,'only the grounded cycle hits')
  assert.equal(hurts[0].dmg,44)
})

test('v55.12: Outram Park — 3-attack pattern, 13.5 s cycle, damage 104/104/156 (formula at Lv42)',()=>{
  const {boss,shots,strikes,hurts}=bossFight(12,32)
  assert.equal(boss.max,433500)
  assert.equal(shots.length,3,'balls at ~4 / 17.5 / 31 s: '+shots.map(s=>s.t.toFixed(2)))
  for(const s of shots)assert.equal(s.amount,104)
  for(let i=1;i<shots.length;i++)assert.ok(near(shots[i].t-shots[i-1].t,13.5,.1),`cycle ${shots[i].t-shots[i-1].t}`)
  const pS=strikes.filter(s=>s.type==='platform'),vS=strikes.filter(s=>s.type==='vertical')
  assert.ok(pS.length>=2&&vS.length>=2)
  for(let i=0;i<2;i++){
    assert.equal(pS[i].dmg,104);assert.equal(vS[i].dmg,156)
    assert.ok(near(pS[i].t-shots[i].t,3.5,.1),'platform = ball + 3.5')
    assert.ok(near(vS[i].t-pS[i].t,3,.1),'vertical = platform + 3.0')
    assert.equal(vS[i].fp.zones[0].w,140)
  }
  // Pinned player on the ground inside the column: platform + vertical hits.
  assert.equal(hurts.filter(h=>h.dmg===104).length,pS.length)
  assert.equal(hurts.filter(h=>h.dmg===156).length,vS.length)
})

test('v55.12: Ball sounds retrofitted onto a v55.11 boss (Punggol Coast)',()=>{
  const {shots,events}=bossFight(9,13)
  assert.equal(shots.length,2,'5 s cycle unchanged')
  const bw=events.filter(e=>e.kind==='boss'&&e.v==='ballwarn'),bf=events.filter(e=>e.kind==='boss'&&e.v==='ballfire')
  assert.equal(bw.length,2);assert.equal(bf.length,2)
  for(let i=0;i<2;i++){
    assert.ok(near(bf[i].t,shots[i].t,.05),'shot sound at the fire moment')
    assert.ok(near(shots[i].t-bw[i].t,1,.05),'loading sound 1.0 s before the shot (the wind-up)')
  }
  assert.equal(events.filter(e=>e.kind==='boss'&&e.v.startsWith('plat')).length,0,'no pattern sounds on a Ball-only boss')
})

test('v55.12: rollout completion — no campaign boss is left non-scope (v55.16: replaces the Jurong East NSL legacy probe)',()=>{
  // v55.13: HarbourFront CCL (33) joined the standard in Pack 2, so
  // the non-scope probe moved to Downtown DTL (45). v55.14: it moved
  // to Changi Airport EWL (78). v55.15: it moved to Jurong East NSL
  // (103). v55.16: Pack 5 put Jurong East NSL on the standard too —
  // the rollout is complete and there is no non-scope campaign boss
  // left to probe. The probe is replaced by the completion
  // assertion: every campaign boss is in the standard registry, and
  // the dungeon boss rooms stay out of it.
  // v56.21: the dungeon boss rooms now run the standard kit too —
  // bossCast (combat/dungeon-boss.js) ports Ball / Horizontal /
  // Vertical to plane25d with % max HP damage — so the dungeon side
  // of the assertion below checks the new reality: not in the
  // campaign registry, and a dungeon room (z.dungeon set).
  const {boss,events,strikes}=bossFight(103,20)
  assert.equal(boss.max,339590375)
  assert.ok(boss.patT!=null,'Jurong East NSL runs the pattern')
  assert.ok(strikes.length>=2,'pattern strikes land')
  assert.ok(events.filter(e=>e.kind==='boss').length>0,'boss sound events fire')
  let campaign=0
  for(const [key,z] of Object.entries(stages)){
    if(!z.boss)continue
    const id=Number(key),covered=BOSS_KITS.has(id)||BALL_STANDARD_ZONE_IDS.has(id)
    if(id<1000){campaign++;assert.ok(covered,`${z.name} (stage ${id}) is on the standard`)}
    else assert.ok(!covered&&z.dungeon!=null,`${z.name} (stage ${id}) is not in the campaign registry — it runs the v56.21 dungeon kit (bossCast)`)
  }
  assert.equal(campaign,115,'all 115 campaign bosses covered')
})

test('v55.12: realistic save (hero 9 / Lv151 / boosts active) boots and runs a pattern boss',()=>{
  const base=new Adventure(null,()=>{},dice(71)).s
  Object.assign(base,{stage:1,id:9,level:151,boosts:[5.1,14.28],hp:999999,bossHP:stages[1].bossHealth,bossCleared:false,bossRespawn:0})
  const g=new Adventure(base,()=>{},dice(71))
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,'Hougang Central boss spawns for the realistic save')
  g.enemies=[boss];g.started=true;g.player.x=boss.x-300;g.player.immune=1e9
  for(let i=0;i<Math.round(12/DT);i++){g.time+=DT;g.patrol(DT)}
  assert.ok(g.shots.length>=1,'the pattern produced a ball')
  const fresh=new Adventure(null,()=>{},dice(71))
  assert.ok(fresh.enemies.length>=0,'fresh save boots')
})

// ---- Sound recipes against a recording fake AudioContext --------
function fakeCtx(now=0){
  const oscs=[],gains=[],filters=[],sources=[]
  const param=()=>{const calls=[];return {value:0,calls,
    setValueAtTime:(v,t)=>calls.push(['set',v,t]),
    exponentialRampToValueAtTime:(v,t)=>calls.push(['exp',v,t]),
    linearRampToValueAtTime:(v,t)=>calls.push(['lin',v,t])}}
  return {currentTime:now,sampleRate:48000,destination:{},oscs,gains,filters,sources,
    createOscillator(){const o={type:'',frequency:param(),starts:[],connect(){},start(t){this.starts.push(t)},stop(){}};oscs.push(o);return o},
    createGain(){const g={gain:param(),connect(){}};gains.push(g);return g},
    createBiquadFilter(){const f={type:'',frequency:param(),Q:param(),connect(){}};filters.push(f);return f},
    createBuffer(ch,len){return {getChannelData:()=>new Float32Array(len)}},
    createBufferSource(){const s={buffer:null,starts:[],connect(){},start(t){this.starts.push(t)},stop(){}};sources.push(s);return s}}
}
const freqSets=ctx=>ctx.filters.map(f=>f.frequency.calls)

test('v55.12 sounds: HG3-L2 handgun loading (Ball warning)',()=>{
  const ctx=fakeCtx(10);playBallWarning(ctx)
  const thump=ctx.oscs.find(o=>o.type==='sine'&&o.frequency.calls[0]?.[1]===225)
  assert.ok(thump&&near(thump.starts[0],10.03,.001),'mag thump (sine 225) at +0.03')
  const bp=freqSets(ctx).filter(c=>c[0]?.[1]>=2000).map(c=>c[0][1])
  for(const f of [2650,2900,2750,2350])assert.ok(bp.includes(f),'metallic click band '+f)
  assert.ok(freqSets(ctx).some(c=>c[0]?.[1]===1550&&c[1]?.[0]==='exp'&&c[1]?.[1]===2150),'slide scrape sweeps 1550->2150')
  assert.ok(ctx.sources.some(s=>near(s.starts[0],10.86,.01)),'final faint click at +0.86')
})
test('v55.12 sounds: W3 Compact Howitzer (Ball shot)',()=>{
  const ctx=fakeCtx(0);playBallShot(ctx)
  const boom=ctx.oscs.find(o=>o.frequency.calls[0]?.[1]===140)
  assert.deepEqual(boom.frequency.calls.map(c=>c[0]),['set','exp']);assert.equal(boom.frequency.calls[1][1],34)
  assert.ok(freqSets(ctx).some(c=>c[0]?.[1]===5600),'muzzle crack lowpass 5600')
  assert.ok(freqSets(ctx).some(c=>c[0]?.[1]===3600&&c[1]?.[1]===300),'blast wash 3600->300')
  assert.ok(freqSets(ctx).some(c=>c[0]?.[1]===280&&c[1]?.[1]===100),'rumble tail 280->100')
  assert.ok(ctx.oscs.some(o=>o.frequency.value===8),'~8 Hz tremolo on the tail')
})
test('v55.12 sounds: R3 Rolling Rumble (Platform warning)',()=>{
  const ctx=fakeCtx(0);playPlatformWarning(ctx)
  assert.ok(freqSets(ctx).some(c=>c[0]?.[1]===500&&c[1]?.[1]===180),'layer 1 lowpass 500->180')
  assert.ok(freqSets(ctx).some(c=>c[0]?.[1]===420&&c[1]?.[1]===140),'layer 2 lowpass 420->140')
  assert.ok(ctx.oscs.some(o=>o.frequency.value===16),'16 Hz tremolo')
  assert.ok(ctx.oscs.some(o=>o.frequency.value===13),'13 Hz tremolo')
  assert.ok(ctx.sources.some(s=>near(s.starts[0],.45,.01)),'layer 2 enters at +0.45')
  const harm=ctx.oscs.find(o=>o.type==='triangle')
  assert.deepEqual(harm.frequency.calls.map(c=>c[1]),[320,150],'faint triangle slide 320->150 for small speakers')
})
test('v55.12 sounds: H1-L1 huge stone crack (Platform strike)',()=>{
  const ctx=fakeCtx(0);playPlatformStrike(ctx)
  const bp=freqSets(ctx).filter(c=>c[0]).map(c=>c[0][1])
  assert.ok(bp.includes(640)&&bp.includes(420),'break bursts at 640/420 Hz')
  assert.ok(ctx.filters.some(f=>f.type==='highpass'),'high-pass trace layers for small speakers')
  const thud=ctx.oscs.find(o=>o.frequency.calls[0]?.[1]===84)
  assert.equal(thud.frequency.calls[1][1],24,'sub-thud 84->24')
  assert.ok(bp.filter(f=>f>=220&&f<=640).length>=9,'main bursts (640/420) + ~7 chunk tumbles')
  assert.ok(freqSets(ctx).some(c=>c[0]?.[1]===190&&c[1]?.[1]===75),'rumble tail 190->75')
})
test('v55.12 sounds: C1-L1 orbital cannon charge (Vertical warning)',()=>{
  const ctx=fakeCtx(0);playVerticalWarning(ctx)
  const whine=ctx.oscs.find(o=>o.frequency.calls[0]?.[1]===150&&o.frequency.calls[1]?.[1]===1200)
  assert.ok(whine,'sine whine 150->1200 over the warning')
  assert.ok(ctx.oscs.some(o=>o.frequency.calls[0]?.[1]===300&&o.frequency.calls[1]?.[1]===2400),'soft harmonic 300->2400')
  const times=[0,.24,.44,.60,.72,.82,.90]
  times.forEach((off,i)=>{
    const f=150*2**(i/2)
    assert.ok(ctx.oscs.some(o=>Math.abs(o.frequency.calls[0]?.[1]-f)<.5&&near(o.starts[0],off,.01)),`energy pulse ${i} at ${off} s / ${f.toFixed(0)} Hz`)
  })
})
test('v55.12 sounds: F-L3 orbital beam (Vertical strike)',()=>{
  const ctx=fakeCtx(0);playVerticalStrike(ctx)
  const zap=ctx.oscs.find(o=>o.type==='sawtooth')
  assert.deepEqual(zap.frequency.calls.map(c=>c[1]),[820,80],'beam zap 820->80')
  const boom=ctx.oscs.find(o=>o.frequency.calls[0]?.[1]===84)
  assert.equal(boom.frequency.calls[1][1],22,'concussive boom 84->22')
  assert.ok(freqSets(ctx).some(c=>c[0]?.[1]===2200&&c[1]?.[1]===220),'blast wash 2200->220')
  assert.ok(ctx.filters.some(f=>f.type==='highpass'&&f.frequency.calls[0]?.[1]===2400),'tamed sizzle, highpass 2400')
  assert.ok(freqSets(ctx).some(c=>c[0]?.[1]===220&&c[1]?.[1]===65),'rumble tail 220->65')
  const ctx2=fakeCtx(0)
  for(const name of ['ballwarn','ballfire','platwarn','platfire','vertwarn','vertfire'])playBossSound(ctx2,name)
  assert.ok(ctx2.oscs.length>20,'dispatcher schedules every recipe')
  playBossSound(ctx2,'nope') // unknown names are a no-op, never a throw
})
