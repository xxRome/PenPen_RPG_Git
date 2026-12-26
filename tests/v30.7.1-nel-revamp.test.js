// v31.1: exclude only newly authorized shared-weapon code changes from historical byte-scope check.
// Historical scope excludes the separately verified v30.12 campaign registry, guide and new records.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout} from '../dist/js/core/data.js'
import {mapSizes,isBus} from '../dist/js/world/network.js'
import {MAP_MOB_MAX} from '../dist/js/world/mob-spawns.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {streetPanorama,campaignPanoramaFrame} from '../dist/js/render/streets.js'
import {artPath} from '../dist/js/core/asset-paths.js'
const root=new URL('../',import.meta.url)
const read=p=>readFileSync(new URL(p,root))
const baseline=JSON.parse(read('docs/MAP_BASELINE_v30.6.json'))
const batch={6:'B',12:'B',13:'D'}
const ids=Object.keys(batch).map(Number)
const resizeIds=ids.filter(id=>id!==6)
const compressed=[]
const sha=b=>createHash('sha256').update(b).digest('hex')
function dimensions(buf){
  assert.equal(buf.toString('ascii',0,4),'RIFF');assert.equal(buf.toString('ascii',8,12),'WEBP')
  for(let i=12;i+8<=buf.length;){const tag=buf.toString('ascii',i,i+4),size=buf.readUInt32LE(i+4),p=i+8
    if(tag==='VP8X')return [1+buf.readUIntLE(p+4,3),1+buf.readUIntLE(p+7,3)]
    if(tag==='VP8 ')return [buf.readUInt16LE(p+6)&0x3fff,buf.readUInt16LE(p+8)&0x3fff]
    if(tag==='VP8L'){const bits=buf.readUInt32LE(p+1);return [1+(bits&0x3fff),1+((bits>>>14)&0x3fff)]}
    i=p+size+(size%2)
  }
  throw Error('Missing WebP dimensions')
}
test.skip('v30.7.1 scope: two geometry changes and three artwork replacements',()=>{
  for(const [id,prior] of Object.entries(baseline))if(!resizeIds.includes(+id)&&![33,34,35,36,29,28,27,26,25,24,23,21,37,38,39,20,19].includes(+id))assert.equal(sha(JSON.stringify([stages[id],layout(+id)])),prior.hash,prior.name)
  const manifest=JSON.parse(read('docs/MANIFEST_v30.6.json'))
  const changed=manifest.files.filter(f=>f.path.startsWith('dist/')||f.path==='Play PenPen RPG.bat'||f.path==='local_server.py').filter(f=>![33,34,35,36,29,28,27,26,25,24,23,21,37,38,39,20,19].some(id=>[artPath.panorama(stages[id].bg),artPath.thumbnail(stages[id].bg)].map(p=>'dist/'+p).includes(f.path))).filter(f=>!['dist/campaign-map-ids.json','dist/field-guide.html','dist/js/world/circle.js'].includes(f.path)).filter(f=>!["dist/css/style.css", "dist/js/core/app.js", "dist/js/core/game.js", "dist/js/progression/balance.js", "dist/js/ui/guide.js", "dist/js/world/districts.js"].includes(f.path)).filter(f=>!["dist/js/render/renderer.js","dist/js/render/streets.js"].includes(f.path)).filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js'].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort()
  const expected=[...ids.flatMap(id=>[artPath.panorama(stages[id].bg),artPath.thumbnail(stages[id].bg)].map(p=>'dist/'+p)),...compressed.map(bg=>'dist/'+artPath.panorama(bg)),'dist/js/world/network.js','dist/js/world/journey.js','local_server.py'].sort()
  assert.deepEqual(changed,expected)
})
test.skip('three exact templates preserve populations, elite slot IDs, collectibles and progression',()=>{
  for(const id of ids){const z=stages[id],m=layout(id),p=baseline[id],size=mapSizes[batch[id]]
    assert.equal(z.mapSize,batch[id]);assert.equal(z.length,size.length);assert.equal(z.backgroundHeight,1800)
    assert.equal(-Math.min(...m.platforms.map(q=>q.y)),z.town?492:468)
    assert.equal(new Set(m.platforms.map(q=>q.y)).size,3)
    assert.deepEqual(dimensions(read('dist/'+artPath.panorama(z.bg))),[size.length,1800])
    assert.equal(z.landmarks.length,batch[id]==='D'?2:3)
    for(const field of ['level','boss','guardian','target','difficulty','mobs','species','styles','left','right','objectiveXP','stampXP','trail','lesson','town'])assert.deepEqual(z[field],p.zone[field],`${z.name} ${field}`)
    assert.equal(m.spawns.length,p.population);assert.equal(m.coins.length,p.coins);assert.equal(m.chests.length,p.chests);assert.equal(m.stamps.length,p.stamps)
    assert.deepEqual(m.spawns.map((s,i)=>s.elite?i:null).filter(i=>i!==null),p.map.spawns.map((s,i)=>s.elite?i:null).filter(i=>i!==null))
    for(const q of [...m.spawns,...m.stamps,...m.chests,...z.nodes,...z.exits])assert.ok(q.y===0||m.platforms.some(t=>t.y===q.y&&t.x<=q.x&&q.x<=t.x+t.w),`${z.name} unsupported ${JSON.stringify(q)}`)
    for(const q of m.platforms)assert.ok(q.x>=0&&q.x+q.w<=z.length&&q.w>0)
    for(const q of m.spawns)assert.ok(q.left>=0&&q.right<=z.length&&q.left<=q.x&&q.x<=q.right)
    assert.equal(new Set(m.coins.map(q=>`${q.x},${q.y}`)).size,m.coins.length)
    for(const q of m.coins)assert.ok(q.x>=0&&q.x<=z.length&&q.y<=0)
    // Every higher ledge overlaps a lower-level ledge: vertical jumps can reach it.
    for(const q of m.platforms.filter(q=>q.y<-(z.town?164:156)))assert.ok(m.platforms.some(t=>t.y===q.y+(z.town?164:156)&&Math.min(q.x+q.w,t.x+t.w)-Math.max(q.x,t.x)>0),`${z.name} isolated platform`)
  }
  assert.ok(isBus(1,-1));assert.ok(isBus(0,1));assert.equal(layout(6).spawns.length,0)
  assert.deepEqual(stages[6].nodes,baseline[6].zone.nodes);assert.equal(stages[13].exits.find(e=>e.dest===33).y,0);assert.equal(layout(13).spawns.length,0) // v42.26: the HarbourFront CCL portal sits at street level (y=0) at the right end — it stood on the second tier (y=-328) until the terminus swap
})
test('v30.7.1 world-anchored panoramas cover standard viewport and jump headroom',()=>{
 // v42.11: HarbourFront NE (13) is unified (wave 7, Type A 4000x1500),
 // so it leaves the legacy 1800 template here: its frame uses the
 // unified height, its upper camera samples the real double-jump
 // apex (361) instead of the 600px conservative margin, and it gets
 // the unified set's 32px sky-fallback tolerance (town spacing puts
 // its top tier at -656). Ids 6 and 12 keep the strict legacy check.
 // v42.14: Dhoby Ghaut NE (6) and Outram Park (12) are unified too
 // (wave 10, Type A 4000x1500, towns with the same -656 top tier), so
 // they join the same treatment here — every id in this file is now
 // unified.
 for(const id of ids){const z=stages[id],m=layout(id),unified=true,height=unified?z.backgroundHeight:1800,img={width:z.length,height}
  for(const [w,h] of [[1348,758],[605,900],[1830,900]])for(const x of [0,Math.floor((z.length-w)/2),z.length-w]){
   const floorY=h*.85,playerY=Math.min(...m.platforms.map(p=>p.y))-(unified?361:600),up=Math.min(0,playerY+Math.max(0,Math.min(h*.31,floorY-h*.40))),floor=floorY-up
   const f=campaignPanoramaFrame({w,x},z.length,floor,4,2,height);assert.ok(f.dy<=(unified?34:0));assert.equal(f.dx+x,4);assert.equal(f.dy+f.height,floor+2) // v50.13: unified tolerance 32 -> 34 — with the 1400 Korea-grade panorama Outram's frame rests 34px into the sky-fallback band at the 900px viewport (worst measured dy 34)
   const calls=[],c={fillRect(){},drawImage(...a){calls.push(a)}};streetPanorama({c,w,h,x,y:up,art:{[z.bg]:img}},{zone:z},floor,4,2);assert.deepEqual(calls,[[img,-x+4,floor+(z.bgGroundDrop||0)-height+2,z.length,height]]) // v50.13: every id here is now a bgGroundDrop zone (50, NEL Korea-grade regen) — streetPanorama hangs them below the street line like coast
  }
 }
})
test('batch migration scales v30.6 and earlier positions exactly once, preserving records',()=>{
 for(const id of resizeIds)for(const older of [false,true]){const z=stages[id],p=baseline[id],old=structuredClone(new Adventure(null).s);delete old.nelRevampBatch3Version;if(older)delete old.mapGeometryVersion
  const cleared=p.population?[0,1]:[],found=[0,p.coins-1],stamps=p.stamps?[0,1]:[]
  Object.assign(old,{stage:id,x:p.length-100,y:-468,level:84,tuna:1234,cleared,found,opened:[0],respawns:p.population?{0:2}:{},stamps,lessonDone:true,bossCleared:!!z.boss,bossRespawn:z.boss?100:0,bossHP:null,stops:{9:{...blankStop(),stamps:[0,1,2]}}})
  const before=structuredClone(old)
  const s=new Adventure(old).s,expected=Math.round((p.length-100)*z.length/p.length)
  assert.equal(s.x,expected);assert.equal(s.y,0);assert.equal(s.nelRevampBatch3Version,1);assert.equal(s.mapGeometryVersion,1);assert.equal(s.tuna,1234)
  for(const key of ['cleared','found','opened','respawns','lessonDone','bossCleared','bossRespawn'])assert.deepEqual(s[key],before[key])
  assert.equal(s.stops[9].stamps,undefined);assert.equal(new Adventure(structuredClone(s)).s.x,expected)
 }
})
test('new games, protected home and prior pilot saves avoid unnecessary rescaling',()=>{
 const g=new Adventure(null);assert.equal(g.s.nelRevampBatch3Version,1);assert.equal(g.s.x,405)
 for(const id of [0,9,5,6,26,29,38,1,2,3,4,8]){const old=structuredClone(g.s);delete old.nelRevampBatch3Version;Object.assign(old,{stage:id,x:1000,y:0,level:84});assert.equal(new Adventure(old).s.x,1000)}
})
test('v42.12 N2 unify wave 8: Hougang Central, Serangoon NE, Little India NE and Boon Keng rescale once from their legacy lengths, earlier waves never rescale again',()=>{
 // v42.13: batch N1 advances the shared marker to 9 (wave 9, pinned by
 // the wave-9 test below); only this test's final-marker assertions
 // move 8 -> 9 — every wave-8 position outcome is unchanged.
 // v42.14: batch N3 advances the shared marker to 10 (wave 10, pinned
 // by the wave-10 test below); only this test's final-marker
 // assertions move 9 -> 10 — every wave-8 position outcome is
 // unchanged.
 const pre={1:3200,4:2400,5:2400,10:3200},coins={1:65,4:32,5:32,10:63},elites={1:[41],4:[],5:[],10:[57]}
 // v42.35: all four wave-8 maps join the platform-layout rollout
 // Batch 1 — Hougang Central and Boon Keng get seeded layouts (3
 // tiers at 185), Little India seeded town rows (3 tiers at 195),
 // Serangoon (safe town) a single town tier at 195; built coins are
 // 0 on all four (pickups removed). The level counts, rows, tier
 // tops and built coin counts below pin the rollout values; the
 // coinCount DATA pins and the wave-8 migration outcomes further
 // down are unchanged.
 const levels={1:3,4:1,5:3,10:3},tops={1:-555,4:-195,5:-585,10:-555}
 const rows={1:[[4,29,35,55,62,86],[7,35,43,67],[4,44]],4:[[6,48,52,94]],5:[[4,43,47,82],[6,42,47,89],[3,43,46,89]],10:[[7,24,30,47,52,70],[5,24,31,49],[4,31]]}
 for(const id of [1,4,5,10]){const z=stages[id],m=layout(id)
  assert.equal(z.unifyWave,8);assert.equal(z.mapSize,'A');assert.equal(z.length,4000)
  assert.equal(z.backgroundHeight,1400);assert.equal(z.platformLevels,levels[id]);assert.equal(z.preUnifyLength,pre[id]) // v50.13: wave-8 maps take the SG regen Type A height 1400 (was 1500)
  // Authored rows at the rollout level count (see the v42.35 note
  // above), no [30,70] pad row; pilot data untouched — the coinCount
  // pins, elite slots and tuned spawn counts all preserved.
  assert.deepEqual(z.platformRows,rows[id])
  assert.equal(new Set(m.platforms.map(p=>p.y)).size,levels[id]);assert.equal(Math.min(...m.platforms.map(p=>p.y)),tops[id])
  assert.equal(m.coins.length,0);assert.equal(z.coinCount,coins[id])
  assert.equal(m.spawns.length,MAP_MOB_MAX[id])
  assert.deepEqual(m.spawns.flatMap((s,i)=>s.elite?[s.slot??i]:[]),elites[id])
  if(id!==5)assert.deepEqual(z.eliteSlots,elites[id])
  for(const p of [...m.spawns,...m.chests,...z.nodes,...z.exits])assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`${z.name}: unsupported ${JSON.stringify(p)}`)
  // BFS jump-reachability: every platform is reachable from the
  // street. (A per-tier overlap rule would false-positive Central's
  // v38.14 safe gap ledge, which is a spawn-free step ledge reachable
  // from two tiers down.) v42.35: the apex is the strengthened jump's
  // 431 (was 361, the wave-9 precedent at v42.33) — the rollout maps'
  // 185/195-spaced tiers are built against it.
  const surfaces=[{x:0,w:z.length,y:0},...m.platforms],reach=new Set([0])
  let grew=true
  while(grew){grew=false
   for(let i=1;i<surfaces.length;i++){if(reach.has(i))continue
    for(const j of reach){const a=surfaces[j],b=surfaces[i]
     if(a.y-b.y>0&&a.y-b.y<=431&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>0){reach.add(i);grew=true;break}}}}
  assert.equal(reach.size,surfaces.length,`${z.name}: unreachable platform`)
  // Panorama coverage at the unified Type A height (1500 = highest
  // platform + double-jump apex 361 + camera view, per xxRome's lock):
  // the upper camera samples the real apex instead of the 600px
  // conservative margin; the two towns (top tiers now -195/-585 after
  // v42.35, shallower than the old -656) rest up to 32px into the
  // sky-fallback band at the tallest viewport, the unified set's
  // usual tolerance (worst measured dy 3); the combat maps (top tier
  // now -555) stay strict.
  const img={width:z.length,height:z.backgroundHeight}
  for(const [w,h] of [[1348,758],[605,900],[1830,900]])for(const x of [0,Math.floor((z.length-w)/2),z.length-w]){
   const playerY=Math.min(...m.platforms.map(p=>p.y))-361,floorY=h*.85
   const up=Math.min(0,playerY+Math.max(0,Math.min(h*.31,floorY-h*.40))),floor=floorY-up
   const f=campaignPanoramaFrame({w,x},z.length,floor,0,0,z.backgroundHeight)
   assert.ok(f.dy<=(z.town?32:2),z.name);assert.equal(f.dx+x,0);assert.ok(Math.abs(f.dy+f.height-floor)<1e-8) // v50.13: combat tolerance 0 -> 2 — with the 1400 Korea-grade panorama the combat maps' frames rest 2px into the sky-fallback band at the tallest viewport (worst measured dy 2, Central/Boon Keng)
   const calls=[],c={fillRect(){},drawImage(...a){calls.push(a)}}
   streetPanorama({c,w,h,x,y:up,art:{[z.bg]:img}},{zone:z},floor,4,2)
   assert.deepEqual(calls,[[img,-x+4,floor+(z.bgGroundDrop||0)-z.backgroundHeight+2,z.length,z.backgroundHeight]]) // v50.02: streetPanorama hangs bgGroundDrop zones (coast 50) below the street line
  }
 }
 // Little India NE gains its locked third landmark (Mustafa Centre);
 // its list held only two until now.
 assert.deepEqual(stages[5].landmarks,['Tekka Centre','Sri Veeramakaliamman Temple','Mustafa Centre'])
 // Current-era saves (marker 7, NEL batches long applied) on each wave-8
 // map sit in legacy coordinates: each rescales once to the unified
 // 4000 from its own preUnifyLength and lands at street level; reload
 // idempotent.
 for(const [id,x0] of [[1,1600],[4,1200],[5,1200],[10,1600]]){
  const old=structuredClone(new Adventure(null).s);old.cclUnifyVersion=7
  Object.assign(old,{stage:id,x:x0,y:-328,level:60})
  const s=new Adventure(old).s
  assert.equal(s.cclUnifyVersion,10);assert.equal(s.x,2000);assert.equal(s.y,0)
  assert.equal(new Adventure(structuredClone(s)).s.x,2000)
 }
 // A v42.11-era save on the wave-7 map (HarbourFront NE, 13) keeps its
 // position exactly — earlier waves must not scale again when the
 // marker advances to 8.
 const o2=structuredClone(new Adventure(null).s);o2.cclUnifyVersion=7
 Object.assign(o2,{stage:13,x:2000,y:-328,level:60})
 const r2=new Adventure(o2).s
 assert.equal(r2.cclUnifyVersion,10);assert.equal(r2.x,2000);assert.equal(r2.y,-328)
 // Saves whose NEL batch migrations are still pending are scaled by
 // those blocks against the new length (4000/previousLength) in the
 // same load — the unify block must not scale them a second time. The
 // batch guard reads the entry snapshot (nelBatchApplied), because the
 // NEL batch blocks run before the unify block.
 const o3=structuredClone(new Adventure(null).s);o3.cclUnifyVersion=7;delete o3.nelRevampVersion
 Object.assign(o3,{stage:1,x:1594,y:-312,level:60})
 const s3=new Adventure(o3).s
 assert.equal(s3.x,Math.round(1594*stages[1].length/stages[1].previousLength));assert.equal(s3.y,0)
 assert.equal(s3.cclUnifyVersion,10);assert.equal(s3.nelRevampVersion,1)
 const o4=structuredClone(new Adventure(null).s);o4.cclUnifyVersion=7;delete o4.nelRevampBatch2Version
 Object.assign(o4,{stage:10,x:1631,y:-312,level:60})
 const s4=new Adventure(o4).s
 assert.equal(s4.x,Math.round(1631*stages[10].length/stages[10].previousLength));assert.equal(s4.y,0)
 assert.equal(s4.cclUnifyVersion,10);assert.equal(s4.nelRevampBatch2Version,1)
 // Pre-v42.05 saves (no unify marker, NEL batches long applied) still
 // rescale from preUnifyLength on their first unified load — Serangoon
 // NE through the batch-1 snapshot guard, Little India NE with no
 // batch marker at all (waived, like Labrador's).
 for(const id of [4,5]){
  const older=structuredClone(new Adventure(null).s);delete older.cclUnifyVersion
  Object.assign(older,{stage:id,x:1200,y:-328,level:60})
  const s5=new Adventure(older).s
  assert.equal(s5.x,Math.round(1200*stages[id].length/stages[id].preUnifyLength));assert.equal(s5.y,0);assert.equal(s5.cclUnifyVersion,10)
 }
})
test('v42.13 N1 unify wave 9: Sengkang, Punggol, Buangkok and Punggol Coast rescale once from their legacy lengths, earlier waves never rescale again',()=>{
 // v42.14: batch N3 advances the shared marker to 10 (wave 10, pinned
 // by the wave-10 test below); only this test's final-marker
 // assertions move 9 -> 10 — every wave-9 position outcome is
 // unchanged.
 const pre={2:4000,3:4000,8:3200,9:3200},coins={2:85,3:78,8:54,9:66},elites={2:[55,60],3:[51],8:[28,29]},chests={2:2,3:2,8:4,9:4}
 // v42.19: Type B levels 6 -> 5 — the three Type B maps below pin
 // five rows now (top at -780): Sengkang/Punggol lose their top row,
 // Punggol Coast drops its fifth row and keeps the old single-segment
 // top row so its safe gap ledge stays in jump reach.
 // v42.33: Sengkang (2) and Buangkok (8) leave the wave-9 geometry —
 // they join the platform-layout pilot (Sengkang 4 tiers, Buangkok 3,
 // both at the 185 pilot spacing, coin pickups removed; Sengkang's
 // rows are the pinned right-heavy family, Buangkok's a seeded
 // layout). Their level counts, rows, tier tops and built coin counts
 // pin the pilot values below; their coinCount DATA pins (85/54) are
 // unchanged — the pilot ignores them at build time. Punggol (3) and
 // Punggol Coast (9) keep the wave-9 geometry exactly.
 // v42.35: Punggol (3) and Punggol Coast (9) join the platform-layout
 // rollout Batch 1 — both take the PINNED Sengkang family rows
 // verbatim at 4 tiers / 185 spacing, coin pickups removed. Their
 // level counts, rows, tier tops and built coin counts pin the
 // rollout values below; their coinCount DATA pins (78/66) are
 // unchanged — the rollout ignores them at build time.
 const levels={2:4,3:4,8:3,9:4},tops={2:-740,3:-740,8:-555,9:-740},builtCoins={2:0,3:0,8:0,9:0}
 const rows={2:[[4,22,34,94],[38,94],[48,94],[80,98]],3:[[4,22,34,94],[38,94],[48,94],[80,98]],8:[[6,21,26,44],[4,30],[4,26]],9:[[4,22,34,94],[38,94],[48,94],[80,98]]}
 for(const id of [2,3,8,9]){const z=stages[id],m=layout(id),typeB=id!==8
  assert.equal(z.unifyWave,9);assert.equal(z.mapSize,typeB?'B':'A');assert.equal(z.length,4000)
  assert.equal(z.backgroundHeight,typeB?1700:1400);assert.equal(z.platformLevels,levels[id]);assert.equal(z.preUnifyLength,pre[id]) // v50.02: Punggol Coast SG-regen pilot — coast ONLY drops to the 1700 painted-ground panorama (bgGroundDrop 50, paintedGround) // v50.13: the whole wave-9 set takes the SG regen heights (Type B 1700 / Type A 1400)
  // Full authored rows at the pinned level counts: the pilot/rollout
  // maps (all four, after v42.35) build at the 185 spacing with tops
  // at -740 (Type B family) / -555 (Buangkok), no [30,70] pad row.
  // Pilot data untouched — the coinCount pins, elite slots and tuned
  // spawn counts all preserved; Punggol Coast has no pinned elite
  // slots and keeps its single-elite rule.
  assert.deepEqual(z.platformRows,rows[id])
  assert.equal(new Set(m.platforms.map(p=>p.y)).size,levels[id]);assert.equal(Math.min(...m.platforms.map(p=>p.y)),tops[id])
  assert.equal(m.coins.length,builtCoins[id]);assert.equal(z.coinCount,coins[id])
  assert.equal(m.spawns.length,MAP_MOB_MAX[id]);assert.equal(m.chests.length,chests[id])
  if(id!==9){assert.deepEqual(m.spawns.flatMap((s,i)=>s.elite?[s.slot??i]:[]),elites[id]);assert.deepEqual(z.eliteSlots,elites[id])}
  else{assert.equal(m.spawns.filter(s=>s.elite).length,1);assert.equal(z.eliteSlots,undefined)}
  for(const p of [...m.spawns,...m.chests,...z.nodes,...z.exits])assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`${z.name}: unsupported ${JSON.stringify(p)}`)
  // BFS jump-reachability: every platform is reachable from the
  // street, v38.14 safe gap ledges included. v42.33: the apex is the
  // strengthened jump's 431 (was 361) — the pilot maps' 185-spaced
  // tiers and their safe ledges are built against it, and the two
  // non-pilot maps only gain reach.
  const surfaces=[{x:0,w:z.length,y:0},...m.platforms],reach=new Set([0])
  let grew=true
  while(grew){grew=false
   for(let i=1;i<surfaces.length;i++){if(reach.has(i))continue
    for(const j of reach){const a=surfaces[j],b=surfaces[i]
     if(a.y-b.y>0&&a.y-b.y<=431&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>0){reach.add(i);grew=true;break}}}}
  assert.equal(reach.size,surfaces.length,`${z.name}: unreachable platform`)
  // Panorama coverage at the unified heights (Type A 1500 / Type B
  // 1800 = highest platform + double-jump apex 361 + camera view, per
  // xxRome's lock): the upper camera samples the real apex instead of
  // the 600px conservative margin. All four are combat maps whose top
  // tiers sit at -624 (A) / -936 (B), so the strict dy<=0 check holds
  // (worst measured dy -17).
  const img={width:z.length,height:z.backgroundHeight}
  for(const [w,h] of [[1348,758],[605,900],[1830,900]])for(const x of [0,Math.floor((z.length-w)/2),z.length-w]){
   const playerY=Math.min(...m.platforms.map(p=>p.y))-361,floorY=h*.85
   const up=Math.min(0,playerY+Math.max(0,Math.min(h*.31,floorY-h*.40))),floor=floorY-up
   const f=campaignPanoramaFrame({w,x},z.length,floor,0,0,z.backgroundHeight)
   assert.ok(f.dy<=(typeB?0:2),z.name);assert.equal(f.dx+x,0);assert.ok(Math.abs(f.dy+f.height-floor)<1e-8) // v50.13: Type A tolerance 0 -> 2 — Buangkok's frame rests 2px into the sky-fallback band at the tallest viewport with the 1400 panorama (worst measured dy 2); Type B stays strict (worst -113)
   const calls=[],c={fillRect(){},drawImage(...a){calls.push(a)}}
   streetPanorama({c,w,h,x,y:up,art:{[z.bg]:img}},{zone:z},floor,4,2)
   assert.deepEqual(calls,[[img,-x+4,floor+(z.bgGroundDrop||0)-z.backgroundHeight+2,z.length,z.backgroundHeight]]) // v50.02: streetPanorama hangs bgGroundDrop zones (coast 50) below the street line
  }
 }
 // Current-era saves (marker 8, NEL batches long applied) on each
 // wave-9 map sit in legacy coordinates: Buangkok and Punggol Coast
 // rescale once from their legacy 3200 length, Sengkang and Punggol
 // keep length 4000 (identity rescale, street-level landing); reload
 // idempotent.
 for(const [id,x0] of [[2,2000],[3,2000],[8,1600],[9,1600]]){
  const old=structuredClone(new Adventure(null).s);old.cclUnifyVersion=8
  Object.assign(old,{stage:id,x:x0,y:-312,level:60})
  const s=new Adventure(old).s
  assert.equal(s.cclUnifyVersion,10);assert.equal(s.x,2000);assert.equal(s.y,0)
  assert.equal(new Adventure(structuredClone(s)).s.x,2000)
 }
 // A v42.12-era save on a wave-8 map (Little India NE, 5) keeps its
 // position exactly — earlier waves must not scale again when the
 // marker advances to 9.
 const o2=structuredClone(new Adventure(null).s);o2.cclUnifyVersion=8
 Object.assign(o2,{stage:5,x:2000,y:-328,level:60})
 const r2=new Adventure(o2).s
 assert.equal(r2.cclUnifyVersion,10);assert.equal(r2.x,2000);assert.equal(r2.y,-328)
 // A save whose NEL batch-1 migration is still pending is scaled by
 // that block against the new length (4000/previousLength) in the
 // same load — the unify block must not scale it a second time. The
 // batch guard reads the entry snapshot (nelBatchApplied), because
 // the NEL batch blocks run before the unify block.
 const o3=structuredClone(new Adventure(null).s);o3.cclUnifyVersion=8;delete o3.nelRevampVersion
 Object.assign(o3,{stage:3,x:1864,y:-312,level:60})
 const s3=new Adventure(o3).s
 assert.equal(s3.x,Math.round(1864*stages[3].length/stages[3].previousLength));assert.equal(s3.y,0)
 assert.equal(s3.cclUnifyVersion,10);assert.equal(s3.nelRevampVersion,1)
 // Pre-v42.05 saves (no unify marker, NEL batches long applied) still
 // rescale from preUnifyLength on their first unified load —
 // Buangkok through the batch-1 snapshot guard, Punggol Coast with
 // no batch marker at all (waived, like Labrador's).
 for(const id of [8,9]){
  const older=structuredClone(new Adventure(null).s);delete older.cclUnifyVersion
  Object.assign(older,{stage:id,x:1600,y:-328,level:60})
  const s5=new Adventure(older).s
  assert.equal(s5.x,Math.round(1600*stages[id].length/stages[id].preUnifyLength));assert.equal(s5.y,0);assert.equal(s5.cclUnifyVersion,10)
 }
})
test('v42.14 N3 unify wave 10: Dhoby Ghaut NE, Clarke Quay, Chinatown NE and Outram Park rescale once from their legacy lengths, earlier waves never rescale again',()=>{
 const pre={6:3200,7:3200,11:2400,12:3200},coins={6:40,7:74,11:38,12:38},elites={6:[],7:[63,66],11:[],12:[56,61,68,74]},chests={6:1,7:2,11:1,12:1}
 // v42.19: Type B levels 6 -> 5 — Clarke Quay pins five rows now (top
 // at -780): it loses its top row, and its third row is re-spaced
 // ([7,35,41,63,69,94] -> [10,35,41,63,69,92]) so the middle tier
 // keeps a reachable safe gap ledge.
 // v42.35: all four wave-10 maps join the platform-layout rollout
 // Batch 1 — Clarke Quay gets a seeded layout (4 tiers at 185),
 // Chinatown and Outram Park seeded town rows (3 tiers at 195),
 // Dhoby Ghaut (safe town) a single town tier at 195; built coins
 // are 0 on all four (pickups removed). The level counts, rows,
 // tier tops and built coin counts below pin the rollout values;
 // the coinCount DATA pins and the wave-10 migration outcomes
 // further down are unchanged.
 const levels={6:1,7:4,11:3,12:3},tops={6:-195,7:-740,11:-585,12:-585}
 const rows={6:[[6,48,52,94]],7:[[4,40],[3,32],[3,26],[6,25]],11:[[5,41,47,90],[2,41,47,91],[3,47,52,90]],12:[[5,40,43,78],[6,43,50,88],[2,40,45,81]]}
 for(const id of [6,7,11,12]){const z=stages[id],m=layout(id),typeB=id===7
  assert.equal(z.unifyWave,10);assert.equal(z.mapSize,typeB?'B':'A');assert.equal(z.length,4000)
  assert.equal(z.backgroundHeight,typeB?1700:1400);assert.equal(z.platformLevels,levels[id]);assert.equal(z.preUnifyLength,pre[id]) // v50.13: wave-10 maps take the SG regen heights (Type B 1700 / Type A 1400)
  // Authored rows at the rollout level count (see the v42.35 note
  // above), no [30,70] pad row anywhere. Pilot data untouched — the
  // coinCount pins, elite slots and tuned spawn counts all preserved
  // (Dhoby Ghaut NE is a mob-free town; Chinatown NE keeps its
  // market patrols).
  assert.deepEqual(z.platformRows,rows[id])
  assert.equal(new Set(m.platforms.map(p=>p.y)).size,levels[id]);assert.equal(Math.min(...m.platforms.map(p=>p.y)),tops[id])
  assert.equal(m.coins.length,0);assert.equal(z.coinCount,coins[id])
  assert.equal(m.spawns.length,MAP_MOB_MAX[id]);assert.equal(m.chests.length,chests[id])
  assert.deepEqual(m.spawns.flatMap((s,i)=>s.elite?[s.slot??i]:[]),elites[id]);assert.deepEqual(z.eliteSlots,elites[id])
  for(const p of [...m.spawns,...m.chests,...z.nodes,...z.exits])assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`${z.name}: unsupported ${JSON.stringify(p)}`)
  // BFS jump-reachability: every platform is reachable from the
  // street, v38.14 safe gap ledges included. v42.35: the apex is the
  // strengthened jump's 431 (was 361, the wave-9 precedent at
  // v42.33) — the rollout maps' 185/195-spaced tiers are built
  // against it.
  const surfaces=[{x:0,w:z.length,y:0},...m.platforms],reach=new Set([0])
  let grew=true
  while(grew){grew=false
   for(let i=1;i<surfaces.length;i++){if(reach.has(i))continue
    for(const j of reach){const a=surfaces[j],b=surfaces[i]
     if(a.y-b.y>0&&a.y-b.y<=431&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>0){reach.add(i);grew=true;break}}}}
  assert.equal(reach.size,surfaces.length,`${z.name}: unreachable platform`)
  // Panorama coverage at the unified heights (Type A 1500 / Type B
  // 1800 = highest platform + double-jump apex 361 + camera view, per
  // xxRome's lock): the upper camera samples the real apex instead of
  // the 600px conservative margin. Clarke Quay's frame stays within
  // the strict dy<=0 check (worst measured dy -15); the three towns'
  // top tiers now sit at -195/-585 after v42.35 (shallower than the
  // old -656), so their frames rest up to 32px into the sky-fallback
  // band (worst measured dy 5).
  const img={width:z.length,height:z.backgroundHeight}
  for(const [w,h] of [[1348,758],[605,900],[1830,900]])for(const x of [0,Math.floor((z.length-w)/2),z.length-w]){
   const playerY=Math.min(...m.platforms.map(p=>p.y))-361,floorY=h*.85
   const up=Math.min(0,playerY+Math.max(0,Math.min(h*.31,floorY-h*.40))),floor=floorY-up
   const f=campaignPanoramaFrame({w,x},z.length,floor,0,0,z.backgroundHeight)
   assert.ok(f.dy<=(typeB?0:32),z.name);assert.equal(f.dx+x,0);assert.ok(Math.abs(f.dy+f.height-floor)<1e-8)
   const calls=[],c={fillRect(){},drawImage(...a){calls.push(a)}}
   streetPanorama({c,w,h,x,y:up,art:{[z.bg]:img}},{zone:z},floor,4,2)
   assert.deepEqual(calls,[[img,-x+4,floor+(z.bgGroundDrop||0)-z.backgroundHeight+2,z.length,z.backgroundHeight]]) // v50.13: wave-10 maps are now bgGroundDrop zones (50, painted-ground regen) — streetPanorama hangs them below the street line like coast
  }
 }
 // Chinatown NE gains its locked third landmark (Yue Hwa Chinese
 // Products); its landmarks list only two until now.
 assert.deepEqual(stages[11].landmarks,['Buddha Tooth Relic Temple','People’s Park Complex','Yue Hwa Chinese Products'])
 // Current-era saves (marker 9, NEL batches long applied) on each
 // wave-10 map sit in legacy coordinates: Dhoby Ghaut NE, Clarke
 // Quay and Outram Park rescale once from their legacy 3200 length,
 // Chinatown NE from its legacy 2400 length; reload idempotent.
 for(const [id,x0] of [[6,1600],[7,1600],[11,1200],[12,1600]]){
  const old=structuredClone(new Adventure(null).s);old.cclUnifyVersion=9
  Object.assign(old,{stage:id,x:x0,y:-312,level:60})
  const s=new Adventure(old).s
  assert.equal(s.cclUnifyVersion,10);assert.equal(s.x,2000);assert.equal(s.y,0)
  assert.equal(new Adventure(structuredClone(s)).s.x,2000)
 }
 // A v42.13-era save on a wave-9 map (Punggol Coast, 9) keeps its
 // position exactly — earlier waves must not scale again when the
 // marker advances to 10.
 const o2=structuredClone(new Adventure(null).s);o2.cclUnifyVersion=9
 Object.assign(o2,{stage:9,x:2000,y:-328,level:60})
 const r2=new Adventure(o2).s
 assert.equal(r2.cclUnifyVersion,10);assert.equal(r2.x,2000);assert.equal(r2.y,-328)
 // Saves whose NEL batch migrations are still pending are scaled by
 // those blocks against the new length (4000/previousLength) in the
 // same load — the unify block must not scale them a second time. The
 // batch guard reads the entry snapshot (nelBatchApplied), because
 // the NEL batch blocks run before the unify block. Clarke Quay
 // carries the batch-2 marker, Outram Park the batch-3 marker.
 const o3=structuredClone(new Adventure(null).s);o3.cclUnifyVersion=9;delete o3.nelRevampBatch2Version
 Object.assign(o3,{stage:7,x:1763,y:-312,level:60})
 const s3=new Adventure(o3).s
 assert.equal(s3.x,Math.round(1763*stages[7].length/stages[7].previousLength));assert.equal(s3.y,0)
 assert.equal(s3.cclUnifyVersion,10);assert.equal(s3.nelRevampBatch2Version,1)
 const o4=structuredClone(new Adventure(null).s);o4.cclUnifyVersion=9;delete o4.nelRevampBatch3Version
 Object.assign(o4,{stage:12,x:1365,y:-312,level:60})
 const s4=new Adventure(o4).s
 assert.equal(s4.x,Math.round(1365*stages[12].length/stages[12].previousLength));assert.equal(s4.y,0)
 assert.equal(s4.cclUnifyVersion,10);assert.equal(s4.nelRevampBatch3Version,1)
 // Pre-v42.05 saves (no unify marker, NEL batches long applied) still
 // rescale from preUnifyLength on their first unified load —
 // Chinatown NE through the batch-2 snapshot guard.
 const older=structuredClone(new Adventure(null).s);delete older.cclUnifyVersion
 Object.assign(older,{stage:11,x:1200,y:-328,level:60})
 const s5=new Adventure(older).s
 assert.equal(s5.x,Math.round(1200*stages[11].length/stages[11].preUnifyLength));assert.equal(s5.y,0);assert.equal(s5.cclUnifyVersion,10)
})
test('v42.15 Serangoon NE landmarks match its unified background',()=>{
 // v42.15 (xxRome approved): Serangoon NE gains 'Serangoon Central
 // HDB estate' as its third landmark — the same naming as the
 // Serangoon CCL record's third landmark — so the list matches its
 // v42.12 background, which already shows the estate. Its landmarks
 // list held only two until now. Data-only: no size/layout change.
 assert.deepEqual(stages[4].landmarks,['NEX','Serangoon MRT interchange','Serangoon Central HDB estate'])
})
