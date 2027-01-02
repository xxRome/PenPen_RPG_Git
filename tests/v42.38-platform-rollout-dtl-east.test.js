// v42.38 (xxRome, 2026-12-24): platform-layout rollout Batch 4 —
// the 16 DTL East maps (ids 45-60) join the v42.33 pilot spec:
// Downtown (45), Telok Ayer (46), Chinatown DTL (47), Fort
// Canning (48), Bencoolen (49), Jalan Besar (50), Bendemeer (51),
// Geylang Bahru (52), Mattar (53), MacPherson DTL (54), Ubi (55),
// Kaki Bukit (56), Bedok North (57), Bedok Reservoir (58),
// Tampines (59) and Upper Changi (60). Elevated tiers Type A = 3 /
// Type B = 4 at the 185 campaign spacing (DTL maps are campaign
// maps — 185 for all sixteen); layouts mob-count-first and
// seeded-deterministic (mulberry32 seeded from the stage id, rows
// frozen as authored data in the downtown-line.js records —
// nothing re-rolls per load); coin pickups removed on all 16;
// chests kept; every combat map keeps its single elite (the
// district() single-elite rule, its slot remapped under the
// v38.15 rule). Tampines (59) is the fork's SAFE HUB (town:true,
// safeHub:true, mobMax 0, target 0): under the safe rule it takes
// ONE tier — its existing first row verbatim at the new spacing —
// and its rest node, four shops and both exits stay at ground,
// byte-identical. Downtown's ground exits (the Bayfront arrival
// side; the Bukit Panjang taxi ride lands at its street spawn)
// are unchanged. Saves standing at any elevated position on a
// batch map land at street level once via platformRolloutVersion
// 4; Batch 1/2/3 maps and pilot maps are never touched by it.
// Batch 4 is the FINAL batch: with it, all 72 maps are converted
// and coin pickups are zero game-wide — pinned below.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout} from '../dist/js/core/data.js'
import {activeMapIds} from '../dist/js/world/network.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
import {Adventure} from '../dist/js/core/game.js'

const BATCH=[45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60]
const TIERS={45:3,46:3,47:4,48:4,49:3,50:3,51:4,52:3,53:3,54:4,55:4,56:4,57:3,58:3,59:1,60:3}
// [ground, tier1..tierN] for the fifteen combat maps.
const PER_TIER={45:[29,30,30,28],46:[29,31,31,26],47:[33,27,26,26,18],48:[33,26,25,26,20],49:[29,31,30,27],50:[29,30,31,27],51:[33,27,25,23,22],52:[29,29,31,28],53:[29,30,31,27],54:[33,25,25,24,23],55:[33,25,26,25,21],56:[33,24,25,25,23],57:[29,30,30,28],58:[29,30,30,28],60:[29,31,29,28]}
const CHESTS={45:2,46:2,47:2,48:2,49:2,50:2,51:2,52:2,53:2,54:2,55:2,56:2,57:2,58:2,59:1,60:2}
const COMBAT=BATCH.filter(id=>id!==59)

function bfs(z,m,apex=431){
  const surfaces=[{x:0,w:z.length,y:0},...m.platforms],reach=new Set([0])
  let grew=true
  while(grew){grew=false
    for(let i=1;i<surfaces.length;i++){if(reach.has(i))continue
      for(const j of reach){const a=surfaces[j],b=surfaces[i]
        if(a.y-b.y>0&&a.y-b.y<=apex&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>0){reach.add(i);grew=true;break}}}}
  return reach.size===surfaces.length
}

test('v42.38: Batch 4 maps build at rollout spacing/tier counts, exact spawns, zero coins, chests preserved',()=>{
  for(const id of BATCH){const z=stages[id],m=layout(id)
    assert.equal(z.layoutPilot,true,z.name)
    assert.equal(z.layoutRollout,4,z.name)
    assert.equal(z.platformSpacing,185,z.name)
    assert.equal(z.platformLevels,TIERS[id],z.name)
    const tiers=[...new Set(m.platforms.map(p=>p.y))].sort((a,b)=>b-a)
    assert.deepEqual(tiers,Array.from({length:TIERS[id]},(_,i)=>-185*(i+1)),z.name)
    assert.equal(m.spawns.length,mobMaxFor(id),z.name)
    assert.equal(m.coins.length,0,z.name)
    assert.equal(m.chests.length,CHESTS[id],z.name)
    // No DTL East map authors eliteSlots: each combat map keeps
    // exactly one elite, as before (its slot remapped under the
    // v38.15 rule); the Tampines hub has none.
    assert.equal(z.eliteSlots,undefined,z.name)
    const elites=m.spawns.flatMap((s,i)=>s.elite?[s.slot??i]:[])
    if(id===59)assert.deepEqual(elites,[],z.name)
    else assert.equal(elites.length,1,`${z.name}: single-elite rule (as before)`)
    if(PER_TIER[id]){
      const perTier=[m.spawns.filter(s=>s.y===0).length,...tiers.map(y=>m.spawns.filter(s=>s.y===y).length)]
      assert.deepEqual(perTier,PER_TIER[id],z.name)
    }
    assert.ok(bfs(z,m),`${z.name}: unreachable platform`)
    for(const p of [...m.spawns,...m.chests,...z.nodes,...z.exits])
      assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`${z.name}: unsupported ${JSON.stringify(p)}`)
  }
})

test('v42.38: every Batch 4 combat map keeps at least one safe platform with no spawns on it',()=>{
  for(const id of COMBAT){const z=stages[id],m=layout(id)
    const safe=m.platforms.filter(p=>p.safe)
    assert.ok(safe.length>=1,`${z.name}: no safe platform`)
    for(const p of safe)assert.ok(!m.spawns.some(s=>s.y===p.y&&s.x>=p.x&&s.x<=p.x+p.w),`${z.name}: spawn on safe platform`)
  }
})

test('v42.38: no fixed point sits on a tier — every node and exit on the 16 maps is at ground level',()=>{
  // v44.06 exception (xxRome): Tampines' EWL transfer totem — added
  // by v43.00, after this rollout — moves up to Tier 1 (y=-185) so
  // its station art clears the centre shop row (the v43.08 flag).
  // Every other node and exit on the 16 maps stays at ground level.
  // Held-bundle exception (xxRome, 2026-12-28): Chinatown (47) and
  // MacPherson (54) gain their missing interchange transfer
  // totems on Tier 1 near the map centre
  // (portal-interchanges-held.test.js pins them).
  for(const id of BATCH){const z=stages[id]
    assert.ok(z.nodes.every(n=>n.y===0),`${z.name}: elevated node`)
    assert.ok(z.exits.every(e=>e.y===0||((id===59||id===47||id===54)&&e.transfer)),`${z.name}: elevated exit`)
  }
  // Downtown's exits are byte-identical (Bayfront arrival side at
  // the left, the Telok Ayer chain exit at the right; the Bukit
  // Panjang taxi ride arrives at its street spawn, unchanged).
  assert.deepEqual(stages[45].exits,[{x:244,y:0,step:-1,name:'Bayfront'},{x:3824,y:0,step:1,name:'Telok Ayer'}])
})

test('v42.38: Tampines — the safe hub keeps its first row verbatim as one tier; ground services byte-identical',()=>{
  const z=stages[59],m=layout(59)
  assert.equal(z.town,true);assert.equal(z.safeHub,true)
  assert.equal(z.target,0)
  assert.equal(mobMaxFor(59),0)
  // The single tier is the record's pre-rollout first row verbatim.
  assert.deepEqual(z.platformRows,[[7,45,55,93]])
  assert.deepEqual(m.platforms,[{x:280,y:-185,w:1520},{x:2200,y:-185,w:1520}])
  // The town chest re-anchors to the new tier 1 via platformSpacing
  // and stays supported by the kept row.
  assert.deepEqual(m.chests,[{x:1360,y:-185}])
  // Rest node, the four shops and both exits stay at ground,
  // byte-identical to their pre-rollout values.
  assert.deepEqual(z.nodes,[
    {shop:'hp',name:'Hawker stall',x:1550,y:0},
    {shop:'mp',name:'Drinks stall',x:1850,y:0},
    {shop:'weapon',name:'PenPen Armoury',x:2150,y:0},
    {shop:'clothing',name:'Uniqlo',x:2450,y:0},
    {service:'rest',name:'Tampines Rest Area',x:700,y:0}])
  // v43.00: a third exit joins the pair — the centre-ground EWL
  // transfer totem to Tampines EWL. The original two stay identical.
  // v44.06 SUPERSEDES the totem's spot (xxRome's fix for the v43.08
  // flag): the totem moves up to Tier 1 at x=3000, y=-185, so its
  // station art clears the centre shop row; the pair stays identical.
  assert.deepEqual(z.exits,[{x:244,y:0,step:-1,name:'Bedok Reservoir'},{x:3824,y:0,step:1,name:'Upper Changi'},{x:3000,y:-185,step:2,dest:80,transfer:true,name:'Tampines EWL'}])
})

test('v42.38: the rollout is COMPLETE — all maps converted, zero coins and exact spawns game-wide',()=>{
  // v43.00: the count grows 72 -> 97 — the 25 EWL maps are born as
  // pilot-style maps (layoutPilot on their records), so the game-wide
  // end state below covers them unchanged.
  // Pilot maps carry no rollout flag; Batches 1-3 keep theirs.
  for(const id of [2,8,15,32,61]){const z=stages[id]
    assert.equal(z.layoutPilot,true,z.name)
    assert.equal(z.layoutRollout,undefined,z.name)
  }
  for(const id of [0,1,3,4,5,6,7,9,10,11,12,13])assert.equal(stages[id].layoutRollout,1,stages[id].name)
  for(const id of [14,16,17,19,20,21,23,24,25,26,27,28,29,31,33,34,35,36,37,38,39,40,41,42])assert.equal(stages[id].layoutRollout,2,stages[id].name)
  for(const id of [62,63,64,65,66,67,68,69,70,71,72,73,74,75,76])assert.equal(stages[id].layoutRollout,3,stages[id].name)
  // The end state: every active map is a pilot/rollout map, builds
  // zero coin pickups and exactly its tuned spawn count.
  assert.equal(activeMapIds.length,456) // v58.00 authorized 2027-01-02: +66 China expansion (1 airport + 5 hubs + 60 rooms) // v57.04: +66 Taiwan expansion (1 airport + 5 hubs + 60 rooms) // v52.00: +52 international expansion (4 hubs + 48 rooms) // v50.00: +1 Tutorial Promenade (133) // v46.00: 128 + 11 hubs + 132 rooms
  for(const id of activeMapIds){const z=stages[id],m=layout(id)
    if(z.plane25d){assert.equal(m.coins.length,0);continue}
    assert.equal(z.layoutPilot,true,z.name)
    assert.equal(m.coins.length,0,z.name)
    assert.equal(m.spawns.length,mobMaxFor(id),z.name)
  }
  // Expo (61), the pilot's DTL East map, is NOT re-converted: it
  // keeps its pilot rows and carries no rollout flag.
  assert.equal(stages[61].platformRows[0].join(','),'3,23,27,46,48,72,75,91')
})

test('v42.38 migration: an elevated save on a Batch 4 map lands at street level once; everything else untouched',()=>{
  assert.equal(new Adventure(null).s.platformRolloutVersion,4)
  const oldSave=(stage,x,y,extra={})=>{const s=structuredClone(new Adventure(null).s);delete s.platformRolloutVersion;Object.assign(s,{stage,x,y,level:stages[stage].level},extra);return s}
  // Downtown (old top tier -780 at the 156 spacing): lands.
  const a=new Adventure(oldSave(45,1500,-780)).s
  assert.equal(a.y,0);assert.equal(a.x,1500);assert.equal(a.platformRolloutVersion,4)
  // Upper Changi, Type A (old top tier -624): lands.
  const b=new Adventure(oldSave(60,900,-624)).s
  assert.equal(b.y,0);assert.equal(b.x,900);assert.equal(b.platformRolloutVersion,4)
  // Tampines, the safe hub (old tier 5 at -780): lands.
  const t=new Adventure(oldSave(59,900,-780)).s
  assert.equal(t.y,0);assert.equal(t.x,900);assert.equal(t.platformRolloutVersion,4)
  // Reload is idempotent, and a save written on the NEW tiers after
  // migration keeps its position exactly.
  const a2=new Adventure(structuredClone(a)).s
  assert.equal(a2.y,0);assert.equal(a2.x,1500)
  const c=structuredClone(a);c.y=-370
  const c2=new Adventure(c).s
  assert.equal(c2.y,-370);assert.equal(c2.x,1500)
  // A street-level batch save is untouched.
  const d=new Adventure(oldSave(47,1500,0)).s
  assert.equal(d.y,0);assert.equal(d.x,1500)
  // Batch 3 maps are NOT re-migrated: a save already at marker 3
  // standing on a surviving Batch 3 tier keeps its position (the
  // Batch 4 block only advances its marker).
  const e=new Adventure(oldSave(76,1500,-370,{platformRolloutVersion:3})).s
  assert.equal(e.y,-370);assert.equal(e.x,1500);assert.equal(e.platformRolloutVersion,4)
  // Batch 1 maps are NOT re-migrated either (marker 1 save on a
  // surviving Batch 1 tier).
  const f=new Adventure(oldSave(1,1500,-370,{platformRolloutVersion:1})).s
  assert.equal(f.y,-370);assert.equal(f.x,1500);assert.equal(f.platformRolloutVersion,4)
  // A pre-Batch-1 save (no marker at all) on a Batch 1 map still
  // lands via the Batch 1 block, exactly as in v42.35.
  const g=new Adventure(oldSave(1,1500,-624)).s
  assert.equal(g.y,0);assert.equal(g.x,1500);assert.equal(g.platformRolloutVersion,4)
  // Pilot maps are never touched by the rollout markers.
  const h=new Adventure(oldSave(2,1500,-370)).s
  assert.equal(h.y,-370);assert.equal(h.x,1500);assert.equal(h.platformRolloutVersion,4)
})
