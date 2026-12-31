// v48.00 — Penang International Airport full redo + T3 Divider
// Glassdoor final alignment (xxRome, T3/international maps chat).
//
// PEN: new 9600x800 three-area panorama (General / Retail /
// Boarding) generated to the final T3 panorama's technical spec —
// flat elevation, ratio-locked bands (ceiling edge row 214, floor
// line row 676 in every panel, ceiling + floor transplanted from
// one master panel), boarding windows with three side-profile
// AirAsia jets at jet bridges. The floor line is T3's, so PEN
// adopts T3's floor model (tier 62, floorTop .845). Shops, gate
// and signs are grid-measured from the new art; Divider Glassdoors
// stand on the two seam pillars (renderer support already generic
// via airportProps.partitions).
//
// T3: the held v46.04 (+15px both seams) and v46.05 (+10px seam 1)
// nudges land here — final partition centres 3285 / 6465.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages} from '../dist/js/core/data.js'
import {T3_ID} from '../dist/js/world/t3.js'
import {PEN_ID,HND_ID,ICN_ID} from '../dist/js/world/airports.js'

const sha=p=>createHash('sha256').update(readFileSync(new URL('../dist/'+p,import.meta.url))).digest('hex')

test('v48.00: PEN panorama is the ratio-locked three-area redo',()=>{
  // v49.08: superseded by the depth-redo panorama (same T3 floor model)
  assert.equal(sha('assets/maps/panoramas/penang-airport-panorama.webp'),'895adfe9a9d0598185f3310e57cc8385e0cbffdf82f10c297e8f3195e569dedc')
  const z=stages[PEN_ID]
  assert.equal(z.tierY,62)
  assert.equal(z.bgGroundDrop,62)
  assert.equal(z.floorTop,.845)
})

test('v48.00: PEN shops, gate and signs grid-measured from the new art',()=>{
  const z=stages[PEN_ID]
  // v49.08: NK / Souvenir / gate re-measured on the depth-redo art
  // v56.18: the fly:true return exit is gone — the gate is now a
  // boarding node (service t3-tickets) at the same spot.
  // v56.27: four-shop lineup — Duty Free removed, Heritage is the
  // Craft PenPen ('craft'), Souvenir is a service node now.
  // v56.29: five-store standing lineup — Duty Free returns at
  // 4225 as vendor 'dutyfree'.
  assert.deepEqual(z.nodes.filter(n=>n.shop).map(n=>[n.shop,n.x]),[['pen-nasikandar',3640],['dutyfree',4225],['pen-cendol',4825],['craft',5425]])
  assert.equal(z.nodes.find(n=>n.service==='airport-souvenir').x,5980)
  assert.ok(z.nodes.every(n=>n.y===-62))
  assert.deepEqual(z.airportProps.signs,[{x:650,art:'sign-pen-city'},{x:8400,art:'sign-pen-return'}])
  assert.ok(!z.exits.some(e=>e.fly))
  const gate=z.nodes.find(n=>n.service==='t3-tickets')
  assert.equal(gate.x,8840)
  assert.equal(gate.y,-62)
})

test('v48.00: PEN Divider Glassdoors on the seam pillars; HND/ICN have none',()=>{
  const z=stages[PEN_ID]
  assert.deepEqual(z.airportProps.partitions,[{x:3305,art:'divider-glassdoor'},{x:6545,art:'divider-glassdoor'}]) // v49.16 (xxRome): left +75, right +90 from the v49.09 spots
  assert.ok(z.artAssets.some(([k,p])=>k==='divider-glassdoor'&&p==='assets/airport/divider-glassdoor.webp'))
  // v49.08: HND/ICN gained partitions on their own seam pillars
  assert.deepEqual(stages[HND_ID].airportProps.partitions,[{x:3200,art:'divider-glassdoor'},{x:6400,art:'divider-glassdoor'}])
  assert.deepEqual(stages[ICN_ID].airportProps.partitions,[{x:3200,art:'divider-glassdoor'},{x:6400,art:'divider-glassdoor'}])
})

test('v48.00: T3 Divider Glassdoor final centres (held v46.04 + v46.05 nudges)',()=>{
  // v49.16 (xxRome): left +70 right / +30 down, right +65 right / +25 down
  assert.deepEqual(stages[T3_ID].t3Props.partitions,[{x:3270,art:'divider-glassdoor',dy:50},{x:6465,art:'divider-glassdoor',dy:35}])
})
