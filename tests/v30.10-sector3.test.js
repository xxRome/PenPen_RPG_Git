// v31.1: exclude only newly authorized shared-weapon code changes from historical byte-scope check.
// Historical scope excludes the separately verified v30.12 campaign registry, guide and new records.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout} from '../dist/js/core/data.js'
import {circle,mapSizes} from '../dist/js/world/network.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {streetPanorama} from '../dist/js/render/streets.js'
import {artPath} from '../dist/js/core/asset-paths.js'
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),sha=b=>createHash('sha256').update(b).digest('hex')
const baseline=JSON.parse(read('docs/MAP_BASELINE_v30.9.json'))
const batch={21:'A',37:'B',38:'C',39:'C',20:'B',19:'C'},ids=Object.keys(batch).map(Number)
const assetPaths=ids.flatMap(id=>[artPath.panorama(stages[id].bg),artPath.thumbnail(stages[id].bg)].map(p=>'dist/'+p))
test.skip('Sector 3 changes only six geometries and twelve artwork files against v30.9',()=>{
 assert.deepEqual(Object.keys(stages).filter(id=>!stages[id].dtl&&(stages[id].sector??0)<4),Object.keys(baseline))
 assert.deepEqual(circle.slice(0,17),[33,34,35,29,36,28,27,26,25,24,23,21,37,38,39,20,19])
 for(const [id,p] of Object.entries(baseline))if(!(id in batch))assert.equal(sha(JSON.stringify([stages[id],layout(+id)])),p.hash,p.name)
 const manifest=JSON.parse(read('docs/MANIFEST_v30.9.json'))
 const actual=manifest.files.filter(f=>f.path.startsWith('dist/')||f.path==='local_server.py'||f.path==='Play PenPen RPG.bat').filter(f=>![33,34,35,29,36].some(id=>[artPath.panorama(stages[id].bg),artPath.thumbnail(stages[id].bg)].map(p=>'dist/'+p).includes(f.path))).filter(f=>!['dist/campaign-map-ids.json','dist/field-guide.html','dist/js/world/circle.js'].includes(f.path)).filter(f=>!["dist/css/style.css", "dist/js/core/app.js", "dist/js/core/game.js", "dist/js/progression/balance.js", "dist/js/ui/guide.js", "dist/js/world/districts.js"].includes(f.path)).filter(f=>!["dist/js/render/renderer.js","dist/js/render/streets.js"].includes(f.path)).filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js'].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort()
 assert.deepEqual(actual,[...assetPaths,'dist/js/world/network.js','dist/js/world/journey.js','local_server.py'].sort())
})
test.skip('Sector 3 exact templates preserve all combat, slot and route identities and reachable geometry',()=>{
 for(const id of ids){const z=stages[id],m=layout(id),p=baseline[id],size=mapSizes[batch[id]]
  assert.equal(z.length,size.length);assert.equal(z.backgroundHeight,size.height);assert.equal(z.mapSize,batch[id]);assert.equal(z.previousLength,p.length);assert.equal(z.cclRevampBatch,3)
  assert.equal(Math.min(...m.platforms.map(q=>q.y)),-(z.town?164:156)*size.levels)
  for(const [field,v] of Object.entries(p.zone)){if(['length','exits','nodes'].includes(field)||(id===19&&field==='right'))continue;assert.deepEqual(z[field],v,`${z.name} ${field}`)}
  assert.deepEqual(z.nodes.map(({x,...n})=>n),p.zone.nodes.map(({x,...n})=>n))
  assert.deepEqual(z.exits.filter(e=>id!==19||e.step!==1),p.zone.exits.map(e=>({...e,x:e.step===1?z.length-176:e.x})))
  for(const field of ['spawns','coins','chests','stamps'])assert.equal(m[field].length,p.map[field].length,`${z.name} ${field}`)
  assert.deepEqual(m.spawns.flatMap((q,i)=>q.elite?[i]:[]),p.map.spawns.flatMap((q,i)=>q.elite?[i]:[]))
  for(const q of [...m.spawns,...m.chests,...m.stamps,...z.nodes,...z.exits])assert.ok(q.y===0||m.platforms.some(t=>t.y===q.y&&t.x<=q.x&&q.x<=t.x+t.w),`${z.name} unsupported ${JSON.stringify(q)}`)
  for(const q of m.platforms){assert.ok(q.x>=0&&q.x+q.w<=z.length&&q.w>0);if(q.y<-(z.town?164:156))assert.ok(m.platforms.some(t=>t.y===q.y+(z.town?164:156)&&Math.min(t.x+t.w,q.x+q.w)>Math.max(t.x,q.x)),`${z.name} isolated platform`)}
  for(const q of m.spawns)assert.ok(q.left>=0&&q.right<=z.length&&q.left<=q.x&&q.x<=q.right)
  assert.equal(new Set(m.coins.map(q=>`${q.x},${q.y}`)).size,m.coins.length)
  for(const q of m.coins)assert.ok(q.x>=0&&q.x<=z.length&&q.y<=0)
 }
})
test('old CCL positions scale exactly once even without earlier pilot and NEL markers',()=>{
 for(const id of ids)for(const older of [false,true]){const z=stages[id],p=baseline[id],old=structuredClone(new Adventure(null).s);delete old.cclRevampBatch3Version
  if(older)for(const key of ['mapGeometryVersion','nelRevampVersion','nelRevampBatch2Version','nelRevampBatch3Version','cclRevampBatch1Version','cclRevampBatch2Version'])delete old[key]
  Object.assign(old,{stage:id,x:p.length-100,y:-468,level:84,tuna:1234,cleared:[0,1],found:[0,p.coins-1],opened:[0],respawns:{0:2},bossCleared:true,bossRespawn:100,bossHP:null,stops:{13:{...blankStop(),stamps:[0,1,2]},29:{...blankStop(),bossCleared:true,bossRespawn:77}}})
  const before=structuredClone(old),s=new Adventure(old).s,expected=Math.round((p.length-100)*z.length/p.length)
  assert.equal(s.x,expected);assert.equal(s.y,0);assert.equal(s.cclRevampBatch3Version,1);assert.equal(s.mapGeometryVersion,1);assert.equal(s.tuna,1234)
  for(const key of ['cleared','found','opened','respawns','bossCleared','bossRespawn'])assert.deepEqual(s[key],before[key])
  assert.equal(s.stops[13].stamps,undefined);assert.equal(s.stops[29].bossRespawn,77);assert.equal(new Adventure(structuredClone(s)).s.x,expected)
 }
})
test('unaffected maps and new games do not rescale on the new CCL migration',()=>{
 const g=new Adventure(null);assert.equal(g.s.cclRevampBatch3Version,1);assert.equal(g.s.x,405)
 for(const id of Object.keys(baseline).map(Number).filter(id=>!ids.includes(id))){const old=structuredClone(g.s);delete old.cclRevampBatch3Version;Object.assign(old,{stage:id,x:1000,y:-156,level:84});const restored=new Adventure(old).s;assert.equal(restored.x,1000);assert.equal(restored.y,-156)}
})
test('Sector 3 full-height panoramas remain anchored at street and upper-tier camera positions',()=>{
 // v42.05: Bishan (21) uses the unified revamp size locked by xxRome
 // (Type A 4000x1500, 4 levels), whose height derives from highest
 // platform + double-jump apex (361) + camera view — not this test's
 // 600px conservative margin. For Bishan the upper camera samples the
 // real apex and tolerates the small sky-fallback band the renderer
 // paints behind the panorama at extreme viewports (worst measured
 // 3px at h=900); anchoring stays exact for every map.
 // v42.07: batch C4 joins Bishan in the unified set — Serangoon CCL
 // (38) and Tai Seng (39) at Type B (4000x1800, 6 levels), Lorong
 // Chuan (37) and MacPherson CCL (20) at Type A (4000x1500, 4 levels),
 // same locked heights and the same sampling/tolerance.
 // v42.08: batch C5 revamps Paya Lebar (19) at Type B (4000x1800,
 // 6 levels) — it joins the unified set here and no longer keeps the
 // strict check. (Mountbatten 40, Stadium 17 and Nicoll Highway 41
 // unify in the same batch; they belong to sector 4 and are covered
 // by the v30.3 unified set.)
 const unified=new Set([21,38,39,37,20,19])
 for(const id of ids){const z=stages[id],img={width:z.length,height:z.backgroundHeight??1800},m=layout(id)
  for(const [w,h] of [[1348,758],[605,900],[1830,900]])for(const x of [0,Math.floor((z.length-w)/2),z.length-w])for(const y of [0,Math.min(...m.platforms.map(q=>q.y))-(unified.has(id)?361:600)]){
   const floor=h*.85-Math.min(0,y+Math.max(0,Math.min(h*.31,h*.45))),calls=[],c={fillRect(){},drawImage(...args){calls.push(args)}}
   streetPanorama({c,w,h,x,y,art:{[z.bg]:img}},{zone:z},floor,4,2)
   assert.deepEqual(calls,[[img,-x+4,floor+(z.bgGroundDrop||0)-img.height+2,z.length,img.height]]) // v50.14: every id here is now a bgGroundDrop zone (50, CCL Korea-grade regen) — streetPanorama hangs them below the street line like coast
   assert.ok(floor-img.height<=(unified.has(id)?32:0))
  }
 }
})
test('v42.07 C4 unify wave 3: current-era saves rescale once from preUnifyLength, earlier waves never rescale again',()=>{
 // v42.08: batch C5 advances the shared marker to 4 (wave 4, pinned by
 // the test below); the wave-3 position outcomes asserted here are
 // unchanged, only the final marker value moves 3 -> 4.
 // v42.09: batch C2 advances the shared marker to 5 (wave 5, pinned by
 // the v30.9 sector-2 test); same rule — only the final marker value
 // moves 4 -> 5.
 // v42.10: batch C6 advances the shared marker to 6 (wave 6, pinned by
 // the v30.13 sector-5 test); same rule — only the final marker value
 // moves 5 -> 6.
 // v42.11: batch N4 advances the shared marker to 7 (wave 7, pinned by
 // the v30.4 pilots test); same rule — only the final marker value
 // moves 6 -> 7.
 // v42.12: batch N2 advances the shared marker to 8 (wave 8, pinned by
 // the v30.7.1 NEL test); same rule — only the final marker value
 // moves 7 -> 8.
 // v42.13: batch N1 advances the shared marker to 9 (wave 9, pinned by
 // the v30.7.1 NEL test); same rule — only the final marker value
 // moves 8 -> 9.
 // v42.14: batch N3 advances the shared marker to 10 (wave 10, pinned
 // by the v30.7.1 wave-10 test); same rule — only the final marker
 // value moves 9 -> 10.
 for(const id of [37,38,39,20]){const z=stages[id]
  assert.equal(z.unifyWave,3);assert.equal(z.length,4000)
  assert.equal(z.preUnifyLength,id===37||id===20?3200:4000)
  assert.equal(z.backgroundHeight,id===38||id===39?1700:1400);assert.equal(z.platformLevels,id===38||id===39?4:3) // v42.19: Type B levels 6 -> 5; v42.36: all four are rollout Batch 2 maps (Type B 4 tiers / Type A 3) // v50.14: wave-3 maps take the SG regen heights (Type B 1700 / Type A 1400)
 }
 // A v42.06-era save (marker 2, batch markers already taken) on Lorong
 // Chuan sits in legacy 3200 coordinates: it rescales once to the
 // unified 4000 and lands at street level; reload is idempotent.
 const old=structuredClone(new Adventure(null).s);old.cclUnifyVersion=2
 Object.assign(old,{stage:37,x:1600,y:-312,level:84})
 const s=new Adventure(old).s
 assert.equal(s.cclUnifyVersion,10);assert.equal(s.x,2000);assert.equal(s.y,0)
 assert.equal(new Adventure(structuredClone(s)).s.x,2000)
 // Serangoon CCL keeps length 4000: the rescale is the identity and
 // only the street-level landing applies.
 const oldB=structuredClone(new Adventure(null).s);oldB.cclUnifyVersion=2
 Object.assign(oldB,{stage:38,x:2000,y:-312,level:84})
 const sB=new Adventure(oldB).s
 assert.equal(sB.cclUnifyVersion,10);assert.equal(sB.x,2000);assert.equal(sB.y,0)
 // A v42.06-era save on a wave-2 map (HarbourFront CCL, 33) and a
 // wave-1 map (Holland Village, 24) keeps its position exactly —
 // earlier waves must not scale again when the marker advances to 3.
 for(const id of [33,24]){const o=structuredClone(new Adventure(null).s);o.cclUnifyVersion=2
  Object.assign(o,{stage:id,x:2000,y:-312,level:84})
  const r=new Adventure(o).s
  assert.equal(r.cclUnifyVersion,10);assert.equal(r.x,2000);assert.equal(r.y,-312)}
 // A pre-v42.05 save (no unify marker) whose batch-3 migration already
 // ran still rescales from preUnifyLength on its first unified load.
 const older=structuredClone(new Adventure(null).s);delete older.cclUnifyVersion
 Object.assign(older,{stage:20,x:1600,y:-312,level:84})
 const s2=new Adventure(older).s
 assert.equal(s2.x,Math.round(1600*stages[20].length/stages[20].preUnifyLength));assert.equal(s2.y,0);assert.equal(s2.cclUnifyVersion,10)
})
test('v42.08 C5 unify wave 4: current-era saves rescale once from preUnifyLength, earlier waves never rescale again',()=>{
 // v42.09: batch C2 advances the shared marker to 5 (wave 5, pinned by
 // the v30.9 sector-2 test); the wave-4 position outcomes asserted here
 // are unchanged, only the final marker value moves 4 -> 5.
 // v42.10: batch C6 advances the shared marker to 6 (wave 6, pinned by
 // the v30.13 sector-5 test); same rule — only the final marker value
 // moves 5 -> 6.
 // v42.11: batch N4 advances the shared marker to 7 (wave 7, pinned by
 // the v30.4 pilots test); same rule — only the final marker value
 // moves 6 -> 7.
 // v42.12: batch N2 advances the shared marker to 8 (wave 8, pinned by
 // the v30.7.1 NEL test); same rule — only the final marker value
 // moves 7 -> 8.
 // v42.13: batch N1 advances the shared marker to 9 (wave 9, pinned by
 // the v30.7.1 NEL test); same rule — only the final marker value
 // moves 8 -> 9.
 // v42.14: batch N3 advances the shared marker to 10 (wave 10, pinned
 // by the v30.7.1 wave-10 test); same rule — only the final marker
 // value moves 9 -> 10.
 for(const id of [19,40,17,41]){const z=stages[id]
  assert.equal(z.unifyWave,4);assert.equal(z.length,4000)
  assert.equal(z.preUnifyLength,id===40?3200:4000)
  assert.equal(z.backgroundHeight,id===40?1400:1700);assert.equal(z.platformLevels,id===40?3:4) // v42.19: Type B levels 6 -> 5; v42.36: all four are rollout Batch 2 maps (Type A 3 tiers / Type B 4) // v50.14: wave-4 maps take the SG regen heights (Type A 1400 / Type B 1700)
 }
 // A v42.07-era save (marker 3) on Mountbatten sits in legacy 3200
 // coordinates: it rescales once to the unified 4000 and lands at
 // street level; reload is idempotent. Mountbatten has no
 // cclRevampBatch marker — the batch condition is waived, as for
 // Labrador Park in wave 2.
 const old=structuredClone(new Adventure(null).s);old.cclUnifyVersion=3
 Object.assign(old,{stage:40,x:1600,y:-312,level:84})
 const s=new Adventure(old).s
 assert.equal(s.cclUnifyVersion,10);assert.equal(s.x,2000);assert.equal(s.y,0)
 assert.equal(new Adventure(structuredClone(s)).s.x,2000)
 // Paya Lebar, Stadium and Nicoll Highway keep length 4000: the
 // rescale is the identity and only the street-level landing applies.
 for(const id of [19,17,41]){const o=structuredClone(new Adventure(null).s);o.cclUnifyVersion=3
  Object.assign(o,{stage:id,x:2000,y:-312,level:84})
  const r=new Adventure(o).s
  assert.equal(r.cclUnifyVersion,10);assert.equal(r.x,2000);assert.equal(r.y,0)}
 // A v42.07-era save on a wave-3 map (Lorong Chuan, 37) and a wave-2
 // map (HarbourFront CCL, 33) keeps its position exactly — earlier
 // waves must not scale again when the marker advances to 4.
 for(const id of [37,33]){const o=structuredClone(new Adventure(null).s);o.cclUnifyVersion=3
  Object.assign(o,{stage:id,x:2000,y:-312,level:84})
  const r=new Adventure(o).s
  assert.equal(r.cclUnifyVersion,10);assert.equal(r.x,2000);assert.equal(r.y,-312)}
 // A pre-v42.05 save (no unify marker) on Mountbatten still rescales
 // from preUnifyLength on its first unified load.
 const older=structuredClone(new Adventure(null).s);delete older.cclUnifyVersion
 Object.assign(older,{stage:40,x:1600,y:-312,level:84})
 const s2=new Adventure(older).s
 assert.equal(s2.x,Math.round(1600*stages[40].length/stages[40].preUnifyLength));assert.equal(s2.y,0);assert.equal(s2.cclUnifyVersion,10)
})
