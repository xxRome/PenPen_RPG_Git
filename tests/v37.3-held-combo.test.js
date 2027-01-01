// v37.3: holding a combo skill key (slots 0/1/2) auto-casts at the skill's
// own recovery clock and advances the combo chain, instead of firing once
// (or, for Penman at Lv150, freezing on the tier-VII palette overflow).
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {spell} from '../dist/js/progression/progression.js'
import {slotComboText} from '../dist/js/ui/hotbar.js'
import {visualTier} from '../dist/js/combat/penman-config.js'
import {UL_AREA, voidTier} from '../dist/js/combat/kujipen-special-config.js'

function arena(id) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(150); g.select(id)
  const src = g.enemies[0]
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  Object.assign(g.player, {x: 2400, y: 0, dir: 1, immune: 1e6, attack: 0, grounded: true, vy: 0})
  const mob = {...src, id: 999, x: 2560, y: 0, base: 0, w: 74, hp: 1e13, max: 1e13, speed: 0, stun: 0, bound: 0, confused: 0, cool: 1e6}
  g.enemies = [mob]; g.patrol = () => {}
  return {g, mob}
}

// Hold a slot for `seconds`; returns {casts, moves} where casts is estimated
// from MP spend and moves is the sequence of combo-readout changes.
function hold(id, slot, seconds = 12) {
  const {g, mob} = arena(id)
  g.s.mp = 1e9
  const mp0 = g.s.mp, cost = Math.max(1, spell(g.s, slot).mp || 1)
  const moves = []
  let prev = slotComboText(g, slot) || '-'
  for (let i = 0; i < seconds * 120; i++) {
    mob.x = g.player.x + 160; mob.hp = 1e13
    g.step(1 / 120, {heldSlot: slot})
    const cur = slotComboText(g, slot) || '-'
    if (cur !== prev) { moves.push(cur); prev = cur }
  }
  return {g, casts: Math.round((mp0 - g.s.mp) / cost), moves}
}

test('held X auto-casts for every class (no input class left behind)', () => {
  for (let id = 0; id < 9; id++) {
    const {casts} = hold(id, 0)
    assert.ok(casts >= 3, `id${id}: expected >=3 held X casts, got ${casts}`)
  }
})

test('held X advances the combo chain instead of repeating step 1', () => {
  // Pengu X: full 4-step chain cycles and wraps.
  const pengu = hold(6, 0)
  for (const step of ['2/4', '3/4', '4/4', '1/4']) assert.ok(pengu.moves.includes(step), `Pengu X missing ${step}: ${pengu.moves}`)
  // Penman X: Rev 3 ladder — the full 6-step chain cycles and wraps (v38.17).
  const penman = hold(4, 0)
  for (const step of ['2/6', '3/6', '4/6', '5/6', '6/6', '1/6']) assert.ok(penman.moves.includes(step), `Penman X missing ${step}: ${penman.moves}`)
  // Pinkypen X: previously had no held path at all; now advances and wraps.
  const pinky = hold(8, 0)
  assert.ok(pinky.casts >= 3, `Pinkypen X casts ${pinky.casts}`)
  assert.ok(pinky.moves.includes('2/2') && pinky.moves.includes('1/2'), `Pinkypen X did not alternate: ${pinky.moves}`)
  // Pen Ah X: her kit's own cast log shows both stages firing.
  const penah = hold(1, 0)
  const stages = new Set(penah.g.kit.state.casts.filter(c => c.key === 'X').map(c => c.stage))
  assert.ok(stages.has(0) && stages.has(1), `Pen Ah X stages seen: ${[...stages]}`)
})

test('held B casts nothing; B auto-casts while attacking on its 8s cooldown (Pengu, v57.00)', () => {
  const {casts} = hold(6, 2, 15)
  assert.equal(casts, 0, 'holding B never casts it now — the B key is an indicator, not a cast')
  const {g, mob} = arena(6)
  g.s.mp = 1e9
  let fires = 0, prev = 0
  for (let i = 0; i < 10 * 120; i++) {
    mob.x = g.player.x + 160; mob.hp = 1e13
    g.step(1 / 120, {attack: true})
    if (g.skillCD[2] > 7.9 && prev <= 7.9) fires++
    prev = g.skillCD[2]
  }
  assert.ok(fires >= 2, `B auto-cast ${fires} times in 10s of held Z (8s cooldown)`)
})

test('no held input, no auto-cast (control)', () => {
  const {g, mob} = arena(6)
  g.s.mp = 1e9
  const mp0 = g.s.mp
  for (let i = 0; i < 360; i++) { mob.x = g.player.x + 160; g.step(1 / 120, {}) }
  assert.equal(g.s.mp, mp0)
})

test('Penman palette covers the full shared ladder (Lv150 freeze regression)', () => {
  assert.equal(visualTier(150), 6)
  const src = readFileSync(new URL('../dist/js/combat/penman-skills.js', import.meta.url), 'utf8')
  const rows = src.match(/const P=\[(.*?)\];/s)[1].match(/\['#/g).length
  assert.ok(rows > visualTier(150), `palette rows ${rows} must cover visualTier 6`)
})

test('Voidstep paint maps its tiers onto 3 visual stages (Lv50+ freeze regression)', () => {
  assert.equal(voidTier(150), 5) // mechanical tiers run 0..5 on the shared ladder
  const src = readFileSync(new URL('../dist/js/combat/voidstep.js', import.meta.url), 'utf8')
  // v37.6: stages pair up [0,0,1,1,2,2]; floor(i/2) keeps vi in 0..2 for every
  // tier, so the 3-entry w/edge tables can never be read out of range.
  assert.ok(src.includes('Math.floor(f.i/2)'), 'paint must bound its visual stage before indexing the 3-entry w/edge tables')
})

test('Kujipen area palette covers drawUL\u2019s t.i+2 indexing (Lv150 freeze regression)', () => {
  const src = readFileSync(new URL('../dist/js/combat/kujipen-area-skills.js', import.meta.url), 'utf8')
  const rows = src.match(/const palette=\[(.*?)\];/s)[1].match(/\['#/g).length
  // drawUL uses palette[f.t.i + 2]; UL_AREA's top rung is i = UL_AREA.length - 1.
  assert.ok(rows > UL_AREA.length - 1 + 2, `palette rows ${rows} must cover k=${UL_AREA.length + 1}`)
})
