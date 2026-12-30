// v55.13 — boss-attacks rollout Pack 2: CCL, all 25 bosses (xxRome,
// Bosses & mechanics chat; spec boss-mechanics/FULL_ROLLOUT_PACK.md
// Pack 2 + BOSS_ATTACKS_STANDARD.md + BOSS_PLAN_ALL_LINES.md):
//  - Ball+Platform (boss's row) Lv50–66, Ball+Vertical Lv68–84,
//    all three Lv86–102; warning 0.9 s line-wide (floor 0.8 s).
//  - Twin Shot from Lv76 (Serangoon CCL): 2 balls 0.6 s apart in the
//    Ball slot, each aimed at its fire moment, each full damage.
//  - Player-row Platform from Lv86 (Stadium): the footprint is the
//    segment the PLAYER stands on at warning start.
//  - Vertical 2 zones from Lv90 (Promenade), 140 px wide, >= 92 px
//    edge gap, first zone centred on the player at warning start.
// Damage probes pin the `amount` handed to hurt()/shoot() — the
// standard's damage numbers (same convention as v55.11/v55.12).
// FORMULA GOVERNS: Ball = 20 + 2 x zone level everywhere. The pack
// text's "228 (Lv102)" for Marina Bay is the formula at Lv104 —
// Bayfront's level, which has no boss; at Marina Bay's actual zone
// level (102) the formula gives 224 / 224 / 336, pinned below and
// flagged in the ship report for xxRome's ruling.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages} from '../dist/js/world/network.js'
import {dice} from '../dist/js/core/data.js'
import {BOSS_KITS,CCL_WARNING_SECONDS,warningFor,TWIN_SHOT_GAP_SECONDS,patternSchedule,
  ballDamage,platformDamage,verticalDamage,playerPlatformFootprint,verticalZoneColumns} from '../dist/js/progression/boss-attacks.js'
import {playBossSound} from '../dist/js/audio/boss-sounds.js'

const DT=1/60
// The roadmap table, transcribed: [stageId, zoneLevel, attacks,
// {twin, playerRow, zones}]. Zone levels are ALSO asserted against
// the live stage data, so a roadmap/data drift fails loudly here.
const CCL=[
  [33,50,['ball','platform'],{}],
  [34,52,['ball','platform'],{}],
  [35,54,['ball','platform'],{}],
  [29,56,['ball','platform'],{}],
  [36,58,['ball','platform'],{}],
  [28,60,['ball','platform'],{}],
  [27,62,['ball','platform'],{}],
  [26,64,['ball','platform'],{}],
  [25,66,['ball','platform'],{}],
  [24,68,['ball','vertical'],{zones:1}],
  [23,70,['ball','vertical'],{zones:1}],
  [21,72,['ball','vertical'],{zones:1}],
  [37,74,['ball','vertical'],{zones:1}],
  [38,76,['ball','vertical'],{zones:1,twin:true}],
  [39,78,['ball','vertical'],{zones:1,twin:true}],
  [20,80,['ball','vertical'],{zones:1,twin:true}],
  [19,82,['ball','vertical'],{zones:1,twin:true}],
  [40,84,['ball','vertical'],{zones:1,twin:true}],
  [17,86,['ball','platform','vertical'],{zones:1,twin:true,row:'player'}],
  [41,88,['ball','platform','vertical'],{zones:1,twin:true,row:'player'}],
  [16,90,['ball','platform','vertical'],{zones:2,twin:true,row:'player'}],
  [15,92,['ball','platform','vertical'],{zones:2,twin:true,row:'player'}],
  [14,94,['ball','platform','vertical'],{zones:2,twin:true,row:'player'}],
  [42,96,['ball','platform','vertical'],{zones:2,twin:true,row:'player'}],
  [31,102,['ball','platform','vertical'],{zones:2,twin:true,row:'player'}],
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

test('v55.13: module — full registry, CCL kits, warning ladder, formula table',()=>{
  // v55.14: the registry grows to 60 — Pack 3 adds the 31 DTL kits;
  // the CCL membership asserted here is unchanged.
  assert.equal(BOSS_KITS.size,111,'4 NEL + 25 CCL + 31 DTL + 24 EWL + 27 NSL kits (v55.16 completed the registry)')
  assert.deepEqual([...BOSS_KITS.keys()].sort((a,b)=>a-b),
    [1,7,10,12,...CCL.map(r=>r[0]),
     62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,
     45,46,47,48,49,50,51,52,53,54,55,56,57,58,60,61,
     // v55.15: Pack 4 adds the 24 EWL kits (stages 78–101).
     78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,
     // v55.16: Pack 5 adds the 27 NSL kits (stages 103–129) — the registry is complete.
     103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129].sort((a,b)=>a-b))
  assert.equal(CCL_WARNING_SECONDS,.9)
  assert.equal(TWIN_SHOT_GAP_SECONDS,.6)
  for(const [id,level,attacks,opts] of CCL){
    const kit=BOSS_KITS.get(id),zone=stages[id]
    assert.equal(zone.level,level,zone.name+' zone level matches the roadmap')
    assert.ok(zone.boss,zone.name+' has a boss')
    assert.deepEqual(kit.attacks,attacks,zone.name+' kit')
    assert.equal(kit.warning,.9,zone.name+' warning 0.9 s')
    assert.equal(warningFor(kit),.9)
    assert.equal(!!kit.twin,!!opts.twin,zone.name+' twin flag')
    assert.equal(kit.platformRow,opts.row,zone.name+' platform row')
    if(attacks.includes('vertical')){
      assert.equal(kit.verticalZones,opts.zones,zone.name+' vertical zones')
      assert.equal(kit.verticalWidth,140,zone.name+' vertical width')
    }
    // The formula at the zone's own level — the measured table the
    // per-boss fights below pin shot/strike by shot/strike.
    assert.equal(ballDamage(level),20+2*level)
    assert.equal(platformDamage(level),ballDamage(level))
    assert.equal(verticalDamage(level),Math.round(ballDamage(level)*1.5))
  }
  // Spot-pins, incl. the finale: formula at Lv102 = 224/224/336 (the
  // pack text's 228 is the Lv104 figure — see the header note).
  assert.equal(ballDamage(50),120);assert.equal(verticalDamage(50),180)
  assert.equal(ballDamage(76),172);assert.equal(verticalDamage(76),258)
  assert.equal(ballDamage(102),224);assert.equal(platformDamage(102),224);assert.equal(verticalDamage(102),336)
  // Warning ladder + floor: NEL kits keep 1.0 s; nothing goes below 0.8.
  for(const id of [1,7,10,12])assert.equal(warningFor(BOSS_KITS.get(id)),1)
  assert.equal(warningFor({}),1)
  assert.equal(warningFor({warning:.5}),.8,'the 0.8 s floor clamps')
  assert.equal(warningFor({warning:.9}),.9)
  // Cycles: 2-attack 10.5 s, 3-attack 13.5 s, CCL included.
  assert.equal(patternSchedule(BOSS_KITS.get(33)).cycle,10.5)
  assert.equal(patternSchedule(BOSS_KITS.get(17)).cycle,13.5)
})

test('v55.13: player-row footprint — unit probes on a real map (Stadium)',()=>{
  const base=new Adventure(null,()=>{},dice(71)).s
  const zone=stages[17]
  Object.assign(base,{stage:17,x:3200,level:60,hp:999999,bossHP:zone.bossHealth,bossCleared:false,bossRespawn:0})
  const g=new Adventure(base,()=>{},dice(71))
  const seg=(g.map.platforms||[]).find(a=>a.y===-185&&a.x<=3219&&3219<=a.x+a.w)
  assert.ok(seg,'a -185 segment covers x=3219 at Stadium')
  assert.deepEqual(playerPlatformFootprint(g.map,zone,{x:3219,y:-185}),{x0:seg.x,x1:seg.x+seg.w,top:-185},
    'standing on a segment sweeps exactly that segment')
  assert.deepEqual(playerPlatformFootprint(g.map,zone,{x:3219,y:0}),{x0:0,x1:zone.length,top:0},'ground row')
  assert.deepEqual(playerPlatformFootprint(g.map,zone,{x:3219,y:-100}),{x0:0,x1:zone.length,top:0},
    'airborne over the ground (standing on no segment) takes the ground row')
  const gapX=seg.x+seg.w+200 // past this segment's end, on no -185 segment
  if(!(g.map.platforms||[]).some(a=>a.y===-185&&gapX>=a.x-5&&gapX<=a.x+a.w+5))
    assert.deepEqual(playerPlatformFootprint(g.map,zone,{x:gapX,y:-185}),{x0:0,x1:zone.length,top:0},
      'hovering at platform height over a gap is not standing on a segment')
})

test('v55.13: vertical columns — the 92 px gap survives wall clamping',()=>{
  const zone=stages[16] // length 4000
  const kit={verticalZones:2,verticalWidth:140}
  const right=verticalZoneColumns(zone,kit,3990)
  assert.equal(right[0].cx,3930)
  assert.ok(Math.abs(right[1].cx-right[0].cx)-140>=92,'right wall: second zone flips side, gap intact: '+JSON.stringify(right))
  const left=verticalZoneColumns(zone,kit,10)
  assert.equal(left[0].cx,70)
  assert.ok(Math.abs(left[1].cx-left[0].cx)-140>=92,'left wall: gap intact')
  const mid=verticalZoneColumns(zone,kit,2000)
  assert.deepEqual(mid.map(z=>z.cx),[2000,2232],'mid-arena keeps the preferred +232 spread')
  const three=verticalZoneColumns(zone,{verticalZones:3,verticalWidth:140},3990)
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)
    assert.ok(Math.abs(three[i].cx-three[j].cx)-140>=92,'3 zones at the wall keep pairwise gaps')
})

for(const [id,level,attacks,opts] of CCL){
  test(`v55.13: ${stages[id].name} (stage ${id}, Lv${level}) — kit, pattern, warning 0.9, formula damage`,()=>{
    const three=attacks.length===3
    const secs=three?32.5:(opts.twin?26.5:26)
    const {boss,zone,shots,hurts,events,warns,strikes}=bossFight(id,secs)
    assert.equal(boss.max,zone.bossHealth)
    const ball=ballDamage(level),cycle=three?13.5:10.5
    // Ball slots: executions at ~4 + k*cycle; Twin slots fire pairs.
    assert.ok(shots.length>=(opts.twin?6:3),'ball slots observed: '+shots.map(s=>s.t.toFixed(2)))
    for(const s of shots){assert.equal(s.amount,ball,zone.name+' ball damage');assert.ok(near(s.speed,347,.5),'ball speed 347')}
    if(opts.twin){
      assert.equal(shots.length%2,0,'twin shots come in pairs')
      for(let i=0;i<shots.length;i+=2){
        assert.ok(near(shots[i+1].t-shots[i].t,TWIN_SHOT_GAP_SECONDS,.08),`twin pair gap ${shots[i+1].t-shots[i].t}`)
        if(i>0)assert.ok(near(shots[i].t-shots[i-2].t,cycle,.1),'twin slot spacing = the pattern cycle')
      }
    }else{
      for(let i=1;i<shots.length;i++)assert.ok(near(shots[i].t-shots[i-1].t,cycle,.1),'ball spacing = the pattern cycle')
    }
    // The Ball warning sounds exactly 0.9 s before the slot's first ball.
    const bw=events.find(e=>e.kind==='boss'&&e.v==='ballwarn'),bf=events.find(e=>e.kind==='boss'&&e.v==='ballfire')
    assert.ok(bw&&bf&&near(bf.t-bw.t,.9,.06),`ball warning->fire gap ${bf&&bw?bf.t-bw.t:'?'}`)
    // Strikes: formula damage, each preceded 0.9 s earlier by its
    // warning with the SAME locked footprint.
    const want={platform:platformDamage(level),vertical:verticalDamage(level)}
    for(const type of attacks.slice(1)){
      const ss=strikes.filter(s=>s.type===type)
      assert.ok(ss.length>=2,`${zone.name} ${type} strikes: ${ss.length}`)
      for(const s of ss){
        assert.equal(s.dmg,want[type],`${zone.name} ${type} damage`)
        const w=warns.find(w=>w.type===type&&near(s.t-w.t,.9,.1))
        assert.ok(w,`${zone.name} ${type} warning starts 0.9 s before the strike`)
        assert.equal(w.fp.dur,.9,'warning duration is 0.9 s')
        if(type==='platform')assert.deepEqual([s.fp.x0,s.fp.x1,s.fp.top],[w.fp.x0,w.fp.x1,w.fp.top],'strike = the locked footprint')
        else assert.deepEqual(s.fp.zones,w.fp.zones,'strike = the locked columns')
        const ev=events.find(e=>e.kind==='boss'&&e.v===(type==='platform'?'platwarn':'vertwarn')&&near(e.t,w.t,.05))
        assert.ok(ev,`${zone.name} ${type} warning sound at warning start`)
      }
      // The pinned player (ground, in the first column / on the swept
      // row) takes exactly ONE hit per strike, at the formula damage.
      const hh=hurts.filter(h=>h.dmg===want[type])
      assert.equal(hh.length,ss.length,`${zone.name} ${type}: one hit per strike`)
    }
    if(attacks.includes('vertical')){
      const s=strikes.find(s=>s.type==='vertical')
      assert.equal(s.fp.zones.length,opts.zones,zone.name+' vertical zone count')
      for(const z of s.fp.zones)assert.equal(z.w,140,'zone width 140')
      for(let i=0;i<s.fp.zones.length;i++)for(let j=i+1;j<s.fp.zones.length;j++)
        assert.ok(Math.abs(s.fp.zones[i].cx-s.fp.zones[j].cx)-140>=92,'zone spacing honours the 92 px gap')
    }
    if(attacks.includes('platform')&&!opts.row){
      const s=strikes.find(s=>s.type==='platform')
      assert.deepEqual([s.fp.x0,s.fp.x1,s.fp.top],[0,zone.length,0],"boss-row footprint = the boss's ground row")
    }
  })
}

test('v55.13: Twin Shot debut — Serangoon CCL fires pairs, one warning per slot',()=>{
  const {shots,events}=bossFight(38,16)
  assert.ok(shots.length>=4,'two twin slots in 16 s: '+shots.map(s=>s.t.toFixed(2)))
  assert.equal(shots.length%2,0)
  for(let i=0;i<shots.length;i+=2){
    assert.ok(near(shots[i+1].t-shots[i].t,.6,.05),`pair gap ${shots[i+1].t-shots[i].t}`)
    assert.equal(shots[i].amount,172);assert.equal(shots[i+1].amount,172,'each ball full damage (172 at Lv76)')
  }
  const bw=events.filter(e=>e.kind==='boss'&&e.v==='ballwarn'),bf=events.filter(e=>e.kind==='boss'&&e.v==='ballfire')
  assert.equal(bf.length,shots.length,'every ball gets its shot sound')
  assert.equal(bw.length,shots.length/2,'one loading warning per SLOT, not per ball')
})

test('v55.13: player-row Platform — Stadium locks the player\'s row at warning start',()=>{
  // The player stands on the ground while the Platform warning
  // starts, then climbs to the -185 row and waits: the pattern clock
  // freezes out of activation range (the shipped engine gate), the
  // warning stays locked on the GROUND row, and when the player
  // returns the strike lands on that locked footprint and hits.
  let phase=0,warnFp=null,upSteps=0
  const {strikes,hurts}=bossFight(17,26,(g,boss,anchor)=>{
    if(phase===0){g.player.x=anchor-300;g.player.y=0
      if(boss.warn?.type==='platform'){warnFp={x0:boss.warn.x0,x1:boss.warn.x1,top:boss.warn.top};phase=1}
    }else if(phase===1){g.player.x=anchor-300;g.player.y=-185 // up on the segment row; clock frozen
      assert.ok(!boss.strike,'no strike can execute while the player waits out of activation range')
      if(++upSteps>=90)phase=2 // a full 1.5 s up there, warning still pending
    }else{g.player.x=anchor-300;g.player.y=0}
  })
  assert.equal(upSteps,90,'the player genuinely waited on the platform row mid-warning')
  assert.deepEqual(warnFp,{x0:0,x1:4000,top:0},'footprint locked on the player\'s (ground) row at warning start')
  const pS=strikes.filter(s=>s.type==='platform')
  assert.ok(pS.length>=1,'the strike executed once the player returned')
  assert.deepEqual([pS[0].fp.x0,pS[0].fp.x1,pS[0].fp.top],[0,4000,0],'the strike kept the locked footprint — no re-aim')
  assert.ok(hurts.some(h=>h.dmg===192),'the returned player is hit on the locked row (192 at Lv86)')
})

test('v55.13: Vertical 2 zones — Promenade safe-gap probe (stand between the columns)',()=>{
  let zones=null
  const {strikes,hurts}=bossFight(16,16,(g,boss,anchor)=>{
    if(!zones){g.player.x=anchor-300;g.player.y=0
      if(boss.warn?.type==='vertical')zones=boss.warn.zones.map(z=>({...z}))
    }else{
      const mid=(zones[0].cx+zones[1].cx)/2
      g.player.x=mid;g.player.y=0 // the 92 px gap: 46 px clear of each column edge
    }
  })
  const vS=strikes.filter(s=>s.type==='vertical')
  assert.ok(vS.length>=1,'a vertical strike landed')
  assert.equal(vS[0].fp.zones.length,2)
  assert.equal(hurts.filter(h=>h.dmg===300).length,0,'a player in the safe gap takes no hit (300 at Lv90 would have landed)')
})

test('v55.13: Jurong East NSL is ON the standard (v55.16: the legacy proof is retired — Pack 5 completed the rollout)',()=>{
  // v55.14 note: Downtown DTL (stage 45) joined the standard in
  // Pack 3, so the non-scope proof moved to Changi Airport EWL
  // (stage 78). v55.15 note: Changi Airport EWL joined the standard
  // in Pack 4, so the proof moved to Jurong East NSL (stage 103).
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

test('v55.13: realistic save (hero 9 / Lv151 / boosts) at a CCL boss + fresh save boot',()=>{
  const base=new Adventure(null,()=>{},dice(71)).s
  Object.assign(base,{stage:17,id:9,level:151,boosts:[5.1,14.28],hp:999999,bossHP:stages[17].bossHealth,bossCleared:false,bossRespawn:0})
  const g=new Adventure(base,()=>{},dice(71))
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,'Stadium boss spawns for the realistic save')
  g.enemies=[boss];g.started=true;g.player.x=boss.x-300;g.player.immune=1e9
  for(let i=0;i<Math.round(14/DT);i++){g.time+=DT;g.patrol(DT)}
  assert.ok(g.shots.length>=2,'the pattern produced a Twin Shot pair')
  const fresh=new Adventure(null,()=>{},dice(71))
  assert.ok(fresh.enemies.length>=0,'fresh save boots')
})

// ---- Sound scheduling at the CCL warning length (fake context) ---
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
test('v55.13 sounds: warning recipes span the 0.9 s CCL warning',()=>{
  const ctx=fakeCtx(0);playBossSound(ctx,'vertwarn',.9)
  const whine=ctx.oscs.find(o=>o.frequency.calls[0]?.[1]===150&&o.frequency.calls[1]?.[1]===1200)
  assert.ok(whine,'charge whine scheduled')
  // C1-L1 pulses sit at fixed fractions of the warning: with dur .9
  // the last pulse lands at .90 x .9 = .81 s, peaking at the strike.
  assert.ok(ctx.oscs.some(o=>near(o.starts[0],.81,.01)),'last charge pulse at 0.81 s for a 0.9 s warning')
  assert.ok(!ctx.oscs.some(o=>near(o.starts[0],.90,.01)&&o.frequency.calls[0]?.[1]>1000),'no 1.0 s-scaled pulse at 0.90')
  const ctx2=fakeCtx(0);playBossSound(ctx2,'platwarn',.9)
  assert.ok(ctx2.sources.some(s=>near(s.starts[0],.45,.01)),'rumble layer 2 still enters at +0.45')
  assert.ok(Math.max(...ctx2.sources.map(s=>s.starts[0]))<=.9,'no rumble layer starts after the strike')
  const ctx3=fakeCtx(0);playBossSound(ctx3,'platwarn') // duration omitted: NEL default 1.0 s
  assert.ok(ctx3.sources.length>0,'default-duration dispatch still schedules')
  const ctx4=fakeCtx(0);playBossSound(ctx4,'vertfire',.9) // strike sounds ignore the warning duration
  assert.ok(ctx4.oscs.some(o=>o.type==='sawtooth'),'beam zap scheduled')
})
