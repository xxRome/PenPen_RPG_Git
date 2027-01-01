import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {spell} from '../dist/js/progression/progression.js'
import {penmanArt} from '../dist/js/combat/penman-adapter.js'

// v38.17 — Penman pack Batch 1 (cross-cutting): Rev 3 ladders, pack +
// protected asset hashes, the shared cone helper (§1.11), the real-time
// combo window (§1.3), and B held-recast routing (controls layer).
const sha = p => createHash('sha256').update(readFileSync(new URL('../dist/' + p, import.meta.url))).digest('hex')
function setup(level = 150) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(4)
  Object.assign(g.player, {x: 1400, y: 0, dir: 1, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.patrol = () => {}; g.loot = () => {}
  g.s.mp = g.maxMP
  return g
}

test('pack ingest: runtime assets + 10 protected repo files match the manifest sha256', () => {
  const man = JSON.parse(readFileSync(new URL('./fixtures/penman-pack-manifest.json', import.meta.url), 'utf8')) // v45.04: vendored snapshot of the pack manifest (was read from ../../skill-lab outside the repo, which broke clean clones)
  // The 7 sky/cloud plates are byte-identical duplicates of repo
  // materials (register §1.10) — the kit reuses the repo files, so the
  // pack copies are not duplicated into dist; the other 42 ship.
  const reused = /^fx-(cinematic-sky|cloud)\d\.webp$/
  for (const e of man.assets) { if (reused.test(e.file)) continue; assert.equal(sha('assets/skills/penman/' + e.file), e.sha256, e.file) }
  for (const e of man.protectedNotShipped) {
    const p = (e.repoPath || e.path).replace(/^dist\//, '')
    assert.equal(sha(p), e.sha256, p)
  }
})

test('Rev 3 ladders: Z/X/V step counts, B waves, D lines, A/S durations by tier', () => {
  const steps = (lv, slot) => spell({...setup(lv).s}, slot)
  for (const [lv, z, x, v] of [[1, 2, 0, 0], [10, 3, 2, 0], [20, 4, 3, 3], [50, 5, 4, 4], [80, 6, 5, 5], [100, 7, 6, 6], [150, 7, 6, 7]]) {
    const s = setup(lv).s
    assert.equal(spell(s, 6).comboSteps?.length ?? 0, z, `Z steps Lv${lv}`)
    assert.equal(spell(s, 0).comboSteps?.length ?? 0, x, `X steps Lv${lv}`)
    assert.equal(spell(s, 1).comboSteps?.length ?? 0, v, `V steps Lv${lv}`)
  }
  for (const [lv, waves] of [[20, 5], [50, 6], [80, 7], [100, 8], [150, 9]]) assert.equal(spell(setup(lv).s, 2).lines, waves, `B lines Lv${lv}`) // v57.00: B lines are the MT2 standard ladder (was the pack wave ladder 2/3/4/5/6)
  for (const [lv, lines] of [[60, 6], [80, 8], [100, 10], [150, 12]]) assert.equal(spell(setup(lv).s, 5).lines, lines, `D lines Lv${lv}`) // v56.41: PENMAN_D_LINES is the universal ulti standard ladder (6/8/10/12; was 4/6/8/10)
  for (const [lv, dur] of [[20, 12], [50, 14], [80, 16], [100, 18], [150, 20]]) {
    assert.equal(spell(setup(lv).s, 3).duration, dur, `A duration Lv${lv}`)
    assert.equal(spell(setup(lv).s, 4).duration, dur, `S duration Lv${lv}`)
  }
})

test('cone helper (§1.11): ±4° point cone, 10px rear bleed, no vertical spill', () => {
  const cone = penmanArt.coneGeo(1000, -100, 1, 400)
  assert.ok(cone.contains(1100, -100, 0), 'dead ahead inside')
  assert.ok(cone.contains(1100, -94, 0), 'inside the cone slope (100 * tan4° ≈ 6.99)')
  assert.ok(!cone.contains(1100, -80, 0), 'above the cone: not eligible however close')
  assert.ok(cone.contains(995, -100, 0), 'rear bleed: 5px behind the muzzle still inside')
  assert.ok(!cone.contains(980, -100, 0), '20px behind: outside')
  const left = penmanArt.coneGeo(1000, -100, -1, 400)
  assert.ok(left.contains(900, -100, 0) && !left.contains(1100, -100, 0), 'dir flips the cone')
  assert.deepEqual(penmanArt.Z_RANGE, [380, 410, 440, 460, 480, 500, 520])
})

test('combo window: real-time deadline kills the chain even while the world clock is young', () => {
  const g = setup(20)
  g.attack()
  assert.equal(g.dream.comboStage(6), 1)
  g.realTime = 99 // hit-stop froze the world; real time ran past cycle + 1.2s
  assert.equal(g.dream.comboStage(6), 0, 'chain expired on the real-time clock')
})

test('B held recast routing exists end-to-end (pressSkill holds slots 0-2; move() re-fires heldSlot)', () => {
  const app = readFileSync(new URL('../dist/js/core/app.js', import.meta.url), 'utf8')
  const game = readFileSync(new URL('../dist/js/core/game.js', import.meta.url), 'utf8')
  assert.ok(app.includes('slot>=0&&slot<=2&&source)skillHolds.set(key,slot)'), 'slot 2 (B) registers a hold')
  // v40.01: the heldSlot re-fire no longer pre-gates on p.attack<=1e-6 —
  // that gate made hold-to-auto-cast slower than tapping for self-gating
  // kits (Pinkypen X). Routing is unchanged: move() still re-fires the
  // held slot through special() every step while the key is held.
  assert.ok(game.includes('input.heldSlot!=null){this.cancelHome();special(this,input.heldSlot,true)}'), 'move() re-fires the held slot through special()')
})
