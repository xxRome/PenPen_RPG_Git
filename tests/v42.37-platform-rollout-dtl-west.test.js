// v42.37 (xxRome, 2026-12-24): platform-layout rollout Batch 3 —
// the 15 DTL West maps (ids 62-76) join the v42.33 pilot spec:
// Promenade DTL (62), Bugis (63), Rochor (64), Little India DTL
// (65), Newton (66), Stevens (67), Botanic Gardens DTL (68),
// Tan Kah Kee (69), Sixth Avenue (70), King Albert Park (71),
// Beauty World (72), Hume (73), Hillview (74), Cashew (75) and
// Bukit Panjang (76). Elevated tiers Type A = 3 / Type B = 4 at
// the 185 campaign spacing (DTL maps are campaign maps — 185 for
// all fifteen); layouts mob-count-first and seeded-deterministic
// (mulberry32 seeded from the stage id, rows frozen as authored
// data in the downtown-line.js records — nothing re-rolls per
// load); coin pickups removed on all 15; chests kept; every map
// keeps its single elite (the district() single-elite rule, its
// slot remapped under the v38.15 rule). Bugis (63) is town:true —
// it keeps its amenities AND its mobs/boss/quota: it takes
// town-style rows at 185 like the earlier batches' town-combat
// maps, with a single-segment top tier so its single marketLane
// elite survives (the v42.36 unauthored-elite town treatment);
// its four shops stay at ground and its town chest re-anchors to
// the new tier 1 via platformSpacing. Bukit Panjang's v42.31 taxi
// stand portal is at ground and unchanged. Saves standing at any
// elevated position on a batch map land at street level once via
// platformRolloutVersion 3; Batch 1/2 maps, pilot maps and
// unconverted maps (Batch 4) are never touched by it.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout} from '../dist/js/core/data.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
import {Adventure} from '../dist/js/core/game.js'

const BATCH=[62,63,64,65,66,67,68,69,70,71,72,73,74,75,76]
const TIERS={62:4,63:3,64:3,65:4,66:3,67:3,68:4,69:3,70:3,71:4,72:3,73:3,74:3,75:3,76:4}
// [ground, tier1..tierN] for combat maps; [tier1..tierN] for
// Bugis, the batch's town (town patrols never use the street).
const PER_TIER={62:[25,21,20,20,14],63:[29,36,25],64:[23,25,23,19],65:[25,20,20,18,17],66:[23,24,23,20],67:[23,23,23,21],68:[25,21,20,18,16],69:[23,23,22,22],70:[23,23,23,21],71:[25,20,20,20,15],72:[23,23,23,21],73:[23,23,23,21],74:[23,23,23,21],75:[23,23,23,21],76:[25,20,19,18,18]}
const CHESTS={62:2,63:1,64:2,65:2,66:2,67:2,68:2,69:2,70:2,71:2,72:2,73:2,74:2,75:2,76:2}

function bfs(z,m,apex=431){
  const surfaces=[{x:0,w:z.length,y:0},...m.platforms],reach=new Set([0])
  let grew=true
  while(grew){grew=false
    for(let i=1;i<surfaces.length;i++){if(reach.has(i))continue
      for(const j of reach){const a=surfaces[j],b=surfaces[i]
        if(a.y-b.y>0&&a.y-b.y<=apex&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>0){reach.add(i);grew=true;break}}}}
  return reach.size===surfaces.length
}

test('v42.37: Batch 3 maps build at rollout spacing/tier counts, exact spawns, zero coins, chests preserved',()=>{
  for(const id of BATCH){const z=stages[id],m=layout(id)
    assert.equal(z.layoutPilot,true,z.name)
    assert.equal(z.layoutRollout,3,z.name)
    assert.equal(z.platformSpacing,185,z.name)
    assert.equal(z.platformLevels,TIERS[id],z.name)
    const tiers=[...new Set(m.platforms.map(p=>p.y))].sort((a,b)=>b-a)
    assert.deepEqual(tiers,Array.from({length:TIERS[id]},(_,i)=>-185*(i+1)),z.name)
    assert.equal(m.spawns.length,mobMaxFor(id),z.name)
    assert.equal(m.coins.length,0,z.name)
    assert.equal(m.chests.length,CHESTS[id],z.name)
    // No DTL West map authors eliteSlots: each keeps exactly one
    // elite, as before (its slot remapped under the v38.15 rule).
    assert.equal(z.eliteSlots,undefined,z.name)
    const elites=m.spawns.flatMap((s,i)=>s.elite?[s.slot??i]:[])
    assert.equal(elites.length,1,`${z.name}: single-elite rule (as before)`)
    const perTier=z.town?tiers.map(y=>m.spawns.filter(s=>s.y===y).length)
      :[m.spawns.filter(s=>s.y===0).length,...tiers.map(y=>m.spawns.filter(s=>s.y===y).length)]
    assert.deepEqual(perTier,PER_TIER[id],z.name)
    assert.ok(bfs(z,m),`${z.name}: unreachable platform`)
    for(const p of [...m.spawns,...m.chests,...z.nodes,...z.exits])
      assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`${z.name}: unsupported ${JSON.stringify(p)}`)
  }
})

test('v42.37: every Batch 3 map keeps at least one safe platform with no spawns on it',()=>{
  for(const id of BATCH){const z=stages[id],m=layout(id)
    const safe=m.platforms.filter(p=>p.safe)
    assert.ok(safe.length>=1,`${z.name}: no safe platform`)
    for(const p of safe)assert.ok(!m.spawns.some(s=>s.y===p.y&&s.x>=p.x&&s.x<=p.x+p.w),`${z.name}: spawn on safe platform`)
  }
})

test('v42.37: no fixed point sits on a tier — every node and exit on the 15 maps is at ground level',()=>{
  // v44.06 exception (xxRome): Bugis' (63) EWL transfer totem —
  // added by v43.00, after this rollout — moves up to Tier 1
  // (y=-185) so its station art clears the centre shop row (the
  // v43.08 flag). Everything else stays at ground level.
  // Held-bundle exception (xxRome, 2026-12-28): Little India (65)
  // and Botanic Gardens (68) gain their missing interchange
  // transfer totems on Tier 1 near the map centre
  // (portal-interchanges-held.test.js pins them).
  for(const id of BATCH){const z=stages[id]
    assert.ok(z.nodes.every(n=>n.y===0),`${z.name}: elevated node`)
    assert.ok(z.exits.every(e=>e.y===0||((id===63||id===65||id===68)&&e.transfer)),`${z.name}: elevated exit`)
  }
  // Bugis keeps its four street shops, and its town chest sits on
  // the new tier 1 at the spacing-derived height.
  const bugis=stages[63],bm=layout(63)
  assert.equal(bugis.town,true)
  assert.deepEqual(bugis.nodes.map(n=>[n.shop,n.x,n.y]),[['hp',1550,0],['mp',1850,0],['weapon',2150,0],['clothing',2450,0]])
  assert.deepEqual(bm.chests.map(c=>[c.x,c.y]),[[Math.round(bugis.length*.34),-185]])
  // Bukit Panjang's v42.31 taxi stand portal is byte-identical:
  // still a ground-level one-way portal step to Downtown.
  const bp=stages[76]
  assert.deepEqual(bp.exits.find(e=>e.taxi),{x:3730,y:0,step:4,dest:45,code:'DT17',name:'Downtown',taxi:true})
  assert.equal(bp.right,undefined)
})

test('v42.37: Bugis keeps a single-segment top tier so its single marketLane elite survives',()=>{
  const z=stages[63],m=layout(63)
  const top=m.platforms.filter(p=>p.y===-185*TIERS[63]&&!p.safe)
  assert.equal(top.length,1)
  const elites=m.spawns.filter(s=>s.elite)
  assert.equal(elites.length,1)
  assert.equal(elites[0].y,-185*TIERS[63])
})

test('v42.37: the rollout is scoped — pilot maps, Batch 1/2 maps and unconverted maps keep their geometry',()=>{
  for(const id of [2,8,15,32,61]){const z=stages[id]
    assert.equal(z.layoutPilot,true,z.name)
    assert.notEqual(z.layoutRollout,3,z.name)
  }
  for(const id of [0,1,3,4,5,6,7,9,10,11,12,13])assert.equal(stages[id].layoutRollout,1,stages[id].name)
  for(const id of [14,16,17,19,20,21,23,24,25,26,27,28,29,31,33,34,35,36,37,38,39,40,41,42])assert.equal(stages[id].layoutRollout,2,stages[id].name)
  // v42.38: Batch 4 (DTL East, incl. the Tampines hub) is
  // converted now — it carries layoutRollout:4 and its coin
  // pickups are gone (pinned by the v42.38 test file). The
  // rollout is COMPLETE: every map in the game is converted.
  for(const id of [45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60]){const z=stages[id]
    assert.equal(z.layoutPilot,true,z.name)
    assert.equal(z.layoutRollout,4,z.name)
    assert.equal(layout(id).coins.length,0,z.name)
  }
})

test('v42.37 migration: an elevated save on a Batch 3 map lands at street level once; everything else untouched',()=>{
  // v42.38: the rollout marker advances to 4 with Batch 4 — the
  // FINAL batch. Fresh saves are born at 4, and the Batch 3
  // landings below now end at marker 4 (the Batch 4 block runs
  // last and only advances the marker on non-Batch-4 maps).
  // Landing behaviour unchanged.
  assert.equal(new Adventure(null).s.platformRolloutVersion,4)
  const oldSave=(stage,x,y,extra={})=>{const s=structuredClone(new Adventure(null).s);delete s.platformRolloutVersion;Object.assign(s,{stage,x,y,level:stages[stage].level},extra);return s}
  // Bukit Panjang (old top tier -780 at the 156 spacing): lands.
  const a=new Adventure(oldSave(76,1500,-780)).s
  assert.equal(a.y,0);assert.equal(a.x,1500);assert.equal(a.platformRolloutVersion,4)
  // Bugis, the town (old top tier -624 at the 156 spacing): lands.
  const b=new Adventure(oldSave(63,900,-624)).s
  assert.equal(b.y,0);assert.equal(b.x,900);assert.equal(b.platformRolloutVersion,4)
  // Reload is idempotent, and a save written on the NEW tiers after
  // migration keeps its position exactly.
  const a2=new Adventure(structuredClone(a)).s
  assert.equal(a2.y,0);assert.equal(a2.x,1500)
  const c=structuredClone(a);c.y=-370
  const c2=new Adventure(c).s
  assert.equal(c2.y,-370);assert.equal(c2.x,1500)
  // A street-level batch save is untouched.
  const d=new Adventure(oldSave(62,1500,0)).s
  assert.equal(d.y,0);assert.equal(d.x,1500)
  // Batch 2 maps are NOT re-migrated: a save already at marker 2
  // standing on a surviving Batch 2 tier keeps its position (the
  // Batch 3 block only advances its marker).
  const e=new Adventure(oldSave(27,1500,-370,{platformRolloutVersion:2})).s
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
  // Batch 4 maps were the last unconverted maps; Downtown is one
  // now, so a marker-less save there LANDS via the Batch 4 block
  // (pinned in full by the v42.38 test file) — no unconverted map
  // remains to exemplify the untouched case.
  const i=new Adventure(oldSave(45,1500,-780)).s
  assert.equal(i.y,0);assert.equal(i.x,1500);assert.equal(i.platformRolloutVersion,4)
})
