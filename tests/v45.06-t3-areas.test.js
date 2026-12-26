// v45.06 Changi Airport T3 three-area regeneration (xxRome via the
// Changi Airport T3 Map chat, 2026-12-25; implemented in the T3
// chat on xxRome's instruction):
//  - The panorama is regenerated FULLY INDOORS as three areas, one
//    generated panel each, seams engineered onto the area
//    boundaries (plain stone columns at x 3200 / 6400): GENERAL
//    (entrance doors, Green Wall + sandstone waterfall, SIA
//    check-in, ICA immigration), RETAIL (DFS / Kopi / Travel /
//    Lounge), BOARDING (Butterfly Garden, windows + SIA jet, Gate
//    A1). Floor line row 676/800 (floorTop .845) at every base —
//    tier/bgDrop 92 -> 62.
//  - Every T3 node/prop re-centred on the new art; the EWL doors
//    portal moves to the painted entrance doors (x 200); the T3
//    return landing moves beside the re-centred Gate A1 (8900).
//  - Two GLASS PARTITIONS (full-height glass wall with a door,
//    xxRome's approved asset) stand as prop tiles on the two area
//    seams, posts on the seam lines, both facing the same way.
//  Menus, prices, buffs, Bags, tickets, the portal lock and the
//  save format are unchanged.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout} from '../dist/js/core/data.js'
import {T3_ID,T3_WORLD} from '../dist/js/world/t3.js'
import {T3_RETURN_X} from '../dist/js/world/airports.js'

const sha=p=>createHash('sha256').update(readFileSync(new URL('../dist/'+p,import.meta.url))).digest('hex')

test('v45.06: three-area panorama and glass partition asset installed',()=>{
  // v49.08: superseded by the depth-redo panorama (same three-area layout and floor model)
  assert.equal(sha('assets/maps/panoramas/changi-t3-panorama.webp'),'3c4a1e81a6a0ccfb4a8512c1a63ddac2e801d826177d95bdd9641d899c7cfd1e')
  // Partition asset superseded in v46.02 (Divider Glassdoor fin) —
  // its hash is pinned in tests/v46.02-divider-glassdoor.test.js.
})

test('v45.06: floor model — floorTop .845 (row 676), tier 62',()=>{
  assert.equal(T3_WORLD.tierY,62)
  assert.equal(T3_WORLD.bgDrop,62)
  const z=stages[T3_ID]
  assert.equal(z.bgGroundDrop,62)
  assert.equal(z.tierY,62)
  assert.equal(z.floorTop,.845)
  assert.deepEqual(layout(T3_ID).platforms,[{x:120,y:-62,w:9360}])
})

test('v45.06: nodes and props re-centred on the three-area art',()=>{
  const z=stages[T3_ID]
  assert.deepEqual(z.nodes.map(n=>[n.x,n.y,n.shop||n.service]),[
    [3735,-62,'dfs'],[4520,-62,'t3-kopi'],[5240,-62,'bags'],[5925,-62,'t3-lounge'],[2150,0,'t3-tickets'],[9110,-62,'t3-tickets'] // v49.08: depth-redo grid
  ])
  assert.equal(z.t3Props.station.x,2150) // Koo Jii on the painted SIA check-in row
  assert.equal(z.t3Props.gate.x,9110) // v49.08: painted Gate A1 doorway centre, depth-redo art
  assert.deepEqual(z.t3Props.signs,[{x:1550,art:'sign-departures'},{x:7600,art:'sign-gates'},{x:8500,art:'sign-tickets'}])
  assert.deepEqual(z.exits.map(e=>[e.x,e.y,e.spawnX]),[[315,0,315]]) // v49.09: centred on the depth-redo door bank (glass x155-475)
})

test('v45.06: glass partitions stand on the two area seams, asset registered',()=>{
  const z=stages[T3_ID]
  // v46.02 superseded the asset and centres: the Divider Glassdoor
  // fin's post sits at the asset's centre, so the centres are the
  // seams themselves (x 3200 General|Retail, x 6400
  // Retail|Boarding) — pinned in
  // tests/v46.02-divider-glassdoor.test.js. Both entries use the
  // same art unflipped — both doors face the same way.
  assert.ok(z.artAssets.some(([k,p])=>k==='divider-glassdoor'&&p==='assets/airport/divider-glassdoor.webp'))
})

test('v45.06: return flights land beside the re-centred Gate A1',()=>{
  assert.equal(T3_RETURN_X,8900) // doorway spans ~8980-9410 in the new art; 8900 stands clear beside it, on the tier
})
