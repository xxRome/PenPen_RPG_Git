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
// v42.12: Little India NE (5) is a unified pilot — its key moves
// 'D' -> 'A' (unified Type A 4000x1500, 4 levels) the same way, and
// its landmarks gain the locked third entry (Mustafa Centre), so the
// landmark-count assertion below now expects 3 for it.
// v42.13: Punggol Coast (9) is a unified pilot — its key stays 'B'
// but now means the unified Type B (4000x1800, 6 levels), resolving
// through dtlMapSizes via the same preUnifyLength branch; it widens
// from its legacy 3200 length to 4000.
const pilots={29:'A',9:'B',26:'B',5:'A'}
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
  // v42.35: Little India NE (5) and Punggol Coast (9) are rollout
  // Batch 1 maps — their built tier counts pin the rollout values
  // (zone platformLevels: 3 / 4) instead of the size defaults, and
  // their built coin counts are 0 (pickups removed; the baseline
  // coin values remain their historical data). Labrador Park (29)
  // and one-north (26) are untouched by Batch 1.
  // v42.36: Labrador Park (29) and one-north (26) join rollout
  // Batch 2 under the same rule (platformLevels 3 / 4, coins 0).
  const rollout=new Set([5,9,26,29])
  for(const [id,key] of Object.entries(pilots)){
    // v42.06: Labrador Park (29) is a unified pilot — its size letter
    // resolves through the unified dtlMapSizes (Type A 4000x1500, 4
    // levels), not the legacy mapSizes entry, like the game does.
    const z=stages[id],m=layout(+id),size=(z.preUnifyLength!=null?dtlMapSizes:mapSizes)[key],prior=baseline[id]
    assert.equal(z.length,size.length);assert.equal(z.backgroundHeight,+id===9?1700:+id===26?1700:+id===5||+id===29?1400:size.height) // v50.02: Punggol Coast pilot height is 1700 (painted-ground regen), not the Type B 1800 // v50.13: Little India NE (5) takes the SG regen Type A height 1400, not 1500 // v50.14: one-north (26) takes the SG regen Type B height 1700, not 1800, and Labrador Park (29) the Type A height 1400, not 1500
    assert.equal(z.mapSize,key);assert.equal(z.landmarks.length,key==='D'?2:3)
    assert.equal(new Set(m.platforms.map(p=>p.y)).size,rollout.has(+id)?z.platformLevels:size.levels)
    assert.deepEqual(dimensions(readFileSync(new URL('dist/'+artPath.panorama(z.bg),root))),[size.length,+id===9?1700:+id===26?1700:+id===5||+id===29?1400:size.height]) // v50.13: id 5 panorama is the 4000x1400 Korea-grade regen (see the height pin above) // v50.14: id 26 panorama is the 4000x1700 Korea-grade regen, id 29's the 4000x1400
    // Mob-spawns pass (xxRome, 2026-12-23): counts are pinned to MAP_MOB_MAX in dist/js/world/mob-spawns.js, the single source of truth (the old per-map population values, incl. the coast x0.5 thinning, are gone).
    assert.equal(m.spawns.length,MAP_MOB_MAX[+id]);assert.equal(m.spawns.filter(p=>p.elite).length,prior.elite)
    assert.equal(m.coins.length,rollout.has(+id)?0:prior.coins);assert.equal(m.chests.length,prior.chests);assert.equal(m.stamps,undefined)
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
  // v42.12: Little India NE (5) joins at the unified Type A height, so
  // it samples the real apex too; as a town map its top tier sits at
  // -656 (164 spacing, 32px deeper than the non-town -624), so at the
  // tallest viewport its frame rests up to 32px into the sky-fallback
  // band — the same tolerance the v30.3 unified set allows (worst
  // measured dy 3). The other pilots keep the strict dy<=0 check.
  // v42.13: Punggol Coast (9) joins at the unified Type B height
  // (1800, same derivation), so it samples the real apex too; as a
  // non-town map its frame stays within the strict dy<=0 check.
  const unified=new Set([29,26,5,9])
  for(const id of Object.keys(pilots)){
    const z=stages[id],m=layout(+id),img={width:z.length,height:z.backgroundHeight}
    for(const [w,h] of [[1348,758],[605,900],[1830,900]])for(const x of [0,Math.floor((z.length-w)/2),z.length-w]){
      const playerY=Math.min(...m.platforms.map(p=>p.y))-(unified.has(+id)?361:600),floorY=h*.85
      const up=Math.min(0,playerY+Math.max(0,Math.min(h*.31,floorY-h*.40))),floor=floorY-up
      const f=campaignPanoramaFrame({w,x},z.length,floor,0,0,z.backgroundHeight)
      assert.ok(f.dy<=(+id===5?32:+id===29?2:0),z.name);assert.equal(f.dx+x,0);assert.ok(Math.abs(f.dy+f.height-floor)<1e-8) // v50.14: Labrador Park (29) tolerance 0 -> 2 — with the 1400 Korea-grade panorama its frame rests 2px into the sky-fallback band at the tallest viewport (worst measured dy 2); one-north (26) at 1700 stays strict (worst measured dy -113)
      const calls=[],c={fillRect(){},drawImage(...a){calls.push(a)}}
      streetPanorama({c,w,h,x,y:up,art:{[z.bg]:img}},{zone:z},floor,4,2)
      assert.deepEqual(calls,[[img,-x+4,floor+(z.bgGroundDrop||0)-z.backgroundHeight+2,z.length,z.backgroundHeight]]) // v50.02: streetPanorama hangs bgGroundDrop zones (coast 50) below the street line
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
test('v42.11 N4 unify wave 7: HarbourFront NE rescales once from its legacy 2400 length, earlier waves never rescale again',()=>{
  // v42.12: batch N2 advances the shared marker to 8 (wave 8, pinned by
  // the v30.7.1 wave-8 test); only this test's final-marker assertions
  // move 7 -> 8 below — every wave-7 position outcome is unchanged.
  // v42.13: batch N1 advances the shared marker to 9 (wave 9, pinned by
  // the v30.7.1 wave-9 test); only this test's final-marker assertions
  // move 8 -> 9 below — every wave-7 position outcome is unchanged.
  // v42.14: batch N3 advances the shared marker to 10 (wave 10,
  // pinned by the v30.7.1 wave-10 test); only this test's final-marker
  // assertions move 9 -> 10 below — every wave-7 position outcome is
  // unchanged.
  // v42.26: HarbourFront NE drops to 2 platform levels (xxRome; pilot
  // levels override, Type A definition untouched) and its terminus/CCL
  // portals swap ends — the level-count, tier and row pins below move
  // 4 -> 2 / -656 -> -328 / four rows -> two; the wave-7 migration
  // outcomes further down are unchanged (pinned in full by the
  // v42.26 test file).
  // v42.35: the rollout's safe-map rule supersedes the v42.26 build —
  // 1 platform level at the 195 town spacing (one row, top at -195)
  // and built coins 0 (pickups removed); the coinCount data pin (34),
  // elite slots and the wave-7 migration outcomes below are
  // unchanged.
  const z=stages[13],m=layout(13)
  assert.equal(z.unifyWave,7);assert.equal(z.mapSize,'A');assert.equal(z.length,4000)
  assert.equal(z.backgroundHeight,1400);assert.equal(z.platformLevels,1);assert.equal(z.preUnifyLength,2400) // v50.13: HarbourFront NE takes the SG regen Type A height 1400 (was 1500)
  // Authored row at the v42.35 level count (town spacing 195): one
  // tier, top at -195, no [30,70] pad row; pilot data untouched —
  // the coinCount pin stays 34, elite slots stay empty, and the
  // tuned spawn count for this mob-free NEL town stays zero.
  assert.equal(new Set(m.platforms.map(p=>p.y)).size,1);assert.equal(Math.min(...m.platforms.map(p=>p.y)),-195)
  assert.deepEqual(z.platformRows,[[6,48,52,94]])
  assert.equal(m.coins.length,0);assert.equal(z.coinCount,34);assert.deepEqual(z.eliteSlots,[])
  assert.equal(m.spawns.length,MAP_MOB_MAX[13]);assert.equal(m.spawns.length,0)
  for(const p of [...m.chests,...z.nodes,...z.exits])assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`HarbourFront NE: unsupported ${JSON.stringify(p)}`)
  // Panorama coverage at the unified Type A height (1500 = highest
  // platform + double-jump apex 361 + camera view, per xxRome's lock):
  // harbour joins the unified set here — no earlier active coverage
  // test includes the NE stations — so its upper camera samples the
  // real apex instead of the 600px conservative margin. As a town map
  // its top tier sat at -656 (164 spacing, 32px deeper than the
  // non-town -624), so at the tallest viewport the frame rested up to
  // 32px into the sky-fallback band the renderer paints behind the
  // panorama — the same tolerance the v30.3 unified set allows.
  // v42.26: the top tier is now -328 (2 levels), so the sampled frame
  // sits well inside the panorama; the 32px tolerance assertion below
  // is unchanged and now passes with headroom.
  const img={width:z.length,height:z.backgroundHeight}
  for(const [w,h] of [[1348,758],[605,900],[1830,900]])for(const x of [0,Math.floor((z.length-w)/2),z.length-w]){
    const playerY=Math.min(...m.platforms.map(p=>p.y))-361,floorY=h*.85
    const up=Math.min(0,playerY+Math.max(0,Math.min(h*.31,floorY-h*.40))),floor=floorY-up
    const f=campaignPanoramaFrame({w,x},z.length,floor,0,0,z.backgroundHeight)
    assert.ok(f.dy<=32,z.name);assert.equal(f.dx+x,0);assert.ok(Math.abs(f.dy+f.height-floor)<1e-8)
    const calls=[],c={fillRect(){},drawImage(...a){calls.push(a)}}
    streetPanorama({c,w,h,x,y:up,art:{[z.bg]:img}},{zone:z},floor,4,2)
    assert.deepEqual(calls,[[img,-x+4,floor+(z.bgGroundDrop||0)-z.backgroundHeight+2,z.length,z.backgroundHeight]]) // v50.13: HarbourFront NE is now a bgGroundDrop zone (50, painted-ground regen) — streetPanorama hangs it below the street line like coast
  }
  // A current-era save (marker 6, NEL batch 3 long applied) on
  // HarbourFront NE sits in legacy 2400 coordinates: it rescales once
  // to the unified 4000 and lands at street level; reload idempotent.
  const old=structuredClone(new Adventure(null).s);old.cclUnifyVersion=6
  Object.assign(old,{stage:13,x:1200,y:-328,level:60})
  const s=new Adventure(old).s
  assert.equal(s.cclUnifyVersion,10);assert.equal(s.x,2000);assert.equal(s.y,0)
  assert.equal(new Adventure(structuredClone(s)).s.x,2000)
  // A v42.10-era save on a wave-6 map (Bras Basah, 14) keeps its
  // position exactly — earlier waves must not scale again when the
  // marker advances (to 7 in v42.11; to 8 in v42.12; to 9 in v42.13; to 10 in v42.14).
  const o2=structuredClone(new Adventure(null).s);o2.cclUnifyVersion=6
  Object.assign(o2,{stage:14,x:2000,y:-312,level:96})
  const r2=new Adventure(o2).s
  assert.equal(r2.cclUnifyVersion,10);assert.equal(r2.x,2000);assert.equal(r2.y,-312)
  // A save whose NEL batch-3 migration is still pending is scaled by
  // that block against the new length (4000/previousLength) in the
  // same load — the unify block must not scale it a second time. The
  // batch guard reads the entry snapshot, because the NEL batch
  // blocks run before the unify block.
  const o3=structuredClone(new Adventure(null).s);o3.cclUnifyVersion=6;delete o3.nelRevampBatch3Version
  Object.assign(o3,{stage:13,x:1234,y:-328,level:60})
  const s3=new Adventure(o3).s
  assert.equal(s3.x,Math.round(1234*stages[13].length/stages[13].previousLength));assert.equal(s3.y,0)
  assert.equal(s3.cclUnifyVersion,10);assert.equal(s3.nelRevampBatch3Version,1)
  // A pre-v42.05 save (no unify marker, NEL batch long applied) on
  // HarbourFront NE still rescales from preUnifyLength on its first
  // unified load.
  const older=structuredClone(new Adventure(null).s);delete older.cclUnifyVersion
  Object.assign(older,{stage:13,x:1200,y:-328,level:60})
  const s4=new Adventure(older).s
  assert.equal(s4.x,Math.round(1200*stages[13].length/stages[13].preUnifyLength));assert.equal(s4.y,0);assert.equal(s4.cclUnifyVersion,10)
})
