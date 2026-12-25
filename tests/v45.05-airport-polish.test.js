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

test('v45.05 A: seam-fixed panoramas installed byte-identical to the pack; HND untouched',()=>{
  assert.equal(sha('assets/maps/panoramas/changi-t3-panorama.webp'),'5fc0f50d98d0ba6159297ac1a3f2d9d7ed4ecd870afa16194e34108be21b425f')
  assert.equal(sha('assets/maps/panoramas/penang-airport-panorama.webp'),'f80c0f2cb7b89a21453fba8ca4e40f921158fbfa5d28c5c88a55595202ce1509')
  assert.equal(sha('assets/maps/panoramas/incheon-airport-panorama.webp'),'483801355fda7c5fd3c64ac6f8a8ed28eaa83feddcd9874c805341f1a116b86c')
  // Haneda needed no new art (its join already sits at a dark pillar).
  assert.equal(sha('assets/maps/panoramas/haneda-airport-panorama.webp'),'753ba68feb265e05d1b7aad48306293f0805acf44fd2805472168abede4119b5')
})

test('v45.05 A: grid-measured NPC moves on the regenerated panels; PEN city sign on the mural',()=>{
  const pen=stages[PEN_ID],icn=stages[ICN_ID]
  assert.deepEqual(pen.nodes.map(n=>[n.shop,n.x]),[['pen-nasikandar',1755],['dfs',2700],['pen-cendol',5435],['pen-heritage',6290],['pen-souvenir',7150]])
  assert.deepEqual(icn.nodes.map(n=>[n.shop,n.x]),[['dfs',2840],['icn-kfood',4150],['icn-craft',5375],['icn-bingsu',6200],['icn-souvenir',7070]])
  assert.deepEqual(pen.airportProps.signs,[{x:1100,art:'sign-pen-city'},{x:8400,art:'sign-pen-return'}])
  // The other airports' shops/signs are untouched by the seam pack.
  assert.deepEqual(stages[HND_ID].nodes.map(n=>[n.shop,n.x]),[['hnd-sushi',2880],['hnd-ramen',4100],['hnd-tea',5425],['hnd-sweets',6300],['hnd-souvenir',7190]])
  assert.deepEqual(icn.airportProps.signs,[{x:1700,art:'sign-icn-city'},{x:8400,art:'sign-icn-return'}])
})

test('v45.05 B: T3 floor model re-measured from the storefront threshold line',()=>{
  assert.equal(T3_WORLD.tierY,92)
  assert.equal(T3_WORLD.bgDrop,92)
  const z=stages[T3_ID]
  assert.equal(z.bgGroundDrop,92)
  assert.equal(z.tierY,92)
  assert.equal(z.floorTop,.770) // row 616 of 800 — every storefront's threshold agrees
  assert.deepEqual(layout(T3_ID).platforms,[{x:120,y:-92,w:9360}])
})

test('v45.05 B: T3 NPCs centred on their painted storefronts; Koo Jii stands at the SIA row',()=>{
  const z=stages[T3_ID]
  assert.deepEqual(z.nodes.map(n=>[n.x,n.y,n.shop||n.service]),[
    [4305,-92,'dfs'],[5475,-92,'t3-kopi'],[6140,-92,'bags'],[6670,-92,'t3-lounge'],[3260,0,'t3-tickets'],[9250,-92,'t3-tickets']
  ])
  assert.equal(z.t3Props.station.x,3260)
  assert.equal(z.t3Props.gate.x,9250) // painted Gate A1 fascia/doorway centre, seam-fixed art
})

test('v45.05 C: flight gates stand on the tier on all four airport maps; non-gates stay grounded',()=>{
  for(const id of [PEN_ID,HND_ID,ICN_ID]){
    const z=stages[id]
    const ret=z.exits.find(e=>e.fly),city=z.exits.find(e=>e.city)
    assert.equal(ret.y,-z.tierY,z.code)
    assert.equal(city.y,0,z.code) // locked city doors are not boarding gates
  }
  const t3=stages[T3_ID]
  assert.equal(t3.nodes.find(n=>n.name.includes('Gate A1')).y,-92)
  assert.deepEqual(t3.exits.map(e=>[e.x,e.y]),[[450,0]]) // EWL entrance-doors portal stays at ground level
})
