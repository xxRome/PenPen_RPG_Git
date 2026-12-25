import test from 'node:test'
import assert from 'node:assert/strict'
// v42.34 — DTL boss-gate quota cap (xxRome, 2026-12-24): "for the number
// of mobs to kill before the first boss spawns, the max shouldnt be more
// than 700 for DTL". The cap lives in the network.js zone-target
// derivation (DT zones only): pacing() itself is untouched, and
// spawnQuota — snapshotted from the record quota before the pacing
// override, and the value districts.js allocates ground spawns from —
// is untouched, so no map's spawn total moves.
import {Adventure} from '../dist/js/core/game.js'
import {stages,layout} from '../dist/js/core/data.js'
import {pacing} from '../dist/js/progression/balance.js'
import {dtlWest,dtlEast,activeMapIds,lock,stop,bayfront} from '../dist/js/world/network.js'
import {blankStop} from '../dist/js/world/journey.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
const copy=v=>JSON.parse(JSON.stringify(v))

test('DTL targets capped at 700; pacing() itself unchanged',()=>{
  // The raw pacing curve still grows past 700 — only the zone target caps.
  assert.equal(pacing(150).quota,893)
  assert.equal(pacing(160).quota,1073)
  assert.equal(pacing(192).quota,1723)
  for(const id of [...dtlWest,...dtlEast]){
    const z=stages[id]
    if(!z.boss){assert.equal(z.target,0,z.name);continue} // Tampines hub
    assert.equal(z.target,Math.min(pacing(z.level).quota,700),z.name)
    assert.ok(z.target<=700,z.name)
  }
  // West maps at Lv<=138 sit under the cap and keep their exact quotas.
  for(const [id,target] of [[62,451],[63,469],[64,484],[65,502],[66,517],[67,584],[68,601],[69,620],[70,637],[71,657]])
    assert.equal(stages[id].target,target,stages[id].name)
  // The 21 maps the cap actually bites on (West 72-76, East boss maps).
  for(const id of [72,73,74,75,76,45,46,47,48,49,50,51,52,53,54,55,56,57,58,60,61]){
    assert.ok(pacing(stages[id].level).quota>700,stages[id].name)
    assert.equal(stages[id].target,700,stages[id].name)
  }
})

test('NEL/CCL quotas untouched — all were already below 700',()=>{
  for(const z of stages.filter(Boolean)){
    if(z.dungeon||!z.boss||z.line==='DT'||z.line==='EW'||z.line==='NS')continue // v43.00: EW joins DT under the 700 cap — excluded here, pinned in v43.00-ewl.test.js // v44.00: NS joins the cap too — excluded here, pinned in v44.00-nsl.test.js
    const halved=[9,3,2,8].includes(stages.indexOf(z))
    assert.equal(z.target,halved?Math.ceil(pacing(z.level).quota/2):pacing(z.level).quota,z.name)
  }
  const maxOther=Math.max(...stages.filter(Boolean).filter(z=>z.boss&&z.line!=='DT'&&z.line!=='EW'&&z.line!=='NS').map(z=>z.target)) // v44.00: NS excluded (capped at 700)
  assert.equal(maxOther,410) // Marina Bay CCL, the highest non-DTL quota
})

test('spawn allocation untouched: spawnQuota and per-map totals unchanged',()=>{
  for(const id of [...dtlWest,...dtlEast])assert.equal(stages[id].spawnQuota,stages[id].boss?24:0,stages[id].name)
  for(const id of activeMapIds)if(!stages[id].plane25d)assert.equal(layout(id).spawns.length,mobMaxFor(id),stages[id].name)
})

test('existing saves: kills past the new cap open the boss gate, no progress lost',()=>{
  // Expo as the current stage, killCount at the OLD uncapped target:
  // the load sanitiser clamps to the new target and the gate is open.
  const g=new Adventure(null);Object.assign(g.s,{stage:61,killCount:1723})
  const h=new Adventure(copy(g.s))
  assert.equal(h.s.killCount,700);assert.ok(h.goal)
  assert.equal(new Adventure(copy(h.s)).s.killCount,700) // reload idempotent
  // Progress below the cap is kept exactly.
  const g2=new Adventure(null);Object.assign(g2.s,{stage:61,killCount:650})
  const h2=new Adventure(copy(g2.s))
  assert.equal(h2.s.killCount,650);assert.ok(!h2.goal)
  // The DTL East gate reads Bukit Panjang's stop: 800 pre-cap kills
  // (boss already cleared, Lv170) sanitise to 700 and the gate opens.
  const g3=new Adventure(null)
  Object.assign(g3.s,{stage:bayfront,level:170,finished:true,stops:{[76]:{...blankStop(),killCount:800,bossCleared:true}}})
  const h3=new Adventure(copy(g3.s))
  assert.equal(stop(h3.s,76).killCount,700)
  assert.equal(lock(h3.s,3),'')
  // Non-DTL control: Marina Bay's 410 quota is untouched by the cap.
  const g4=new Adventure(null);Object.assign(g4.s,{stage:31,killCount:410})
  const h4=new Adventure(copy(g4.s))
  assert.equal(h4.s.killCount,410);assert.ok(h4.goal)
})
