// v42.26 (xxRome, 2026-12-24): HarbourFront NE terminus swap + 2
// platform levels. The End of line sign moves to the LEFT end of the
// station (zone.terminusX=640, beside the x=405 arrival spawn, clear
// of the Outram Park stairwell at x=244) and portals.js draws a
// "Head right for CCL" board beside it; the HarbourFront CCL portal
// moves to the RIGHT end at street level on the standard right-exit
// margin (x=length-176, y=0) — it previously sat on the second
// platform tier at x=1000, y=-328. The map drops from 4 platform
// levels to 2 via a per-map pilot levels override (levels:2 on the
// harbour pilot record): dtlMapSizes (Type A stays 4 levels) and
// every other map are untouched. Coins (34, pilot-pinned), the four
// shops, the town chest and the mob-free roster (0 spawns) are
// preserved exactly. Saves standing on a removed upper tier land at
// street level once via the harbourLevelsVersion marker.
// v42.35 (xxRome, platform-layout rollout Batch 1): the rollout's
// safe-map rule supersedes the 2-level build — HarbourFront NE now
// builds ONE tier at the 195 town spacing and its coin pickups are
// removed like every rollout map (the coinCount data pin, 34, is
// unchanged). The terminus swap itself — terminusX, the CCL portal
// at street level, the 'Head right for CCL' board — is untouched and
// still pinned by the first test below. The build/scoped pins move
// to the rollout values, and the migration pins now reflect the two
// markers' combined behaviour (see the migration test).
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout} from '../dist/js/core/data.js'
import {dtlMapSizes,indexOf} from '../dist/js/world/network.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
import {Adventure} from '../dist/js/core/game.js'

const HARBOUR=13 // stages[last] — the NE1 terminus

test('v42.26: terminus and CCL portal swap ends — End of line left, CCL portal right at street level',()=>{
  const z=stages[HARBOUR]
  assert.equal(z.terminal,'NE')
  assert.equal(z.terminusX,640)
  // The way back along the NEL keeps the standard left margin.
  assert.deepEqual(z.exits.find(e=>e.step===-1),{x:244,y:0,step:-1,name:'Outram Park'})
  // The CCL portal: right end, street level, standard right-exit margin.
  const ccl=z.exits.find(e=>e.code==='CC29')
  assert.equal(ccl.x,z.length-176);assert.equal(ccl.x,3824)
  assert.equal(ccl.y,0);assert.equal(ccl.step,2)
  assert.equal(ccl.dest,indexOf('CC29'));assert.equal(ccl.name,'HarbourFront CCL')
  // Nothing remains at the portal's old second-tier landing.
  assert.ok(!z.exits.some(e=>e.y===-328))
  assert.equal(z.exits.length,2)
})

test('v42.26: HarbourFront NE builds 2 levels with coins, shops, chest and zero spawns preserved',()=>{
  const z=stages[HARBOUR],m=layout(HARBOUR)
  // v42.35: superseded build values — 1 tier at 195 (safe rule),
  // built coins 0 (rollout); the coinCount data pin stays 34.
  assert.equal(z.platformLevels,1)
  assert.deepEqual(z.platformRows,[[6,48,52,94]])
  const tiers=new Set(m.platforms.map(p=>p.y))
  assert.deepEqual([...tiers].sort((a,b)=>a-b),[-195])
  assert.equal(m.coins.length,0);assert.equal(z.coinCount,34)
  assert.equal(m.spawns.length,mobMaxFor(HARBOUR));assert.equal(m.spawns.length,0)
  assert.deepEqual(z.eliteSlots,[])
  assert.deepEqual(z.nodes.map(n=>n.shop),['hp','mp','weapon','clothing'])
  for(const p of [...m.chests,...z.nodes,...z.exits])
    assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`HarbourFront NE: unsupported ${JSON.stringify(p)}`)
  // BFS jump-reachability (361 double-jump apex): every platform is
  // reachable from the street.
  const surfaces=[{x:0,w:z.length,y:0},...m.platforms],reach=new Set([0])
  let grew=true
  while(grew){grew=false
    for(let i=1;i<surfaces.length;i++){if(reach.has(i))continue
      for(const j of reach){const a=surfaces[j],b=surfaces[i]
        if(a.y-b.y>0&&a.y-b.y<=361&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>0){reach.add(i);grew=true;break}}}}
  assert.equal(reach.size,surfaces.length,'HarbourFront NE: unreachable platform')
})

test('v42.26: the level reduction is scoped to HarbourFront NE — Type A definition and neighbours unchanged',()=>{
  assert.equal(dtlMapSizes.A.levels,4)
  assert.deepEqual(dtlMapSizes.A,{length:4000,height:1500,levels:4})
  // v42.35: the two neighbours are rollout Batch 1 maps now — Dhoby
  // Ghaut NE (safe town) builds 1 tier, Outram Park (town-combat) 3;
  // both are pinned in full by the v42.35 test file. The Type A
  // definition above is still untouched.
  assert.equal(stages[6].platformLevels,1,stages[6].name)
  assert.equal(new Set(layout(6).platforms.map(p=>p.y)).size,1,stages[6].name)
  assert.equal(stages[12].platformLevels,3,stages[12].name)
  assert.equal(new Set(layout(12).platforms.map(p=>p.y)).size,3,stages[12].name)
})

test('v42.26 migration: a save on a removed HarbourFront NE tier lands at street level once; everything else untouched',()=>{
  // Fresh saves carry the marker.
  assert.equal(new Adventure(null).s.harbourLevelsVersion,1)
  const oldSave=(stage,x,y)=>{const s=structuredClone(new Adventure(null).s);delete s.harbourLevelsVersion;Object.assign(s,{stage,x,y,level:stages[stage].level});return s}
  // v42.35: this block's threshold now reads the zone's CURRENT
  // spacing (195), so its own landing line sits at -585: the old top
  // tier (-656) still lands through this marker alone. The old third
  // tier (-492) no longer crosses this block's line — in a real save
  // (which also lacks platformRolloutVersion) the v42.35 rollout
  // marker lands ANY elevated HarbourFront save at street level;
  // that combined outcome is pinned in the v42.35 test file. The
  // saves below carry the rollout marker (fresh-save clones), so
  // they isolate this block's own behaviour.
  const a=new Adventure(oldSave(HARBOUR,1500,-492)).s
  assert.equal(a.y,-492);assert.equal(a.x,1500);assert.equal(a.harbourLevelsVersion,1)
  const b=new Adventure(oldSave(HARBOUR,900,-656)).s
  assert.equal(b.y,0);assert.equal(b.x,900);assert.equal(b.harbourLevelsVersion,1)
  // Reload is idempotent — the migrated save never moves again.
  const a2=new Adventure(structuredClone(a)).s
  assert.equal(a2.y,-492);assert.equal(a2.x,1500)
  // Saves below this block's line keep their position exactly (the
  // old v42.26 surviving tiers sat at -328/-164; both heights are
  // removed by the rollout, and the rollout marker — not this one —
  // is what lands them in real saves).
  const c=new Adventure(oldSave(HARBOUR,1500,-328)).s
  assert.equal(c.y,-328);assert.equal(c.x,1500);assert.equal(c.harbourLevelsVersion,1)
  const d=new Adventure(oldSave(HARBOUR,1500,-164)).s
  assert.equal(d.y,-164);assert.equal(d.x,1500)
  // A street-level save is untouched.
  const e=new Adventure(oldSave(HARBOUR,1500,0)).s
  assert.equal(e.y,0);assert.equal(e.x,1500)
  // The migration is scoped to HarbourFront NE: a save at the same
  // height on Outram Park (12), where -492 is a surviving tier, is
  // never touched.
  const f=new Adventure(oldSave(12,1500,-492)).s
  assert.equal(f.y,-492);assert.equal(f.x,1500);assert.equal(f.harbourLevelsVersion,1)
})
