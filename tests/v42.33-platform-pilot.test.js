// v42.33 (xxRome, 2026-12-24): platform-layout redesign PILOT on five
// maps — Buangkok NE (8, Type A), Esplanade CCL (15, Type A), Expo DTL
// (61, Type B), Bayfront (32, safe hub) and Sengkang NE (2, Type B).
// Pilot spec: elevated tiers Type A = 3 / Type B = 4 / safe = 1, tier
// spacing 185 (campaign), layouts mob-count-first (ground ~25%, the
// rest tapering over the tiers; deterministic seeded rows for 8/15/61
// from mobhp-work/gen-v42.33-layouts.mjs, seed = stage id; Sengkang
// carries the pinned right-heavy family), coin/tuna pickups removed on
// pilot maps only, chests preserved. Global with the pilot: the jump
// strengthens (first vy -824 -> -900, air vy -755 -> -825, gravity
// 1730 unchanged; apexes ~234/~197, combined ~431). Saves standing
// above a pilot map's new top tier land at street level once via the
// platformPilotVersion marker. Every other map is byte-identical.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout} from '../dist/js/core/data.js'
import {dtlMapSizes} from '../dist/js/world/network.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
import {Adventure} from '../dist/js/core/game.js'

const PILOTS=[8,15,61,32,2]
const TIERS={8:3,15:3,61:4,32:1,2:4}
const PER_TIER={8:[8,8,8,6],15:[20,23,23,15],61:[33,27,26,23,21],2:[12,13,11,8,2]}
const CHESTS={8:4,15:2,61:2,32:1,2:2}

function bfs(z,m,apex=431){
  const surfaces=[{x:0,w:z.length,y:0},...m.platforms],reach=new Set([0])
  let grew=true
  while(grew){grew=false
    for(let i=1;i<surfaces.length;i++){if(reach.has(i))continue
      for(const j of reach){const a=surfaces[j],b=surfaces[i]
        if(a.y-b.y>0&&a.y-b.y<=apex&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>0){reach.add(i);grew=true;break}}}}
  return reach.size===surfaces.length
}

test('v42.33: pilot maps build at 185 spacing with pilot tier counts, exact spawns, zero coins, chests preserved',()=>{
  for(const id of PILOTS){const z=stages[id],m=layout(id)
    assert.equal(z.layoutPilot,true,z.name)
    assert.equal(z.platformSpacing,185,z.name)
    assert.equal(z.platformLevels,TIERS[id],z.name)
    const tiers=[...new Set(m.platforms.map(p=>p.y))].sort((a,b)=>b-a)
    assert.deepEqual(tiers,Array.from({length:TIERS[id]},(_,i)=>-185*(i+1)),z.name)
    assert.equal(m.spawns.length,mobMaxFor(id),z.name)
    assert.equal(m.coins.length,0,z.name)
    assert.equal(m.chests.length,CHESTS[id],z.name)
    const elites=m.spawns.flatMap((s,i)=>s.elite?[s.slot??i]:[])
    if(z.eliteSlots)assert.deepEqual(elites,z.eliteSlots,z.name)
    else if(m.spawns.length)assert.equal(elites.length,1,`${z.name}: single-elite rule`)
    if(PER_TIER[id]){
      const perTier=[m.spawns.filter(s=>s.y===0).length,...tiers.map(y=>m.spawns.filter(s=>s.y===y).length)]
      assert.deepEqual(perTier,PER_TIER[id],z.name)
    }
    // BFS jump-reachability with the new jump (431 combined apex):
    // every platform, safe ledges included, is reachable.
    assert.ok(bfs(z,m),`${z.name}: unreachable platform`)
    // Nothing floats: every spawn/chest/node/exit is street-level or
    // fully supported on a platform at its height.
    for(const p of [...m.spawns,...m.chests,...z.nodes,...z.exits])
      assert.ok(p.y===0||m.platforms.some(t=>t.y===p.y&&p.x>=t.x&&p.x<=t.x+t.w),`${z.name}: unsupported ${JSON.stringify(p)}`)
  }
})

test('v42.33: combat pilot maps keep at least one safe platform with no spawns on it',()=>{
  for(const id of [8,15,61,2]){const z=stages[id],m=layout(id)
    const safe=m.platforms.filter(p=>p.safe)
    assert.ok(safe.length>=1,`${z.name}: no safe platform`)
    for(const p of safe)assert.ok(!m.spawns.some(s=>s.y===p.y&&s.x>=p.x&&s.x<=p.x+p.w),`${z.name}: spawn on safe platform`)
  }
})

test('v42.33: Sengkang carries the pinned right-heavy family',()=>{
  const z=stages[2],m=layout(2)
  assert.deepEqual(z.platformRows,[[4,22,34,94],[38,94],[48,94],[80,98]])
  const authored=m.platforms.filter(p=>!p.safe)
  const byTier=y=>authored.filter(p=>p.y===y)
  // Tier 1: a short left segment plus a long centre-right segment.
  assert.equal(byTier(-185).length,2)
  assert.ok(byTier(-185)[0].x<800&&byTier(-185)[0].w<=800,'tier 1 short left segment')
  assert.ok(byTier(-185)[1].w>=2000,'tier 1 long centre-right segment')
  // Tiers 2-4: right-side only, each shorter than the one below.
  for(const y of [-370,-555,-740])for(const p of byTier(y))assert.ok(p.x>=1600,`tier at ${y} starts right: ${p.x}`)
  assert.ok(byTier(-370)[0].w>byTier(-555)[0].w&&byTier(-555)[0].w>byTier(-740)[0].w,'tiers lengthen downward')
  // Spawns ride heaviest on the long tier 1 and taper up the right side.
  const perTier=[...new Set(m.platforms.map(p=>p.y))].sort((a,b)=>b-a).map(y=>m.spawns.filter(s=>s.y===y).length)
  assert.deepEqual(perTier,[13,11,8,2])
})

test('v42.33: Bayfront stays a mob-free hub — one tier, Promenade portal re-anchored to -185, Downtown at street',()=>{
  const z=stages[32],m=layout(32)
  assert.equal(z.hub,true);assert.equal(m.spawns.length,0)
  assert.deepEqual([...new Set(m.platforms.map(p=>p.y))],[-185])
  const prom=z.exits.find(e=>e.code==='DT15'),down=z.exits.find(e=>e.code==='DT17')
  // v43.08 (xxRome): Promenade portal nudged 3620 -> 3450 so its
  // station art clears the Downtown board below (portal-overlap fix).
  assert.deepEqual([prom.x,prom.y,prom.step],[3450,-185,2])
  assert.deepEqual([down.x,down.y,down.step],[3824,0,3])
  // The tier 1 segment under the Promenade portal fully supports its
  // structure (centre +/-120) and trigger box (+/-95).
  const seg=m.platforms.find(p=>p.y===-185&&prom.x>=p.x&&prom.x<=p.x+p.w)
  assert.ok(seg&&seg.x<=prom.x-120&&seg.x+seg.w>=prom.x+120,'Promenade portal structure supported')
  // Rest dome and the four shops stay at ground level.
  assert.ok(z.nodes.every(n=>n.y===0))
  assert.equal(z.nodes.find(n=>n.service==='rest').dome,true)
})

test('v42.33: the pilot is scoped — size definitions and non-pilot maps keep their geometry',()=>{
  assert.deepEqual(dtlMapSizes.A,{length:4000,height:1500,levels:4})
  assert.deepEqual(dtlMapSizes.B,{length:4000,height:1800,levels:5})
  // v42.35: Hougang Central (1), Punggol (3) and Punggol Coast (9)
  // leave this non-pilot list — they join the platform-layout
  // rollout Batch 1 and are pinned by the v42.35 test file.
  // v42.36: Bras Basah (14), Promenade (16) and HarbourFront CCL
  // (33) leave this non-pilot list — they join the platform-layout
  // rollout Batch 2 and are pinned by the v42.36 test file.
  // v42.37: Promenade DTL (62) leaves this non-pilot list — it
  // joins the platform-layout rollout Batch 3 and is pinned by
  // the v42.37 test file. Downtown (45, Batch 4) remains.
  // v42.38: Downtown (45) leaves this non-pilot list — it joins
  // the platform-layout rollout Batch 4 and is pinned by the
  // v42.38 test file. The rollout is COMPLETE: no non-pilot map
  // remains anywhere in the game, so the loop below is gone; the
  // size definitions above are the surviving pin of this test.
  assert.equal(stages[45].layoutPilot,true)
  assert.equal(stages[45].layoutRollout,4)
})

test('v42.33 migration: a save above a pilot map top tier lands at street level once; everything else untouched',()=>{
  // Fresh saves carry the marker.
  assert.equal(new Adventure(null).s.platformPilotVersion,1)
  const oldSave=(stage,x,y)=>{const s=structuredClone(new Adventure(null).s);delete s.platformPilotVersion;Object.assign(s,{stage,x,y,level:stages[stage].level});return s}
  // Buangkok (Type A pilot, new top tier -555): old top tier -624 lands.
  const a=new Adventure(oldSave(8,1500,-624)).s
  assert.equal(a.y,0);assert.equal(a.x,1500);assert.equal(a.platformPilotVersion,1)
  // Reload is idempotent — the migrated save never moves again.
  const a2=new Adventure(structuredClone(a)).s
  assert.equal(a2.y,0);assert.equal(a2.x,1500)
  // Expo (Type B pilot, new top tier -740): old top tier -780 lands.
  const b=new Adventure(oldSave(61,900,-780)).s
  assert.equal(b.y,0);assert.equal(b.x,900);assert.equal(b.platformPilotVersion,1)
  // Bayfront (safe pilot, new top tier -185): an old second-tier save lands.
  const c=new Adventure(oldSave(32,3620,-328)).s
  assert.equal(c.y,0);assert.equal(c.x,3620);assert.equal(c.platformPilotVersion,1)
  // A save on a SURVIVING pilot tier keeps its position exactly.
  const d=new Adventure(oldSave(2,1500,-370)).s
  assert.equal(d.y,-370);assert.equal(d.x,1500);assert.equal(d.platformPilotVersion,1)
  const e=new Adventure(oldSave(32,1500,-185)).s
  assert.equal(e.y,-185);assert.equal(e.x,1500)
  // A street-level pilot save is untouched.
  const f=new Adventure(oldSave(15,1500,0)).s
  assert.equal(f.y,0);assert.equal(f.x,1500)
  // Non-pilot maps are never touched by this migration, whatever their y.
  // (v42.36: the example map is Downtown DTL now — Kent Ridge, used
  // here before, joined layoutPilot in rollout Batch 2, so the
  // pilot block legitimately governs its saves; pinned by v42.36.)
  // (v42.38: Downtown joined layoutPilot in rollout Batch 4, so no
  // non-pilot map remains to exemplify this case. The pilot block
  // only ever lands saves ABOVE a pilot map's top tier, so a
  // Downtown save on a surviving tier keeps its position here —
  // its elevated saves are governed by the rollout marker, pinned
  // by the v42.38 test file. This save is cloned from a current
  // save, so its rollout marker is already at the final value.)
  const g=new Adventure(oldSave(45,1500,-370)).s
  assert.equal(g.y,-370);assert.equal(g.x,1500);assert.equal(g.platformPilotVersion,1)
})
