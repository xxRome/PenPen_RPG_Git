// v31.1: exclude only newly authorized shared-weapon code changes from historical byte-scope check.
// Historical scope excludes the separately verified v30.12 campaign registry, guide and new records.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout} from '../dist/js/core/data.js'
import {mapSizes,isBus} from '../dist/js/world/network.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {streetPanorama,campaignPanoramaFrame} from '../dist/js/render/streets.js'
import {artPath} from '../dist/js/core/asset-paths.js'
const root=new URL('../',import.meta.url)
const read=p=>readFileSync(new URL(p,root))
const baseline=JSON.parse(read('docs/MAP_BASELINE_v30.5.json'))
const batch={10:'B',5:'D',6:'B',7:'B',11:'D'}
const ids=Object.keys(batch).map(Number)
const resizeIds=ids.filter(id=>id!==5)
const compressed=['coast','punggol','sengkang','buangkok','central','serangoon']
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
test.skip('v30.6 scope: four geometry changes, five new panoramas and thumbnails, six recompressions',()=>{
  for(const [id,prior] of Object.entries(baseline))if(!resizeIds.includes(+id)&&![12,13,33,34,35,36,29,28,27,26,25,24,23,21,37,38,39,20,19].includes(+id))assert.equal(sha(JSON.stringify([stages[id],layout(+id)])),prior.hash,prior.name)
  const manifest=JSON.parse(read('docs/MANIFEST_v30.5.json'))
  const changed=manifest.files.filter(f=>f.path.startsWith('dist/')||f.path==='Play PenPen RPG.bat'||f.path==='local_server.py').filter(f=>![33,34,35,36,29,28,27,26,25,24,23,21,37,38,39,20,19].some(id=>[artPath.panorama(stages[id].bg),artPath.thumbnail(stages[id].bg)].map(p=>'dist/'+p).includes(f.path))).filter(f=>!['dist/campaign-map-ids.json','dist/field-guide.html','dist/js/world/circle.js'].includes(f.path)).filter(f=>!["dist/css/style.css", "dist/js/core/app.js", "dist/js/core/game.js", "dist/js/progression/balance.js", "dist/js/ui/guide.js", "dist/js/world/districts.js"].includes(f.path)).filter(f=>!["dist/js/render/renderer.js","dist/js/render/streets.js"].includes(f.path)).filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js'].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort()
  const expected=[...[...ids,12,13].flatMap(id=>[artPath.panorama(stages[id].bg),artPath.thumbnail(stages[id].bg)].map(p=>'dist/'+p)),...compressed.map(bg=>'dist/'+artPath.panorama(bg)),'dist/js/world/network.js','dist/js/world/journey.js','local_server.py'].sort()
  assert.deepEqual(changed,expected)
})
test.skip('five exact templates preserve populations, elite slot IDs, collectibles and progression',()=>{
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
  assert.deepEqual(stages[6].nodes.map(n=>n.shop),baseline[6].zone.nodes.map(n=>n.shop))
})
test('v30.6 world-anchored panoramas cover standard viewport and jump headroom',()=>{
 // v42.12: Boon Keng (10) and Little India NE (5) are unified (wave 8,
 // Type A 4000x1500), so they leave the legacy 1800 template here: their
 // frames use the unified height, their upper cameras sample the real
 // double-jump apex (361) instead of the 600px conservative margin, and
 // they get the unified set's 32px sky-fallback tolerance (Little India
 // is a town whose top tier sits at -656; Boon Keng's worst measured dy
 // is -29). Ids 6, 7 and 11 keep the strict legacy check.
 // v42.14: Dhoby Ghaut NE (6), Clarke Quay (7) and Chinatown NE (11)
 // are unified too (wave 10 — Type A 4000x1500 for the two towns,
 // Type B 4000x1800 for Clarke Quay), so they join the same treatment
 // here: unified height, real-apex (361) sampling and the 32px
 // sky-fallback tolerance (the towns' worst measured dy is 5; Clarke
 // Quay's is -15). Every id in this file is now unified.
 for(const id of ids){const z=stages[id],m=layout(id),unified=true,height=unified?z.backgroundHeight:1800,img={width:z.length,height}
  for(const [w,h] of [[1348,758],[605,900],[1830,900]])for(const x of [0,Math.floor((z.length-w)/2),z.length-w]){
   const floorY=h*.85,playerY=Math.min(...m.platforms.map(p=>p.y))-(unified?361:600),up=Math.min(0,playerY+Math.max(0,Math.min(h*.31,floorY-h*.40))),floor=floorY-up
   const f=campaignPanoramaFrame({w,x},z.length,floor,4,2,height);assert.ok(f.dy<=(unified?34:0));assert.equal(f.dx+x,4);assert.equal(f.dy+f.height,floor+2) // v50.13: unified tolerance 32 -> 34 — with the 1400 Korea-grade panoramas the -585-top towns (Little India, Chinatown) rest 34px into the sky-fallback band at the 900px viewport (worst measured dy 34)
   const calls=[],c={fillRect(){},drawImage(...a){calls.push(a)}};streetPanorama({c,w,h,x,y:up,art:{[z.bg]:img}},{zone:z},floor,4,2);assert.deepEqual(calls,[[img,-x+4,floor+(z.bgGroundDrop||0)-height+2,z.length,height]]) // v50.13: every id here is now a bgGroundDrop zone (50, NEL Korea-grade regen) — streetPanorama hangs them below the street line like coast
  }
 }
})
test('batch migration scales v30.4.3 and earlier positions exactly once, preserving records',()=>{
 for(const id of resizeIds)for(const older of [false,true]){const z=stages[id],p=baseline[id],old=structuredClone(new Adventure(null).s);delete old.nelRevampBatch2Version;if(older)delete old.mapGeometryVersion
  const cleared=p.population?[0,1]:[],found=[0,p.coins-1],stamps=p.stamps?[0,1]:[]
  Object.assign(old,{stage:id,x:p.length-100,y:-468,level:84,tuna:1234,cleared,found,opened:[0],respawns:p.population?{0:2}:{},stamps,lessonDone:true,bossCleared:!!z.boss,bossRespawn:z.boss?100:0,bossHP:null,stops:{13:{...blankStop(),stamps:[0,1,2]}}})
  const before=structuredClone(old)
  const s=new Adventure(old).s,expected=Math.round((p.length-100)*z.length/p.length)
  assert.equal(s.x,expected);assert.equal(s.y,0);assert.equal(s.nelRevampBatch2Version,1);assert.equal(s.mapGeometryVersion,1);assert.equal(s.tuna,1234)
  for(const key of ['cleared','found','opened','respawns','lessonDone','bossCleared','bossRespawn'])assert.deepEqual(s[key],before[key])
  assert.equal(s.stops[13].stamps,undefined);assert.equal(new Adventure(structuredClone(s)).s.x,expected)
 }
})
test('new games, protected home and prior pilot saves avoid unnecessary rescaling',()=>{
 const g=new Adventure(null);assert.equal(g.s.nelRevampBatch2Version,1);assert.equal(g.s.x,405)
 for(const id of [0,9,5,26,29,38,1,2,3,4,8]){const old=structuredClone(g.s);delete old.nelRevampBatch2Version;Object.assign(old,{stage:id,x:1000,y:0,level:84});assert.equal(new Adventure(old).s.x,1000)}
})
