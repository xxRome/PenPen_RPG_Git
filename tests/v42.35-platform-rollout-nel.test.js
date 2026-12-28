// v42.35 (xxRome, 2026-12-24): platform-layout rollout Batch 1 — the
// twelve remaining NEL maps join the v42.33 pilot spec: Hougang
// Village (0, home), Hougang Central (1), Punggol (3), Serangoon NE
// (4, safe town), Little India NE (5, town-combat), Dhoby Ghaut NE
// (6, safe town), Clarke Quay (7), Punggol Coast (9), Boon Keng (10),
// Chinatown NE (11, town-combat), Outram Park (12, town-combat) and
// HarbourFront NE (13, safe town). Elevated tiers Type A = 3 /
// Type B = 4 / safe = 1; spacing 185 campaign / 195 town; layouts
// mob-count-first and seeded-deterministic (seed = stage id, rows
// frozen as data); Punggol and Punggol Coast carry the PINNED
// Sengkang right-heavy family verbatim; coin pickups removed on all
// twelve; chests kept. Saves standing at any elevated position on a
// batch map land at street level once via platformRolloutVersion;
// pilot maps and unconverted maps are never touched by it.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout} from '../dist/js/core/data.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
import {Adventure} from '../dist/js/core/game.js'

const BATCH=[0,1,3,4,5,6,7,9,10,11,12,13]
const SPACING={0:195,1:185,3:185,4:195,5:195,6:195,7:185,9:185,10:185,11:195,12:195,13:195}
const TIERS={0:1,1:3,3:4,4:1,5:3,6:1,7:4,9:4,10:3,11:3,12:3,13:1}
const PER_TIER={1:[14,18,14,10],3:[11,13,10,8,1],5:[6,8,8],7:[10,10,8,6,4],9:[8,8,7,6,1],10:[10,13,9,7],11:[6,8,8],12:[11,14,14]}
const CHESTS={0:1,1:2,3:2,4:1,5:1,6:1,7:2,9:4,10:2,11:1,12:1,13:1}
const COMBAT=[1,3,5,7,9,10,11,12]

function bfs(z,m,apex=431){
  const surfaces=[{x:0,w:z.length,y:0},...m.platforms],reach=new Set([0])
  let grew=true
  while(grew){grew=false
    for(let i=1;i<surfaces.length;i++){if(reach.has(i))continue
      for(const j of reach){const a=surfaces[j],b=surfaces[i]
        if(a.y-b.y>0&&a.y-b.y<=apex&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>0){reach.add(i);grew=true;break}}}}
  return reach.size===surfaces.length
}

test('v42.35: Batch 1 maps build at rollout spacing/tier counts, exact spawns, zero coins, chests preserved',()=>{
  for(const id of BATCH){const z=stages[id],m=layout(id),sp=SPACING[id]
    assert.equal(z.layoutPilot,true,z.name)
    assert.equal(z.layoutRollout,1,z.name)
    assert.equal(z.platformSpacing,sp,z.name)
    assert.equal(z.platformLevels,TIERS[id],z.name)
    const tiers=[...new Set(m.platforms.map(p=>p.y))].sort((a,b)=>b-a)
    assert.deepEqual(tiers,Array.from({length:TIERS[id]},(_,i)=>-sp*(i+1)),z.name)
    assert.equal(m.spawns.length,mobMaxFor(id),z.name)
    assert.equal(m.coins.length,0,z.name)
    assert.equal(m.chests.length,CHESTS[id],z.name)
    const elites=m.spawns.flatMap((s,i)=>s.elite?[s.slot??i]:[])
    if(z.eliteSlots)assert.deepEqual(elites,z.eliteSlots,z.name)
    else if(id===9)assert.deepEqual(elites,[29],`${z.name}: single elite kept at slot 29`)
    else if(m.spawns.length)assert.equal(elites.length,0,`${z.name}: no elites (as before)`)
    if(PER_TIER[id]){
      const perTier=z.town?tiers.map(y=>m.spawns.filter(s=>s.y===y).length)
        :[m.spawns.filter(s=>s.y===0).length,...tiers.map(y=>m.spawns.filter(s=>s.y===y).length)]
      assert.deepEqual(perTier,PER_TIER[id],z.name)
    }
    assert.ok(bfs(z,m),`${z.name}: unreachable platform`)
    for(const p of [...m.spawns,...m.chests,...z.nodes,...z.exits])
      assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`${z.name}: unsupported ${JSON.stringify(p)}`)
  }
})

test('v42.35: combat Batch 1 maps keep at least one safe platform with no spawns on it',()=>{
  for(const id of COMBAT){const z=stages[id],m=layout(id)
    const safe=m.platforms.filter(p=>p.safe)
    assert.ok(safe.length>=1,`${z.name}: no safe platform`)
    for(const p of safe)assert.ok(!m.spawns.some(s=>s.y===p.y&&s.x>=p.x&&s.x<=p.x+p.w),`${z.name}: spawn on safe platform`)
  }
})

test('v42.35: Punggol and Punggol Coast carry the pinned Sengkang family rows verbatim',()=>{
  for(const id of [3,9]){const z=stages[id],m=layout(id)
    assert.deepEqual(z.platformRows,[[4,22,34,94],[38,94],[48,94],[80,98]],z.name)
    const authored=m.platforms.filter(p=>!p.safe)
    const byTier=y=>authored.filter(p=>p.y===y)
    assert.equal(byTier(-185).length,2,z.name)
    assert.ok(byTier(-185)[0].x<800&&byTier(-185)[0].w<=800,`${z.name}: tier 1 short left segment`)
    assert.ok(byTier(-185)[1].w>=2000,`${z.name}: tier 1 long centre-right segment`)
    for(const y of [-370,-555,-740])for(const p of byTier(y))assert.ok(p.x>=1600,`${z.name}: tier at ${y} starts right: ${p.x}`)
    assert.ok(byTier(-370)[0].w>byTier(-555)[0].w&&byTier(-555)[0].w>byTier(-740)[0].w,`${z.name}: tiers lengthen downward`)
  }
})

test('v42.35: HarbourFront NE ground features are exactly as v42.26 left them',()=>{
  const z=stages[13]
  assert.equal(z.terminusX,640)
  const ccl=z.exits.find(e=>e.code==='CC29')
  assert.deepEqual([ccl.x,ccl.y,ccl.step,ccl.dest],[3824,0,2,33])
  assert.ok(z.nodes.every(n=>n.y===0))
  assert.equal(z.nodes.length,4)
})

test('v42.35: Hougang Village converts layout-only — home services at ground, training platform overhead',()=>{
  const z=stages[0],m=layout(0)
  assert.equal(z.home,true)
  // v50.36: the home layout pack respaced the services and added the
  // 9 PenPen talk residents — service/shop nodes stay at ground (y 0),
  // the two deck residents stand on the tier at y -195.
  // v50.41: home layout v2 (xxRome, Designing the home map chat) —
  // ALL 9 residents move to the tier (deck:true, y -195, no ground
  // talk nodes remain) and the storefronts spread to ~440 spacing.
  assert.ok(z.nodes.filter(n=>!n.talk).every(n=>n.y===0))
  // (Kujipen 1703, not the pack's 1735: at 1735 his sprite overlapped
  // Pen Ah's by 20px — portal audit — so he takes the pack's own 12px
  // gap on both sides; group span 1531-1869 unchanged. See network.js.)
  assert.deepEqual(z.nodes.filter(n=>n.talk).map(n=>[n.hero,n.x,n.y,n.deck]),
    [[4,433,-195,true],[5,572,-195,true],[0,1594,-195,true],[2,1703,-195,true],[1,1809,-195,true],[6,2368,-195,true],[7,2531,-195,true],[3,3359,-195,true],[8,3450,-195,true]])
  assert.deepEqual(z.nodes.filter(n=>n.service).map(n=>[n.service,n.x]),
    [['rest',550],['gear',990],['training',3190],['board',3520]])
  // The training dummy's platform placement is a dynamic lookup for
  // the platform covering the Training Grounds node — the single new
  // tier still provides it (segment x 2080-3760 at y -195).
  const training=z.nodes.find(n=>n.service==='training')
  const platform=m.platforms.filter(a=>a.y<0&&training.x>=a.x&&training.x<=a.x+a.w).sort((a,b)=>b.y-a.y)[0]
  assert.ok(platform,'no platform above the Training Grounds')
  assert.equal(platform.y,-195)
  assert.equal(z.backgroundHeight,1400) // v50.13: Hougang Village takes the SG regen Type A height 1400 (was the 2250 home pin) with the Korea-grade painted-ground panorama
  assert.equal(z.length,4000)
})

test('v42.35: the rollout is scoped — pilot maps and unconverted maps keep their geometry',()=>{
  for(const id of [2,8,15,32,61]){const z=stages[id]
    assert.equal(z.layoutPilot,true,z.name)
    assert.notEqual(z.layoutRollout,1,z.name)
  }
  // v42.36: Bras Basah (14), Promenade (16) and HarbourFront CCL
  // (33) are rollout Batch 2 maps now (pinned by the v42.36 test
  // file); the unconverted examples here are the DTL maps.
  // v42.37: Promenade DTL (62) is a rollout Batch 3 map now
  // (pinned by the v42.37 test file); Downtown (45, Batch 4) is
  // the remaining unconverted example.
  // v42.38: Downtown (45) is a rollout Batch 4 map now (pinned by
  // the v42.38 test file) — the rollout is COMPLETE and no
  // unconverted map remains, so the example loop is gone.
  assert.equal(stages[45].layoutRollout,4)
})

test('v42.35 migration: an elevated save on a Batch 1 map lands at street level once; everything else untouched',()=>{
  // v42.36: the rollout marker advances to 2 with Batch 2 — fresh
  // saves are born at 2, and a Batch 1 landing below now ends at
  // marker 2 (the Batch 2 block runs after the Batch 1 block and
  // only advances the marker on non-Batch-2 maps). The landing
  // behaviour pinned here is unchanged.
  // v42.37: the marker advances to 3 with Batch 3 — fresh saves
  // are born at 3, and the landings below now end at marker 3
  // (the Batch 2/3 blocks only advance the marker on maps their
  // batches did not convert). Landing behaviour unchanged.
  // v42.38: the marker advances to 4 with Batch 4 — the FINAL
  // batch. Fresh saves are born at 4, and the landings below now
  // end at marker 4 (the Batch 2/3/4 blocks only advance the
  // marker on maps their batches did not convert). Landing
  // behaviour unchanged.
  assert.equal(new Adventure(null).s.platformRolloutVersion,4)
  const oldSave=(stage,x,y)=>{const s=structuredClone(new Adventure(null).s);delete s.platformRolloutVersion;Object.assign(s,{stage,x,y,level:stages[stage].level});return s}
  // Hougang Central (old top tier -624, new top -555): lands.
  const a=new Adventure(oldSave(1,1500,-624)).s
  assert.equal(a.y,0);assert.equal(a.x,1500);assert.equal(a.platformRolloutVersion,4)
  // A save on a REMOVED mid tier (old tier 2 at -328 on a safe town)
  // lands too — every old tier height is gone at the new spacing.
  const b=new Adventure(oldSave(13,1500,-328)).s
  assert.equal(b.y,0);assert.equal(b.x,1500);assert.equal(b.platformRolloutVersion,4)
  // Reload is idempotent, and a save written on the NEW tiers after
  // migration keeps its position exactly.
  const a2=new Adventure(structuredClone(a)).s
  assert.equal(a2.y,0);assert.equal(a2.x,1500)
  const c=structuredClone(a);c.y=-370
  const c2=new Adventure(c).s
  assert.equal(c2.y,-370);assert.equal(c2.x,1500)
  // A street-level batch save is untouched.
  const d=new Adventure(oldSave(7,1500,0)).s
  assert.equal(d.y,0);assert.equal(d.x,1500)
  // Pilot maps are NOT re-migrated by the rollout marker: a Sengkang
  // save on a surviving pilot tier keeps its position.
  const e=new Adventure(oldSave(2,1500,-370)).s
  assert.equal(e.y,-370);assert.equal(e.x,1500);assert.equal(e.platformRolloutVersion,4)
  // Batch 4 maps were the last unconverted maps; Downtown is one
  // now, so a marker-less save there LANDS via the Batch 4 block
  // (pinned in full by the v42.38 test file) — no unconverted map
  // remains to exemplify the untouched case.
  const f=new Adventure(oldSave(45,1500,-780)).s
  assert.equal(f.y,0);assert.equal(f.x,1500);assert.equal(f.platformRolloutVersion,4)
})
