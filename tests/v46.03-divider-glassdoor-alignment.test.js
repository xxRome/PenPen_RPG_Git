// v46.03 Changi Airport T3 Divider Glassdoor alignment (xxRome via
// the Changi Airport T3 Map chat, 2026-12-25): both Glassdoors move
// right so the post stands in the middle of the painted stone
// pillar at each seam, instead of on the seam line itself. The
// pillars measure from the seam lines to their far corners in the
// panorama (seam 1: x 3200 -> DFS corner ~3322; seam 2: x 6400 ->
// Butterfly Garden frame ~6494), so the centres are 3260 / 6450
// (the asset's post sits at its centre at full-height draw).
// Nothing else changes.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages} from '../dist/js/core/data.js'
import {T3_ID} from '../dist/js/world/t3.js'

test('v46.03: Glassdoor posts stand in the middle of the seam pillars',()=>{
  const z=stages[T3_ID]
  // v48.00 superseded the centres: xxRome nudged both +15px (held
  // v46.04), then seam 1 +10px more (held v46.05) — 3285 / 6465.
  // v49.08 supersedes again: the depth-redo panorama's seam pillars
  // measure on the seams themselves — centres back to 3200 / 6400.
  // v49.09: doors lowered (dy +20 left / +10 right), x unchanged.
  assert.deepEqual(z.t3Props.partitions,[{x:3200,art:'divider-glassdoor',dy:20},{x:6400,art:'divider-glassdoor',dy:10}])
})
