// v46.02 Changi Airport T3 Divider Glassdoor (xxRome via the
// Changi Airport T3 Map chat, 2026-12-25): the v45.06 glass fin is
// replaced by xxRome's locked Divider_GlassDoor asset (added to the
// repo root by xxRome as v46.01, installed here and the root PNG
// removed): the Entrance-door fin — same 3D fin shape and anchors,
// re-skinned to the airport glass-entrance reference, sliding
// doors in the middle-bottom slid OPEN under a Changi-style
// "Entrance" signboard, glass panes ~30% opacity, sliding doors
// ~70% opacity, frames/post/sign opaque, doorway transparent.
// The asset's post sits at its centre at full-height draw, so the
// partition centres move onto the seams themselves (3200 / 6400).
// Panorama, floor model, nodes, menus and prices are untouched.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages} from '../dist/js/core/data.js'
import {T3_ID} from '../dist/js/world/t3.js'

const sha=p=>createHash('sha256').update(readFileSync(new URL('../dist/'+p,import.meta.url))).digest('hex')

test('v46.02: Divider Glassdoor asset installed, old fin retired',()=>{
  assert.equal(sha('assets/airport/divider-glassdoor.webp'),'836d404730c747f76b2ac3c6bfb33057451fee85e54c65a5c5e1ef438122fb06')
  assert.equal(existsSync(new URL('../dist/assets/airport/glass-partition.webp',import.meta.url)),false)
})

test('v46.02: partitions centred on the seams, post on the seam line',()=>{
  const z=stages[T3_ID]
  // Centres as shipped in v46.02; v46.03 shifted them right onto
  // the pillar middles — pinned in
  // tests/v46.03-divider-glassdoor-alignment.test.js.
  assert.ok(z.artAssets.some(([k,p])=>k==='divider-glassdoor'&&p==='assets/airport/divider-glassdoor.webp'))
})
