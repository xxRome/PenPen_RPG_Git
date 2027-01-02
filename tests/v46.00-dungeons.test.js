import {createHash} from 'node:crypto'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {activeMapIds,stages} from '../dist/js/world/network.js'
function trace(){
  const hash=createHash('sha256')
  for(const id of activeMapIds.filter(i=>i<=129||stages[i].airport)){
    const g=new Adventure(null,()=>{},dice(10))
    Object.assign(g.s,{stage:id,x:410,y:0,seed:249,level:324})
    g.recalculate();g.load()
    for(let i=0;i<120;i++){
      if(i===5||i===49)g.jump()
      if(i===112)g.drop()
      g.step(1/120,{right:i<85,left:i>=85})
      const {x,y,vx,vy,jumps,grounded}=g.player
      hash.update(JSON.stringify([x,y,vx,vy,jumps,grounded,g.s.hp,g.enemies.length]))
    }
    hash.update(JSON.stringify(g.enemies.map(m=>[m.x,m.y,m.hp,m.skin])))
  }
  return hash.digest('hex')
}
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {dungeons,hubs,planeLayout} from '../dist/js/world/international.js'
import {sameLane,ground,ledge} from '../dist/js/world/plane.js'
import {mapAssets} from '../dist/js/render/art-cache.js'
import {mobHP} from '../dist/js/progression/mob-hp.js'
import {xpCost} from '../dist/js/progression/xp.js'
import {attackBreakdown} from '../dist/js/progression/progression.js'
import {shop,bagShop} from '../dist/js/progression/gear.js'
import {difficulties,entryLock,clearRank,firstXP,packageFor,restoreDungeon,daySG,featured,settle} from '../dist/js/progression/dungeons.js'
import {parsePortableSave} from '../dist/js/save/portable-save.js'
import {bossCast} from '../dist/js/combat/dungeon-boss.js'
import {BOSS_KIT_DAMAGE} from '../dist/js/progression/dungeon-numbers.js'

test('v45.06 movement and combat trace for all 128 original maps, baseline 1ef9830',()=>{
  // Fork x1.3 pass (xxRome, 2026-12-28): trace re-pinned — the trace hashes
  // g.enemies.length per step and the final enemy list, so the game-wide
  // mob-count x1.3 in mob-spawns.js moves it by design; player movement
  // inputs and map data are unchanged.
  // v57.04 (xxRome, Taiwan expansion): trace re-pinned — the trace filter
  // (i<=129 || airport) now also walks the TPE airport (4000); excluding
  // 4000 reproduces the old pin byte-exactly, so the delta is exactly the
  // added airport segment (verified by the gate worker).
  // v58.00 authorized 2027-01-02 (xxRome, China expansion): trace re-pinned —
  // the filter now also walks the PVG airport (5000); excluding 5000
  // reproduces the v57.04 pin byte-exactly (proven by
  // china-impl-v58.00/trace-proof.mjs), so the delta is exactly the
  // added airport segment.
  assert.equal(trace(),'a71b2cdbf0f7b8f16ee29e1dc33f4d063241db4d3ee3f3404cd44207819db298')
})
function hub(stage=1001){
  const g=new Adventure(null,()=>{},dice(3))
  // v52.00: fixture level 500 -> 560 (the new cap) — entryLock
  // requires player level >= dungeon level and JP now tops at 557;
  // fixture x 680 -> 2040 — the Dungeon Bot's new slot in the
  // pack's hub service order (Passport 680, Rest 1340, Bot 2040).
  // v57.04: fixture level 560 -> 640 (the new cap) — entryLock
  // requires player level >= dungeon level and Taiwan tops at 640.
  Object.assign(g.s,{stage,x:2040,level:720,seed:43}) // v58.00 authorized 2027-01-02: fixture level 640 -> 720 (the new cap) — China tops at 720
  g.recalculate();g.load();g.s.hp=g.maxHP;g.s.mp=g.maxMP
  g.s.pien=100 // v58.07 authorized 2027-01-02: dungeon entries are level-derived now (Normal costs E, no longer free) — fixtures carry a purse, like the other dungeon fixtures
  return g
}
function position(g,x,z=.5){
  Object.assign(g.player,{x,y:ground(z),z,grounded:true,upper:false})
}
function step(g,n,input={}){
  for(let i=0;i<n;i++)g.step(1/120,input)
}
test('airport save migration applies before validation, preserves stops/tickets, idempotent',()=>{
  for(const [old,id] of [[130,1000],[131,2000],[132,3000]]){
    assert.equal(stages[old],undefined)
    const s=hub().s
    delete s.dungeonClears;delete s.passport
    Object.assign(s,{stage:old,x:9000,y:-stages[id].tierY,routes:{pen:true,hnd:false,icn:true},stops:{130:{},131:{},132:{}}})
    const {candidate:g}=parsePortableSave(JSON.stringify(s),{keys:{},quick:{},sound:false})
    assert.equal(g.s.stage,id)
    assert.equal(g.player.y,-stages[id].tierY)
    assert.deepEqual(g.s.routes,{pen:true,hnd:false,icn:true,tpe:false,pvg:false}) // v58.00 authorized 2027-01-02: restore() adds the pvg route key (false until bought) // v57.04: restore() adds the tpe route key (false until bought)
    assert.deepEqual(Object.keys(g.s.stops),[1000,2000,3000].filter(i=>i!==id).map(String))
    assert.deepEqual(g.s.dungeonClears,{})
    const copy=new Adventure(structuredClone(g.s))
    assert.equal(copy.s.stage,id);assert.deepEqual(copy.s.stops,g.s.stops)
    Object.assign(copy.player,{x:250,y:0})
    assert.ok(copy.interact());assert.equal(copy.s.stage,id+1)
    position(copy,175);assert.ok(copy.interact());assert.equal(copy.s.stage,id)
  }
})
test('back and mid clear; front needs double; walk, drop and edge fall',()=>{
  for(const [z,double,upper] of [[0,false,true],[.5,false,true],[1,false,false],[1,true,true]]){
    const g=hub()
    position(g,900,z);step(g,3);assert.equal(g.player.y,ground(z))
    g.jump();step(g,61);if(double)g.jump()
    step(g,160)
    assert.equal(g.player.upper,upper)
    if(!upper)continue
    assert.equal(g.player.y,ledge)
    g.drop();step(g,8,{down:true});assert.equal(g.player.y,ledge)
    g.drop(true);assert.equal(g.player.jumps,0);assert.equal(g.player.vy,60)
    g.jump();step(g,120);assert.equal(g.player.y,ground(z))
  }
  const g=hub()
  position(g,900);g.jump();step(g,145)
  // v49.23 (xxRome): hub T1 now spans x 200-1800 (was 820-1180), so
  // walk right until the edge fall actually happens instead of a
  // fixed step count, then land in the centre gap as before.
  let walked=0
  while(g.player.grounded&&walked<600){step(g,10,{right:true});walked+=10}
  assert.equal(g.player.grounded,false);step(g,80);assert.equal(g.player.y,ground(.5))
  step(g,90,{up:true});assert.equal(g.player.z,0)
  step(g,160,{down:true});assert.equal(g.player.z,1)
})
test('KOMTAR HP, mode, elite, cross-lane damage, no loot on loss, reload ends instance',()=>{
  assert.equal(mobHP(324)*3,13501584)
  assert.equal(stages[1013].bossHealth,675079200) // v55.12: bossHP at x50 (was 810095040 at x60)
  const g=hub()
  assert.ok(g.enterDungeon(1010,'normal'))
  const m=g.enemies[0],s=g.s
  assert.equal(m.hp,13501584)
  const purse=()=>[s.tuna,s.pien,s.gear.length,s.xp,s.total]
  const before=purse()
  // v49.04 (xxRome): no lane gate on player->mob damage — an off-lane strike
  // inside the hitbox lands, exactly like a 2D map.
  g.strike(m,1e12);assert.ok(m.hp<m.max)
  assert.equal(sameLane({z:0},{z:.14}),false)
  g.player.z=m.z;g.strike(m,1e12);step(g,610)
  assert.equal(g.enemies.length,9);assert.deepEqual(s.respawns,{})
  position(g,3825);assert.equal(g.interact(),false)
  assert.equal(new Adventure(structuredClone(s)).s.stage,1001)
  g.player.immune=0;g.stats.dodge=0;g.hurt(2,1e10)
  assert.equal(g.status,'failed');g.leaveRun()
  assert.equal(s.stage,1001);assert.deepEqual(purse(),before)
})
test('entry, ranks, shop ceiling, XP chunk, rarity upgrade and sanitization',()=>{
  assert.ok(entryLock(323,{},dungeons[0],'normal'))
  assert.ok(entryLock(500,{},dungeons[1],'normal'))
  assert.ok(entryLock(500,{},dungeons[0],'hard'))
  assert.ok(entryLock(500,{1010:{normal:true}},dungeons[0],'chaos'))
  assert.equal(entryLock(500,{1010:{normal:true}},dungeons[1],'normal'),'')
  assert.deepEqual([[100,0],[500,.2],[30,1],[961,0]].map(a=>clearRank(...a)),['S','A','B','C'])
  assert.equal(firstXP(324),xpCost(324)*.1)
  const s=hub().s
  assert.equal(Math.max(...shop(s).map(o=>o.level)),300)
  assert.equal(Math.max(...bagShop().map(o=>o.level)),360)
  for(const [i,key] of difficulties.entries()){
    const r=packageFor(s,dungeons[0],key,'S',()=>0)
    assert.equal(r.gear.length+2,i+3);assert.ok(r.tuna&&r.pien)
    assert.deepEqual(r.gear.map(o=>o.quality),[[0],[0,0],[0,0,1]][i])
    assert.ok(r.gear.every(o=>o.level===324))
  }
  s.passport={countries:{1000:true}};s.dungeonClears={1010:{normal:'true'},22:{normal:true}}
  restoreDungeon(s);assert.deepEqual(s.dungeonClears,{});assert.deepEqual(s.passport,{countries:{},hubs:{}})
})
test('all 45 runs × 3 difficulties, clear packages, no repeat first bonus, passport and automatic country Bags',()=>{ // v52.00: 33 -> 45 dungeons, 11 -> 15 hubs (Incheon/Gyeongju/Osaka/Fukuoka)
  assert.equal(hubs.length,25);assert.equal(dungeons.length,75) // v58.00 authorized 2027-01-02: +5 China hubs / +15 China dungeons // v57.04: +5 Taiwan hubs / +15 Taiwan dungeons
  const g=hub()
  g.s.pien=100
  for(const d of dungeons){
    g.s.stage=d.hub;g.s.x=2040;g.load() // v52.00: stand at the Dungeon Bot (x 2040 in the new hub order)
    for(const [i,key] of [...difficulties,'normal'].entries()){
      assert.ok(g.enterDungeon(d.id,key))
      for(let room=1;room<=4;room++){
        assert.equal(g.zone.id,d.id+room-1)
        assert.equal(g.enemies.filter(m=>m.rare).length,room===4?0:1)
        if(room===4)assert.equal(g.enemies.length,1)
        if(room<4)assert.deepEqual(new Set(g.wave.map(m=>m.skin)),new Set(g.zone.mobs))
        for(const [,path] of mapAssets(g.s.stage))assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)),path)
        assert.equal(g.wave.length,planeLayout(g.zone,key).spawns.length)
        const elite=g.wave.find(m=>m.elite)
        assert.equal(!!elite,key==='chaos'&&room!==4||room===2||key==='hard'&&room===3)
        const hp=mobHP(d.level)*3*[1,1.5,2.5,1][i]
        if(elite)assert.equal(elite.hp,Math.round(Math.round(hp)*2.4))
        if(room===4)assert.equal(g.enemies.find(m=>m.boss).max,Math.round(hp*50)) // v55.12: BOSS_HP_MULTIPLE x60 -> x50
        for(const m of [...g.enemies]){
          g.player.z=m.z;g.strike(m,1e12)
        }
        assert.ok(g.s.bossCleared)
        if(room===4){
          const r=g.run.result
          assert.equal(r.gear.length,[1,2,3,1][i]+Number(r.featuredBonus))
          assert.ok(r.gear.every(o=>o.level===d.level))
          assert.equal(r.bonus,i===3?0:firstXP(d.level))
        }
        position(g,3825);assert.ok(g.interact())
      }
      assert.equal(g.s.stage,d.hub);assert.equal(g.run,null)
    }
  }
  const save=new Adventure(structuredClone(g.s))
  assert.equal(Object.keys(save.s.passport.hubs).length,25) // v58.00 authorized 2027-01-02: 20 -> 25 hubs // v57.04: 15 -> 20 hubs // v52.00: 11 -> 15 hubs
  assert.equal(Object.keys(save.s.passport.countries).length,5) // v58.00 authorized 2027-01-02: + China country stamp // v57.04: + Taiwan country stamp
  assert.deepEqual(save.s.gear.filter(o=>o.slot===7).map(o=>o.level),[399,477,557,637,717]) // v58.00 authorized 2027-01-02: + Great Wall finale 717 // v57.04: + Taroko Gorge finale 637 // v52.00: country Bag levels follow the finale dungeons (Hallasan 477, Shiroi Koibito 557)
})
test('v56.21: the dungeon kit runs all three attacks in every difficulty; lane dodge and column snapshot on the telegraph',()=>{
  // Replaces the pre-kit pin ('boss phase switch and Chaos soft
  // enrage'): bossCast now runs the standard kit — Ball / Horizontal /
  // Vertical in EVERY difficulty (the old Normal lane-only and Hard
  // sub-50% column gating is gone), with the plane25d snapshot
  // semantics kept: change lane during the Horizontal warning to
  // dodge, move sideways out of the snapshotted column to dodge.
  for(const key of [...difficulties,'grind']){
    const hits=[],shots=[],events=[]
    const g={player:{x:100,z:.5,y:-88,upper:false},runDifficulty:key,time:0,
      hurt:(x,d,src,pct)=>hits.push(pct),shoot:s=>shots.push(s),emit:(k,v)=>events.push(v)}
    const m={x:200,y:-88,w:137,hp:100,max:100}
    const step=n=>{for(let i=0;i<n;i++){g.time+=.05;bossCast(g,m,.05)}}
    step(200) // 10 s: Ball fired (~4 s), Horizontal struck (~7.5 s)
    assert.equal(shots.length,1,key+': one Ball per burst so far')
    assert.equal(shots[0].kitPct,BOSS_KIT_DAMAGE[key].ball,key+': Ball carries its % table value')
    assert.deepEqual(hits,[BOSS_KIT_DAMAGE[key].platform],key+': the lane sweep hit the player standing in the snapshotted lane')
    assert.ok(events.includes('ballwarn')&&events.includes('platwarn'),key+': warning sounds cued')
    // Dodge the Vertical: its warning is live now (started ~9.5 s);
    // step out of the snapshotted column before the strike lands.
    assert.equal(m.warning?.type,'vertical',key+': Vertical warning live')
    g.player.x=m.warning.x+400
    step(30)
    assert.deepEqual(hits,[BOSS_KIT_DAMAGE[key].platform],key+': column missed after moving sideways')
    assert.ok(events.includes('vertwarn')&&events.includes('vertfire'),key+': Vertical sounds cued')
  }
  // Lane dodge: leave the snapshotted lane during the warning.
  const hits=[]
  const g={player:{x:100,z:.5,y:-88,upper:false},runDifficulty:'normal',time:0,
    hurt:(x,d,src,pct)=>hits.push(pct),shoot:()=>{},emit:()=>{}}
  const m={x:200,y:-88,w:137,hp:100,max:100}
  const step=n=>{for(let i=0;i<n;i++){g.time+=.05;bossCast(g,m,.05)}}
  step(140) // 7 s: Horizontal warning live (snapshot z=.5)
  assert.equal(m.warning?.type,'platform')
  g.player.z=0 // change lane before the strike
  step(30)
  assert.deepEqual(hits,[],'lane sweep whiffed after the lane change')
})
test('all nine classes can attack in lane and movement does not change body size',()=>{
  for(let id=0;id<9;id++){
    const g=hub()
    g.select(id);const width=g.hero.width
    g.enterDungeon(1010,'normal')
    const m=g.enemies[0]
    position(g,m.x-70,m.z);g.attack();step(g,180)
    assert.ok(m.hp<m.max,g.hero.name)
    // v49.04 (xxRome): lane no longer shields a mob — only distance from the
    // hitbox does. Off-lane enemies beyond basic-attack reach stay untouched
    // (Scoopen's wide basic legitimately reaches one at ~258px, dz .33).
    // v56.34 (xxRome game-wide range rule): player->mob eligibility is now
    // plane-blind — Pen Ah's long-range shots (980) and Scoopen's hop chain
    // legitimately pay an off-lane mob INSIDE their range (~698px here), so
    // the untouched pin moves to >1000px: beyond every basic's reach, where
    // this fixture still fields five mobs (1195..2540).
    assert.ok(g.enemies.filter(e=>!sameLane(g.player,e)&&Math.abs(e.x-g.player.x)>1000).every(e=>e.hp===e.max))
    step(g,160,{down:true})
    assert.equal(g.hero.width,width)
    assert.equal(g.player.z,1)
  }
})

test('v47 par thresholds, HP lost, daily claim, rank upgrade and SGT reset',()=>{
  for(const [i,key] of difficulties.entries()){
    const par=[480,600,720][i]
    assert.equal(clearRank(par,.249,key),'S')
    assert.equal(clearRank(par,.25,key),'A')
    assert.equal(clearRank(par*1.5,.74,key),'A')
    assert.equal(clearRank(par,.75,key),'B')
    assert.equal(clearRank(par*2,.1,key),'B')
    assert.equal(clearRank(par*2+.01,0,key),'C')
    const r=packageFor(hub().s,dungeons[0],key,'S',()=>[.30,.15,.93][i])
    assert.equal(r.gear[0].quality,[1,1,5][i])
    assert.equal(r.tuna,[19440,27216,38880][i])
    assert.equal(r.pien,[30,60,90][i]) // v58.07 authorized 2027-01-02: level-derived payout (entry x 5) — dungeons[0] is Lv324, E=6 (was flat 6/14/30)
  }
  const now=Date.parse('2026-12-25T15:59:59Z')
  const d=featured(now),g=hub()
  assert.notEqual(d.id,featured(now+1000).id)
  assert.equal(daySG(now+1000),'2026-12-26')
  g.runDifficulty='normal'
  const run=()=>({id:d.id,time:5,damage:0,maxHP:100,kills:0,xp:0})
  g.run=run()
  settle(g,now)
  assert.equal(g.run.result.gear.length,2)
  const before=g.s.pien
  settle(g,now)
  assert.equal(g.s.pien,before)
  g.s.featuredClaimed['2026-14-87']=d.id
  restoreDungeon(g.s)
  assert.deepEqual(g.s.featuredClaimed,{'2026-12-25':d.id})
  g.run=run()
  settle(g,now)
  assert.equal(g.run.result.gear.length,1)
  assert.equal(g.run.result.bonus,0)
})

test('v47 entry fees survive abandonment, and hub mastery crosses country borders',()=>{
  const g=hub()
  assert.ok(entryLock(500,{},dungeons[15],'normal'))
  assert.equal(entryLock(500,Object.fromEntries(dungeons.slice(12,15).map(d=>[d.id,{normal:true}])),dungeons[15],'normal'),'')
  g.s.dungeonClears[1010]={normal:true,hard:true}
  // v58.07 authorized 2027-01-02: entries are level-derived — dungeon
  // 1010 is Lv324 (E=6), so Chaos costs 18 and Hard 12 (was 20 / 10).
  // The fee shape is unchanged: refused entry spends nothing, a paid
  // fee is NOT refunded on abandonment.
  g.s.pien=17
  assert.equal(g.enterDungeon(1010,'chaos'),false)
  assert.equal(g.s.pien,17)
  assert.ok(g.enterDungeon(1010,'hard'))
  assert.equal(g.s.pien,5)
  g.leaveRun()
  assert.equal(g.s.pien,5)
  position(g,1340)
  g.interact()
  assert.equal(g.s.airportBuffs.well,600)
  position(g,2800)
  assert.ok(g.travelHub(1002))
  assert.equal(g.node.service,'travel')
  assert.ok(g.s.passport.hubs[1002])
  assert.ok(g.travelHub(1000))
})

test('v47 portal and NPC clearance, Type D geometry and unique assets',()=>{
  const images=new Set(),species=new Set()
  for(const id of activeMapIds.filter(i=>stages[i].plane25d)){
    // v50.00: the Tutorial Promenade (133) is a SINGAPORE plane25d
    // map — coast skins, one viewing deck, dense station spacing —
    // not an international Type D map. Its geometry and clearance
    // are pinned by tests/v50.00-tutorial.test.js and the portal
    // audit instead, so it is excluded from this international pass.
    if(id===133)continue
    const z=stages[id],{platforms}=planeLayout(z)
    // v49.22/v49.25 playtest (xxRome): George Town (1001) alone runs
    // a 4000x1100 panorama — floor row 874, front edge 1050. Every
    // other Type D map keeps the standard 1500 / .849 / 1274 / 1450.
    // v50.06 authorized 2026-12-27: Malaysia locked set (xxRome) —
    // the 1100 / .795 override becomes the Malaysia-hub standard, so
    // all five MY hubs (1001-1005) now run floor row 874 / front edge
    // 1050; KR/JP hubs and all dungeon rooms keep 1500 / .849.
    // v50.17 authorized 2026-12-27: Korea full set (xxRome) — the
    // same hub standard extends to the three KR hubs (3001-3003)
    // with their new 4000x1100 panoramas, so they also run floor
    // row 874 / front edge 1050; JP hubs and all dungeon rooms
    // (incl. KR 3010-3045) keep 1500 / .849.
    // v50.20 authorized 2026-12-27: Japan full set (xxRome) — the
    // same hub standard extends to the three JP hubs (2001-2003)
    // with their new 4000x1100 panoramas, so they also run floor
    // row 874 / front edge 1050; all dungeon rooms (incl. JP
    // 2010-2045) keep 1500 / .849.
    // v52.00: the expansion hubs (3004/3005 KR, 2004/2005 JP)
    // run the same 1100 / .795 hub standard; the new dungeon
    // rooms (2046-2069, 3046-3069) keep 1500 / .849.
    const gt=(id>=1001&&id<=1005)||(id>=3001&&id<=3005)||(id>=2001&&id<=2005)||(id>=4001&&id<=4005)||(id>=5001&&id<=5005) // v58.00 authorized 2027-01-02: + China hubs on the 1100/.795 standard // v57.04: + Taiwan hubs on the 1100/.795 standard
    assert.equal(z.floorTop,gt?.795:.849)
    assert.equal(z.backgroundHeight-z.bgGroundDrop+ground(0),gt?874:1274)
    assert.equal(z.backgroundHeight-z.bgGroundDrop+ground(1),gt?1050:1450)
    // v49.18 (xxRome): hub maps are the exception — three tiers at
    // -300 / -485 (v49.24: two hub tiers). Dungeon rooms keep the single ledge height.
    if(z.safeHub)assert.ok(platforms.length>0&&platforms.every(a=>[-300,-485].includes(a.y))) // v49.24: two hub tiers
    else assert.ok(platforms.length>0&&platforms.every(a=>a.y===-300))
    images.add(z.bg)
    for(const m of [...z.mobs,z.guardian].filter(Boolean)){
      assert.ok(m.startsWith('int-'))
      species.add(m)
    }
    const services=[...z.nodes,...z.exits]
    for(const n of services){
      assert.ok(services.every(p=>p===n||Math.abs(n.x-p.x)>190),id)
      // v49.23 (xxRome): the ±95px platform clearance no longer
      // applies to HUB platforms (long spans pass over node columns
      // by design); dungeon rooms keep the pin.
      if(!z.safeHub)assert.ok(platforms.every(a=>n.x+95<a.x||n.x-95>a.x+a.w),id)
    }
    for(const [,path] of mapAssets(id))assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)),path)
  }
  assert.equal(images.size,325) // v58.00 authorized 2027-01-02: +65 China backgrounds (5 hubs + 60 stages) // v57.04: +65 Taiwan backgrounds (5 hubs + 60 stages) // v52.00: +52 expansion backgrounds (4 hubs + 48 stages)
  assert.equal(species.size,375) // v58.00 authorized 2027-01-02: +75 China skins (15 dungeons x 4 species + boss) // v57.04: +75 Taiwan skins (15 dungeons x 4 species + boss) // v52.00: +60 expansion skins (12 dungeons x 4 species + boss)
})

test('v46 country stamps award a missing Bag once, respecting existing purchases and sales',()=>{
  const s=hub().s
  for(const d of dungeons.filter(d=>d.country===1000))s.dungeonClears[d.id]={normal:true}
  s.passport.countries[1000]=true
  const bags=()=>s.gear.filter(o=>o.slot===7&&o.level===399)
  restoreDungeon(s)
  assert.equal(bags().length,1)
  delete s.passport.bags
  restoreDungeon(s)
  assert.equal(bags().length,1)
  s.gear=s.gear.filter(o=>o.slot!==7)
  restoreDungeon(s)
  assert.equal(bags().length,0)
})

test('v56.21: Chaos/Grind enrage from second 180 is cadence-only — gaps scale, damage never does',()=>{
  // Replaces the pre-kit pin ('Chaos ramps only from second 180,
  // then stops at double damage'): the damage enrage is abolished.
  // From 180 s engaged the boss is enraged, the burst gaps latch to
  // ENRAGE_GAP_SCALE at the next cycle wrap, m.enrageBonus stays 0
  // (so hurt()'s old multiplier can never fire), and the % table is
  // untouched — a Chaos Vertical is 40% in minute one and minute ten.
  for(const key of ['chaos','grind']){
    const g={player:{x:350,z:.2,y:-141,upper:false},runDifficulty:key,time:0,hurt(){},shoot(){},emit(){}}
    const m={x:320,y:-88,w:137,hp:100,max:100}
    const step=n=>{for(let i=0;i<n;i++){g.time+=.05;bossCast(g,m,.05)}}
    step(3599) // 179.95 s engaged
    assert.equal(m.enraged,false,key+': not yet enraged')
    assert.equal(m.enrageBonus,0)
    step(2) // past 180 s
    assert.equal(m.enraged,true,key+': enraged from 180 s')
    assert.equal(m.enrageBonus,0,key+': no damage bonus, ever')
    step(400) // 20 s more: at least one cycle wrap latches the scale
    assert.equal(m.gapScale,.8,key+': burst gaps scaled by the enrage')
    assert.equal(m.enrageBonus,0)
    assert.equal(BOSS_KIT_DAMAGE[key].vertical,40,key+': the % table never moves')
  }
  // Normal/Hard never enrage.
  const g={player:{x:350,z:.2,y:-141,upper:false},runDifficulty:'normal',time:0,hurt(){},shoot(){},emit(){}}
  const m={x:320,y:-88,w:137,hp:100,max:100}
  for(let i=0;i<4000;i++){g.time+=.05;bossCast(g,m,.05)}
  assert.equal(m.enraged,false)
  assert.equal(m.gapScale,1)
})

test('v47 signature Attack counts each validated first clear once across retries and saves',()=>{
  const g=hub(),start=g.stats.attack
  const clear=key=>{
    g.runDifficulty=key
    g.run={id:1010,maxHP:100,time:5,damage:0,kills:0,xp:0}
    settle(g,Date.parse('2026-12-24T00:00:00Z'))
  }
  clear('normal')
  // v56.25: per-difficulty Souvenir Attack (Normal +5 / Hard +15).
  assert.equal(g.stats.attack,start+5)
  clear('normal')
  assert.equal(g.stats.attack,start+5)
  clear('hard')
  assert.equal(g.stats.attack,start+20)
  assert.equal(g.s.power,0)
  const copy=JSON.parse(JSON.stringify(g.s))
  copy.dungeonClears[1010].chaos='true'
  copy.dungeonClears[9999]={normal:true}
  const loaded=new Adventure(copy,()=>{},dice(4))
  assert.equal(loaded.stats.attack,start+20)
  assert.equal(attackBreakdown(loaded.s).signature,20)
})
