// v40.00 DTL forks: replaces the deleted v31.0 DTL tests. Pins the fork
// structure from dtl-completion-plan.md + dtl-fork-map-layouts.md
// (CONFIRMED by xxRome, 2026-12-23): CCL cleanup, Bayfront hub, DTL West
// (62-76, Lv120-150), DTL East re-level (45-61, Lv160-192), branch-aware
// locks, retired-ID save migration, Reborn over the union of both forks.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stages,layout,dice} from '../dist/js/core/data.js'
import {circle,dtlWest,dtlEast,campaign,activeMapIds,fullCampaignEndLevel,lock,neighbor,stop,firstClear,canRide,branchOf,bayfront} from '../dist/js/world/network.js'
import {retiredCircleIds} from '../dist/js/world/circle.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {routePanel} from '../dist/js/ui/guide.js'
import {mapAssets} from '../dist/js/render/art-cache.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
import {pacing,mobHP,bossHP} from '../dist/js/progression/balance.js'

const fresh=()=>new Adventure(null,()=>{},dice(71))
function go(g,step){const e=g.zone.exits.find(x=>x.step===step);assert.ok(e,'exit step '+step+' on '+g.zone.name);Object.assign(g.player,{x:e.x,y:e.y,grounded:true,action:null,motion:null});return g.interact()}
function saveAt(id,level,extra={}){
  const s=fresh().s
  return Object.assign(s,blankStop(),{stage:id,level,xp:0,x:1000,y:0,finished:true,returned:true,...extra})
}

test('fork structure: 324 maps, 107 bosses, CCL ends at Bayfront, IDs 43/44 retired',()=>{ // v52.00: title count updated for the international expansion (+52 maps; campaign bosses unchanged) // v44.00: title counts updated for NSL Batch 1 // v44.01: Batch 2 // v44.02: Batch 3 // v44.03: Batch 4 // v45.00: +3 international airports (130-132)
  // v43.00: +25 EWL maps (77-101) and their 24 bosses; campaign 58 -> 83,
  // end level 194 -> 246. EWL structure detail lives in v43.00-ewl.test.js.
  assert.equal(activeMapIds.length,456) // v58.00 authorized 2027-01-02: +66 China expansion (1 airport + 5 hubs + 60 rooms) // v57.04: +66 Taiwan expansion (1 airport + 5 hubs + 60 rooms) // v52.00: +52 international expansion (4 hubs + 48 rooms) // v50.00: +1 Tutorial Promenade (133) // v46.00: 128 + 11 hubs + 132 rooms
  assert.equal(circle.length,26);assert.equal(circle.at(-1),32)
  assert.deepEqual(dtlWest,Array.from({length:15},(_,i)=>62+i))
  assert.deepEqual(dtlEast,Array.from({length:17},(_,i)=>45+i))
  assert.equal(campaign.length,110) // v44.00: + 6 NSL maps (103-108) // v44.01: + 7 NSL maps (109-115) // v44.02: + 5 NSL maps (116-120) // v44.03: + 9 NSL maps (121-129)
  assert.equal(campaign.filter(id=>stages[id].boss).length,107) // v44.00: + 6 NSL bosses // v44.01: + 7 NSL bosses // v44.02: + 5 NSL bosses // v44.03: + 9 NSL bosses
  assert.equal(fullCampaignEndLevel,324) // v44.03: the completed NSL moves the campaign end to the Marina South Pier milestone
  for(const id of retiredCircleIds)assert.equal(stages[id],undefined)
  assert.deepEqual(JSON.parse(readFileSync(new URL('../dist/campaign-map-ids.json',import.meta.url),'utf8')).active,activeMapIds)
  for(const id of campaign){const z=stages[id];assert.ok(z.line&&z.branch!==undefined,z.name)}
  for(const id of dtlWest){assert.equal(stages[id].line,'DT');assert.equal(stages[id].branch,'west')}
  for(const id of dtlEast){assert.equal(stages[id].line,'DT');assert.equal(stages[id].branch,'east')}
  for(const id of circle){assert.equal(stages[id].line,'CC')}
})

test('fork levels, sizes, populations and blank backgrounds match the layouts doc',()=>{
  const westLevels=[120,122,124,126,128,130,132,134,136,138,140,142,144,146,150]
  const westSizes=['B','A','A','B','A','A','B','A','A','B','A','A','A','A','B']
  dtlWest.forEach((id,i)=>{const z=stages[id]
    assert.equal(z.level,westLevels[i],z.name);assert.equal(z.mapSize,westSizes[i],z.name)
    assert.equal(z.blankBackground,false,z.name);assert.equal(z.length,4000) // v42.03: DTL West loop completed — Stevens (67) through Bukit Panjang (76) received their panoramas/thumbnails, so NO west fork map is blank; exactly the 17 East fork maps stay blank // v42.02: DTL batch 1 — Bugis (63), Rochor (64), Little India DTL (65), Newton (66) received their panoramas/thumbnails — no longer blank // v42.00: Promenade DTL (62) received its panorama/thumbnail — no longer blank; all other fork maps stay blank
    assert.equal(z.platformLevels,westSizes[i]==='B'?4:3,z.name) // v42.19: Type B levels 6 -> 5 // v42.37: rollout Batch 3 — West maps pin their rollout tier counts (B 4 / A 3) on their records
    assert.equal(mobMaxFor(id),westSizes[i]==='B'?130:117,z.name)
    assert.equal(layout(id).spawns.length,mobMaxFor(id),z.name)
    assert.equal(z.mobs.length,2,z.name);assert.ok(z.boss,z.name)
    assert.equal(z.mobHealth,mobHP(z.level));assert.equal(z.bossHealth,bossHP(z.level))
    assert.equal(neighbor(id,-1),i?dtlWest[i-1]:bayfront,z.name)
    assert.equal(neighbor(id,1),dtlWest[i+1]??-1,z.name)
  })
  const eastLevels=[160,162,164,166,168,170,172,174,176,178,180,182,184,186,188,190,192]
  dtlEast.forEach((id,i)=>{const z=stages[id]
    assert.equal(z.level,eastLevels[i],z.name);assert.equal(z.blankBackground,false,z.name) // v42.04: DTL East loop completed — Downtown (45) through Expo (61) received their panoramas/thumbnails, so NO east fork map is blank; all 32 DTL fork maps are live
    assert.equal(neighbor(id,-1),i?dtlEast[i-1]:bayfront,z.name)
    assert.equal(neighbor(id,1),dtlEast[i+1]??-1,z.name)
    if(z.safeHub){assert.equal(z.boss,null);assert.equal(z.mobs.length,0);assert.equal(layout(id).spawns.length,0)}
    else{assert.equal(z.mobs.length,2,z.name);assert.equal(layout(id).spawns.length,mobMaxFor(id),z.name)}
  })
  // Downtown converted from CCL size C to DTL Type A.
  // v42.00: DTL background heights locked — Type A 1500 (was 2250), Type B 1800 (was 3000).
  assert.equal(stages[45].mapSize,'A');assert.equal(stages[45].platformLevels,3);assert.equal(stages[45].backgroundHeight,1400) // v42.38: rollout Batch 4 — Downtown pins its rollout tier count (Type A 3) on its record // v50.16: DTL full regen, Korea realistic grade (xxRome via the SG Map Regen chat) — all 32 DTL zones take the SG regen heights (Type A 1400 / Type B 1700) + bgGroundDrop 50 + paintedGround in network.js, so Downtown pins 1400 here
  assert.equal(stages[62].backgroundHeight,1700) // v50.16: Promenade DTL (Type B) pins the SG regen height 1700
  // v42.00: Promenade DTL (62) is the one fork map that loads a panorama
  // asset; every other fork map still loads none. Every referenced enemy
  // asset key is a real file (checked exhaustively by v28.1-assets).
  // v42.02: DTL batch 1 — Bugis (63), Rochor (64), Little India DTL (65) and
  // Newton (66) now load their panorama assets too; the rest stay blank.
  // v42.03: DTL West loop completed — all 15 West fork maps (62-76) now load
  // their panorama assets; only the 17 East fork maps stay blank.
  // v42.04: DTL East loop completed — all 17 East fork maps (45-61) now load
  // their panorama assets too; every one of the 32 fork maps loads its
  // panorama and none remains blank.
  for(const id of [...dtlWest,...dtlEast])assert.equal(mapAssets(id).some(([k])=>k===stages[id].bg),true,stages[id].name)
  assert.equal([...dtlWest,...dtlEast].filter(id=>stages[id].blankBackground).length,0) // v42.04: zero blank fork maps
})

test('west fork: per-map paired skins for species, elites and bosses; HP pinned to the formula (v42.39)',()=>{
  // v42.39 (xxRome, via the EWL Expansion chat): the v40.02 placeholder
  // roster is replaced — every west map has its own <bg>-west-1/-2 skins
  // and a <bg>-west-boss guardian, designed as chibi + related-object
  // pairs. Elites are species variants, so they take the species skins.
  // The skin swap must not drift HP: west zone mobHealth/bossHealth stay
  // exactly the balance.js formula values (mobHP(level) / mobHP(level) x 50;
  // the multiple was x60 until v55.12 lowered BOSS_HP_MULTIPLE to x50).
  for(const id of dtlWest){
    const z=stages[id]
    assert.deepEqual(z.mobs,[z.bg+'-west-1',z.bg+'-west-2'],z.name)
    assert.equal(z.guardian,z.bg+'-west-boss',z.name)
    assert.equal(z.mobHealth,mobHP(z.level),z.name)
    assert.equal(z.bossHealth,bossHP(z.level),z.name)
    assert.equal(z.bossHealth,mobHP(z.level)*50,z.name)
    // Live enemies (incl. any elite) and the spawned boss wear the pair skins.
    const s=saveAt(id,z.level,{bossHP:z.bossHealth});const g=new Adventure(structuredClone(s),()=>{},dice(71))
    assert.ok(g.enemies.length>0,z.name)
    assert.ok(g.enemies.every(m=>m.boss?m.skin===z.bg+'-west-boss':z.mobs.includes(m.skin)),z.name)
    const boss=g.enemies.find(m=>m.boss);assert.ok(boss,z.name);assert.equal(boss.skin,z.bg+'-west-boss',z.name)
  }
  // East fork keeps its carried-over identities — no placeholder cubes.
  for(const id of dtlEast){
    const z=stages[id];if(!z.mobs.length)continue
    assert.ok(z.mobs.every(k=>/-east-[12]$/.test(k)),z.name)
    assert.ok(/-east-boss$/.test(z.guardian),z.name)
  }
})

test('Bayfront is a mob-free full-service hub with two lockable DTL portals',()=>{
  const z=stages[bayfront]
  assert.equal(z.boss,undefined);assert.equal(z.mobs.length,0);assert.equal(z.target,0)
  assert.equal(mobMaxFor(bayfront),0);assert.equal(layout(bayfront).spawns.length,0)
  assert.equal(z.nodes.filter(n=>n.shop).length,4)
  const rest=z.nodes.find(n=>n.service==='rest')
  // v42.29 (xxRome): the rest building is the Gardens by the Bay
  // Conservatories dome image asset (rest.dome), no longer the
  // code-drawn Marina Bay Sands (rest.mbs retired with the rename).
  assert.ok(rest&&rest.dome&&rest.name==='Gardens by the Bay Conservatories')
  assert.equal(z.right,undefined)
  assert.deepEqual(z.exits.filter(e=>e.dest).map(e=>[e.dest,e.code]),[[62,'DT15'],[45,'DT17']])
  // v42.16 (xxRome): both fork portals stack at the right end — Downtown
  // at street level on the standard right-exit margin (length-176), and
  // Promenade DTL on the first platform tier directly above (row 0).
  // v42.33: Bayfront joins the platform-layout pilot (one tier at the
  // 185 pilot spacing), so the portal re-anchors to y=-185 (was -164).
  // That tier's right segment spans x 2200-3760, so 3620 keeps
  // the portal's structure and +/-95 trigger box fully on the segment;
  // the tier is one 185px step above the street (jump apex 431).
  const west=z.exits.find(e=>e.code==='DT15'),east=z.exits.find(e=>e.code==='DT17')
  // v43.08 (xxRome): Promenade portal nudged 3620 -> 3450 so its
  // station art clears the Downtown board below (portal-overlap fix).
  assert.deepEqual([west.x,west.y,west.step],[3450,-185,2]);assert.deepEqual([east.x,east.y,east.step],[3824,0,3])
  const seg=layout(bayfront).platforms.find(p=>p.y===west.y&&west.x>=p.x&&west.x<=p.x+p.w)
  assert.ok(seg&&west.x-95>=seg.x&&west.x+95<=seg.x+seg.w,'DT15 portal must sit fully on its platform segment')
  // Rest works at the hub.
  const s=saveAt(bayfront,104);const g=new Adventure(structuredClone(s),()=>{},dice(71))
  g.s.hp=1;g.s.mp=0;assert.ok(g.restHome());assert.equal(g.s.hp,g.maxHP);assert.equal(g.s.mp,g.maxMP)
  // CCL chain re-linked: Dhoby Ghaut CCL -> Marina Bay -> Bayfront.
  assert.equal(neighbor(42,1),31);assert.equal(neighbor(31,1),32);assert.equal(neighbor(32,-1),31)
})

test('Bugis keeps town-style combat: 4 shops AND mobs/boss/quota',()=>{
  const z=stages[63]
  assert.ok(z.town&&z.boss);assert.equal(z.nodes.filter(n=>n.shop).length,4)
  const spawns=layout(63).spawns
  assert.equal(spawns.length,117);assert.ok(spawns.every(p=>p.y<0)) // ledges only, street stays clear
})

test('west portal gates on Bayfront + Lv120; east portal on west clear + Lv160',()=>{
  // At Bayfront below Lv120 the west portal names the level.
  let g=new Adventure(structuredClone(saveAt(bayfront,110)),()=>{},dice(71))
  assert.match(lock(g.s,2),/Requires Lv\. 120/)
  g=new Adventure(structuredClone(saveAt(bayfront,120)),()=>{},dice(71))
  assert.equal(lock(g.s,2),'')
  // East portal before the west fork is touched: quota message first.
  // v42.17: lock messages name maps by their line-suffixed display name.
  assert.match(lock(g.s,3),/Complete the Bukit Panjang DTL quota/)
  // Quota met but boss not cleared.
  const s=saveAt(bayfront,160);s.stops[76]={...blankStop(),killCount:stages[76].target,bossCleared:false}
  g=new Adventure(structuredClone(s),()=>{},dice(71))
  assert.match(lock(g.s,3),/Defeat LRT Train Golem/) // v42.39: Bukit Panjang's boss under the west roster redo
  // Both west conditions met but under Lv160.
  const s2=saveAt(bayfront,155);s2.stops[76]={...blankStop(),killCount:stages[76].target,bossCleared:true}
  g=new Adventure(structuredClone(s2),()=>{},dice(71))
  assert.match(lock(g.s,3),/Requires Lv\. 160/)
  // All conditions met: portal opens, and only from Bayfront.
  const s3=saveAt(bayfront,160);s3.stops[76]={...blankStop(),killCount:stages[76].target,bossCleared:true}
  g=new Adventure(structuredClone(s3),()=>{},dice(71))
  assert.equal(lock(g.s,3),'')
  assert.ok(go(g,3));assert.equal(g.s.stage,45);assert.equal(g.s.line,'DT')
  const elsewhere=new Adventure(structuredClone(saveAt(62,160,{stops:{76:{...blankStop(),killCount:stages[76].target,bossCleared:true}}})),()=>{},dice(71))
  assert.equal(neighbor(62,-1),bayfront) // west chain walks back to the hub, never straight into Downtown
})

test('retired-map saves migrate: stops archived, stage relocated, nothing wiped',()=>{
  for(const stage of [43,44]){
    // Simulate a genuine pre-v40 save: no dtlForkVersion flag yet.
    const s=saveAt(stage,100);delete s.dtlForkVersion;s.stops[32]={...blankStop(),bossCleared:true};s.stops[stage-1]={...blankStop(),bossCleared:true}
    const g=new Adventure(structuredClone(s),()=>{},dice(71))
    assert.equal(g.s.stage,32) // relocated to Bayfront (visited)
    assert.equal(stop(g.s,43),undefined);assert.equal(stop(g.s,44),undefined)
    assert.ok(g.s.legacyCcl.records[stage]) // archived, not deleted
    assert.equal(g.s.dtlForkVersion,1)
    assert.equal(g.s.level,100) // progress untouched
  }
  // A pre-v40 Downtown save keeps its stage and boss progress at the new level.
  const s=saveAt(45,108);s.line='CC';s.bossCleared=true
  const g=new Adventure(structuredClone(s),()=>{},dice(71))
  assert.equal(g.s.stage,45);assert.equal(g.s.line,'DT');assert.ok(firstClear(g.s))
  assert.equal(canRide(g.s,45),false) // current stage is not a ride target
})

test('route panel shows DTL West and DTL East as separate sections',()=>{
  const g=new Adventure(structuredClone(saveAt(bayfront,104)),()=>{},dice(71))
  const panel=routePanel(g,'DT')
  assert.match(panel,/DTL West · Lv120–150/)
  assert.match(panel,/DTL East · Lv160–192/)
  assert.match(panel,/Downtown Line · \d+ \/ 32 maps/)
  assert.ok(!panel.includes('telok-ayer-panorama'))
})

test('pacing quotas keep growing past Lv150 (anchors extended to 192)',()=>{
  assert.ok(pacing(160).quota>pacing(150).quota)
  assert.ok(pacing(192).quota>pacing(180).quota)
  assert.equal(pacing(150).quota,893) // Lv<=150 values unchanged
})

test('v43.00: even a fully complete save cannot Reborn — entry points removed, nothing resets',()=>{
  // Was 'Reborn needs every map visited, every boss cleared and Lv194'.
  // v43.00 scraps Reborn (xxRome's locked EWL decision): the complete
  // fixture (now 97 maps incl. EWL) proves the entry points are gone
  // and a complete save is left exactly as it was.
  const stops=Object.fromEntries(activeMapIds.filter(i=>i!==61).map(i=>[i,{...blankStop(),bossCleared:!!stages[i].boss,killCount:stages[i].target||0}]))
  const s=saveAt(61,194,{stops});s.bossCleared=true
  const g=new Adventure(structuredClone(s),()=>{},dice(71))
  assert.equal(g.visited,156) // v58.00 authorized 2027-01-02: + 6 China stops (PVG airport + 5 hubs) in the complete fixture // v57.04: + 6 Taiwan stops (TPE airport + 5 hubs) in the complete fixture // v52.00: + 4 expansion hubs in the complete fixture (dungeon-room stops are sanitised away, as before) // v50.00: + Tutorial Promenade (133) in the complete fixture // v43.11: + Changi Airport T3 (102) in the complete fixture // v44.00: + 6 NSL maps (103-108) // v44.01: + 7 NSL maps (109-115) // v44.02: + 5 NSL maps (116-120) // v44.03: + 9 NSL maps (121-129) // v45.00: + 3 international airports (130-132)
  assert.equal('canReborn' in g,false);assert.equal(typeof g.replay,'undefined')
  assert.equal(g.s.round,1);assert.equal(g.s.level,194);assert.equal(Object.keys(g.s.stops).length,155) // v58.00 authorized 2027-01-02: 264 active maps - the current stop // v57.04: 198 active maps - the current stop // v52.00: 132 active maps - the current stop // v50.00: 129 active maps - the current stop // v43.11: 98 active maps - the current stop // v44.00: 104 active maps - the current stop // v44.01: 111 active maps - the current stop // v44.02: 116 active maps - the current stop // v44.03: 125 active maps - the current stop // v45.00: 128 active maps - the current stop
})
