// v55.15 — boss-attacks rollout Pack 4: EWL, all 24 bosses (xxRome,
// Bosses & mechanics chat; spec boss-mechanics/FULL_ROLLOUT_PACK.md
// Pack 4 + BOSS_ATTACKS_STANDARD.md + BOSS_PLAN_ALL_LINES.md):
//  - All three attacks everywhere on 4-attack bursts (Ball -> 3.0 s
//    -> Platform -> 2.5 s -> Vertical -> 3.0 s -> Ball, rest 8 s,
//    cycle 16.5 s), Twin Shot + player-row Platform standard,
//    warning 0.8 s line-wide (the global floor).
//  - Vertical 3 zones until Lv216, 4 zones from Lv218 (Kallang EWL).
//  - Soft enrage debuts at Lv216 (Aljunied EWL): below 50% HP the
//    burst gaps run x0.8 (2.4 / 2.0 / 2.4, cycle 14.8 s); pattern
//    order, rest and warning durations unchanged. The scale latches
//    at each cycle wrap so a warning can never be compressed.
//  - Double-row Platform debuts at Lv224 (City Hall EWL): the
//    player's row plus the adjacent segment above or below (nearer
//    the player at warning start), always leaving a safe row.
// Damage probes pin the `amount` handed to hurt()/shoot() — the
// standard's damage numbers (same convention as v55.11–v55.14).
// FORMULA GOVERNS: Ball = 20 + 2 x zone level everywhere. The EWL
// roadmap table prints no per-boss damage numbers; the pack text's
// endpoints (420 at Lv200, 508 at Lv244) are exactly the formula —
// no formula-vs-doc discrepancies exist on this line.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages} from '../dist/js/world/network.js'
import {layout} from '../dist/js/core/data.js'
import {dice} from '../dist/js/core/data.js'
import {BOSS_KITS,EWL_WARNING_SECONDS,PATTERN_REST_EWL_SECONDS,ENRAGE_GAP_SCALE,ENRAGE_HP_FRACTION,TWIN_SHOT_GAP_SECONDS,patternSchedule,
  ballDamage,platformDamage,verticalDamage,verticalZoneColumns,doubleRowExtra,platformStrikeFootprint,strikeHitsPlayer} from '../dist/js/progression/boss-attacks.js'
import {playBossSound,playBallWarning} from '../dist/js/audio/boss-sounds.js'

const DT=1/60
// The roadmap table, transcribed: [stageId, zoneLevel, zones,
// enrage, doubleRow]. Zone levels are ALSO asserted against the
// live stage data, so a roadmap/data drift fails loudly here.
// Expo EWL (stage 77, Lv200) is boss-free — no kit, by design.
const EWL=[
  [78,200,3,false,false],[79,200,3,false,false],[80,202,3,false,false],[81,204,3,false,false],
  [82,206,3,false,false],[83,208,3,false,false],[84,210,3,false,false],[85,212,3,false,false],
  [86,214,3,false,false],[87,216,3,true,false],
  [88,218,4,true,false],[89,220,4,true,false],[90,222,4,true,false],
  [91,224,4,true,true],[92,226,4,true,true],[93,228,4,true,true],[94,230,4,true,true],
  [95,232,4,true,true],[96,234,4,true,true],[97,236,4,true,true],[98,238,4,true,true],
  [99,240,4,true,true],[100,242,4,true,true],[101,244,4,true,true],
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

test('v55.15: module — full registry, EWL kits, floor warning, burst + enrage schedules, formula table',()=>{
  assert.equal(BOSS_KITS.size,111,'4 NEL + 25 CCL + 31 DTL + 24 EWL + 27 NSL kits (v55.16 completed the registry)')
  assert.equal(EWL_WARNING_SECONDS,.8)
  assert.equal(PATTERN_REST_EWL_SECONDS,8)
  assert.equal(ENRAGE_GAP_SCALE,.8)
  assert.equal(ENRAGE_HP_FRACTION,.5)
  assert.ok(!BOSS_KITS.has(77),'Expo EWL (boss-free) has no kit')
  assert.ok(!stages[77].boss,'Expo EWL has no boss')
  assert.ok(BOSS_KITS.has(103),'Jurong East NSL joined the standard in Pack 5 (v55.16)')
  for(const [id,level,zones,enrage,doubleRow] of EWL){
    const kit=BOSS_KITS.get(id),zone=stages[id]
    assert.equal(zone.level,level,zone.name+' zone level matches the roadmap')
    assert.ok(zone.boss,zone.name+' has a boss')
    assert.deepEqual(kit.attacks,['ball','platform','vertical','ball'],zone.name+' kit')
    assert.equal(kit.warning,.8,zone.name+' warning 0.8 s (the floor)')
    assert.equal(kit.twin,true,zone.name+' twin shot standard')
    assert.equal(kit.platformRow,'player',zone.name+' player-row platform')
    assert.equal(kit.verticalZones,zones,zone.name+' vertical zones')
    assert.equal(kit.verticalWidth,140,zone.name+' vertical width')
    assert.equal(kit.enrage,enrage||undefined,zone.name+' enrage flag')
    assert.equal(kit.doubleRow,doubleRow||undefined,zone.name+' double-row flag')
    const {execs,cycle}=patternSchedule(kit)
    assert.deepEqual(execs,[{type:'ball',at:0},{type:'platform',at:3},{type:'vertical',at:5.5},{type:'ball',at:8.5}],zone.name+' burst4 offsets')
    assert.equal(cycle,16.5,zone.name+' burst4 cycle (3.0 + 2.5 + 3.0 + 8 s rest)')
    if(enrage){
      const enr=patternSchedule(kit,ENRAGE_GAP_SCALE)
      assert.deepEqual(enr.execs.map(e=>e.type),['ball','platform','vertical','ball'],zone.name+' enraged order unchanged')
      for(const [e,want] of enr.execs.map((e,i)=>[e,[0,2.4,4.4,6.8][i]]))
        assert.ok(near(e.at,want,1e-9),`${zone.name} enraged offset ${e.at} (want ${want}, gaps x0.8)`)
      assert.ok(near(enr.cycle,14.8,1e-9),zone.name+' enraged cycle 14.8 (burst 6.8 + rest 8 s — rest unscaled)')
    }
    assert.equal(ballDamage(level),20+2*level)
    assert.equal(platformDamage(level),ballDamage(level))
    assert.equal(verticalDamage(level),Math.round(ballDamage(level)*1.5))
  }
  // Spot-pins incl. all three debuts and the finale — the formula IS
  // the pack text's printed range (420 at Lv200 -> 508 at Lv244).
  assert.equal(ballDamage(200),420);assert.equal(platformDamage(200),420);assert.equal(verticalDamage(200),630)
  assert.equal(ballDamage(216),452);assert.equal(verticalDamage(216),678) // Aljunied — enrage debut
  assert.equal(ballDamage(218),456);assert.equal(verticalDamage(218),684) // Kallang — 4 zones debut
  assert.equal(ballDamage(224),468);assert.equal(verticalDamage(224),702) // City Hall EWL — double-row debut
  assert.equal(ballDamage(244),508);assert.equal(platformDamage(244),508);assert.equal(verticalDamage(244),762)
  // Earlier lines keep their exact schedules (no override leakage,
  // and the new gapScale parameter defaults to the old behaviour).
  assert.equal(patternSchedule(BOSS_KITS.get(1)).cycle,10.5,'NEL 2-attack unchanged')
  assert.equal(patternSchedule(BOSS_KITS.get(12)).cycle,13.5,'NEL 3-attack unchanged')
  assert.equal(patternSchedule(BOSS_KITS.get(17)).cycle,13.5,'CCL 3-attack unchanged')
  assert.equal(patternSchedule(BOSS_KITS.get(62)).cycle,14.5,'DTL burst3 unchanged')
  assert.equal(patternSchedule(BOSS_KITS.get(73)).cycle,16.5,'DTL burst4 unchanged')
  assert.deepEqual(patternSchedule(BOSS_KITS.get(73)).execs,patternSchedule(BOSS_KITS.get(91)).execs,'EWL burst4 rides the DTL burst4 offsets')
})

test('v55.15: vertical columns — 4 zones keep the 92 px gap, walls included',()=>{
  const zone=stages[88] // Kallang EWL, length 4000
  const kit=BOSS_KITS.get(88)
  for(const px of [10,2000,3990]){
    const cols=verticalZoneColumns(zone,kit,px)
    assert.equal(cols.length,4)
    assert.equal(cols[0].cx,Math.max(70,Math.min(3930,px)),'first zone centred on the player (clamped)')
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)
      assert.ok(Math.abs(cols[i].cx-cols[j].cx)-140>=92,`4 zones at x=${px} keep pairwise gaps: ${JSON.stringify(cols.map(c=>c.cx))}`)
  }
})

for(const [id,level,zones,enrage,doubleRow] of EWL){
  test(`v55.15: ${stages[id].name} (stage ${id}, Lv${level}) — burst4, warning 0.8, formula damage`,()=>{
    const {g,boss,zone,shots,hurts,events,warns,strikes,anchor}=bossFight(id,39)
    assert.equal(boss.max,zone.bossHealth)
    const ball=ballDamage(level)
    // Twin Shot: every Ball slot fires a pair 0.6 s apart, each ball
    // full formula damage at the flat 347 px/s standard speed.
    assert.ok(shots.length>=6,'ball slots observed: '+shots.map(s=>s.t.toFixed(2)))
    assert.equal(shots.length%2,0,'twin shots come in pairs')
    for(const s of shots){assert.equal(s.amount,ball,zone.name+' ball damage');assert.ok(near(s.speed,347,.5),'ball speed 347')}
    const leaders=leadersOf(shots)
    assert.ok(leaders.length>=5,'burst4 slots observed: '+leaders.map(t=>t.toFixed(2)))
    for(let i=1;i<leaders.length;i++){
      const d=leaders[i]-leaders[i-1],want=i%2?8.5:8
      assert.ok(near(d,want,.12),`burst slot spacing ${d} (want ${want})`)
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
    const p0=strikes.find(s=>s.type==='platform'),v0=strikes.find(s=>s.type==='vertical')
    assert.ok(near(p0.t-leaders[0],3,.12),`ball->platform gap ${p0.t-leaders[0]}`)
    assert.ok(near(v0.t-p0.t,2.5,.12),`platform->vertical gap ${v0.t-p0.t}`)
    assert.ok(near(leaders[1]-v0.t,3,.12),`vertical->ball gap ${leaders[1]-v0.t}`)
    // Player-row Platform with the player on the ground sweeps the
    // ground row; Vertical's first column sits on the player's
    // warning-start position, all columns 140 px, gaps >= 92 px.
    assert.deepEqual([p0.fp.x0,p0.fp.x1,p0.fp.top],[0,zone.length,0],"player-row footprint = the player's (ground) row")
    if(doubleRow){
      // Double-row: the adjacent -185 segment nearest the player is
      // struck too, and at least one arena row stays safe.
      assert.ok(p0.fp.extra,'double-row strike carries a second row')
      assert.equal(p0.fp.extra.top,-185,'the row above the ground row is the adjacent row')
      const tops=new Set([0,...g.map.platforms.map(a=>a.y)])
      assert.ok(tops.size-2>=1,`${zone.name}: a safe row remains (${tops.size} rows, 2 struck)`)
    }else assert.equal(p0.fp.extra,undefined,zone.name+' single-row platform')
    assert.equal(v0.fp.zones.length,zones,zone.name+' vertical zone count')
    assert.ok(near(v0.fp.zones[0].cx,anchor-300,1),'first zone centred on the player at warning start')
    for(const z of v0.fp.zones)assert.equal(z.w,140,'zone width 140')
    for(let i=0;i<v0.fp.zones.length;i++)for(let j=i+1;j<v0.fp.zones.length;j++)
      assert.ok(Math.abs(v0.fp.zones[i].cx-v0.fp.zones[j].cx)-140>=92,'zone spacing honours the 92 px gap')
  })
}

test('v55.15: soft enrage debut — Aljunied EWL below 50% HP runs the burst at x0.8 gaps, warnings still 0.8 s',()=>{
  let dropped=false,dropT=0
  const {boss,shots,warns,strikes}=bossFight(87,75,null,(g,b)=>{
    if(!dropped&&g.time>29){b.hp=Math.floor(b.max*.4);dropped=true;dropT=g.time}
  })
  assert.ok(dropped)
  assert.equal(boss.enr,true,'enrage latched after the HP drop + a cycle wrap')
  const leaders=leadersOf(shots)
  // Before the drop: the standard burst4 rhythm (8.5 within a cycle,
  // 8.0 across the rest).
  const before=leaders.filter(t=>t<dropT)
  assert.ok(before.length>=3,'pre-enrage slots observed: '+before.map(t=>t.toFixed(2)))
  for(let i=1;i<before.length;i++){
    const d=before[i]-before[i-1]
    assert.ok(near(d,8.5,.12)||near(d,8,.12),`pre-enrage spacing ${d}`)
  }
  assert.ok(before.some((t,i)=>i>0&&near(t-before[i-1],8.5,.12)),'a full 8.5 s within-cycle spacing seen before the drop')
  // Well after the drop (one full old cycle later the enraged tempo
  // must hold): within-cycle spacing 6.8, rest still 8.0, no 8.5.
  const after=leaders.filter(t=>t>dropT+17)
  assert.ok(after.length>=3,'enraged slots observed: '+after.map(t=>t.toFixed(2)))
  for(let i=1;i<after.length;i++){
    const d=after[i]-after[i-1]
    assert.ok(near(d,6.8,.12)||near(d,8,.12),`enraged spacing ${d} (want 6.8 or the unscaled 8.0 rest)`)
  }
  assert.ok(after.some((t,i)=>i>0&&near(t-after[i-1],6.8,.12)),'a 6.8 s enraged within-cycle spacing seen')
  // Enraged strike gaps: Ball -> Platform 2.4, Platform -> Vertical
  // 2.0 — and the warning before an enraged strike is still 0.8 s.
  const pE=strikes.find(s=>s.type==='platform'&&s.t>dropT+17)
  const vE=strikes.find(s=>s.type==='vertical'&&s.t>dropT+17)
  assert.ok(pE&&vE,'enraged strikes observed')
  const leadBefore=[...leaders].reverse().find(t=>t<pE.t)
  assert.ok(near(pE.t-leadBefore,2.4,.12),`enraged ball->platform gap ${pE.t-leadBefore}`)
  assert.ok(near(vE.t-pE.t,2,.12),`enraged platform->vertical gap ${vE.t-pE.t}`)
  const wE=warns.find(w=>w.type==='platform'&&near(pE.t-w.t,.8,.1))
  assert.ok(wE&&wE.fp.dur===.8,'enraged warning still exactly 0.8 s (never compressed)')
})

test('v55.15: soft enrage trigger boundary — exactly 50% HP does not enrage, one point below does',()=>{
  const half=Math.floor(stages[87].bossHealth/2)
  const at50=bossFight(87,22,null,(g,b)=>{b.hp=half})
  assert.ok(!at50.boss.enr,'exactly 50% HP: no enrage (the rule is BELOW half)')
  const l50=leadersOf(at50.shots)
  assert.ok(l50.some((t,i)=>i>0&&near(t-l50[i-1],8.5,.12)),'at 50%: standard 8.5 s spacing holds')
  const below=bossFight(87,40,null,(g,b)=>{b.hp=half-1})
  assert.equal(below.boss.enr,true,'one point below 50%: enrage latches at the first wrap')
  const lB=leadersOf(below.shots).filter(t=>t>18)
  assert.ok(lB.some((t,i)=>i>0&&near(t-lB[i-1],6.8,.12)),'below 50%: enraged 6.8 s spacing holds')
})

test('v55.15: no enrage off the roadmap — Paya Lebar EWL (Lv214) at 40% HP keeps the standard tempo',()=>{
  const {boss,shots}=bossFight(86,40,null,(g,b)=>{b.hp=Math.floor(b.max*.4)})
  assert.ok(!boss.enr,'no enrage flag state for a non-enrage kit')
  const leaders=leadersOf(shots)
  assert.ok(leaders.length>=4,'slots observed: '+leaders.map(t=>t.toFixed(2)))
  for(let i=1;i<leaders.length;i++){
    const d=leaders[i]-leaders[i-1]
    assert.ok(near(d,8.5,.12)||near(d,8,.12),`spacing ${d} stays standard at low HP`)
  }
})

test('v55.15: Vertical 4 zones debut — Kallang EWL safe-gap probe (stand between the columns)',()=>{
  let zones=null
  const {strikes,hurts}=bossFight(88,20,(g,boss,anchor)=>{
    if(!zones){g.player.x=anchor-300;g.player.y=0
      if(boss.warn?.type==='vertical')zones=boss.warn.zones.map(z=>({...z}))
    }else{
      const mid=(zones[0].cx+zones[1].cx)/2
      g.player.x=mid;g.player.y=0 // the >= 92 px gap between columns 1 and 2
    }
  })
  const vS=strikes.filter(s=>s.type==='vertical')
  assert.ok(vS.length>=1,'a vertical strike landed')
  assert.equal(vS[0].fp.zones.length,4,'four columns')
  assert.deepEqual(vS[0].fp.zones.map(z=>z.cx),zones.map(z=>z.cx),'the strike kept the locked columns — no re-aim')
  assert.equal(hurts.filter(h=>h.dmg===684).length,0,'a player in the safe gap takes no hit (684 at Lv218 would have landed)')
})

test('v55.15: Double-row Platform — footprint choice (unit, real City Hall EWL map)',()=>{
  const zone=stages[91],map=layout(91),kit=BOSS_KITS.get(91),bossStub={x:0,base:0}
  // Player on the ground at x=2000: primary = the ground row; the
  // -185 segment nearest the player ([2200,3040], 200 px away) is
  // the extra row.
  let fp=platformStrikeFootprint(map,zone,kit,bossStub,{x:2000,y:0})
  assert.deepEqual([fp.x0,fp.x1,fp.top],[0,zone.length,0],'primary = ground row')
  assert.deepEqual(fp.extra,{x0:2200,x1:3040,top:-185},'extra = nearest -185 segment')
  // Player on the ground under a -185 segment: that segment (0 px
  // away horizontally) wins.
  fp=platformStrikeFootprint(map,zone,kit,bossStub,{x:600,y:0})
  assert.deepEqual(fp.extra,{x0:480,x1:1520,top:-185},'extra = the segment overhead')
  // Player standing ON a -185 segment: above (-370, segment directly
  // overhead) and below (ground) are equidistant — the tie goes to
  // the row above.
  fp=platformStrikeFootprint(map,zone,kit,bossStub,{x:2500,y:-185})
  assert.deepEqual([fp.x0,fp.x1,fp.top],[2200,3040,-185],'primary = the player\u2019s segment')
  assert.deepEqual(fp.extra,{x0:2280,x1:3360,top:-370},'tie broken to the row above')
  // Safe-row guard: a two-row arena yields no extra row at all.
  const tiny={platforms:[{x:100,y:-185,w:500}]}
  assert.equal(doubleRowExtra(tiny,{length:4000},{x0:0,x1:4000,top:0},{x:300,y:0}),null,'two-row arena: no extra row (a safe row must remain)')
  // Strike hit test against both bands.
  const st={type:'platform',...platformStrikeFootprint(map,zone,kit,bossStub,{x:2000,y:0})}
  assert.equal(strikeHitsPlayer({x:2000,y:0},st),true,'primary band hits')
  assert.equal(strikeHitsPlayer({x:2500,y:-185},st),true,'extra band hits')
  assert.equal(strikeHitsPlayer({x:2500,y:-370},st),false,'the -370 row stays safe')
  assert.equal(strikeHitsPlayer({x:100,y:-185},st),false,'same height, outside the extra segment: safe')
})

test('v55.15: Double-row Platform — every debut-line arena keeps a safe row from any player row',()=>{
  for(const [id,level,zones,enrage,doubleRow] of EWL){
    if(!doubleRow)continue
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

test('v55.15: Double-row Platform debut — City Hall EWL strike hits the second row, spares the safe row',()=>{
  // Run A: the player steps onto the locked extra segment while the
  // strike is live (it resolves on the committed footprint) — the
  // extra band hits for full Platform damage.
  let extra=null,moved=false
  const runA=bossFight(91,20,(g,boss,anchor)=>{
    if(!extra){g.player.x=anchor-300;g.player.y=0
      if(boss.warn?.type==='platform'&&boss.warn.extra)extra={...boss.warn.extra}
    }else if(boss.strike?.type==='platform'&&!moved){
      moved=true;g.player.x=(extra.x0+extra.x1)/2;g.player.y=extra.top
    }else if(moved){g.player.x=(extra.x0+extra.x1)/2;g.player.y=extra.top}
  })
  assert.ok(extra&&moved,'the player reached the extra row during a platform strike')
  assert.equal(runA.hurts.filter(h=>h.dmg===468).length,1,'exactly one Platform hit (468 at Lv224) from the second row')
  // Run B: once the strike is live the player waits on the -370 row
  // (a safe row) through its window — the strike lands (it is
  // recorded) but the safe row takes no Platform hit.
  let fled=false
  const runB=bossFight(91,20,(g,boss,anchor)=>{
    if(fled||boss.strike?.type==='platform'){fled=true;g.player.x=1400;g.player.y=-370} // a -370 segment spans [1040,1840] on this map
    else{g.player.x=anchor-300;g.player.y=0}
  })
  assert.ok(fled,'a platform strike went live')
  assert.ok(runB.strikes.some(s=>s.type==='platform'),'the platform strike is on record')
  assert.equal(runB.hurts.filter(h=>h.dmg===468).length,0,'the safe row takes no Platform hit')
})

test('v55.15: Jurong East NSL is ON the standard (v55.16: the legacy proof is retired — Pack 5 completed the rollout)',()=>{
  // v55.16 note: this test pinned Jurong East NSL on the legacy fan
  // as Pack 4's non-scope proof. Pack 5 put it on the standard, so
  // the proof is replaced by a measured on-standard check; the full
  // per-boss harness lives in boss-nsl-v55.16.test.js and the
  // rollout-completion assertion lives there too.
  const {boss,shots,events,strikes}=bossFight(103,20)
  assert.equal(boss.max,339590375)
  assert.ok(boss.patT!=null,'pattern state runs')
  assert.ok(shots.length>=4,'twin-shot ball slots observed')
  for(const s of shots){assert.equal(s.amount,560,'standard ball damage (20 + 2 x 270)');assert.ok(near(s.speed,347,.5),'standard speed 347')}
  assert.ok(strikes.some(s=>s.type==='platform'&&s.dmg===560),'platform strike at formula damage')
  assert.ok(strikes.some(s=>s.type==='vertical'&&s.dmg===840),'vertical strike at formula damage')
  assert.ok(events.filter(e=>e.kind==='boss').length>0,'boss sound events fire')
})

test('v55.15: ranged style-3 mob shooting is behaviour-identical, measured',()=>{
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

test('v55.15: realistic save (hero 9 / Lv151 / boosts) at an EWL boss + fresh save boot',()=>{
  const base=new Adventure(null,()=>{},dice(71)).s
  Object.assign(base,{stage:91,id:9,level:151,boosts:[5.1,14.28],hp:999999,bossHP:stages[91].bossHealth,bossCleared:false,bossRespawn:0})
  const g=new Adventure(base,()=>{},dice(71))
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,'City Hall EWL boss spawns for the realistic save')
  g.enemies=[boss];g.started=true;g.player.x=boss.x-300;g.player.immune=1e9
  for(let i=0;i<Math.round(14/DT);i++){g.time+=DT;g.patrol(DT)}
  assert.ok(g.shots.length>=2,'the pattern produced a Twin Shot pair')
  const fresh=new Adventure(null,()=>{},dice(71))
  assert.ok(fresh.enemies.length>=0,'fresh save boots')
})

// ---- Sound scheduling at the 0.8 s EWL warning (fake context) ---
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
test('v55.15 sounds: warning recipes span the 0.8 s EWL warning',()=>{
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
