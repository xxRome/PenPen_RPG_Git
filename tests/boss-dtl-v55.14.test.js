// v55.14 — boss-attacks rollout Pack 3: DTL, all 31 bosses (xxRome,
// Bosses & mechanics chat; spec boss-mechanics/FULL_ROLLOUT_PACK.md
// Pack 3 + BOSS_ATTACKS_STANDARD.md + BOSS_PLAN_ALL_LINES.md):
//  - All three attacks everywhere, Twin Shot + player-row Platform
//    standard, warning 0.8 s line-wide (the global floor).
//  - Lv120–140: 3-attack bursts on the standard gaps (Ball -> 3.5 s
//    -> Platform -> 3.0 s -> Vertical) with the rest grown to 8 s
//    (cycle 14.5 s), Vertical 2 zones.
//  - Lv142+: 4-attack bursts debut (Hume) — Ball -> 3.0 s ->
//    Platform -> 2.5 s -> Vertical -> 3.0 s -> Ball, rest 8 s
//    (cycle 16.5 s). Vertical grows to 3 zones from Lv150
//    (Bukit Panjang), three 140 px columns, >= 92 px edge gaps.
// Damage probes pin the `amount` handed to hurt()/shoot() — the
// standard's damage numbers (same convention as v55.11–v55.13).
// FORMULA GOVERNS: Ball = 20 + 2 x zone level everywhere. The DTL
// roadmap table prints no per-boss damage numbers; the pack text's
// endpoints (260 at Lv120, 404 at Lv192) are exactly the formula —
// no formula-vs-doc discrepancies exist on this line.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages} from '../dist/js/world/network.js'
import {dice} from '../dist/js/core/data.js'
import {BOSS_KITS,DTL_WARNING_SECONDS,PATTERN_REST_DTL_SECONDS,TWIN_SHOT_GAP_SECONDS,patternSchedule,
  ballDamage,platformDamage,verticalDamage,verticalZoneColumns} from '../dist/js/progression/boss-attacks.js'
import {playBossSound,playBallWarning} from '../dist/js/audio/boss-sounds.js'

const DT=1/60
// The roadmap table, transcribed: [stageId, zoneLevel, burst, zones].
// Zone levels are ALSO asserted against the live stage data, so a
// roadmap/data drift fails loudly here. Tampines (stage 59, Lv188)
// is the east fork's safe hub — no boss, no kit, by design.
const DTL=[
  [62,120,'burst3',2],[63,122,'burst3',2],[64,124,'burst3',2],[65,126,'burst3',2],
  [66,128,'burst3',2],[67,130,'burst3',2],[68,132,'burst3',2],[69,134,'burst3',2],
  [70,136,'burst3',2],[71,138,'burst3',2],[72,140,'burst3',2],
  [73,142,'burst4',2],[74,144,'burst4',2],[75,146,'burst4',2],
  [76,150,'burst4',3],
  [45,160,'burst4',3],[46,162,'burst4',3],[47,164,'burst4',3],[48,166,'burst4',3],
  [49,168,'burst4',3],[50,170,'burst4',3],[51,172,'burst4',3],[52,174,'burst4',3],
  [53,176,'burst4',3],[54,178,'burst4',3],[55,180,'burst4',3],[56,182,'burst4',3],
  [57,184,'burst4',3],[58,186,'burst4',3],[60,190,'burst4',3],[61,192,'burst4',3],
]
// Drive one boss fight headlessly (the v55.12 pinning pattern): boss
// pinned at its spawn anchor, player placed by `place` each step
// (default 300 px left of the boss on the ground, inside activation
// range, outside contact range).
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

test('v55.14: module — full registry, DTL kits, floor warning, burst schedules, formula table',()=>{
  assert.equal(BOSS_KITS.size,111,'4 NEL + 25 CCL + 31 DTL + 24 EWL + 27 NSL kits (v55.16 completed the registry)')
  assert.equal(DTL_WARNING_SECONDS,.8)
  assert.equal(PATTERN_REST_DTL_SECONDS,8)
  assert.ok(!BOSS_KITS.has(59),'Tampines (safe hub) has no kit')
  assert.ok(!stages[59].boss,'Tampines has no boss')
  for(const [id,level,burst,zones] of DTL){
    const kit=BOSS_KITS.get(id),zone=stages[id]
    assert.equal(zone.level,level,zone.name+' zone level matches the roadmap')
    assert.ok(zone.boss,zone.name+' has a boss')
    assert.deepEqual(kit.attacks,burst==='burst4'?['ball','platform','vertical','ball']:['ball','platform','vertical'],zone.name+' kit')
    assert.equal(kit.warning,.8,zone.name+' warning 0.8 s (the floor)')
    assert.equal(kit.twin,true,zone.name+' twin shot standard')
    assert.equal(kit.platformRow,'player',zone.name+' player-row platform')
    assert.equal(kit.verticalZones,zones,zone.name+' vertical zones')
    assert.equal(kit.verticalWidth,140,zone.name+' vertical width')
    const {execs,cycle}=patternSchedule(kit)
    if(burst==='burst3'){
      assert.deepEqual(execs,[{type:'ball',at:0},{type:'platform',at:3.5},{type:'vertical',at:6.5}],zone.name+' burst3 offsets')
      assert.equal(cycle,14.5,zone.name+' burst3 cycle (3.5 + 3.0 + 8 s rest)')
    }else{
      assert.deepEqual(execs,[{type:'ball',at:0},{type:'platform',at:3},{type:'vertical',at:5.5},{type:'ball',at:8.5}],zone.name+' burst4 offsets')
      assert.equal(cycle,16.5,zone.name+' burst4 cycle (3.0 + 2.5 + 3.0 + 8 s rest)')
    }
    assert.equal(ballDamage(level),20+2*level)
    assert.equal(platformDamage(level),ballDamage(level))
    assert.equal(verticalDamage(level),Math.round(ballDamage(level)*1.5))
  }
  // Spot-pins incl. both debuts and the finale — the formula IS the
  // pack text's printed range (260 at Lv120 -> 404 at Lv192).
  assert.equal(ballDamage(120),260);assert.equal(platformDamage(120),260);assert.equal(verticalDamage(120),390)
  assert.equal(ballDamage(142),304);assert.equal(verticalDamage(142),456)
  assert.equal(ballDamage(150),320);assert.equal(verticalDamage(150),480)
  assert.equal(ballDamage(192),404);assert.equal(platformDamage(192),404);assert.equal(verticalDamage(192),606)
  // Earlier lines keep their exact schedules (no override leakage).
  assert.equal(patternSchedule(BOSS_KITS.get(1)).cycle,10.5,'NEL 2-attack unchanged')
  assert.equal(patternSchedule(BOSS_KITS.get(12)).cycle,13.5,'NEL 3-attack unchanged')
  assert.equal(patternSchedule(BOSS_KITS.get(17)).cycle,13.5,'CCL 3-attack unchanged')
})

test('v55.14: vertical columns — 3 zones keep the 92 px gap, walls included',()=>{
  const zone=stages[76] // length 4000
  const kit={verticalZones:3,verticalWidth:140}
  for(const px of [10,2000,3990]){
    const cols=verticalZoneColumns(zone,kit,px)
    assert.equal(cols.length,3)
    assert.equal(cols[0].cx,Math.max(70,Math.min(3930,px)),'first zone centred on the player (clamped)')
    for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)
      assert.ok(Math.abs(cols[i].cx-cols[j].cx)-140>=92,`3 zones at x=${px} keep pairwise gaps: ${JSON.stringify(cols.map(c=>c.cx))}`)
  }
})

for(const [id,level,burst,zones] of DTL){
  test(`v55.14: ${stages[id].name} (stage ${id}, Lv${level}) — ${burst}, warning 0.8, formula damage`,()=>{
    const burst4=burst==='burst4'
    const {boss,zone,shots,hurts,events,warns,strikes,anchor}=bossFight(id,burst4?39:34)
    assert.equal(boss.max,zone.bossHealth)
    const ball=ballDamage(level),cycle=burst4?16.5:14.5
    // Twin Shot: every Ball slot fires a pair 0.6 s apart, each ball
    // full formula damage at the flat 347 px/s standard speed.
    assert.ok(shots.length>=6,'ball slots observed: '+shots.map(s=>s.t.toFixed(2)))
    assert.equal(shots.length%2,0,'twin shots come in pairs')
    for(const s of shots){assert.equal(s.amount,ball,zone.name+' ball damage');assert.ok(near(s.speed,347,.5),'ball speed 347')}
    const leaders=[]
    for(let i=0;i<shots.length;i+=2){
      assert.ok(near(shots[i+1].t-shots[i].t,TWIN_SHOT_GAP_SECONDS,.08),`twin pair gap ${shots[i+1].t-shots[i].t}`)
      leaders.push(shots[i].t)
    }
    if(burst4){
      // Two Ball slots per cycle: offsets 0 and 8.5; the 8.0 s diff
      // between the second slot and the next cycle's first IS the
      // measured 8 s rest (no attack state in between).
      assert.ok(leaders.length>=5,'burst4 slots observed: '+leaders.map(t=>t.toFixed(2)))
      for(let i=1;i<leaders.length;i++){
        const d=leaders[i]-leaders[i-1],want=i%2?8.5:8
        assert.ok(near(d,want,.12),`burst slot spacing ${d} (want ${want})`)
      }
    }else{
      assert.ok(leaders.length>=3,'burst3 slots observed: '+leaders.map(t=>t.toFixed(2)))
      for(let i=1;i<leaders.length;i++)assert.ok(near(leaders[i]-leaders[i-1],cycle,.12),'burst3 slot spacing = the 14.5 s cycle')
    }
    // The Ball warning sounds exactly 0.8 s before the slot's ball.
    const bw=events.find(e=>e.kind==='boss'&&e.v==='ballwarn'),bf=events.find(e=>e.kind==='boss'&&e.v==='ballfire')
    assert.ok(bw&&bf&&near(bf.t-bw.t,.8,.06),`ball warning->fire gap ${bf&&bw?bf.t-bw.t:'?'}`)
    // Strikes: formula damage, each preceded 0.8 s earlier by its
    // warning with the SAME locked footprint; burst gaps per spec.
    const want={platform:platformDamage(level),vertical:verticalDamage(level)}
    const gapAfterBall=burst4?3:3.5,gapAfterPlatform=burst4?2.5:3
    for(const type of ['platform','vertical']){
      const ss=strikes.filter(s=>s.type===type)
      assert.ok(ss.length>=2,`${zone.name} ${type} strikes: ${ss.length}`)
      for(const s of ss){
        assert.equal(s.dmg,want[type],`${zone.name} ${type} damage`)
        const w=warns.find(w=>w.type===type&&near(s.t-w.t,.8,.1))
        assert.ok(w,`${zone.name} ${type} warning starts 0.8 s before the strike`)
        assert.equal(w.fp.dur,.8,'warning duration is 0.8 s')
        if(type==='platform')assert.deepEqual([s.fp.x0,s.fp.x1,s.fp.top],[w.fp.x0,w.fp.x1,w.fp.top],'strike = the locked footprint')
        else assert.deepEqual(s.fp.zones,w.fp.zones,'strike = the locked columns')
        const ev=events.find(e=>e.kind==='boss'&&e.v===(type==='platform'?'platwarn':'vertwarn')&&near(e.t,w.t,.05))
        assert.ok(ev,`${zone.name} ${type} warning sound at warning start`)
      }
      const hh=hurts.filter(h=>h.dmg===want[type])
      assert.equal(hh.length,ss.length,`${zone.name} ${type}: one hit per strike on the pinned player`)
    }
    const p0=strikes.find(s=>s.type==='platform'),v0=strikes.find(s=>s.type==='vertical')
    assert.ok(near(p0.t-leaders[0],gapAfterBall,.12),`ball->platform gap ${p0.t-leaders[0]}`)
    assert.ok(near(v0.t-p0.t,gapAfterPlatform,.12),`platform->vertical gap ${v0.t-p0.t}`)
    if(burst4)assert.ok(near(leaders[1]-v0.t,3,.12),`vertical->ball gap ${leaders[1]-v0.t}`)
    else assert.ok(near(leaders[1]-v0.t,8,.12),`burst3 rest after vertical ${leaders[1]-v0.t} (want 8 s)`)
    // Player-row Platform with the player on the ground sweeps the
    // ground row; Vertical's first column sits on the player's
    // warning-start position, all columns 140 px, gaps >= 92 px.
    assert.deepEqual([p0.fp.x0,p0.fp.x1,p0.fp.top],[0,zone.length,0],"player-row footprint = the player's (ground) row")
    assert.equal(v0.fp.zones.length,zones,zone.name+' vertical zone count')
    assert.ok(near(v0.fp.zones[0].cx,anchor-300,1),'first zone centred on the player at warning start')
    for(const z of v0.fp.zones)assert.equal(z.w,140,'zone width 140')
    for(let i=0;i<v0.fp.zones.length;i++)for(let j=i+1;j<v0.fp.zones.length;j++)
      assert.ok(Math.abs(v0.fp.zones[i].cx-v0.fp.zones[j].cx)-140>=92,'zone spacing honours the 92 px gap')
  })
}

test('v55.14: 4-attack burst debut — Hume fires Ball/Platform/Vertical/Ball, then rests 8 s',()=>{
  const {shots,strikes,events}=bossFight(73,40)
  const leaders=[];for(let i=0;i<shots.length;i+=2)leaders.push(shots[i].t)
  const p=strikes.find(s=>s.type==='platform'),v=strikes.find(s=>s.type==='vertical')
  assert.ok(leaders[0]<p.t&&p.t<v.t&&v.t<leaders[1],'burst order Ball -> Platform -> Vertical -> Ball')
  assert.ok(near(p.t-leaders[0],3,.12),'ball -> platform 3.0 s')
  assert.ok(near(v.t-p.t,2.5,.12),'platform -> vertical 2.5 s')
  assert.ok(near(leaders[1]-v.t,3,.12),'vertical -> ball 3.0 s')
  assert.ok(near(leaders[2]-leaders[1],8,.12),'rest after the burst is 8.0 s')
  assert.ok(near(leaders[2]-leaders[0],16.5,.12),'full burst4 cycle 16.5 s')
  // Exactly two Ball warnings per cycle (one per slot), each 0.8 s
  // ahead of its slot — the second slot's warning is its own.
  const bw=events.filter(e=>e.kind==='boss'&&e.v==='ballwarn')
  assert.ok(bw.length>=4,'ball warnings observed: '+bw.length)
  assert.ok(near(bw[1].t-(leaders[1]-.8),0,.08),'second slot warning starts 0.8 s before the second slot')
})

test('v55.14: Vertical 3 zones debut — Bukit Panjang safe-gap probe (stand between the columns)',()=>{
  let zones=null
  const {strikes,hurts}=bossFight(76,20,(g,boss,anchor)=>{
    if(!zones){g.player.x=anchor-300;g.player.y=0
      if(boss.warn?.type==='vertical')zones=boss.warn.zones.map(z=>({...z}))
    }else{
      const mid=(zones[0].cx+zones[1].cx)/2
      g.player.x=mid;g.player.y=0 // the >= 92 px gap between columns 1 and 2
    }
  })
  const vS=strikes.filter(s=>s.type==='vertical')
  assert.ok(vS.length>=1,'a vertical strike landed')
  assert.equal(vS[0].fp.zones.length,3,'three columns')
  assert.deepEqual(vS[0].fp.zones.map(z=>z.cx),zones.map(z=>z.cx),'the strike kept the locked columns — no re-aim')
  assert.equal(hurts.filter(h=>h.dmg===480).length,0,'a player in the safe gap takes no hit (480 at Lv150 would have landed)')
})

test('v55.14: Jurong East NSL is ON the standard (v55.16: the legacy proof is retired — Pack 5 completed the rollout)',()=>{
  // v55.15 note: Changi Airport EWL (stage 78) joined the standard
  // in Pack 4, so the non-scope proof moved to Jurong East NSL
  // (stage 103), legacy until Pack 5.
  // v55.16 note: Pack 5 put Jurong East NSL on the standard — there
  // is no unshipped line left to move the proof to. It is replaced
  // by this measured on-standard check; the rollout-completion
  // assertion lives in boss-nsl-v55.16.test.js.
  const {boss,shots,events,strikes}=bossFight(103,20)
  assert.equal(boss.max,339590375)
  assert.ok(boss.patT!=null,'pattern state runs')
  assert.ok(shots.length>=4,'twin-shot ball slots observed')
  for(const s of shots){assert.equal(s.amount,560,'standard ball damage (20 + 2 x 270)');assert.ok(near(s.speed,347,.5),'standard speed 347')}
  assert.ok(strikes.some(s=>s.type==='platform'&&s.dmg===560),'platform strike at formula damage')
  assert.ok(strikes.some(s=>s.type==='vertical'&&s.dmg===840),'vertical strike at formula damage')
  assert.ok(events.filter(e=>e.kind==='boss').length>0,'boss sound events fire')
})

test('v55.14: ranged style-3 mob shooting is behaviour-identical, measured',()=>{
  const g=new Adventure(null,()=>{},dice(71)) // default stage: Punggol Coast (z=2)
  const mob=g.enemies.find(e=>e.style===3&&!e.boss)
  assert.ok(mob,'a style-3 mob exists at Punggol Coast')
  g.enemies=[mob];g.started=true;mob.aggro=true;mob.hp=mob.max=1e9
  const anchor=mob.x;g.player.y=mob.base;g.player.immune=1e9
  const shots=[];let seen=0
  for(let i=0;i<Math.round(11/DT);i++){
    mob.x=anchor;g.player.x=anchor-250;g.time+=DT;g.patrol(DT)
    while(seen<g.shots.length){const s=g.shots[seen++];if(s.source===mob)shots.push({t:g.time,speed:s.speed,amount:s.amount})}
  }
  assert.ok(shots.length>=3,'style-3 volleys observed: '+shots.length)
  for(const s of shots){assert.ok(Math.abs(s.speed-315)<=0.5,'mob orb speed unchanged');assert.equal(s.amount,24,'mob orb damage unchanged')}
  for(let i=1;i<shots.length;i++)assert.ok(Math.abs(shots[i].t-shots[i-1].t-3)<=0.05,`mob volley gap ${shots[i].t-shots[i-1].t} (legacy 3 s)`)
})

test('v55.14: realistic save (hero 9 / Lv151 / boosts) at a DTL boss + fresh save boot',()=>{
  const base=new Adventure(null,()=>{},dice(71)).s
  Object.assign(base,{stage:73,id:9,level:151,boosts:[5.1,14.28],hp:999999,bossHP:stages[73].bossHealth,bossCleared:false,bossRespawn:0})
  const g=new Adventure(base,()=>{},dice(71))
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,'Hume boss spawns for the realistic save')
  g.enemies=[boss];g.started=true;g.player.x=boss.x-300;g.player.immune=1e9
  for(let i=0;i<Math.round(14/DT);i++){g.time+=DT;g.patrol(DT)}
  assert.ok(g.shots.length>=2,'the pattern produced a Twin Shot pair')
  const fresh=new Adventure(null,()=>{},dice(71))
  assert.ok(fresh.enemies.length>=0,'fresh save boots')
})

// ---- Sound scheduling at the 0.8 s DTL warning (fake context) ---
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
test('v55.14 sounds: warning recipes span the 0.8 s DTL warning',()=>{
  // Vertical charge: pulses sit at fixed fractions of the warning —
  // at dur .8 the last pulse lands at .90 x .8 = .72 s, peaking at
  // the strike; nothing is scheduled at the 1.0 s positions.
  const ctx=fakeCtx(0);playBossSound(ctx,'vertwarn',.8)
  assert.ok(ctx.oscs.some(o=>o.frequency.calls[0]?.[1]===150&&o.frequency.calls[1]?.[1]===1200),'charge whine scheduled')
  assert.ok(ctx.oscs.some(o=>near(o.starts[0],.72,.01)),'last charge pulse at 0.72 s for a 0.8 s warning')
  assert.ok(!ctx.oscs.some(o=>o.starts[0]>.75&&o.starts[0]<.85),'no pulse left at the 0.82/0.90 s positions')
  // Platform rumble: layer 2 still enters at +0.45, nothing starts
  // after the strike.
  const ctx2=fakeCtx(0);playBossSound(ctx2,'platwarn',.8)
  assert.ok(ctx2.sources.some(s=>near(s.starts[0],.45,.01)),'rumble layer 2 enters at +0.45')
  assert.ok(Math.max(...ctx2.sources.map(s=>s.starts[0]))<=.8,'no rumble layer starts after the strike')
  // Ball loading: the locked timeline scales — final click at
  // 0.86 x 0.8 = 0.688 s, inside the warning; mag thump at 0.024.
  const ctx3=fakeCtx(0);playBossSound(ctx3,'ballwarn',.8)
  assert.ok(ctx3.sources.some(s=>near(s.starts[0],.688,.01)),'final click at 0.688 s for a 0.8 s warning')
  assert.ok(Math.max(...ctx3.sources.map(s=>s.starts[0]))<.8,'every loading sound lands inside the warning')
  assert.ok(ctx3.oscs.some(o=>near(o.starts[0],.024,.005)),'mag thump scaled to +0.024')
  // The recipe at its default duration keeps the locked 1.0 s
  // timeline exactly (NEL behaviour unchanged).
  const ctx4=fakeCtx(10);playBallWarning(ctx4)
  assert.ok(ctx4.sources.some(s=>near(s.starts[0],10.86,.01)),'default duration: final click still at +0.86')
  const ctx5=fakeCtx(0);playBossSound(ctx5,'vertfire',.8) // strike sounds ignore the warning duration
  assert.ok(ctx5.oscs.some(o=>o.type==='sawtooth'),'beam zap scheduled')
})
