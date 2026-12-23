import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout} from '../dist/js/core/data.js'
import {mapSizes,dtlMapSizes} from '../dist/js/world/network.js'
import {MAP_MOB_MAX} from '../dist/js/world/mob-spawns.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {streetPanorama,campaignPanoramaFrame} from '../dist/js/render/streets.js'
import {artPath} from '../dist/js/core/asset-paths.js'
const root=new URL('../',import.meta.url)
const baseline=JSON.parse(readFileSync(new URL('docs/MAP_BASELINE_v30.3.json',root)))
// v42.09: one-north (26) is a unified pilot — its key moves 'C' -> 'B'
// (unified Type B 4000x1800, 6 levels) and resolves through
// dtlMapSizes via the preUnifyLength branch below, like Labrador.
const pilots={29:'A',9:'B',26:'B',5:'D'}
// v30.5 is independently scope-checked against its own immediate baseline.
const later={3:'A',2:'A',8:'B',1:'B',4:'D',10:'B',6:'B',7:'B',11:'D',12:'B',13:'D',33:'C',34:'A',35:'C',36:'A',28:'A',27:'C',25:'C',24:'B',23:'A',21:'A',37:'B',38:'C',39:'C',20:'B',19:'C'}
const hash=b=>createHash('sha256').update(b).digest('hex')
function dimensions(buf){
  assert.equal(buf.toString('ascii',0,4),'RIFF');assert.equal(buf.toString('ascii',8,12),'WEBP')
  for(let i=12;i+8<=buf.length;){
    const tag=buf.toString('ascii',i,i+4),size=buf.readUInt32LE(i+4),p=i+8
    if(tag==='VP8X')return [1+buf.readUIntLE(p+4,3),1+buf.readUIntLE(p+7,3)]
    if(tag==='VP8 ')return [buf.readUInt16LE(p+6)&0x3fff,buf.readUInt16LE(p+8)&0x3fff]
    if(tag==='VP8L'){const bits=buf.readUInt32LE(p+1);return [1+(bits&0x3fff),1+((bits>>>14)&0x3fff)]}
    i=p+size+(size%2)
  }
  throw Error('Missing WebP dimensions')
}
test.skip('only explicitly approved pilot and later revamp maps change geometry and artwork',()=>{
  for(const [id,prior] of Object.entries(baseline)){
    if(id in pilots||id in later)continue
    assert.equal(hash(JSON.stringify([stages[id],layout(+id)])),prior.hash,prior.name)
  }
  const manifest=JSON.parse(readFileSync(new URL('docs/MANIFEST_v30.3.json',root)))
  const changed=[]
  for(const f of manifest.files.filter(f=>f.path.startsWith('dist/assets/'))){
    const actual=hash(readFileSync(new URL(f.path,root)))
    if(actual!==f.sha256)changed.push(f.path)
  }
  const expected=Object.keys({...pilots,...later}).flatMap(id=>[artPath.panorama(stages[id].bg),artPath.thumbnail(stages[id].bg)]).map(p=>'dist/'+p).sort()
  assert.deepEqual(changed.sort(),expected)
})
test('pilot dimensions, landmark counts, population, elite, loot and supporting platform invariants',()=>{
  for(const [id,key] of Object.entries(pilots)){
    // v42.06: Labrador Park (29) is a unified pilot — its size letter
    // resolves through the unified dtlMapSizes (Type A 4000x1500, 4
    // levels), not the legacy mapSizes entry, like the game does.
    const z=stages[id],m=layout(+id),size=(z.preUnifyLength!=null?dtlMapSizes:mapSizes)[key],prior=baseline[id]
    assert.equal(z.length,size.length);assert.equal(z.backgroundHeight,size.height)
    assert.equal(z.mapSize,key);assert.equal(z.landmarks.length,key==='D'?2:3)
    assert.equal(new Set(m.platforms.map(p=>p.y)).size,size.levels)
    assert.deepEqual(dimensions(readFileSync(new URL('dist/'+artPath.panorama(z.bg),root))),[size.length,size.height])
    // Mob-spawns pass (xxRome, 2026-12-23): counts are pinned to MAP_MOB_MAX in dist/js/world/mob-spawns.js, the single source of truth (the old per-map population values, incl. the coast x0.5 thinning, are gone).
    assert.equal(m.spawns.length,MAP_MOB_MAX[+id]);assert.equal(m.spawns.filter(p=>p.elite).length,prior.elite)
    assert.equal(m.coins.length,prior.coins);assert.equal(m.chests.length,prior.chests);assert.equal(m.stamps,undefined)
    for(const p of m.platforms)assert.ok(p.x>=0&&p.x+p.w<=z.length&&p.w>0)
    const supported=({x,y})=>y===0||m.platforms.some(p=>p.y===y&&p.x<=x&&x<=p.x+p.w)
    for(const p of [...m.spawns,...m.chests,...z.nodes,...z.exits])assert.ok(supported(p),`${z.name} ${JSON.stringify(p)}`)
    for(const p of m.spawns)assert.ok(p.left>=0&&p.right<=z.length&&p.left<=p.x&&p.x<=p.right)
    for(const p of m.coins)assert.ok(p.x>=0&&p.x<=z.length&&p.y<=0)
    assert.equal(new Set(m.coins.map(p=>`${p.x},${p.y}`)).size,m.coins.length)
  }
})
test('pilot world-anchored render covers standard landscape camera and jump headroom',()=>{
  // v42.06: Labrador Park (29) uses the unified Type A height locked by
  // xxRome (1500 = highest platform + double-jump apex 361 + camera
  // view), so its upper camera samples the real apex instead of the
  // 600px conservative margin; the other pilots keep the strict sample.
  // v42.09: one-north (26) joins it at the unified Type B height (1800,
  // same derivation), so it samples the real apex too.
  const unified=new Set([29,26])
  for(const id of Object.keys(pilots)){
    const z=stages[id],m=layout(+id),img={width:z.length,height:z.backgroundHeight}
    for(const [w,h] of [[1348,758],[605,900],[1830,900]])for(const x of [0,Math.floor((z.length-w)/2),z.length-w]){
      const playerY=Math.min(...m.platforms.map(p=>p.y))-(unified.has(+id)?361:600),floorY=h*.85
      const up=Math.min(0,playerY+Math.max(0,Math.min(h*.31,floorY-h*.40))),floor=floorY-up
      const f=campaignPanoramaFrame({w,x},z.length,floor,0,0,z.backgroundHeight)
      assert.ok(f.dy<=0,z.name);assert.equal(f.dx+x,0);assert.ok(Math.abs(f.dy+f.height-floor)<1e-8)
      const calls=[],c={fillRect(){},drawImage(...a){calls.push(a)}}
      streetPanorama({c,w,h,x,y:up,art:{[z.bg]:img}},{zone:z},floor,4,2)
      assert.deepEqual(calls,[[img,-x+4,floor-z.backgroundHeight+2,z.length,z.backgroundHeight]])
    }
  }
})
test('old pilot saves rescale position once and preserve active and inactive stop records',()=>{
  for(const id of Object.keys(pilots).map(Number)){
    const g=new Adventure(null),old=structuredClone(g.s),z=stages[id],prior=baseline[id]
    delete old.mapGeometryVersion
    Object.assign(old,{stage:id,x:prior.length-100,y:-468,cleared:[0,1],found:[0,prior.coins-1],opened:[0],respawns:{0:2},stamps:id===5?[0,1]:[],lessonDone:true,bossCleared:!!z.boss,bossRespawn:z.boss?100:0,bossHP:null,tuna:1234})
    old.stops={13:{...blankStop(),stamps:[0,1,2]}};old.level=84
    const restored=new Adventure(old),s=restored.s
    const x=Math.round((prior.length-100)*z.length/prior.length)
    assert.equal(s.x,x);assert.equal(s.y,0);assert.equal(s.mapGeometryVersion,1)
    assert.deepEqual(s.cleared,[0,1]);assert.deepEqual(s.found,[0,prior.coins-1]);assert.deepEqual(s.opened,[0]);assert.deepEqual(s.respawns,{0:2})
    assert.equal(s.stamps,undefined);assert.equal(s.tuna,1234);assert.equal(s.bossCleared,!!z.boss)
    assert.equal(s.bossRespawn,z.boss?100:0);assert.equal(s.stops[13].stamps,undefined)
    const reload=new Adventure(structuredClone(s));assert.equal(reload.s.x,x);assert.equal(reload.s.y,0)
    assert.equal(reload.s.mapGeometryVersion,1)
  }
})
test('new game and unmodified map saves do not have their coordinates rescaled',()=>{
  const g=new Adventure(null);assert.equal(g.s.x,405);assert.equal(g.s.mapGeometryVersion,1)
  const old=structuredClone(g.s);delete old.mapGeometryVersion;old.stage=0;old.x=1000;old.y=0
  const h=new Adventure(old);assert.equal(h.s.x,1000);assert.equal(h.s.y,0)
})
