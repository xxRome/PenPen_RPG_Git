// v42.19 (xxRome, 2026-12-24): Type B platform levels 6 -> 5. The
// unified size definition drops B to 5 levels (height stays 4000x1800);
// Type A stays at 4 levels, untouched. Every Type B map's authored rows
// lose a row: most maps lose their top row; Promenade CCL, Marina Bay,
// Dhoby Ghaut CCL and Nicoll Highway drop their fifth row instead and
// keep the old single-segment top row as the new top tier (a
// two-segment top tier would hand the three towns a second elite lane,
// and Nicoll's high safe ledge would land out of jump reach); Punggol
// Coast makes the same swap so its top safe gap ledge stays reachable;
// HarbourFront CCL's third row and Clarke Quay's third row are
// re-spaced so their middle-tier safe gap ledges stay reachable. Coins,
// elite slots, spawn counts and chests are preserved exactly (coin
// counts that were previously unpinned are now pinned by coinCount on
// the 19 affected records). Saves standing on a removed top tier land
// at street level once via the typeBLevelsVersion marker.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout} from '../dist/js/core/data.js'
import {dtlMapSizes} from '../dist/js/world/network.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
import {Adventure} from '../dist/js/core/game.js'

// v42.33: Sengkang (2), Bayfront (32) and Expo (61) leave this list —
// they join the platform-layout pilot (4/1/4 tiers at 185 spacing, no
// coins) and are pinned by the v42.33 test file; the Type B definition
// itself is unchanged.
// v42.35: Punggol (3), Clarke Quay (7) and Punggol Coast (9) leave
// this list — they join the platform-layout rollout Batch 1 (4 tiers
// at 185 spacing, no coins) and are pinned by the v42.35 test file;
// the Type B definition itself is unchanged.
const B=[16,17,19,25,26,27,31,33,35,38,39,41,42,47,48,51,54,55,56,59,62,65,68,71,76]
const COINS={16:88,17:108,19:53,25:52,26:64,27:70,31:89,33:63,35:57,38:52,39:69,41:111,42:88,47:120,48:120,51:120,54:120,55:120,56:120,59:95,62:120,65:120,68:120,71:120,76:120}
// Seven Type B maps use the 164 town spacing (the CCL town records:
// 16, 19, 25, 31, 32, 38, 42); the rest use the 156 combat spacing.

test('v42.19: size definition — Type B is 5 levels at 4000x1800, Type A unchanged at 4 levels',()=>{
  assert.deepEqual(dtlMapSizes.B,{length:4000,height:1800,levels:5})
  assert.deepEqual(dtlMapSizes.A,{length:4000,height:1500,levels:4})
})

test('v42.19: every Type B map builds 5 tiers with coins, spawns, elites and chests preserved',()=>{
  for(const id of B){const z=stages[id],m=layout(id)
    assert.equal(z.mapSize,'B',z.name);assert.equal(z.platformLevels,5,z.name)
    assert.equal(z.backgroundHeight,1800,z.name);assert.equal(z.length,4000,z.name)
    const tiers=new Set(m.platforms.map(p=>p.y))
    assert.equal(tiers.size,5,z.name)
    assert.equal(Math.min(...tiers),-5*(z.platformSpacing??(z.town?164:156)),z.name)
    assert.equal(m.coins.length,COINS[id],z.name)
    assert.equal(m.spawns.length,mobMaxFor(id),z.name)
    const elites=m.spawns.flatMap((s,i)=>s.elite?[s.slot??i]:[])
    if(z.eliteSlots)assert.deepEqual(elites,z.eliteSlots,z.name)
    else if(m.spawns.length===0)assert.deepEqual(elites,[],z.name) // Bayfront hub / Tampines town stay mob-free
    else assert.equal(elites.length,1,`${z.name}: single-elite rule`)
    for(const p of [...m.spawns,...m.chests,...z.nodes,...z.exits])
      assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`${z.name}: unsupported ${JSON.stringify(p)}`)
    // BFS jump-reachability (361 double-jump apex): every platform is
    // reachable from the street, v38.14 safe gap ledges included.
    const surfaces=[{x:0,w:z.length,y:0},...m.platforms],reach=new Set([0])
    let grew=true
    while(grew){grew=false
      for(let i=1;i<surfaces.length;i++){if(reach.has(i))continue
        for(const j of reach){const a=surfaces[j],b=surfaces[i]
          if(a.y-b.y>0&&a.y-b.y<=361&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>0){reach.add(i);grew=true;break}}}}
    assert.equal(reach.size,surfaces.length,`${z.name}: unreachable platform`)
  }
})

test('v42.19: Type A maps are untouched — 4 levels everywhere',()=>{
  // v42.26: HarbourFront NE (13) leaves this list — it drops to 2
  // levels via a per-map pilot override (xxRome), pinned by the
  // v42.26 test file; the Type A definition itself is unchanged.
  // v42.33: Buangkok (8) and Esplanade (15) leave this list — they
  // join the platform-layout pilot at 3 tiers, pinned by the v42.33
  // test file; the Type A definition itself is unchanged.
  // v42.35: Hougang Central (1), Serangoon NE (4), Little India NE
  // (5), Dhoby Ghaut NE (6), Boon Keng (10), Chinatown NE (11) and
  // Outram Park (12) leave this list — they join the platform-layout
  // rollout Batch 1 (3 tiers, safe towns 1 tier), pinned by the
  // v42.35 test file; the Type A definition itself is unchanged.
  for(const id of [14,18,20,21,23,24,28,29,30,34,36,37,40,45,46,49,50,52,53,57,58,60,63,64,66,67,69,70,72,73,74,75]){
    const z=stages[id];if(!z)continue
    assert.equal(z.platformLevels,4,z.name)
  }
})

test('v42.19 migration: a save on a removed Type B top tier lands at street level once; everything else untouched',()=>{
  // Fresh saves carry the marker.
  assert.equal(new Adventure(null).s.typeBLevelsVersion,1)
  const oldSave=(stage,x,y)=>{const s=structuredClone(new Adventure(null).s);delete s.typeBLevelsVersion;Object.assign(s,{stage,x,y,level:stages[stage].level});return s}
  // Combat Type B map (Kent Ridge, 156 spacing): old top tier y=-936.
  const a=new Adventure(oldSave(27,1500,-936)).s
  assert.equal(a.y,0);assert.equal(a.x,1500);assert.equal(a.typeBLevelsVersion,1)
  // Reload is idempotent — the migrated save never moves again.
  const a2=new Adventure(structuredClone(a)).s
  assert.equal(a2.y,0);assert.equal(a2.x,1500)
  // Town Type B map (Promenade CCL, 164 spacing): old top tier y=-984.
  const b=new Adventure(oldSave(16,900,-984)).s
  assert.equal(b.y,0);assert.equal(b.x,900);assert.equal(b.typeBLevelsVersion,1)
  // A save on a SURVIVING tier of a Type B map keeps its position.
  const c=new Adventure(oldSave(27,1500,-780)).s
  assert.equal(c.y,-780);assert.equal(c.x,1500);assert.equal(c.typeBLevelsVersion,1)
  // A street-level save on a Type B map is untouched.
  const d=new Adventure(oldSave(27,1500,0)).s
  assert.equal(d.y,0);assert.equal(d.x,1500)
  // Type A saves are never touched by this migration, whatever their y.
  const e=new Adventure(oldSave(21,1500,-624)).s
  assert.equal(e.y,-624);assert.equal(e.x,1500);assert.equal(e.typeBLevelsVersion,1)
})
