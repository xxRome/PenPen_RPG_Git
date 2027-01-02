// v55.16 — boss-attacks rollout Pack 5 (FINAL): NSL, all 27 bosses
// (xxRome, Bosses & mechanics chat; spec boss-mechanics/
// FULL_ROLLOUT_PACK.md Pack 5 + BOSS_ATTACKS_STANDARD.md +
// BOSS_PLAN_ALL_LINES.md):
//  - Everything maxed: 4-attack bursts (Ball -> 3.0 s -> Platform
//    -> 2.5 s -> Vertical -> 3.0 s -> Ball), rest 9 s (cycle
//    17.5 s), Twin Shot + player-row Platform standard, warning
//    0.8 s line-wide (the global floor).
//  - Vertical 4 zones at 160 px wide everywhere; Double-row
//    Platform and soft enrage standard on the whole line.
//  - Alternating patterns debut at Lv280 (Kranji NSL): Pattern A
//    (Ball -> Platform -> Vertical -> Ball) and Pattern B (Ball ->
//    Vertical -> Platform -> Ball) swap each cycle. The gaps stay
//    keyed to the preceding attack, so B's offsets are 0 / 3.0 /
//    6.0 / 8.5 against A's 0 / 3.0 / 5.5 / 8.5 — same cycle length.
//  - Ball-during-Vertical overlap ONLY for the final five (Lv314+):
//    a Ball warning runs concurrently with the Vertical warning
//    (its own full 0.8 s: loading sound + charge glow) and ONE ball
//    at full Ball damage fires at the strike moment. Twin Shot
//    belongs to the pattern's Ball slots, not to the overlap.
//  - With this pack the rollout is COMPLETE: the completion test
//    below asserts every campaign boss is on the standard and no
//    campaign boss remains on the legacy fan. The older packs'
//    Jurong-East-NSL legacy proofs are retired into completion /
//    on-standard assertions in their own files.
// Damage probes pin the `amount` handed to hurt()/shoot() — the
// standard's damage numbers (same convention as v55.11–v55.15).
// FORMULA GOVERNS: Ball = 20 + 2 x zone level everywhere. The NSL
// roadmap table prints no per-boss damage numbers; the pack text's
// endpoints (560 at Lv270, 664 at Lv322) are exactly the formula —
// no formula-vs-doc discrepancies exist on this line.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages} from '../dist/js/world/network.js'
import {layout} from '../dist/js/core/data.js'
import {dice} from '../dist/js/core/data.js'
import {BOSS_KITS,BALL_STANDARD_ZONE_IDS,NSL_WARNING_SECONDS,PATTERN_REST_NSL_SECONDS,ENRAGE_GAP_SCALE,TWIN_SHOT_GAP_SECONDS,patternSchedule,
  ballDamage,platformDamage,verticalDamage,verticalZoneColumns,platformStrikeFootprint} from '../dist/js/progression/boss-attacks.js'
import {playBossSound,playBallWarning} from '../dist/js/audio/boss-sounds.js'

const DT=1/60
// The roadmap table, transcribed: [stageId, zoneLevel, alternate,
// overlap]. Zone levels are ALSO asserted against the live stage
// data, so a roadmap/data drift fails loudly here.
const NSL=[
  [103,270,false,false],[104,272,false,false],[105,274,false,false],[106,276,false,false],[107,278,false,false],
  [108,280,true,false],[109,282,true,false],[110,284,true,false],[111,286,true,false],[112,288,true,false],
  [113,290,true,false],[114,292,true,false],[115,294,true,false],[116,296,true,false],[117,298,true,false],
  [118,300,true,false],[119,302,true,false],[120,304,true,false],[121,306,true,false],[122,308,true,false],
  [123,310,true,false],[124,312,true,false],
  [125,314,true,true],[126,316,true,true],[127,318,true,true],[128,320,true,true],[129,322,true,true],
]
// Drive one boss fight headlessly (the v55.12 pinning pattern): boss
// pinned at its spawn anchor, player placed by `place` each step
// (default 300 px left of the boss on the ground, inside activation
// range, outside contact range). `onStep` runs after each patrol.
function bossFight(stageId,seconds,place,onStep){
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
    if(onStep)onStep(g,boss)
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
const leadersOf=shots=>{const l=[];for(let i=0;i<shots.length;i+=2)l.push(shots[i].t);return l}

test('v55.16: module — full registry, NSL kits, floor warning, A/B + enrage schedules, formula table',()=>{
  assert.equal(BOSS_KITS.size,111,'4 NEL + 25 CCL + 31 DTL + 24 EWL + 27 NSL kits — the rollout registry is complete')
  assert.equal(NSL_WARNING_SECONDS,.8)
  assert.equal(PATTERN_REST_NSL_SECONDS,9)
  for(const [id,level,alternate,overlap] of NSL){
    const kit=BOSS_KITS.get(id),zone=stages[id]
    assert.equal(zone.level,level,zone.name+' zone level matches the roadmap')
    assert.ok(zone.boss,zone.name+' has a boss')
    assert.deepEqual(kit.attacks,['ball','platform','vertical','ball'],zone.name+' kit')
    assert.equal(kit.warning,.8,zone.name+' warning 0.8 s (the floor)')
    assert.equal(kit.twin,true,zone.name+' twin shot standard')
    assert.equal(kit.platformRow,'player',zone.name+' player-row platform')
    assert.equal(kit.doubleRow,true,zone.name+' double-row platform')
    assert.equal(kit.enrage,true,zone.name+' soft enrage')
    assert.equal(kit.verticalZones,4,zone.name+' vertical zones')
    assert.equal(kit.verticalWidth,160,zone.name+' vertical width 160')
    assert.equal(kit.rest,9,zone.name+' rest 9 s')
    assert.equal(kit.alternate,alternate||undefined,zone.name+' alternate flag')
    assert.equal(kit.overlap,overlap||undefined,zone.name+' overlap flag')
    const A=patternSchedule(kit)
    assert.deepEqual(A.execs,[{type:'ball',at:0},{type:'platform',at:3},{type:'vertical',at:5.5},{type:'ball',at:8.5}],zone.name+' Pattern A offsets')
    assert.equal(A.cycle,17.5,zone.name+' cycle (3.0 + 2.5 + 3.0 + 9 s rest)')
    if(alternate){
      const B=patternSchedule(kit,1,'B')
      assert.deepEqual(B.execs,[{type:'ball',at:0},{type:'vertical',at:3},{type:'platform',at:6},{type:'ball',at:8.5}],zone.name+' Pattern B offsets (zone attacks swapped)')
      assert.equal(B.cycle,17.5,zone.name+' Pattern B cycle equals Pattern A')
      const enrB=patternSchedule(kit,ENRAGE_GAP_SCALE,'B')
      assert.deepEqual(enrB.execs.map(e=>e.type),['ball','vertical','platform','ball'],zone.name+' enraged B order')
      for(const [e,want] of enrB.execs.map((e,i)=>[e,[0,2.4,4.8,6.8][i]]))
        assert.ok(near(e.at,want,1e-9),`${zone.name} enraged B offset ${e.at} (want ${want})`)
      assert.ok(near(enrB.cycle,15.8,1e-9),zone.name+' enraged cycle 15.8 (burst 6.8 + rest 9 s — rest unscaled)')
    }else{
      assert.deepEqual(patternSchedule(kit,1,'B'),A,zone.name+' ignores variant B (no alternate flag)')
    }
    const enrA=patternSchedule(kit,ENRAGE_GAP_SCALE)
    for(const [e,want] of enrA.execs.map((e,i)=>[e,[0,2.4,4.4,6.8][i]]))
      assert.ok(near(e.at,want,1e-9),`${zone.name} enraged A offset ${e.at} (want ${want})`)
    assert.ok(near(enrA.cycle,15.8,1e-9),zone.name+' enraged cycle 15.8')
    assert.equal(ballDamage(level),20+2*level)
    assert.equal(platformDamage(level),ballDamage(level))
    assert.equal(verticalDamage(level),Math.round(ballDamage(level)*1.5))
  }
  // Spot-pins incl. all three debuts and the finale — the formula IS
  // the pack text's printed range (560 at Lv270 -> 664 at Lv322).
  assert.equal(ballDamage(270),560);assert.equal(platformDamage(270),560);assert.equal(verticalDamage(270),840)
  assert.equal(ballDamage(280),580);assert.equal(verticalDamage(280),870) // Kranji — alternation debut
  assert.equal(ballDamage(288),596);assert.equal(verticalDamage(288),894) // Sembawang — alternating standard
  assert.equal(ballDamage(314),648);assert.equal(verticalDamage(314),972) // Dhoby Ghaut NSL — overlap debut
  assert.equal(ballDamage(322),664);assert.equal(platformDamage(322),664);assert.equal(verticalDamage(322),996)
  // Earlier lines keep their exact schedules (no override leakage,
  // and the new variant parameter defaults to Pattern A behaviour).
  assert.equal(patternSchedule(BOSS_KITS.get(1)).cycle,10.5,'NEL 2-attack unchanged')
  assert.equal(patternSchedule(BOSS_KITS.get(12)).cycle,13.5,'NEL 3-attack unchanged')
  assert.equal(patternSchedule(BOSS_KITS.get(17)).cycle,13.5,'CCL 3-attack unchanged')
  assert.equal(patternSchedule(BOSS_KITS.get(62)).cycle,14.5,'DTL burst3 unchanged')
  assert.equal(patternSchedule(BOSS_KITS.get(73)).cycle,16.5,'DTL burst4 unchanged')
  assert.equal(patternSchedule(BOSS_KITS.get(91)).cycle,16.5,'EWL burst4 unchanged')
  assert.deepEqual(patternSchedule(BOSS_KITS.get(91)),patternSchedule(BOSS_KITS.get(91),1,'B'),'a non-alternate kit ignores variant B')
})

test('v55.16: ROLLOUT COMPLETE — every campaign boss is on the standard, none left on the legacy fan (v56.21: dungeon rooms now run the standard kit too, on their own module)',()=>{
  const covered=id=>BOSS_KITS.has(id)||BALL_STANDARD_ZONE_IDS.has(id)
  let campaign=0,dungeons=0
  for(const [key,z] of Object.entries(stages)){
    if(!z.boss)continue
    const id=Number(key)
    if(id<1000){
      campaign++
      assert.ok(covered(id),`campaign boss ${z.name} (stage ${id}) is on the standard`)
    }else{
      dungeons++
      // v56.21: the 45 dungeon boss rooms are NOT in the campaign
      // registry — they run the standard kit (Ball / Horizontal /
      // Vertical, % max HP damage) through combat/dungeon-boss.js
      // (bossCast), adapted to plane25d. The registry stays
      // campaign-only by design.
      assert.ok(!covered(id)&&z.dungeon!=null&&z.room===4,`dungeon boss room ${z.name} (stage ${id}) runs the v56.21 dungeon kit — not in the standard registry`)
    }
  }
  assert.equal(campaign,115,'8 NEL + 25 CCL + 31 DTL + 24 EWL + 27 NSL campaign bosses')
  assert.equal(dungeons,75,'75 dungeon boss rooms on the v56.21 dungeon kit') // v58.00 authorized 2027-01-02: +15 China dungeon boss rooms // v57.04: +15 Taiwan dungeon boss rooms
  assert.equal(BOSS_KITS.size+BALL_STANDARD_ZONE_IDS.size,campaign,'the registry covers exactly the campaign bosses — no orphan kits')
  for(const id of [...BOSS_KITS.keys(),...BALL_STANDARD_ZONE_IDS])assert.ok(stages[id]?.boss,`stage ${id} in the registry has a boss`)
})

test('v55.16: vertical columns — 4 zones x 160 px keep the 92 px gap, walls included',()=>{
  const zone=stages[103] // Jurong East NSL, length 4000
  const kit=BOSS_KITS.get(103)
  for(const px of [10,2000,3990]){
    const cols=verticalZoneColumns(zone,kit,px)
    assert.equal(cols.length,4)
    assert.equal(cols[0].cx,Math.max(80,Math.min(3920,px)),'first zone centred on the player (clamped)')
    for(const c of cols)assert.equal(c.w,160,'zone width 160')
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)
      assert.ok(Math.abs(cols[i].cx-cols[j].cx)-160>=92,`4 zones at x=${px} keep pairwise gaps: ${JSON.stringify(cols.map(c=>c.cx))}`)
  }
})

for(const [id,level,alternate,overlap] of NSL){
  test(`v55.16: ${stages[id].name} (stage ${id}, Lv${level}) — burst4, warning 0.8, formula damage`,()=>{
    const {boss,zone,shots,hurts,events,warns,strikes,anchor}=bossFight(id,41)
    assert.equal(boss.max,zone.bossHealth)
    const ball=ballDamage(level)
    // The overlap ball (final five) rides the Vertical strike, not a
    // Ball slot: separate it out before the Twin Shot pair analysis.
    const vTimes=strikes.filter(s=>s.type==='vertical').map(s=>s.t)
    const overlapShots=shots.filter(s=>vTimes.some(t=>near(s.t,t,.06)))
    const slotShots=shots.filter(s=>!vTimes.some(t=>near(s.t,t,.06)))
    if(overlap){
      assert.equal(overlapShots.length,vTimes.length,zone.name+': exactly one overlap ball per vertical strike')
      for(const s of overlapShots)assert.equal(s.amount,ball,zone.name+' overlap ball damage = Ball damage')
    }else assert.equal(overlapShots.length,0,zone.name+': no ball ever coincides with a vertical strike (overlap is fenced to the final five)')
    // Twin Shot: every Ball slot fires a pair 0.6 s apart, each ball
    // full formula damage at the flat 347 px/s standard speed.
    assert.ok(slotShots.length>=6,'ball slots observed: '+slotShots.map(s=>s.t.toFixed(2)))
    assert.equal(slotShots.length%2,0,'twin shots come in pairs')
    for(const s of slotShots){assert.equal(s.amount,ball,zone.name+' ball damage');assert.ok(near(s.speed,347,.5),'ball speed 347')}
    const leaders=leadersOf(slotShots)
    assert.ok(leaders.length>=4,'burst4 slots observed: '+leaders.map(t=>t.toFixed(2)))
    for(let i=1;i<leaders.length;i++){
      const d=leaders[i]-leaders[i-1],want=i%2?8.5:9
      assert.ok(near(d,want,.12),`burst slot spacing ${d} (want ${want} — 8.5 within a cycle, 9.0 across the rest)`)
    }
    // The Ball warning sounds exactly 0.8 s before the slot's ball.
    const bw=events.find(e=>e.kind==='boss'&&e.v==='ballwarn'),bf=events.find(e=>e.kind==='boss'&&e.v==='ballfire')
    assert.ok(bw&&bf&&near(bf.t-bw.t,.8,.06),`ball warning->fire gap ${bf&&bw?bf.t-bw.t:'?'}`)
    // Strikes: formula damage, each preceded 0.8 s earlier by its
    // warning with the SAME locked footprint; burst gaps per spec.
    const want={platform:platformDamage(level),vertical:verticalDamage(level)}
    for(const type of ['platform','vertical']){
      const ss=strikes.filter(s=>s.type===type)
      assert.ok(ss.length>=2,`${zone.name} ${type} strikes: ${ss.length}`)
      for(const s of ss){
        assert.equal(s.dmg,want[type],`${zone.name} ${type} damage`)
        const w=warns.find(w=>w.type===type&&near(s.t-w.t,.8,.1))
        assert.ok(w,`${zone.name} ${type} warning starts 0.8 s before the strike`)
        assert.equal(w.fp.dur,.8,'warning duration is 0.8 s')
        if(type==='platform'){
          assert.deepEqual([s.fp.x0,s.fp.x1,s.fp.top],[w.fp.x0,w.fp.x1,w.fp.top],'strike = the locked footprint')
          assert.deepEqual(s.fp.extra,w.fp.extra,'strike = the locked second row')
        }else assert.deepEqual(s.fp.zones,w.fp.zones,'strike = the locked columns')
        const ev=events.find(e=>e.kind==='boss'&&e.v===(type==='platform'?'platwarn':'vertwarn')&&near(e.t,w.t,.05))
        assert.ok(ev,`${zone.name} ${type} warning sound at warning start`)
      }
      const hh=hurts.filter(h=>h.dmg===want[type])
      assert.equal(hh.length,ss.length,`${zone.name} ${type}: one hit per strike on the pinned player`)
    }
    // Cycle order: cycle 1 is always Pattern A (Platform, then
    // Vertical); cycle 2 swaps for alternating kits only.
    const s1=strikes.filter(s=>s.t<20),s2=strikes.filter(s=>s.t>=20)
    assert.deepEqual(s1.map(s=>s.type),['platform','vertical'],zone.name+' cycle 1 = Pattern A')
    assert.deepEqual(s2.map(s=>s.type),alternate?['vertical','platform']:['platform','vertical'],
      zone.name+(alternate?' cycle 2 = Pattern B (swapped)':' cycle 2 repeats Pattern A (no alternation)'))
    const p0=strikes.find(s=>s.type==='platform'),v0=strikes.find(s=>s.type==='vertical')
    assert.ok(near(p0.t-leaders[0],3,.12),`ball->platform gap ${p0.t-leaders[0]}`)
    assert.ok(near(v0.t-p0.t,2.5,.12),`platform->vertical gap ${v0.t-p0.t}`)
    // Player-row Platform with the player on the ground sweeps the
    // ground row, plus the adjacent -185 row (Double-row); Vertical's
    // first column sits on the player's warning-start position, all
    // columns 160 px, gaps >= 92 px.
    assert.deepEqual([p0.fp.x0,p0.fp.x1,p0.fp.top],[0,zone.length,0],"player-row footprint = the player's (ground) row")
    assert.ok(p0.fp.extra,'double-row strike carries a second row')
    assert.equal(p0.fp.extra.top,-185,'the row above the ground row is the adjacent row')
    assert.equal(v0.fp.zones.length,4,zone.name+' vertical zone count')
    assert.ok(near(v0.fp.zones[0].cx,anchor-300,1),'first zone centred on the player at warning start')
    for(const z of v0.fp.zones)assert.equal(z.w,160,'zone width 160')
    for(let i=0;i<v0.fp.zones.length;i++)for(let j=i+1;j<v0.fp.zones.length;j++)
      assert.ok(Math.abs(v0.fp.zones[i].cx-v0.fp.zones[j].cx)-160>=92,'zone spacing honours the 92 px gap')
  })
}

test('v55.16: alternating patterns debut — Kranji NSL swaps A/B every cycle (A, B, A)',()=>{
  const {strikes}=bossFight(108,60)
  const seq=strikes.map(s=>s.type)
  assert.ok(seq.length>=6,'three cycles of strikes observed: '+seq.join(','))
  assert.deepEqual(seq.slice(0,6),['platform','vertical','vertical','platform','platform','vertical'],
    'cycle 1 = A (P,V), cycle 2 = B (V,P), cycle 3 = A (P,V)')
  // The swap costs no time: consecutive cycle Ball slots stay on the
  // 17.5 s cycle (checked via strike spacing across the wrap).
  const p=strikes.filter(s=>s.type==='platform').map(s=>s.t)
  assert.ok(near(p[1]-p[0],20.5,.15),`A->B platform spacing ${p[1]-p[0]} (cycle 17.5 + B offset 6.0 - A offset 3.0)`)
})

test('v55.16: no alternation before the debut — Yew Tee NSL (Lv278) repeats Pattern A',()=>{
  const {strikes}=bossFight(107,45)
  const seq=strikes.map(s=>s.type)
  assert.ok(seq.length>=4,'two cycles of strikes observed: '+seq.join(','))
  assert.deepEqual(seq.slice(0,4),['platform','vertical','platform','vertical'],'both cycles = Pattern A')
})

test('v55.16: overlap debut — Dhoby Ghaut NSL fires ONE ball at the Vertical strike, warned concurrently',()=>{
  let glowMax=0
  const {shots,events,strikes}=bossFight(125,30,null,(g,b)=>{
    if(b.warn?.type==='vertical')glowMax=Math.max(glowMax,b.ballWindup||0)
  })
  const vS=strikes.filter(s=>s.type==='vertical')
  assert.ok(vS.length>=2,'vertical strikes observed: '+vS.map(s=>s.t.toFixed(2)))
  for(const s of vS){
    const at=shots.filter(x=>near(x.t,s.t,.06))
    assert.equal(at.length,1,'exactly one ball fires at the strike moment (not a Twin pair)')
    assert.equal(at[0].amount,648,'the overlap ball deals full Ball damage (648 at Lv314)')
    assert.ok(near(at[0].speed,347,.5),'overlap ball speed 347')
    const vw=events.find(e=>e.kind==='boss'&&e.v==='vertwarn'&&near(s.t-e.t,.8,.06))
    const bw2=events.find(e=>e.kind==='boss'&&e.v==='ballwarn'&&near(s.t-e.t,.8,.06))
    assert.ok(vw,'vertical warning sound 0.8 s before the strike')
    assert.ok(bw2,'the ball keeps its OWN warning: loading sound at the same warning start as the vertical')
    const bf=events.find(e=>e.kind==='boss'&&e.v==='ballfire'&&near(e.t,s.t,.06))
    assert.ok(bf,'ballfire sound at the strike moment')
  }
  assert.ok(glowMax>0.5,'the boss charge glow runs during the vertical warning (ballWindup > 0.5 sampled)')
})

test('v55.16: overlap fence — Somerset NSL (Lv312, non-final) NEVER overlaps',()=>{
  let glowMax=0
  const {shots,events,strikes}=bossFight(124,30,null,(g,b)=>{
    if(b.warn?.type==='vertical')glowMax=Math.max(glowMax,b.ballWindup||0)
  })
  const vS=strikes.filter(s=>s.type==='vertical')
  assert.ok(vS.length>=2,'vertical strikes observed')
  for(const s of vS){
    assert.equal(shots.filter(x=>near(x.t,s.t,.1)).length,0,'no ball at the vertical strike moment')
    const bwNear=events.filter(e=>e.kind==='boss'&&e.v==='ballwarn'&&near(s.t-e.t,.8,.1))
    assert.equal(bwNear.length,0,'no ball warning rides the vertical warning')
  }
  assert.equal(glowMax,0,'no charge glow during a vertical warning')
})

test('v55.16: soft enrage on NSL — Jurong East NSL below 50% HP runs x0.8 gaps, rest stays 9 s, warnings stay 0.8 s',()=>{
  let dropped=false,dropT=0
  const {boss,shots,warns,strikes}=bossFight(103,75,null,(g,b)=>{
    if(!dropped&&g.time>29){b.hp=Math.floor(b.max*.4);dropped=true;dropT=g.time}
  })
  assert.ok(dropped)
  assert.equal(boss.enr,true,'enrage latched after the HP drop + a cycle wrap')
  const leaders=leadersOf(shots)
  const before=leaders.filter(t=>t<dropT)
  assert.ok(before.length>=3,'pre-enrage slots observed: '+before.map(t=>t.toFixed(2)))
  for(let i=1;i<before.length;i++){
    const d=before[i]-before[i-1]
    assert.ok(near(d,8.5,.12)||near(d,9,.12),`pre-enrage spacing ${d}`)
  }
  const after=leaders.filter(t=>t>dropT+17)
  assert.ok(after.length>=3,'enraged slots observed: '+after.map(t=>t.toFixed(2)))
  for(let i=1;i<after.length;i++){
    const d=after[i]-after[i-1]
    assert.ok(near(d,6.8,.12)||near(d,9,.12),`enraged spacing ${d} (want 6.8 or the unscaled 9.0 rest)`)
  }
  assert.ok(after.some((t,i)=>i>0&&near(t-after[i-1],6.8,.12)),'a 6.8 s enraged within-cycle spacing seen')
  const pE=strikes.find(s=>s.type==='platform'&&s.t>dropT+17)
  assert.ok(pE,'enraged platform strike observed')
  const wE=warns.find(w=>w.type==='platform'&&near(pE.t-w.t,.8,.1))
  assert.ok(wE&&wE.fp.dur===.8,'enraged warning still exactly 0.8 s (never compressed)')
})

test('v55.16: Double-row Platform — every NSL arena keeps a safe row from any player row',()=>{
  for(const [id] of NSL){
    const zone=stages[id],map=layout(id),kit=BOSS_KITS.get(id)
    const tops=new Set([0,...map.platforms.map(a=>a.y)])
    const spots=[{x:200,y:0},{x:2000,y:0},{x:3800,y:0},
      ...map.platforms.map(a=>({x:a.x+Math.floor(a.w/2),y:a.y}))]
    for(const p of spots){
      const fp=platformStrikeFootprint(map,zone,kit,{x:0,base:0},p)
      assert.ok(fp.extra,`${zone.name}: double-row strike from ${JSON.stringify(p)} carries an extra row`)
      const struck=new Set([fp.top,fp.extra.top])
      assert.ok(tops.size-struck.size>=1,`${zone.name}: safe row remains from ${JSON.stringify(p)} (${tops.size} rows, ${struck.size} struck)`)
    }
  }
})

test('v55.16: ranged style-3 mob shooting is behaviour-identical, measured',()=>{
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

test('v55.16: realistic save (hero 9 / Lv151 / boosts) at an NSL boss + fresh save boot',()=>{
  const base=new Adventure(null,()=>{},dice(71)).s
  Object.assign(base,{stage:125,id:9,level:151,boosts:[5.1,14.28],hp:999999,bossHP:stages[125].bossHealth,bossCleared:false,bossRespawn:0})
  const g=new Adventure(base,()=>{},dice(71))
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,'Dhoby Ghaut NSL boss spawns for the realistic save')
  g.enemies=[boss];g.started=true;g.player.x=boss.x-300;g.player.immune=1e9
  for(let i=0;i<Math.round(14/DT);i++){g.time+=DT;g.patrol(DT)}
  assert.ok(g.shots.length>=2,'the pattern produced a Twin Shot pair')
  const fresh=new Adventure(null,()=>{},dice(71))
  assert.ok(fresh.enemies.length>=0,'fresh save boots')
})

// ---- Sound scheduling at the 0.8 s NSL warning (fake context) ---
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
test('v55.16 sounds: warning recipes span the 0.8 s NSL warning',()=>{
  const ctx=fakeCtx(0);playBossSound(ctx,'vertwarn',.8)
  assert.ok(ctx.oscs.some(o=>o.frequency.calls[0]?.[1]===150&&o.frequency.calls[1]?.[1]===1200),'charge whine scheduled')
  assert.ok(ctx.oscs.some(o=>near(o.starts[0],.72,.01)),'last charge pulse at 0.72 s for a 0.8 s warning')
  assert.ok(!ctx.oscs.some(o=>o.starts[0]>.75&&o.starts[0]<.85),'no pulse left at the 0.82/0.90 s positions')
  const ctx2=fakeCtx(0);playBossSound(ctx2,'platwarn',.8)
  assert.ok(ctx2.sources.some(s=>near(s.starts[0],.45,.01)),'rumble layer 2 enters at +0.45')
  assert.ok(Math.max(...ctx2.sources.map(s=>s.starts[0]))<=.8,'no rumble layer starts after the strike')
  const ctx3=fakeCtx(0);playBossSound(ctx3,'ballwarn',.8)
  assert.ok(ctx3.sources.some(s=>near(s.starts[0],.688,.01)),'final click at 0.688 s for a 0.8 s warning')
  assert.ok(Math.max(...ctx3.sources.map(s=>s.starts[0]))<.8,'every loading sound lands inside the warning')
  const ctx4=fakeCtx(10);playBallWarning(ctx4)
  assert.ok(ctx4.sources.some(s=>near(s.starts[0],10.86,.01)),'default duration: final click still at +0.86 (NEL unchanged)')
  const ctx5=fakeCtx(0);playBossSound(ctx5,'vertfire',.8)
  assert.ok(ctx5.oscs.some(o=>o.type==='sawtooth'),'beam zap scheduled')
})
