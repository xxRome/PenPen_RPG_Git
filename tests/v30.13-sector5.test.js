// v31.1: exclude only newly authorized shared-weapon code changes from historical byte-scope check.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout,dice} from '../dist/js/core/data.js'
import {circle,activeMapIds,route,last,lock,canRide,stop,firstClear,sectorComplete,mapSizes,neighbor} from '../dist/js/world/network.js'
import {activeSector,nextSector,campaignEndLevel,retiredCircleIds} from '../dist/js/world/circle.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {mapAssets} from '../dist/js/render/art-cache.js'
import {xpGap,mobXP} from '../dist/js/progression/balance.js'
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),sha=b=>createHash('sha256').update(b).digest('hex')
const ids=[42,43,44,31,32,45],types=['C','A','C','C','C','C'],heights=[656,492,656,656,656,624]
const records=JSON.parse(read('docs/SECTOR5_DESIGN_v30.13.json')).maps
const baseline=JSON.parse(read('docs/MAP_BASELINE_v30.12.1.json'))
const walk=p=>readdirSync(new URL(p+'/',root),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p+'/'+e.name):[p+'/'+e.name])
const runtime=p=>p.startsWith('dist/')||p==='local_server.py'||p==='Play PenPen RPG.bat'
const fresh=()=>new Adventure(null,()=>{},dice(71))
function go(g,step){const e=g.zone.exits.find(x=>x.step===step);assert.ok(e);Object.assign(g.player,{x:e.x,y:e.y,grounded:true,action:null,motion:null});return g.interact()}
function completeSave(id=45){const s=fresh().s;return Object.assign(s,blankStop(),{stage:id,level:108,xp:0,x:1000,y:0,line:'CC',finished:true,returned:true,orientation:4,tuna:54321,pien:500,bossCleared:true,stops:Object.fromEntries(activeMapIds.filter(i=>i!==id&&i<=45).map(i=>[i,{...blankStop(),bossCleared:!!stages[i].boss,...{}}]))})}
test.skip('Sector 5 exact authorized runtime scope; preserve every old map except Bras Basah outbound portal',()=>{
 const old=JSON.parse(read('docs/MANIFEST_v30.12.1.json')).files.filter(f=>runtime(f.path)); const before=new Set(old.map(f=>f.path));const now=[...walk('dist'),'local_server.py','Play PenPen RPG.bat'].filter(p=>!['dist/assets/icons/equipment/gloves.webp','dist/assets/icons/equipment/shoes.webp','dist/assets/icons/equipment/belt.webp'].includes(p)).filter(p=>!["dist/js/world/downtown-line.js", "dist/assets/maps/panoramas/telok-ayer-panorama.webp", "dist/assets/maps/thumbnails/telok-ayer.webp", "dist/assets/enemies/telok-ayer-dtl-1.webp", "dist/assets/enemies/telok-ayer-dtl-2.webp", "dist/assets/enemies/telok-ayer-dtl-boss.webp", "dist/assets/maps/panoramas/chinatown-dtl-panorama.webp", "dist/assets/maps/thumbnails/chinatown-dtl.webp", "dist/assets/enemies/chinatown-dtl-dtl-1.webp", "dist/assets/enemies/chinatown-dtl-dtl-2.webp", "dist/assets/enemies/chinatown-dtl-dtl-boss.webp", "dist/assets/maps/panoramas/fort-canning-panorama.webp", "dist/assets/maps/thumbnails/fort-canning.webp", "dist/assets/enemies/fort-canning-dtl-1.webp", "dist/assets/enemies/fort-canning-dtl-2.webp", "dist/assets/enemies/fort-canning-dtl-boss.webp", "dist/assets/maps/panoramas/bencoolen-panorama.webp", "dist/assets/maps/thumbnails/bencoolen.webp", "dist/assets/enemies/bencoolen-dtl-1.webp", "dist/assets/enemies/bencoolen-dtl-2.webp", "dist/assets/enemies/bencoolen-dtl-boss.webp", "dist/assets/maps/panoramas/jalan-besar-panorama.webp", "dist/assets/maps/thumbnails/jalan-besar.webp", "dist/assets/enemies/jalan-besar-dtl-1.webp", "dist/assets/enemies/jalan-besar-dtl-2.webp", "dist/assets/enemies/jalan-besar-dtl-boss.webp", "dist/assets/maps/panoramas/bendemeer-panorama.webp", "dist/assets/maps/thumbnails/bendemeer.webp", "dist/assets/enemies/bendemeer-dtl-1.webp", "dist/assets/enemies/bendemeer-dtl-2.webp", "dist/assets/enemies/bendemeer-dtl-boss.webp", "dist/assets/maps/panoramas/geylang-bahru-panorama.webp", "dist/assets/maps/thumbnails/geylang-bahru.webp", "dist/assets/enemies/geylang-bahru-dtl-1.webp", "dist/assets/enemies/geylang-bahru-dtl-2.webp", "dist/assets/enemies/geylang-bahru-dtl-boss.webp", "dist/assets/maps/panoramas/mattar-panorama.webp", "dist/assets/maps/thumbnails/mattar.webp", "dist/assets/enemies/mattar-dtl-1.webp", "dist/assets/enemies/mattar-dtl-2.webp", "dist/assets/enemies/mattar-dtl-boss.webp", "dist/assets/maps/panoramas/macpherson-dtl-panorama.webp", "dist/assets/maps/thumbnails/macpherson-dtl.webp", "dist/assets/enemies/macpherson-dtl-dtl-1.webp", "dist/assets/enemies/macpherson-dtl-dtl-2.webp", "dist/assets/enemies/macpherson-dtl-dtl-boss.webp", "dist/assets/maps/panoramas/ubi-panorama.webp", "dist/assets/maps/thumbnails/ubi.webp", "dist/assets/enemies/ubi-dtl-1.webp", "dist/assets/enemies/ubi-dtl-2.webp", "dist/assets/enemies/ubi-dtl-boss.webp", "dist/assets/maps/panoramas/kaki-bukit-panorama.webp", "dist/assets/maps/thumbnails/kaki-bukit.webp", "dist/assets/enemies/kaki-bukit-dtl-1.webp", "dist/assets/enemies/kaki-bukit-dtl-2.webp", "dist/assets/enemies/kaki-bukit-dtl-boss.webp", "dist/assets/maps/panoramas/bedok-north-panorama.webp", "dist/assets/maps/thumbnails/bedok-north.webp", "dist/assets/enemies/bedok-north-dtl-1.webp", "dist/assets/enemies/bedok-north-dtl-2.webp", "dist/assets/enemies/bedok-north-dtl-boss.webp", "dist/assets/maps/panoramas/bedok-reservoir-panorama.webp", "dist/assets/maps/thumbnails/bedok-reservoir.webp", "dist/assets/enemies/bedok-reservoir-dtl-1.webp", "dist/assets/enemies/bedok-reservoir-dtl-2.webp", "dist/assets/enemies/bedok-reservoir-dtl-boss.webp", "dist/assets/maps/panoramas/tampines-panorama.webp", "dist/assets/maps/thumbnails/tampines.webp", "dist/assets/maps/panoramas/upper-changi-panorama.webp", "dist/assets/maps/thumbnails/upper-changi.webp", "dist/assets/enemies/upper-changi-dtl-1.webp", "dist/assets/enemies/upper-changi-dtl-2.webp", "dist/assets/enemies/upper-changi-dtl-boss.webp", "dist/assets/maps/panoramas/expo-panorama.webp", "dist/assets/maps/thumbnails/expo.webp", "dist/assets/enemies/expo-dtl-1.webp", "dist/assets/enemies/expo-dtl-2.webp", "dist/assets/enemies/expo-dtl-boss.webp"].includes(p))
 assert.deepEqual(old.filter(f=>!["dist/css/style.css", "dist/js/core/app.js", "dist/js/core/game.js", "dist/js/progression/balance.js", "dist/js/ui/guide.js", "dist/js/world/districts.js", "dist/js/world/journey.js", "dist/js/world/network.js"].includes(f.path)).filter(f=>!["dist/js/render/renderer.js","dist/js/render/streets.js"].includes(f.path)).filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js', 'local_server.py'].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort(),['dist/campaign-map-ids.json','dist/field-guide.html','dist/js/world/circle.js'].sort())
 const expected=records.flatMap(r=>[`dist/assets/maps/panoramas/${r.bg}-panorama.webp`,`dist/assets/maps/thumbnails/${r.bg}.webp`,...[...r.skins,r.guardian].map(k=>`dist/assets/enemies/${k}.webp`)]).sort();assert.deepEqual(now.filter(p=>!before.has(p)).sort(),expected);assert.ok([...before].every(p=>now.includes(p)))
 for(const [id,p] of Object.entries(baseline)){const z=JSON.parse(JSON.stringify(stages[id]));if(+id===14){assert.equal(z.right,42);assert.deepEqual(z.exits.pop(),{x:z.length-176,y:0,step:1,name:'Dhoby Ghaut CCL'});delete z.right}assert.deepEqual(z,p.zone,`map ${id}`);assert.deepEqual(layout(+id),p.map,`layout ${id}`)}
})
test.skip('Sector 5 exact dimensions, roster, reachable tiers, unique asset keys and protected shops',()=>{
 assert.deepEqual(circle.slice(-6),ids);assert.equal(activeMapIds.length,59);assert.equal(circle.length,29);assert.equal(activeSector,5);assert.equal(nextSector,undefined);assert.equal(campaignEndLevel,108)
 assert.deepEqual(JSON.parse(read('dist/campaign-map-ids.json')).active,activeMapIds);for(const id of retiredCircleIds)assert.equal(stages[id],undefined)
 const oldKeys=new Set(circle.slice(0,-6).flatMap(id=>[...stages[id].mobs,stages[id].guardian]))
 for(const [i,id] of ids.entries()){const z=stages[id],m=layout(id),r=records[i],size=mapSizes[types[i]],spacing=z.town?164:156
  assert.equal(z.level,96+2*i);assert.equal(z.mapSize,types[i]);assert.equal(z.length,4000);assert.equal(z.backgroundHeight,size.height);assert.equal(z.previousLength,undefined);assert.equal(z.platformLevels,size.levels);assert.equal(Math.min(...m.platforms.map(p=>p.y)),-heights[i]);assert.equal(new Set(m.platforms.map(p=>p.y)).size,size.levels);assert.equal(m.spawns.length,r.population);assert.ok(m.spawns.some(p=>p.elite));assert.deepEqual(z.landmarks,r.landmarks);assert.deepEqual(z.species,r.species);assert.equal(z.boss,r.boss);assert.equal(z.target,24);assert.equal(z.clearXP+(24+4)*mobXP(z.level),xpGap(z.level,z.milestone))
  for(const p of [...m.spawns,...m.chests,...m.stamps,...z.nodes,...z.exits])assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`${z.name}: unsupported ${JSON.stringify(p)}`)
  for(const p of m.platforms){assert.ok(p.x>=0&&p.x+p.w<=z.length&&p.w>0);if(p.y<-spacing)assert.ok(m.platforms.some(t=>t.y===p.y+spacing&&Math.min(t.x+t.w,p.x+p.w)>Math.max(t.x,p.x)))}
  for(const p of m.spawns)assert.ok(p.left>=0&&p.right<=z.length&&p.left<=p.x&&p.x<=p.right)
  for(const k of [...z.mobs,z.guardian]){assert.ok(!oldKeys.has(k));oldKeys.add(k)}assert.equal(mapAssets(id).length,4);for(const [,path] of mapAssets(id))assert.ok(read('dist/'+path).length>0)
  if(z.town){assert.equal(z.nodes.filter(n=>n.shop).length,4);assert.ok(m.spawns.every(p=>p.y<0))}
 }
})
test('v30.12.1 Bras Basah save continues to Dhoby Ghaut without resetting progress, and cannot Reborn early',()=>{
 const s=completeSave(14);s.level=96;for(const id of ids)delete s.stops[id];s.bossRespawn=231
 // Boss cooldown is now a flat 120s max (xxRome, 2026-12-23; was 480/300):
 // restore clamps a stored timer above the cap down to bossDelay, so this
 // legacy 231s timer loads as 120 and is otherwise preserved exactly.
 const g=new Adventure(structuredClone(s),()=>{},dice(71));assert.deepEqual(g.s,{...s,bossRespawn:120});assert.equal('canReborn' in g,false);assert.equal(g.visited,37);assert.equal(neighbor(14,1),42);assert.equal(lock(g.s,1),'');assert.equal(canRide(g.s,42),false) // v43.00: canReborn no longer exists at all (Reborn scrapped) — the 'cannot Reborn early' pin is now an absence pin
 g.s.bossCleared=false;g.s.bossHP=null;assert.match(lock(g.s,1),/Defeat CHIJMES Wedding Crasher/);g.s.bossCleared=true;g.s.level=95;assert.match(lock(g.s,1),/Requires Lv. 96/);g.s.level=96 // v43.10: CCL mob redo (xxRome) — Bras Basah boss renamed
 assert.ok(go(g,1));assert.equal(g.s.stage,42);assert.equal(g.s.tuna,s.tuna);assert.equal(g.s.pien,s.pien);assert.ok(firstClear(stop(g.s,14)));assert.equal(stop(g.s,14).bossRespawn,120);assert.equal(g.s.bossCleared,false)
})
test('Reborn at former endpoint is blocked, even with every former map and boss cleared',()=>{
 // v40.00: completeSave's id<=45 fixture now spans 41 active maps (City
 // Hall 43 / Raffles Place 44 removed; Downtown 45 still counts).
 // v43.00: Reborn is scrapped entirely — blocked everywhere, forever:
 // the entry points no longer exist.
 const g=new Adventure(completeSave());assert.equal(g.visited,41);assert.equal('canReborn' in g,false);assert.equal(typeof g.replay,'undefined')
})
test('reactivated legacy Marina Bay and Bayfront IDs do not grant new campaign visits',()=>{
 for(const id of [31,32]){const s=completeSave(14);delete s.campaignVersion;s.stage=id;s.bossCleared=true;const g=new Adventure(s);assert.equal(g.s.stage,last);assert.ok(g.s.legacyCcl.records[id]);assert.equal(stop(g.s,id),undefined);assert.equal(canRide(g.s,id),false);assert.equal('canReborn' in g,false)}
})
test('v42.10 C6 unify wave 6: current-era saves rescale once from preUnifyLength, earlier waves never rescale again',()=>{
 // v42.11: batch N4 advances the shared marker to 7 (wave 7, pinned by
 // the v30.4 pilots test); the wave-6 position outcomes asserted here
 // are unchanged, only the final marker value moves 6 -> 7.
 // v42.12: batch N2 advances the shared marker to 8 (wave 8, pinned by
 // the v30.7.1 NEL test); the wave-6 position outcomes asserted here
 // are unchanged, only the final marker value moves 7 -> 8.
 // v42.13: batch N1 advances the shared marker to 9 (wave 9, pinned by
 // the v30.7.1 NEL test); same rule — only the final marker value
 // moves 8 -> 9.
 // v42.14: batch N3 advances the shared marker to 10 (wave 10, pinned
 // by the v30.7.1 wave-10 test); same rule — only the final marker
 // value moves 9 -> 10.
 for(const id of [16,15,14,42,31,32]){const z=stages[id]
  assert.equal(z.unifyWave,6);assert.equal(z.length,4000)
  assert.equal(z.preUnifyLength,id===14?3200:4000)
  assert.equal(z.backgroundHeight,id===15||id===14?1400:1700);assert.equal(z.platformLevels,id===15||id===14?3:id===32?1:4) // v50.14: wave-6 maps take the SG regen heights (Type A 1400 / Type B 1700) // v42.19: Type B levels 6 -> 5; v42.33: Esplanade (15) and Bayfront (32) join the platform-layout pilot at 3 tiers / 1 tier; v42.36: Bras Basah (14) joins rollout Batch 2 at 3 tiers, Promenade/Marina Bay/Dhoby Ghaut CCL (16/31/42) at 4
 }
 // A v42.09-era save (marker 5) on Bras Basah sits in legacy 3200
 // coordinates: it rescales once to the unified 4000 and lands at
 // street level; reload is idempotent. Bras Basah is an ex-sector
 // record with no cclRevampBatch marker — the batch condition is
 // waived, as for Labrador Park in wave 2.
 const old=structuredClone(new Adventure(null).s);old.cclUnifyVersion=5
 Object.assign(old,{stage:14,x:1600,y:-312,level:96})
 const s=new Adventure(old).s
 assert.equal(s.cclUnifyVersion,10);assert.equal(s.x,2000);assert.equal(s.y,0)
 assert.equal(new Adventure(structuredClone(s)).s.x,2000)
 // The other five keep length 4000: the rescale is the identity and
 // only the street-level landing applies.
 for(const id of [16,15,42,31,32]){const o=structuredClone(new Adventure(null).s);o.cclUnifyVersion=5
  Object.assign(o,{stage:id,x:2000,y:-312,level:100})
  const r=new Adventure(o).s
  assert.equal(r.cclUnifyVersion,10);assert.equal(r.x,2000);assert.equal(r.y,0)}
 // A v42.09-era save on a wave-5 map (Kent Ridge, 27) and a wave-4
 // map (Mountbatten, 40) keeps its position exactly — earlier waves
 // must not scale again when the marker advances to 6.
 for(const id of [27,40]){const o=structuredClone(new Adventure(null).s);o.cclUnifyVersion=5
  Object.assign(o,{stage:id,x:2000,y:-312,level:84})
  const r=new Adventure(o).s
  assert.equal(r.cclUnifyVersion,10);assert.equal(r.x,2000);assert.equal(r.y,-312)}
 // A pre-v42.05 save (no unify marker) on Bayfront still rescales
 // from preUnifyLength on its first unified load (identity at length
 // 4000, street-level landing).
 const older=structuredClone(new Adventure(null).s);delete older.cclUnifyVersion
 Object.assign(older,{stage:32,x:1600,y:-312,level:104})
 const s2=new Adventure(older).s
 assert.equal(s2.x,Math.round(1600*stages[32].length/stages[32].preUnifyLength));assert.equal(s2.y,0);assert.equal(s2.cclUnifyVersion,10)
 // Bayfront stays the mob-free hub after unification: no spawns, no
 // boss or guardian, no quota — only its art and size changed. Its
 // services (four shops and the Gardens by the Bay Conservatories
 // rest building — v42.29: dome image asset + renamed, was the
 // code-drawn Marina Bay Sands with mbs:true) and both DTL fork
 // portals are intact.
 const z=stages[32],m=layout(32)
 assert.equal(m.spawns.length,0);assert.equal(z.target,0);assert.equal(z.boss,undefined);assert.equal(z.guardian,null);assert.equal(z.hub,true)
 assert.equal(z.nodes.filter(n=>n.shop).length,4)
 assert.deepEqual(z.nodes.find(n=>n.service==='rest'),{service:'rest',name:'Gardens by the Bay Conservatories',x:1250,y:0,dome:true})
 assert.deepEqual(z.exits.filter(e=>e.dest).map(e=>e.dest),[62,45])
})
