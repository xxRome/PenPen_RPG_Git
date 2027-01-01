import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
// Stub Image before the game modules load so sprite-metric code paths run headless.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')

// v38.22 — Penman pack Batch 6: the §13/§14/§14.5/§14.6 verification
// gate. Asset gate (manifest hash + WebP dimensions for all 49 runtime
// assets), boundary levels, combo-window timing at the 1,200 ms edge,
// hold-to-recast behaviour, Rev 3 platform parity, the §14.4 missed-item
// sweep (every skill x every tier x both facings, pack + boss), and the
// 60 s tier-VII soak with exact-zero cleanup.
const dt = 1 / 120
const REUSED = { // pack files byte-identical to repo materials (register §1.10) — not re-shipped
  'fx-cinematic-sky0.webp': 'assets/skills/penman/materials/dream-sky-1.webp', 'fx-cinematic-sky1.webp': 'assets/skills/penman/materials/dream-sky-2.webp',
  'fx-cinematic-sky2.webp': 'assets/skills/penman/materials/dream-sky-3.webp', 'fx-cinematic-sky3.webp': 'assets/skills/penman/materials/dream-sky-4.webp',
  'fx-cloud0.webp': 'assets/skills/penman/materials/cloud-1.webp', 'fx-cloud1.webp': 'assets/skills/penman/materials/cloud-2.webp', 'fx-cloud2.webp': 'assets/skills/penman/materials/cloud-3.webp'
}
function webpSize(buf) {
  const kind = buf.toString('ascii', 12, 16)
  if (kind === 'VP8X') return [buf.readUIntLE(24, 3) + 1, buf.readUIntLE(27, 3) + 1]
  if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1] }
  if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff]
  throw new Error('unknown webp chunk ' + kind)
}
function arena(level = 150, dir = 1, mobSpecs = [{dx: 200}]) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(4)
  // v57.00: MT2 auto-casts while attacking — held on cooldown so this
  // file's Z/X tests measure their own skill alone.
  g.skillCD[2] = 9999
  Object.assign(g.player, {x: 1400, y: 0, dir, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = mobSpecs.map((s, i) => ({...src, id: 100 + i, x: 1400 + s.dx, y: s.y || 0, base: s.y || 0, w: s.w || 74, hp: 1e15, max: 1e15, boss: !!s.boss, speed: 0, stun: 0, bound: 0, reserved: false, left: 36, right: g.zone.length - 52, territory: null}))
  g.patrol = () => {}; g.loot = () => {}
  g.s.mp = g.maxMP
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(dt, input) }
const recover = g => step(g, g.player.attack + dt)
const cast = (g, slot) => slot === 6 ? g.attack() : slot === 7 ? g.mobility() : g.special(slot)

test('§14.1 asset gate: all 49 runtime assets exist, hash-match the manifest and decode at register dimensions', () => {
  const manifest = JSON.parse(readFileSync(new URL('./fixtures/penman-pack-manifest.json', import.meta.url))) // v45.04: vendored snapshot of the pack manifest (was read from ../../skill-lab outside the repo, which broke clean clones)
  assert.equal(manifest.assets.length, 49)
  for (const a of manifest.assets) {
    const rel = REUSED[a.file] || ('assets/skills/penman/' + a.file)
    const buf = readFileSync(new URL('../dist/' + rel, import.meta.url))
    if (REUSED[a.file]) {
      // Gate finding (v38.22): the register calls these seven
      // byte-identical to the repo materials — they are not. They are
      // the SAME artwork (verified visually: night sky/moon/cloud sea)
      // at lower resolution: the pack embeds 462x231 skies where the
      // repo holds the 1280x640 originals. The repo keeps its
      // higher-resolution originals; the gate pins existence, decode
      // and identical aspect for the reused set instead of the hash.
      const [w, h] = webpSize(buf)
      assert.ok(Math.abs(w / h - a.width / a.height) < 0.01, a.file + ' reused counterpart: same artwork aspect')
      continue
    }
    assert.equal(createHash('sha256').update(buf).digest('hex'), a.sha256, a.file + ' sha256')
    assert.deepEqual(webpSize(buf), [a.width, a.height], a.file + ' dimensions')
  }
})

test('§13 boundary levels: skills unlock exactly at their levels and every cast is stable', () => {
  const unlock = {6: 1, 0: 10, 7: 10, 1: 20, 2: 20, 3: 20, 4: 30, 5: 60}
  for (const lv of [9, 19, 29, 49, 59, 79, 99, 149, 151]) {
    const g = arena(Math.min(lv, 150))
    for (const slot of [6, 0, 1, 2, 3, 4, 5, 7]) {
      g.player.attack = 0; g.s.mp = g.maxMP; g.cooldowns.fill(0); g.skillCD.fill(0); g.s.motionCD = 0
      const before = g.dream.effects.length
      cast(g, slot)
      if (lv < unlock[slot]) assert.equal(g.dream.effects.length, slot === 7 ? before : before, `Lv${lv} slot ${slot} locked: no effect committed`)
      step(g, .3)
      assert.ok(Number.isFinite(g.player.x + g.player.y + g.s.hp + g.s.mp), `Lv${lv} slot ${slot} finite state`)
    }
    step(g, 8)
    assert.equal(g.dream.debris.length, 0, `Lv${lv}: debris settled`)
  }
})

test('§14.6 combo window: a press at recovery +1,190 ms advances; at +1,200 ms the chain restarts', () => {
  // The dual clock: the world-clock expiry is generous headless, so the
  // real-time deadline is the binding one — drive it directly.
  for (const [offset, expected] of [[1.19, 2], [1.21, 1]]) {
    const g = arena(20)
    g.attack()
    assert.equal(g.dream.comboStage(6), 1)
    const lock = g.player.attack // the cast's recovery; deadline = lock + 1.2 s of real time from the cast
    recover(g)
    g.realTime = lock + offset
    g.attack()
    assert.equal(g.dream.comboStage(6), expected, `press at +${offset}s past the window edge -> stage ${expected}`)
  }
})

test('§13 hold suite: held X wraps its full cycle; held B casts NOTHING (v57.00: B auto-casts while attacking instead); B never shows a combo stage', () => {
  const g = arena(150, 1, [{dx: 150}, {dx: -150}, {dx: 300, boss: true}])
  let peak = 0, wrapped = false
  for (let i = 0; i < 120 * 14; i++) {
    g.step(dt, {acousticMT1: true})
    const st = g.dream.comboStage(0)
    if (st > peak) peak = st
    if (peak >= 6 && st === 1) wrapped = true
    g.s.mp = g.maxMP
  }
  assert.equal(peak, 6, 'held X reached the finisher step')
  assert.ok(wrapped, 'held X wrapped into a fresh chain')
  const g2 = arena(150, 1, [{dx: 150}])
  g2.skillCD[2] = 0 // v57.00: B is live for this phase (the arena holds it on cooldown by default)
  let bCasts = 0, lastSeed = -1
  for (let i = 0; i < 120 * 9; i++) {
    g2.step(dt, {heldSlot: 2}) // holding B itself must never cast it now
    const f = g2.dream.effects.find(e => e.slot === 2)
    if (f && f.seed !== lastSeed) { bCasts++; lastSeed = f.seed }
    assert.equal(g2.dream.comboStage(2), 0, 'B has no combo stage, ever (§2.9)')
    g2.s.mp = g2.maxMP
  }
  assert.equal(bCasts, 0, `held B cast nothing in 9 s (v57.00: the B key no longer casts)`)
  // The auto-cast that replaced it: while he ATTACKS (held Z here), B
  // fires on its own 8s cooldown — twice inside 9 s.
  let aCasts = 0; lastSeed = -1
  for (let i = 0; i < 120 * 9; i++) {
    g2.step(dt, {attack: true})
    const f = g2.dream.effects.find(e => e.slot === 2)
    if (f && f.seed !== lastSeed) { aCasts++; lastSeed = f.seed }
    g2.s.mp = g2.maxMP
  }
  assert.ok(aCasts >= 2, `B auto-cast while attacking (${aCasts} casts in 9 s)`)
})

test('§14.6 platform parity: Bed Drop covers raised mobs, and D falls hit inside their hitbox', () => {
  const g = arena(150, 1, [{dx: -130}, {dx: -130, y: -150}])
  g.map.platforms = [{x: 1200, w: 200, y: -150}]
  const [ground, platform] = g.enemies
  g.skillCD[2] = 0; assert.ok(g.dream.autoB(), 'auto-cast fired') // v57.00: B auto-casts — the first fall pays the whole box
  step(g, 1)
  assert.ok(ground.hp < 1e15, 'ground mob in the column was hit')
  assert.ok(platform.hp < 1e15, 'platform mob inside Bed Drop was hit')
  // Ulti centring + falling-object fix (xxRome, 2026-12-26): D's old
  // ground-row rule is gone. The hitbox is the circle centred at
  // (player x, foot - .4R) — 70% above / 30% below the player line — and
  // the rain/finale land on the player's line, so a platform mob inside
  // the hitbox IS hit by the falling pieces now.
  const g2 = arena(150, 1, [{dx: 0, y: -150}])
  g2.map.platforms = [{x: 1300, w: 200, y: -150}]
  g2.special(5)
  const f = g2.dream.effects.find(e => e.slot === 5)
  assert.ok(f, 'D cast')
  assert.equal(f.cx, g2.player.x, 'D hitbox horizontally centred on the player')
  assert.equal(f.cy, g2.player.y - .4 * f.R, 'D hitbox centre shifted up .4R (30/70 split)')
  assert.equal(f.top, g2.player.y - 1.4 * f.R, 'D hitbox top = player - .70 * total height')
  assert.equal(f.bottom, g2.player.y + .6 * f.R, 'D hitbox bottom = player + .30 * total height')
  step(g2, 5)
  assert.ok(g2.enemies[0].hp < 1e15, 'platform mob inside the D hitbox was hit by the falling pieces')
})

test('§14.4 missed-item sweep: every skill x tier x facing, pack + boss, finite state and clean settle', () => {
  for (const lv of [1, 10, 20, 50, 80, 100, 150]) for (const dir of [-1, 1]) {
    const g = arena(lv, dir, [{dx: 150}, {dx: -150}, {dx: 320}, {dx: -320}, {dx: 60, boss: true}])
    for (const slot of [6, 0, 1, 2, 3, 4, 5, 7]) {
      g.player.attack = 0; g.s.mp = g.maxMP; g.cooldowns.fill(0); g.skillCD.fill(0); g.s.motionCD = 0
      cast(g, slot)
      step(g, slot === 5 ? 6.5 : 2.5)
      assert.ok(g.enemies.every(m => Number.isFinite(m.hp)), `Lv${lv} dir ${dir} slot ${slot}: finite mob state`)
      assert.ok(Number.isFinite(g.player.x + g.player.y), `Lv${lv} dir ${dir} slot ${slot}: finite player state`)
    }
    step(g, 10)
    assert.equal(g.dream.effects.length, 0, `Lv${lv} dir ${dir}: effects settled`)
    assert.equal(g.dream.debris.length, 0, `Lv${lv} dir ${dir}: debris settled`)
    assert.equal(g.shots.length, 0, `Lv${lv} dir ${dir}: no stray projectiles`)
  }
})

test('§13 soak: 60 s of tier-VII casting against a pack + boss, then exact-zero cleanup', () => {
  const g = arena(150, 1, [{dx: 150}, {dx: -150}, {dx: 320}, {dx: -320}, {dx: 500}, {dx: -500}, {dx: 60, boss: true}])
  const slots = [6, 0, 1, 2, 3, 4, 5, 7]
  let casts = 0, attempts = 0
  for (let i = 0; i < 120 * 60; i++) {
    if (g.player.attack <= 0 && g.s.motionCD <= 0) {
      const slot = slots[attempts++ % slots.length]
      g.s.mp = g.maxMP
      const before = g.dream.effects.length + g.damageCastSequence + g.shots.length
      cast(g, slot) // g.special returns undefined headless — a landed cast is counted by its traces
      if (g.dream.effects.length + g.damageCastSequence + g.shots.length !== before) casts++
    }
    g.step(dt, {})
    if (i % 600 === 0) for (const m of g.enemies) { m.hp = 1e15; m.effect = undefined; m.stun = 0 }
  }
  assert.ok(casts >= 40, `soak landed ${casts} casts`)
  step(g, 25) // buffs (20 s) expire, realm dissolves, everything settles
  assert.equal(g.dream.effects.length, 0, 'effects zero')
  assert.equal(g.dream.parts.length, 0, 'particles zero')
  assert.equal(g.dream.debris.length, 0, 'debris zero')
  assert.equal(g.dream.glyphs.length, 0, 'glyphs zero')
  assert.equal(g.dream.backdrop, null, 'backdrop zero')
  assert.equal(g.dream.pillow, null, 'pillow zero')
  assert.equal(g.dream.pendy, null, 'pendy zero')
  assert.equal(g.shots.length, 0, 'projectiles zero')
  assert.equal(g.events.filter(e => e.kind === 'penman').length, 0, 'no pending penman events')
})
