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
  assert.equal(sha('assets/maps/panoramas/penang-airport-panorama.webp'),'5ea401a1015c80711ea5596daa86a8bb0c5a3051de91993d308eda23fff56d6d')
  assert.equal(sha('assets/maps/panoramas/incheon-airport-panorama.webp'),'483801355fda7c5fd3c64ac6f8a8ed28eaa83feddcd9874c805341f1a116b86c')
  // Haneda needed no new art (its join already sits at a dark pillar).
  assert.equal(sha('assets/maps/panoramas/haneda-airport-panorama.webp'),'753ba68feb265e05d1b7aad48306293f0805acf44fd2805472168abede4119b5')
})

test('v45.05 A: grid-measured NPC moves on the regenerated panels; PEN city sign on the mural (PEN values superseded by v48.00)',()=>{
  const pen=stages[PEN_ID],icn=stages[ICN_ID]
  assert.deepEqual(pen.nodes.map(n=>[n.shop,n.x]),[['pen-nasikandar',3550],['dfs',4225],['pen-cendol',4825],['pen-heritage',5425],['pen-souvenir',6050]]) // v48.00 redo grid
  assert.deepEqual(icn.nodes.map(n=>[n.shop,n.x]),[['dfs',2840],['icn-kfood',4150],['icn-craft',5375],['icn-bingsu',6200],['icn-souvenir',7070]])
  assert.deepEqual(pen.airportProps.signs,[{x:650,art:'sign-pen-city'},{x:8400,art:'sign-pen-return'}]) // v48.00: just right of the entrance doors
  // The other airports' shops/signs are untouched by the seam pack.
  assert.deepEqual(stages[HND_ID].nodes.map(n=>[n.shop,n.x]),[['hnd-sushi',2880],['hnd-ramen',4100],['hnd-tea',5425],['hnd-sweets',6300],['hnd-souvenir',7190]])
  assert.deepEqual(icn.airportProps.signs,[{x:1700,art:'sign-icn-city'},{x:8400,art:'sign-icn-return'}])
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
    [3625,-62,'dfs'],[4430,-62,'t3-kopi'],[5150,-62,'bags'],[5950,-62,'t3-lounge'],[2150,0,'t3-tickets'],[9200,-62,'t3-tickets']
  ])
  assert.equal(z.t3Props.station.x,2150)
  assert.equal(z.t3Props.gate.x,9200) // painted Gate A1 fascia/doorway centre, three-area art
})

test('v45.05 C: flight gates stand on the tier on all four airport maps; non-gates stay grounded',()=>{
  for(const id of [PEN_ID,HND_ID,ICN_ID]){
    const z=stages[id]
    const ret=z.exits.find(e=>e.fly),city=z.exits.find(e=>e.city)
    assert.equal(ret.y,-z.tierY,z.code)
    assert.equal(city.y,0,z.code) // locked city doors are not boarding gates
  }
  const t3=stages[T3_ID]
  assert.equal(t3.nodes.find(n=>n.name.includes('Gate A1')).y,-62) // v45.06 tier
  assert.deepEqual(t3.exits.map(e=>[e.x,e.y]),[[200,0]]) // EWL entrance-doors portal stays at ground level (x 200 in the v45.06 art)
})
