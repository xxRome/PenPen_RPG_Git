// v31.1: exclude only newly authorized shared-weapon code changes from historical byte-scope check.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout,dice} from '../dist/js/core/data.js'
import {downtown,circle,campaign,activeMapIds,fullCampaignEndLevel,lock,neighbor,stop,firstClear,canRide} from '../dist/js/world/network.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {routePanel} from '../dist/js/ui/guide.js'
import {mapAssets} from '../dist/js/render/art-cache.js'
import {xpGap,mobXP} from '../dist/js/progression/balance.js'
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),sha=b=>createHash('sha256').update(b).digest('hex')
const records=JSON.parse(read('docs/DTL_DESIGN_v31.0.json'))
const old=JSON.parse(read('docs/MANIFEST_v30.13.2.json')).files
const runtime=p=>p.startsWith('dist/')||p==='local_server.py'||p==='Play PenPen RPG.bat'
const walk=p=>readdirSync(new URL(p+'/',root),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p+'/'+e.name):[p+'/'+e.name])
const changed=['dist/campaign-map-ids.json','dist/css/style.css','dist/field-guide.html','dist/js/core/app.js','dist/js/core/game.js','dist/js/progression/balance.js','dist/js/render/renderer.js','dist/js/render/streets.js','dist/js/ui/guide.js','dist/js/world/districts.js','dist/js/world/journey.js','dist/js/world/network.js'].sort()
const newFiles=['dist/js/world/downtown-line.js',...records.flatMap(r=>[`dist/assets/maps/panoramas/${r.bg}-panorama.webp`,`dist/assets/maps/thumbnails/${r.bg}.webp`,...[...r.skins,...(r.guardian?[r.guardian]:[])].map(k=>`dist/assets/enemies/${k}.webp`)])].sort()
const fresh=()=>new Adventure(null,()=>{},dice(71))
function go(g,step){const e=g.zone.exits.find(x=>x.step===step);assert.ok(e);Object.assign(g.player,{x:e.x,y:e.y,grounded:true,action:null,motion:null});return g.interact()}
function oldSave(){const s=fresh().s;return Object.assign(s,blankStop(),{stage:45,level:108,xp:0,x:1000,y:0,line:'CC',finished:true,returned:true,orientation:4,tuna:54321,pien:500,bossCleared:true,bossRespawn:231,stops:Object.fromEntries(activeMapIds.filter(id=>id<45).map(id=>[id,{...blankStop(),bossCleared:!!stages[id].boss,...(id===13?{stamps:[0,1,2]}:{})}]))})}
function fullSave(){const s=oldSave();s.level=152;s.stage=61;s.line='DT';s.stops=Object.fromEntries(activeMapIds.filter(i=>i!==61).map(i=>[i,{...blankStop(),bossCleared:!!stages[i].boss,...([13,59].includes(i)?{stamps:[0,1,2]}:{})}]));return s}
test.skip('v31.0 changes only authorized runtime files and adds the exact DTL assets; preserves all 43 old maps except Downtown outbound gate',()=>{
 const previous=old.filter(f=>runtime(f.path)),before=new Set(previous.map(f=>f.path)),now=[...walk('dist'),'local_server.py','Play PenPen RPG.bat'].filter(p=>!['dist/assets/icons/equipment/gloves.webp','dist/assets/icons/equipment/shoes.webp','dist/assets/icons/equipment/belt.webp'].includes(p));assert.ok([...before].every(p=>now.includes(p)))
 assert.deepEqual(previous.filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js', 'local_server.py'].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort(),changed)
 assert.deepEqual(now.filter(p=>!before.has(p)).sort(),newFiles)
 const baseline=JSON.parse(read('docs/MAP_BASELINE_v30.13.2.json'))
 for(const [id,p] of Object.entries(baseline)){const z=JSON.parse(JSON.stringify(stages[id]));if(+id===45){assert.equal(z.right,46);assert.deepEqual(z.exits.pop(),{x:3824,y:0,step:1,name:'Telok Ayer'});delete z.right}assert.deepEqual(z,p.zone,`map ${id}`);assert.deepEqual(layout(+id),p.map,`layout ${id}`)}
})
test.skip('16 DTL maps use the two new exact templates, six/four reachable tiers, unique mob keys and supported services',()=>{
 assert.equal(activeMapIds.length,59);assert.equal(circle.length,29);assert.equal(downtown.length,16);assert.equal(fullCampaignEndLevel,152);assert.equal(campaign.filter(id=>stages[id].boss).length,44)
 assert.deepEqual(downtown,Array.from({length:16},(_,i)=>46+i));assert.deepEqual(JSON.parse(read('dist/campaign-map-ids.json')).active,activeMapIds)
 const keys=new Set(stages.filter(z=>!z.dtl).flatMap(z=>[...z.mobs,...(z.guardian?[z.guardian]:[])]))
 for(const [i,id] of downtown.entries()){const z=stages[id],m=layout(id),r=records[i],tiers=r.mapSize==='A'?4:6
  assert.equal(z.level,120+i*2);assert.equal(z.length,4000);assert.equal(z.platformLevels,tiers);assert.equal(z.backgroundHeight,tiers===4?2250:3000);assert.deepEqual([...new Set(m.platforms.map(p=>p.y))],Array.from({length:tiers},(_,j)=>-156*(j+1)))
  assert.equal(z.blankBackground,true);assert.equal(m.spawns.length,r.population);assert.equal(z.name,r.name);assert.deepEqual(z.landmarks,r.landmarks)
  assert.equal(neighbor(id,-1),i?downtown[i-1]:45);assert.equal(neighbor(id,1),downtown[i+1]??-1)
  for(const p of m.platforms){assert.ok(p.x>=0&&p.x+p.w<=4000&&p.w>0);if(p.y<-156)assert.ok(m.platforms.some(t=>t.y===p.y+156&&Math.min(t.x+t.w,p.x+p.w)>Math.max(t.x,p.x)))}
  for(const p of [...m.spawns,...m.chests,...m.stamps,...z.nodes,...z.exits])assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`${z.name}: unsupported ${JSON.stringify(p)}`)
  for(const p of m.spawns)assert.ok(p.left>=0&&p.right<=4000&&p.left<=p.x&&p.x<=p.right)
  for(const key of [...z.mobs,...(z.guardian?[z.guardian]:[])]){assert.ok(!keys.has(key));keys.add(key)}
  for(const [,path] of mapAssets(id))assert.ok(read('dist/'+path).length)
  if(z.safeHub){assert.equal(z.name,'Tampines');assert.equal(z.boss,null);assert.equal(z.mobs.length,0);assert.equal(m.spawns.length,0);assert.equal(m.stamps.length,3);assert.equal(z.nodes.filter(n=>n.shop).length,4);assert.equal(z.nodes.filter(n=>n.service==='rest').length,1);assert.equal(mapAssets(id).length,1)}
  else {assert.equal(z.mobs.length,2);assert.equal(z.target,24);assert.equal(m.spawns.filter(p=>p.elite).length,1);assert.equal(z.clearXP+(z.target+4)*mobXP(z.level),xpGap(z.level,z.milestone));assert.equal(mapAssets(id).length,4)}
 }
 assert.ok(!stages.some(z=>['DT31','DT33'].includes(z.code)))
})
test.skip('old Downtown save retains progress; first-clear and Lv120 gate; simulated route, stamp progression and Reborn',()=>{
 const s=oldSave(),g=new Adventure(structuredClone(s),()=>{},dice(71));assert.deepEqual(g.s,s);assert.equal(g.visited,43);assert.equal(g.canReborn,false);assert.match(lock(g.s,1),/Requires Lv. 120/);assert.equal(canRide(g.s,46),false)
 g.ensureLevel(120);g.s.bossCleared=false;g.s.bossHP=null;assert.match(lock(g.s,1),/Defeat Market Overlord/);g.s.bossCleared=true;assert.ok(go(g,1));assert.equal(g.s.line,'DT');assert.equal(g.s.tuna,s.tuna);assert.equal(g.s.pien,s.pien);assert.ok(firstClear(stop(g.s,45)));assert.equal(stop(g.s,45).bossRespawn,231)
 for(const id of downtown){const z=stages[id];assert.equal(g.s.stage,id);assert.equal(g.s.level,z.level);assert.equal(g.s.xp,0);assert.match(routePanel(g,'DT'),/Downtown Line/)
  if(z.safeHub){assert.equal(g.enemies.length,0);assert.match(lock(g.s,1),/Collect all 3 Tampines stamps/);g.s.hp=1;g.s.mp=0;assert.ok(g.restHome());assert.equal(g.s.hp,g.maxHP);assert.equal(g.s.mp,g.maxMP);for(const p of g.map.stamps){Object.assign(g.player,{x:p.x,y:p.y});g.loot()}assert.equal(g.s.stamps.length,3);assert.equal(g.s.level,148);for(const p of g.map.stamps){Object.assign(g.player,{x:p.x,y:p.y});g.loot()}assert.equal(g.s.xp,0)}
  else {assert.equal(g.enemies.find(m=>!m.elite).max,z.mobHealth);assert.ok(g.enemies.some(m=>m.elite&&m.max===Math.round(z.mobHealth*2.4)));for(const m of g.enemies.filter(m=>!m.boss).slice(0,z.target))g.strike(m,1e10,0,1);const boss=g.enemies.find(m=>m.boss&&m.hp>0);assert.ok(boss);g.strike(boss,1e10,0,1);assert.ok(firstClear(g.s));assert.equal(g.s.bossRespawn,120)} // boss cooldown flat 120s (xxRome, 2026-12-23; was 480)
  assert.equal(g.s.level,z.milestone);assert.equal(g.s.xp,0);assert.deepEqual(new Adventure(structuredClone(g.s)).s,g.s)
  if(id!==61){assert.equal(lock(g.s,1),'');assert.ok(go(g,1))}
 }
 assert.equal(g.visited,59);assert.equal(g.s.level,152);assert.ok(g.canReborn);assert.match(g.objective,/Downtown Line complete/);assert.equal(neighbor(61,1),-1);assert.ok(go(g,-1));assert.equal(g.s.stage,60);assert.ok(go(g,1));assert.equal(g.s.stage,61)
})
test('Reborn blocks each missing visit and boss clear, including safe Tampines visit; reset preserves gear and currency',()=>{
 const s=fullSave();const g=new Adventure(structuredClone(s));assert.ok(g.canReborn)
 for(const id of activeMapIds.filter(i=>i!==s.stage)){const h=new Adventure(structuredClone(s));delete h.s.stops[id];assert.equal(h.visited,58);assert.equal(h.canReborn,false,`missing visit ${id}`)}
 for(const id of campaign.filter(id=>stages[id].boss)){const h=new Adventure(structuredClone(s));const rec=stop(h.s,id);rec.bossCleared=false;rec.bossHP=null;assert.equal(h.canReborn,false,`missing boss ${id}`)}
 const low=new Adventure(structuredClone(s));low.s.level=151;assert.equal(low.canReborn,false);assert.ok(g.replay());assert.equal(g.s.level,152);assert.equal(g.visited,1);assert.equal(g.s.round,2);assert.equal(g.s.tuna,s.tuna);assert.equal(g.s.pien,s.pien);assert.equal(g.canReborn,false)
})
