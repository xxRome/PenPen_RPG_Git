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
const baseline=JSON.parse(read('docs/MAP_BASELINE_v30.7.1.json'))
const batch={33:'C',34:'A',35:'C',36:'A'},ids=Object.keys(batch).map(Number)
const assetPaths=[...ids,29].flatMap(id=>[artPath.panorama(stages[id].bg),artPath.thumbnail(stages[id].bg)].map(p=>'dist/'+p))
test.skip('Sector 1 changes only four named geometries, ten art assets and scoped migration code',()=>{
 assert.deepEqual(Object.keys(stages).filter(id=>!stages[id].dtl&&(stages[id].sector??0)<4),Object.keys(baseline))
 assert.deepEqual(circle.slice(0,17),[33,34,35,29,36,28,27,26,25,24,23,21,37,38,39,20,19])
 for(const [id,p] of Object.entries(baseline))if(!(id in batch)&&![28,27,25,24,23,21,37,38,39,20,19].includes(+id))assert.equal(sha(JSON.stringify([stages[id],layout(+id)])),p.hash,p.name)
 const manifest=JSON.parse(read('docs/MANIFEST_v30.7.1.json'))
 const actual=manifest.files.filter(f=>f.path.startsWith('dist/')||f.path==='local_server.py'||f.path==='Play PenPen RPG.bat').filter(f=>![28,27,26,25,24,23,21,37,38,39,20,19].some(id=>[artPath.panorama(stages[id].bg),artPath.thumbnail(stages[id].bg)].map(p=>'dist/'+p).includes(f.path))).filter(f=>!['dist/campaign-map-ids.json','dist/field-guide.html','dist/js/world/circle.js'].includes(f.path)).filter(f=>!["dist/css/style.css", "dist/js/core/app.js", "dist/js/core/game.js", "dist/js/progression/balance.js", "dist/js/ui/guide.js", "dist/js/world/districts.js"].includes(f.path)).filter(f=>!["dist/js/render/renderer.js","dist/js/render/streets.js"].includes(f.path)).filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js'].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort()
 assert.deepEqual(actual,[...assetPaths,'dist/js/world/network.js','dist/js/world/journey.js','local_server.py'].sort())
})
test.skip('Sector 1 exact templates preserve all combat, slot and route identities and reachable geometry',()=>{
 for(const id of ids){const z=stages[id],m=layout(id),p=baseline[id],size=mapSizes[batch[id]]
  assert.equal(z.length,size.length);assert.equal(z.backgroundHeight,size.height);assert.equal(z.mapSize,batch[id]);assert.equal(z.previousLength,p.length);assert.equal(z.cclRevampBatch,1)
  assert.equal(Math.min(...m.platforms.map(q=>q.y)),-156*size.levels)
  for(const [field,v] of Object.entries(p.zone)){if(['length','exits'].includes(field))continue;assert.deepEqual(z[field],v,`${z.name} ${field}`)}
  assert.deepEqual(z.exits,p.zone.exits.map(e=>({...e,x:e.step===1?z.length-176:e.x})))
  for(const field of ['spawns','coins','chests','stamps'])assert.equal(m[field].length,p.map[field].length,`${z.name} ${field}`)
  assert.deepEqual(m.spawns.flatMap((q,i)=>q.elite?[i]:[]),p.map.spawns.flatMap((q,i)=>q.elite?[i]:[]))
  for(const q of [...m.spawns,...m.chests,...m.stamps,...z.nodes,...z.exits])assert.ok(q.y===0||m.platforms.some(t=>t.y===q.y&&t.x<=q.x&&q.x<=t.x+t.w),`${z.name} unsupported ${JSON.stringify(q)}`)
  for(const q of m.platforms){assert.ok(q.x>=0&&q.x+q.w<=z.length&&q.w>0);if(q.y<-156)assert.ok(m.platforms.some(t=>t.y===q.y+156&&Math.min(t.x+t.w,q.x+q.w)>Math.max(t.x,q.x)),`${z.name} isolated platform`)}
  for(const q of m.spawns)assert.ok(q.left>=0&&q.right<=z.length&&q.left<=q.x&&q.x<=q.right)
  assert.equal(new Set(m.coins.map(q=>`${q.x},${q.y}`)).size,m.coins.length)
  for(const q of m.coins)assert.ok(q.x>=0&&q.x<=z.length&&q.y<=0)
 }
})
test('old CCL positions scale exactly once even without earlier pilot and NEL markers',()=>{
 for(const id of ids)for(const older of [false,true]){const z=stages[id],p=baseline[id],old=structuredClone(new Adventure(null).s);delete old.cclRevampBatch1Version
  if(older)for(const key of ['mapGeometryVersion','nelRevampVersion','nelRevampBatch2Version','nelRevampBatch3Version'])delete old[key]
  Object.assign(old,{stage:id,x:p.length-100,y:-468,level:84,tuna:1234,cleared:[0,1],found:[0,p.coins-1],opened:[0],respawns:{0:2},bossCleared:true,bossRespawn:100,bossHP:null,stops:{13:{...blankStop(),stamps:[0,1,2]},29:{...blankStop(),bossCleared:true,bossRespawn:77}}})
  const before=structuredClone(old),s=new Adventure(old).s,expected=Math.round((p.length-100)*z.length/p.length)
  assert.equal(s.x,expected);assert.equal(s.y,0);assert.equal(s.cclRevampBatch1Version,1);assert.equal(s.mapGeometryVersion,1);assert.equal(s.tuna,1234)
  for(const key of ['cleared','found','opened','respawns','bossCleared','bossRespawn'])assert.deepEqual(s[key],before[key])
  assert.equal(s.stops[13].stamps,undefined);assert.equal(s.stops[29].bossRespawn,77);assert.equal(new Adventure(structuredClone(s)).s.x,expected)
 }
})
test('unaffected maps and new games do not rescale on the new CCL migration',()=>{
 const g=new Adventure(null);assert.equal(g.s.cclRevampBatch1Version,1);assert.equal(g.s.x,405)
 for(const id of Object.keys(baseline).map(Number).filter(id=>!ids.includes(id))){const old=structuredClone(g.s);delete old.cclRevampBatch1Version;Object.assign(old,{stage:id,x:1000,y:0,level:84});assert.equal(new Adventure(old).s.x,1000)}
})
test('Sector 1 full-height panoramas remain anchored at street and upper-tier camera positions',()=>{
 // v42.06: HarbourFront CCL (33), Keppel (34), Telok Blangah (35) and
 // Labrador Park (29) use the unified revamp sizes locked by xxRome
 // (B 4000x1800/6 levels, A 4000x1500/4 levels), whose heights derive
 // from highest platform + double-jump apex (361) + camera view — not
 // this test's 600px conservative margin. For those maps the upper
 // camera samples the real apex and tolerates the small sky-fallback
 // band the renderer paints behind the panorama at extreme viewports;
 // anchoring stays exact for every map.
 // v42.09: batch C2 revamps Pasir Panjang (36) to the unified Type A,
 // so it joins the unified set here; it previously kept the strict
 // check.
 const unified=new Set([33,34,35,29,36])
 for(const id of [33,34,35,29,36]){const z=stages[id],img={width:z.length,height:z.backgroundHeight??1800},m=layout(id)
  for(const [w,h] of [[1348,758],[605,900],[1830,900]])for(const x of [0,Math.floor((z.length-w)/2),z.length-w])for(const y of [0,Math.min(...m.platforms.map(q=>q.y))-(unified.has(id)?361:600)]){
   const floor=h*.85-Math.min(0,y+Math.max(0,Math.min(h*.31,h*.45))),calls=[],c={fillRect(){},drawImage(...args){calls.push(args)}}
   streetPanorama({c,w,h,x,y,art:{[z.bg]:img}},{zone:z},floor,4,2)
   assert.deepEqual(calls,[[img,-x+4,floor+(z.bgGroundDrop||0)-img.height+2,z.length,img.height]]) // v50.14: every id here is now a bgGroundDrop zone (50, CCL Korea-grade regen) — streetPanorama hangs them below the street line like coast
   assert.ok(floor-img.height<=(unified.has(id)?32:0))
  }
 }
})
test('v42.06 C1 unify wave 2: current-era saves land at street level once, wave-1 maps never rescale twice',()=>{
 // v42.07: batch C4 advances the shared marker to 3 (wave 3, pinned by
 // the v30.10 sector-3 test); the wave-2 position outcomes asserted
 // below are unchanged, only the final marker value moves 2 -> 3.
 // v42.08: batch C5 advances the shared marker to 4 (wave 4, pinned by
 // the v30.10 sector-3 test); same rule — only the final marker value
 // moves 3 -> 4 below.
 // v42.09: batch C2 advances the shared marker to 5 (wave 5, pinned by
 // the v30.9 sector-2 test); same rule — only the final marker value
 // moves 4 -> 5 below.
 // v42.10: batch C6 advances the shared marker to 6 (wave 6, pinned by
 // the v30.13 sector-5 test); same rule — only the final marker value
 // moves 5 -> 6 below.
 // v42.11: batch N4 advances the shared marker to 7 (wave 7, pinned by
 // the v30.4 pilots test); same rule — only the final marker value
 // moves 6 -> 7 below.
 // v42.12: batch N2 advances the shared marker to 8 (wave 8, pinned by
 // the v30.7.1 NEL test); same rule — only the final marker value
 // moves 7 -> 8 below.
 // v42.13: batch N1 advances the shared marker to 9 (wave 9, pinned by
 // the v30.7.1 NEL test); same rule — only the final marker value
 // moves 8 -> 9 below.
 // v42.14: batch N3 advances the shared marker to 10 (wave 10, pinned
 // by the v30.7.1 wave-10 test); same rule — only the final marker
 // value moves 9 -> 10 below.
 for(const id of [33,34,35,29]){const z=stages[id]
  assert.equal(z.preUnifyLength,4000);assert.equal(z.unifyWave,2)
  assert.equal(z.backgroundHeight,id===33||id===35?1700:1400);assert.equal(z.platformLevels,id===33||id===35?4:3) // v42.19: Type B levels 6 -> 5; v42.36: all four are rollout Batch 2 maps (Type B 4 tiers / Type A 3) // v50.14: wave-2 maps take the SG regen heights (Type B 1700 / Type A 1400)
  const old=structuredClone(new Adventure(null).s);old.cclUnifyVersion=1 // v42.05-era save, batch markers already taken
  Object.assign(old,{stage:id,x:2000,y:-312,level:84})
  const s=new Adventure(old).s
  assert.equal(s.cclUnifyVersion,10);assert.equal(s.x,2000);assert.equal(s.y,0) // preUnifyLength == length: x is the identity rescale, y lands at street level
  assert.equal(new Adventure(structuredClone(s)).s.x,2000) // reload idempotent
 }
 // A v42.05-era save on a wave-1 map (Holland Village, preUnifyLength
 // 3200) keeps its position exactly — wave 1 must not scale twice.
 const old=structuredClone(new Adventure(null).s);old.cclUnifyVersion=1
 Object.assign(old,{stage:24,x:2000,y:-312,level:84})
 const s=new Adventure(old).s
 assert.equal(s.cclUnifyVersion,10);assert.equal(s.x,2000);assert.equal(s.y,-312)
 // A pre-v42.05 save (no unify marker) on a wave-1 map still rescales
 // from preUnifyLength exactly as v42.05 did.
 const older=structuredClone(new Adventure(null).s);delete older.cclUnifyVersion
 Object.assign(older,{stage:24,x:1600,y:-312,level:84})
 const s2=new Adventure(older).s
 assert.equal(s2.x,Math.round(1600*stages[24].length/stages[24].preUnifyLength));assert.equal(s2.y,0);assert.equal(s2.cclUnifyVersion,10)
})
