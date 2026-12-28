// v42.36 (xxRome, 2026-12-24): platform-layout rollout Batch 2 —
// the 24 remaining CCL maps join the v42.33 pilot spec: Bras Basah
// (14), Promenade (16), Stadium (17), Paya Lebar (19), MacPherson
// (20), Bishan (21), Botanic Gardens (23), Holland Village (24),
// Buona Vista (25), one-north (26), Kent Ridge (27), Haw Par Villa
// (28), Labrador Park (29), Marina Bay (31), HarbourFront CCL (33),
// Keppel (34), Telok Blangah (35), Pasir Panjang (36), Lorong Chuan
// (37), Serangoon CCL (38), Tai Seng (39), Mountbatten (40), Nicoll
// Highway (41) and Dhoby Ghaut CCL (42). Elevated tiers Type A = 3 /
// Type B = 4; spacing 185 campaign / 195 town; layouts
// mob-count-first and seeded-deterministic (mulberry32 seeded from
// the stage id, rows frozen as authored data in circle.js); coin
// pickups removed on all 24; chests kept. The three towns with no
// authored eliteSlots (Promenade, Marina Bay, Dhoby Ghaut CCL) get
// a single-segment top tier so their single elite lane survives
// (the v42.19 two-segment-top warning). No Batch 2 map carries an
// elevated node or exit — CCL town records have no transfers, so
// the only tier-pinned fixed point is the town chest, which
// re-anchors to the new tier 1 automatically via platformSpacing.
// Saves standing at any elevated position on a batch map land at
// street level once via platformRolloutVersion 2; Batch 1 maps,
// pilot maps and unconverted maps are never touched by it.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout} from '../dist/js/core/data.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
import {Adventure} from '../dist/js/core/game.js'

const BATCH=[14,16,17,19,20,21,23,24,25,26,27,28,29,31,33,34,35,36,37,38,39,40,41,42]
const SPACING={14:185,16:195,17:185,19:195,20:195,21:195,23:195,24:185,25:195,26:185,27:185,28:185,29:185,31:195,33:185,34:185,35:185,36:185,37:185,38:195,39:185,40:185,41:185,42:195}
const TIERS={14:3,16:4,17:4,19:4,20:3,21:3,23:3,24:3,25:4,26:4,27:4,28:3,29:3,31:4,33:4,34:3,35:4,36:3,37:3,38:4,39:4,40:3,41:4,42:4}
// [ground, tier1..tierN] for combat maps; [tier1..tierN] for towns
// (town patrols never use the street).
const PER_TIER={14:[16,18,16,12],16:[21,24,28,14],17:[23,23,21,15,10],19:[18,21,24,20],20:[16,22,21],21:[21,28,25],23:[22,26,26],24:[15,18,15,9],25:[19,22,24,21],26:[22,19,20,15,12],27:[23,19,19,18,13],28:[19,24,20,14],29:[20,21,21,16],31:[26,32,30,19],33:[23,20,20,16,11],34:[20,22,19,17],35:[21,18,19,15,12],36:[20,22,21,15],37:[14,17,16,10],38:[20,21,22,22],39:[22,20,18,16,12],40:[16,20,17,12],41:[24,20,20,17,13],42:[21,26,27,17]}
const CHESTS={14:2,16:1,17:2,19:1,20:1,21:1,23:1,24:2,25:1,26:2,27:2,28:2,29:2,31:1,33:2,34:2,35:2,36:2,37:2,38:1,39:2,40:2,41:2,42:1}

function bfs(z,m,apex=431){
  const surfaces=[{x:0,w:z.length,y:0},...m.platforms],reach=new Set([0])
  let grew=true
  while(grew){grew=false
    for(let i=1;i<surfaces.length;i++){if(reach.has(i))continue
      for(const j of reach){const a=surfaces[j],b=surfaces[i]
        if(a.y-b.y>0&&a.y-b.y<=apex&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>0){reach.add(i);grew=true;break}}}}
  return reach.size===surfaces.length
}

test('v42.36: Batch 2 maps build at rollout spacing/tier counts, exact spawns, zero coins, chests preserved',()=>{
  for(const id of BATCH){const z=stages[id],m=layout(id),sp=SPACING[id]
    assert.equal(z.layoutPilot,true,z.name)
    assert.equal(z.layoutRollout,2,z.name)
    assert.equal(z.platformSpacing,sp,z.name)
    assert.equal(z.platformLevels,TIERS[id],z.name)
    const tiers=[...new Set(m.platforms.map(p=>p.y))].sort((a,b)=>b-a)
    assert.deepEqual(tiers,Array.from({length:TIERS[id]},(_,i)=>-sp*(i+1)),z.name)
    assert.equal(m.spawns.length,mobMaxFor(id),z.name)
    assert.equal(m.coins.length,0,z.name)
    assert.equal(m.chests.length,CHESTS[id],z.name)
    const elites=m.spawns.flatMap((s,i)=>s.elite?[s.slot??i]:[])
    if(z.eliteSlots)assert.deepEqual(elites,z.eliteSlots,z.name)
    else assert.equal(elites.length,1,`${z.name}: single-elite rule (as before)`)
    const perTier=z.town?tiers.map(y=>m.spawns.filter(s=>s.y===y).length)
      :[m.spawns.filter(s=>s.y===0).length,...tiers.map(y=>m.spawns.filter(s=>s.y===y).length)]
    assert.deepEqual(perTier,PER_TIER[id],z.name)
    assert.ok(bfs(z,m),`${z.name}: unreachable platform`)
    for(const p of [...m.spawns,...m.chests,...z.nodes,...z.exits])
      assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`${z.name}: unsupported ${JSON.stringify(p)}`)
  }
})

test('v42.36: every Batch 2 map keeps at least one safe platform with no spawns on it',()=>{
  for(const id of BATCH){const z=stages[id],m=layout(id)
    const safe=m.platforms.filter(p=>p.safe)
    assert.ok(safe.length>=1,`${z.name}: no safe platform`)
    for(const p of safe)assert.ok(!m.spawns.some(s=>s.y===p.y&&s.x>=p.x&&s.x<=p.x+p.w),`${z.name}: spawn on safe platform`)
  }
})

test('v42.36: no fixed point sits on a tier — every node and exit on the 24 maps is at ground level',()=>{
  // CCL town records carry no transfers, so their only nodes are
  // the four street shops; combat maps carry no nodes at all. The
  // town chest is the one tier-pinned item and it re-anchors via
  // platformSpacing (asserted here at the new tier 1 height).
  // v44.06 exception (xxRome): Paya Lebar (19) and Buona Vista (25)
  // EWL transfer totems — added by v43.00, after this rollout — move
  // up to Tier 1 (y=-195) so their station art clears the centre
  // shop row (the v43.08 flag). Everything else stays at ground.
  // Held-bundle exception (xxRome, 2026-12-28): Serangoon (38),
  // MacPherson (20) and Botanic Gardens (23) gain their missing
  // interchange transfer totems on Tier 1 near the map centre
  // (portal-interchanges-held.test.js pins them). Same exemption
  // shape as v44.06: transfer-flagged exits only.
  for(const id of BATCH){const z=stages[id],m=layout(id)
    assert.ok(z.nodes.every(n=>n.y===0),`${z.name}: elevated node`)
    assert.ok(z.exits.every(e=>e.y===0||((id===19||id===25||id===38||id===20||id===23)&&e.transfer)),`${z.name}: elevated exit`)
    if(z.town){
      assert.equal(z.nodes.length,4,z.name)
      assert.deepEqual(m.chests.map(c=>[c.x,c.y]),[[Math.round(z.length*.34),-195]],z.name)
    }
  }
  // Marina Bay's interchange identity is untouched: the NS27 record
  // still resolves onto the CC line, ground exits/nodes unchanged.
  const marina=stages[31]
  assert.equal(marina.line,'CC');assert.deepEqual(marina.codes,['NS27'])
})

test('v42.36: the three unauthored-elite towns keep a single-segment top tier',()=>{
  for(const id of [16,31,42]){const z=stages[id],m=layout(id)
    const top=m.platforms.filter(p=>p.y===-195*TIERS[id]&&!p.safe)
    assert.equal(top.length,1,`${z.name}: top tier segments`)
    const elites=m.spawns.filter(s=>s.elite)
    assert.equal(elites.length,1,`${z.name}: single elite`)
  }
})

test('v42.36: the rollout is scoped — pilot maps, Batch 1 maps and unconverted maps keep their geometry',()=>{
  for(const id of [2,8,15,32,61]){const z=stages[id]
    assert.equal(z.layoutPilot,true,z.name)
    assert.notEqual(z.layoutRollout,2,z.name)
  }
  for(const id of [0,1,3,4,5,6,7,9,10,11,12,13]){const z=stages[id]
    assert.equal(z.layoutRollout,1,z.name)
  }
  // v42.37: Promenade DTL (62) is a rollout Batch 3 map now
  // (pinned by the v42.37 test file); Downtown (45, Batch 4) is
  // the remaining unconverted example.
  // v42.38: Downtown (45) is a rollout Batch 4 map now (pinned by
  // the v42.38 test file) — the rollout is COMPLETE and no
  // unconverted map remains, so the example loop is gone.
  assert.equal(stages[45].layoutRollout,4)
})

test('v42.36 migration: an elevated save on a Batch 2 map lands at street level once; everything else untouched',()=>{
  // v42.37: the rollout marker advances to 3 with Batch 3 — fresh
  // saves are born at 3, and the Batch 2 landings below now end at
  // marker 3 (the Batch 3 block runs last and only advances the
  // marker on non-Batch-3 maps). Landing behaviour unchanged.
  // v42.38: the marker advances to 4 with Batch 4 — the FINAL
  // batch. Fresh saves are born at 4, and the Batch 2 landings
  // below now end at marker 4 (the Batch 3/4 blocks run after and
  // only advance the marker on maps their batches did not
  // convert). Landing behaviour unchanged.
  assert.equal(new Adventure(null).s.platformRolloutVersion,4)
  const oldSave=(stage,x,y,extra={})=>{const s=structuredClone(new Adventure(null).s);delete s.platformRolloutVersion;Object.assign(s,{stage,x,y,level:stages[stage].level},extra);return s}
  // Kent Ridge (old top tier -780 at the 156 spacing): lands.
  const a=new Adventure(oldSave(27,1500,-780)).s
  assert.equal(a.y,0);assert.equal(a.x,1500);assert.equal(a.platformRolloutVersion,4)
  // Promenade CCL, a town (old top tier -820 at the 164 spacing): lands.
  const b=new Adventure(oldSave(16,900,-820)).s
  assert.equal(b.y,0);assert.equal(b.x,900);assert.equal(b.platformRolloutVersion,4)
  // Reload is idempotent, and a save written on the NEW tiers after
  // migration keeps its position exactly.
  const a2=new Adventure(structuredClone(a)).s
  assert.equal(a2.y,0);assert.equal(a2.x,1500)
  const c=structuredClone(a);c.y=-370
  const c2=new Adventure(c).s
  assert.equal(c2.y,-370);assert.equal(c2.x,1500)
  // A street-level batch save is untouched.
  const d=new Adventure(oldSave(33,1500,0)).s
  assert.equal(d.y,0);assert.equal(d.x,1500)
  // Batch 1 maps are NOT re-migrated: a save already at marker 1
  // standing on a surviving Batch 1 tier keeps its position (the
  // Batch 2/3 blocks only advance its marker).
  const e=new Adventure(oldSave(1,1500,-370,{platformRolloutVersion:1})).s
  assert.equal(e.y,-370);assert.equal(e.x,1500);assert.equal(e.platformRolloutVersion,4)
  // A pre-Batch-1 save (no marker at all) on a Batch 1 map still
  // lands via the Batch 1 block, exactly as in v42.35.
  const f=new Adventure(oldSave(1,1500,-624)).s
  assert.equal(f.y,0);assert.equal(f.x,1500);assert.equal(f.platformRolloutVersion,4)
  // Pilot maps are never touched by the rollout markers.
  const g=new Adventure(oldSave(2,1500,-370)).s
  assert.equal(g.y,-370);assert.equal(g.x,1500);assert.equal(g.platformRolloutVersion,4)
  // Batch 4 maps were the last unconverted maps; Downtown is one
  // now, so a marker-less save there LANDS via the Batch 4 block
  // (pinned in full by the v42.38 test file) — no unconverted map
  // remains to exemplify the untouched case.
  const h=new Adventure(oldSave(45,1500,-780)).s
  assert.equal(h.y,0);assert.equal(h.x,1500);assert.equal(h.platformRolloutVersion,4)
})
