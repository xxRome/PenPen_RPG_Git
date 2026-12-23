import test from 'node:test'
import assert from 'node:assert/strict'
// Stub Image before the game modules load so sprite-metric code paths run headless.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')

// v40.01 — three player-reported bug fixes:
//  1. Pinkypen X combo step 2 could never be cast when no mobs were held
//     (boss-only grab, or the whole pile died to crush ticks during the
//     hold): doSmash() entered the 'smash' phase with an empty smash list
//     and landItem() — the only exit — never ran, sticking xPhase at
//     'smash' forever. The empty smash now closes the cycle in doSmash().
//  2. Hold-to-auto-cast was slower than tapping (Pinkypen X: 20 grab
//     cycles per 30 s held vs 43 tapped): game.js move() pre-gated the
//     held branches on p.attack<=1e-6 while a fresh keydown reaches the
//     cast immediately. The pre-gate is gone; every destination
//     self-gates (kit cd/lock/phase/busy, or special()'s own checks).
//  3. Pendy X (Sakura Tempest) hit a boss only once when held: the cone
//     test compared the target's CENTRE against a half-height of 24 px
//     near the player, so a tall boss (h 182, centre ~61 px above the aim
//     line) fell out of the cone for good once it walked inside ~240 px,
//     while short mobs kept being hit. inTempest() now measures the
//     centre on a standard 74 px mob body for oversized targets, so
//     sprite height alone cannot create a dead zone; standard-height
//     targets keep the exact old cone boundary.
const dt = 1 / 120
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(dt, input) }

function pinkyArena(n = 6) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(150); g.select(8)
  g.s.sharedBuild.learned = {0:150,1:150,2:150,3:150,4:150,5:150,6:150}
  Object.assign(g.player, {x: 1400, y: 0, dir: 1, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = Array.from({length: n}, (_, i) => ({...src, id: 100 + i, x: 1400 + 90 + (i % 6) * 55, y: 0, base: 0, w: 74, hp: 1e14, max: 1e14, boss: false, speed: 0, stun: 0, bound: 0, reserved: false, grabbed: false, left: 36, right: g.zone.length - 52, territory: null}))
  g.patrol = () => {}; g.loot = () => {}
  g.s.mp = g.maxMP
  return g
}

test('v40.01 bug 1: Pinkypen X combo 2 casts with a boss-only grab (no mobs held)', () => {
  const g = pinkyArena(1)
  const boss = g.enemies[0]
  boss.boss = true; boss.x = 1560; boss.w = 182
  g.special(0)
  assert.equal(g.kit.xPhase, 'lift')
  assert.equal(g.kit.xPile.length, 0, 'boss is never lifted into the pile')
  step(g, .6)
  assert.equal(g.kit.xPhase, 'hold')
  g.special(0) // combo step 2 press with an empty pile
  assert.equal(g.kit.xPhase, 'idle', 'empty smash casts and closes the cycle instead of sticking at smash')
  g.s.mp = g.maxMP
  g.special(0)
  assert.equal(g.kit.xPhase, 'lift', 'X is castable again immediately after the whiffed combo 2')
})

test('v40.01 bug 1: Pinkypen X cycle closes when the whole pile dies during the hold', () => {
  const g = pinkyArena(12) // cap is 10 at Lv150, so 2 mobs stay ungrabbed and alive
  g.special(0)
  step(g, .6)
  assert.equal(g.kit.xPhase, 'hold')
  assert.ok(g.enemies.some(m => m.grabbed))
  for (const m of g.enemies) if (m.grabbed) m.hp = 0 // crush ticks finish the pile
  step(g, 2) // hold expires -> smash on the empty pile
  assert.equal(g.kit.xPhase, 'idle', 'expiry smash on an empty pile returns to idle')
  const fresh = g.enemies.find(m => m.hp > 0)
  fresh.x = 1500
  g.s.mp = g.maxMP
  g.special(0)
  assert.equal(g.kit.xPhase, 'lift', 'a fresh grab works after the emptied cycle')
})

function pinkyCadence(mode) {
  const g = pinkyArena(12)
  let lifts = 0, prev = 'idle'
  for (let i = 0; i < 30 * 120; i++) {
    for (const m of g.enemies) if (!m.grabbed && g.kit.xPhase === 'idle') { m.x = 1400 + 90 + (m.id % 6) * 55; m.hp = 1e14 }
    if (mode === 'held') g.step(dt, {heldSlot: 0})
    else { g.special(0); g.step(dt, {}) } // optimal tapper: an attempt every frame
    if (g.kit.xPhase === 'lift' && prev !== 'lift') lifts++
    prev = g.kit.xPhase
    g.s.mp = g.maxMP
  }
  return lifts
}

test('v40.01 bug 2: Pinkypen X held cadence equals tapped cadence', () => {
  const held = pinkyCadence('held'), tapped = pinkyCadence('tap')
  assert.ok(tapped >= 30, `tapped baseline is meaningful (${tapped} cycles/30 s)`)
  assert.equal(held, tapped, `held ${held} vs tapped ${tapped} grab cycles in 30 s`)
})

function pendyArena() {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(150); g.select(5)
  Object.assign(g.player, {x: 1400, y: 0, dir: 1, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.patrol = () => {}; g.loot = () => {}
  g.s.mp = 1e9
  const hits = []
  const strike = g.strike.bind(g)
  g.strike = (m, amount, ...r) => { hits.push({m, t: g.time}); return strike(m, amount, ...r) }
  return {g, hits}
}
const pendyMob = (g, x, boss = false, w = 74) => ({...g.enemies[0], id: boss ? -1 : 500 + x, x, y: 0, base: 0, w, hp: 1e14, max: 1e14, boss, speed: 0, stun: 0, bound: 0, reserved: false, left: 36, right: g.zone.length - 52, territory: null, seals: 0, sealUntil: 0})

test('v40.01 bug 3: Pendy X channel keeps damaging a close-range boss every pulse', () => {
  const {g, hits} = pendyArena()
  const boss = pendyMob(g, 1530, true, 182) // +130 px: inside the old centre-test dead zone
  const mob = pendyMob(g, 1560, false, 74)
  g.enemies = [boss, mob]
  step(g, 3, {acousticMT1: true})
  const bossHits = hits.filter(h => h.m === boss), mobHits = hits.filter(h => h.m === mob)
  assert.ok(mobHits.length > 20, `control mob is pulsed (${mobHits.length} strikes)`)
  assert.equal(bossHits.length, mobHits.length, `boss takes the same per-pulse cadence as a mob (${bossHits.length} vs ${mobHits.length})`)
  assert.ok(bossHits.at(-1).t > 2.5, 'boss is still being hit in the final pulse window, not just the first')
})

test('v40.01 bug 3: Pendy X keeps damaging a boss as it walks into melee range', () => {
  const {g, hits} = pendyArena()
  const boss = pendyMob(g, 2000, true, 182)
  g.enemies = [boss]
  for (let i = 0; i < 8 * 120; i++) {
    if (boss.x > g.player.x + 130) boss.x -= 86 * dt // aggro approach at real boss speed
    g.step(dt, {acousticMT1: true})
  }
  const bossHits = hits.filter(h => h.m === boss)
  assert.ok(bossHits.length > 60, `boss damaged through the whole approach (${bossHits.length} strikes)`)
  assert.ok(bossHits.at(-1).t > 7.5, 'boss still takes damage after reaching close range (previously hits stopped at ~240 px out)')
})
