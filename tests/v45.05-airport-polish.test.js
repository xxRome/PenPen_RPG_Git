// v45.06 SUPERSESSION NOTE (T3 only): the three-area panorama
// regeneration replaced T3's seam-fixed panorama, its floor model
// (floorTop .845, tier 62), every T3 node position, the EWL doors
// portal (x 200) and the T3 return landing (8900). The T3 hash pin
// moved to tests/v45.06-t3-areas.test.js; the Part B / Part C T3
// assertions below track the current (v45.06) values. Parts A (PEN /
// ICN / HND) and C (destination airports) are unchanged v45.05 pins.
//
// v45.05 Airport polish pack (xxRome via the Changi Airport T3 Map
// chat, 2026-12-25) — three parts:
//  A) Type D seam-fix pack: replacement panoramas for T3 (102),
//     Penang (130) and Incheon (132) with engineered hidden seams
//     (HND untouched), grid-measured NPC moves for the shops on the
//     regenerated panels, PEN city sign 1700 -> 1100 (mural
//     frontage), thumbnails regenerated.
//  B) T3 alignment fix (map 102 only): the floor model re-measured
//     from the STOREFRONT THRESHOLD line of the seam-fixed panorama
//     (row 616/800 = .770) instead of v45.02's check-in kiosk line
//     (.794) — tier/bgDrop 82 -> 92, and every T3 shop PenPen
//     re-centred on its painted storefront (art over pack grid
//     where they differed: Kopi 5475, Lounge 6670).
//  C) Boarding gates onto the tier (xxRome): the flight gates on
//     all four airport maps stand on the 1st platform — T3's Gate
//     A1 boarding node and the airports' return-gate exits carry
//     y=-tier, and flight arrivals land on the tier beside them.
//     City portals (x250) and T3's EWL doors portal stay grounded.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout} from '../dist/js/core/data.js'
import {T3_ID,T3_WORLD} from '../dist/js/world/t3.js'
import {PEN_ID,HND_ID,ICN_ID} from '../dist/js/world/airports.js'

const sha=p=>createHash('sha256').update(readFileSync(new URL('../dist/'+p,import.meta.url))).digest('hex')

test('v45.05 A: seam-fixed panoramas installed byte-identical to the pack; HND untouched (T3 pin moved to v45.06; PEN pin superseded by v48.00)',()=>{
  // v48.00 (xxRome): PEN panorama fully redone — pin moved to tests/v48.00-penang-redo.test.js.
  // v49.08: all three panoramas superseded by the depth-redo art.
  assert.equal(sha('assets/maps/panoramas/penang-airport-panorama.webp'),'895adfe9a9d0598185f3310e57cc8385e0cbffdf82f10c297e8f3195e569dedc')
  assert.equal(sha('assets/maps/panoramas/incheon-airport-panorama.webp'),'40a65c030feecdfff87ffb71f58f39732da8441115ac79f71ac7ef334d1c4b44')
  // v56.29 (xxRome, Duty Free amendment): the Haneda panorama is
  // superseded by the approved duty-free v2 (Ramen bay -> DUTY
  // FREE store, SWEETS bay -> HERITAGE store; rest byte-identical).
  assert.equal(sha('assets/maps/panoramas/haneda-airport-panorama.webp'),'e48a14bc09c55315057738ec4b8ee37cfcc4a2e8bc4519c9ffb184844fc0a9e3')
})

test('v45.05 A: grid-measured NPC moves on the regenerated panels; PEN city sign on the mural (PEN values superseded by v48.00)',()=>{
  const pen=stages[PEN_ID],icn=stages[ICN_ID]
  // v49.08: all three grids re-measured on the depth-redo panoramas.
  // v56.18: the node lists gain a boarding gate node (shop
  // undefined) — these pins cover the five shop rows, in order.
  // v56.27: four-shop lineup at all three airports — Duty Free
  // (PEN/ICN) and HND Ramen removed, the craft PenPens carry the
  // shared 'craft' vendor, Souvenir is a service node.
  // v56.29: five-store standing lineup — Duty Free returns as
  // vendor 'dutyfree' (PEN 4225, ICN 3645, HND 4270 at the old
  // Ramen bay); the craft rows keep their spots under the
  // Heritage renames.
  assert.deepEqual(pen.nodes.filter(n=>n.shop).map(n=>[n.shop,n.x]),[['pen-nasikandar',3640],['dutyfree',4225],['pen-cendol',4825],['craft',5425]])
  assert.deepEqual(icn.nodes.filter(n=>n.shop).map(n=>[n.shop,n.x]),[['dutyfree',3645],['icn-kfood',4175],['craft',4780],['icn-bingsu',5405]])
  assert.deepEqual(pen.airportProps.signs,[{x:650,art:'sign-pen-city'},{x:8400,art:'sign-pen-return'}]) // v48.00: just right of the entrance doors
  assert.deepEqual(stages[HND_ID].nodes.filter(n=>n.shop).map(n=>[n.shop,n.x]),[['hnd-sushi',3700],['dutyfree',4270],['hnd-tea',4830],['craft',5365]])
  assert.deepEqual(icn.airportProps.signs,[{x:950,art:'sign-icn-city'},{x:8400,art:'sign-icn-return'}])
})

test('v45.05 B (values superseded by v45.06): T3 floor model from the panorama floor line',()=>{
  assert.equal(T3_WORLD.tierY,62)
  assert.equal(T3_WORLD.bgDrop,62)
  const z=stages[T3_ID]
  assert.equal(z.bgGroundDrop,62)
  assert.equal(z.tierY,62)
  assert.equal(z.floorTop,.845) // v45.06: row 676 of 800 — every base across the three areas agrees
  assert.deepEqual(layout(T3_ID).platforms,[{x:120,y:-62,w:9360}])
})

test('v45.05 B (values superseded by v45.06): T3 NPCs centred on their painted storefronts; Koo Jii at the SIA row',()=>{
  const z=stages[T3_ID]
  assert.deepEqual(z.nodes.map(n=>[n.x,n.y,n.shop||n.service]),[
    [3735,-62,'dfs'],[4520,-62,'t3-kopi'],[5240,-62,'bags'],[5925,-62,'t3-lounge'],[2150,0,'t3-tickets'],[9110,-62,'t3-tickets'] // v49.08: depth-redo grid
  ])
  assert.equal(z.t3Props.station.x,2150)
  assert.equal(z.t3Props.gate.x,9110) // v49.08: painted Gate A1 doorway centre, depth-redo art
})

test('v45.05 C: flight gates stand on the tier on all four airport maps; non-gates stay grounded',()=>{
  for(const id of [PEN_ID,HND_ID,ICN_ID]){
    const z=stages[id]
    // v56.18: the return-gate EXIT is gone — the boarding gate
    // NODE stands on the tier where it stood (Part C's rule:
    // flight gates on the tier, everything else grounded).
    const gate=z.nodes.find(n=>n.service==='t3-tickets'),city=z.exits.find(e=>e.city)
    assert.equal(z.exits.some(e=>e.fly),false,z.code)
    assert.equal(gate.y,-z.tierY,z.code)
    assert.equal(city.y,0,z.code) // locked city doors are not boarding gates
  }
  const t3=stages[T3_ID]
  assert.equal(t3.nodes.find(n=>n.name.includes('Gate A1')).y,-62) // v45.06 tier
  assert.deepEqual(t3.exits.map(e=>[e.x,e.y]),[[315,0]]) // EWL entrance-doors portal stays at ground level (v49.09: centred on the depth-redo door bank)
})
