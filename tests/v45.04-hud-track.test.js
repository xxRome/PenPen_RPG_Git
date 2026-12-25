// v45.04 (Astra source-review fix pack, Tweak skills and fix bugs
// chat): the HUD stop-track in app.js fell back to `route` (the NEL)
// for every line except DT/CC, so on NSL and EWL maps the HUD track
// dots rendered the NEL's stops. The chain choice now lives in
// network.js's hudTrack(): branchChain covers the linear lines, the
// EWL hub/Changi branch shows the route map's EW strip, and the
// historic DT/CC/NE fallbacks are unchanged.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stages} from '../dist/js/core/data.js'
import {route,circle,dtlWest,dtlEast,ewlMain,ewlHub,ewlChangi,nslMain,hudTrack} from '../dist/js/world/network.js'

test('v45.04: HUD track on NSL stages is the NSL chain, not the NEL route', () => {
  for (const id of [nslMain[0], nslMain[13], nslMain.at(-1)])
    assert.deepEqual(hudTrack(id, 'NS', stages[id].branch), nslMain, `stage ${id}`)
})

test('v45.04: HUD track on EWL main stages is ewlMain; hub/Changi show the EW strip', () => {
  for (const id of [ewlMain[0], ewlMain[10], ewlMain.at(-1)])
    assert.deepEqual(hudTrack(id, 'EW', stages[id].branch), ewlMain, `stage ${id}`)
  const strip = [ewlHub, ewlChangi, ...ewlMain]
  assert.deepEqual(hudTrack(ewlHub, 'EW', stages[ewlHub].branch), strip)
  assert.deepEqual(hudTrack(ewlChangi, 'EW', stages[ewlChangi].branch), strip)
})

test('v45.04: HUD track for DT/CC/NE stages is unchanged', () => {
  for (const id of [...dtlWest, ...dtlEast])
    assert.deepEqual(hudTrack(id, 'DT', stages[id].branch), stages[id].branch === 'east' ? dtlEast : dtlWest, `DT stage ${id}`)
  for (const id of [circle[0], circle[10], circle.at(-1)])
    assert.deepEqual(hudTrack(id, 'CC', stages[id].branch), circle, `CC stage ${id}`)
  for (const id of [route[0], route[5], route.at(-1)])
    assert.deepEqual(hudTrack(id, 'NE', stages[id].branch), route, `NE stage ${id}`)
})

test('v45.04: app.js HUD renders its track through hudTrack', () => {
  const app = readFileSync(new URL('../dist/js/core/app.js', import.meta.url), 'utf8')
  assert.match(app, /const track=hudTrack\(s\.stage,s\.line,g\.zone\.branch\)/)
})
