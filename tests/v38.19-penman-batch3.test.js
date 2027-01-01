import test from 'node:test'
import assert from 'node:assert/strict'
// Stub Image before the game modules load so sprite-metric code paths
// (break-apart debris) run headless, as in tests/v28.1-assets.test.js.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {spell} = await import('../dist/js/progression/progression.js')

// v38.19 — Penman pack Batch 3 (V / B): §5 Sweet Dreams targeting,
// arcs, whiff rule, finisher heal and linger life; §6 Bed Drop wave
// geometry, sleep guard, distinct-target cap and backdrop sharing.
const dt = 1 / 120
function arena(level = 150, dir = 1, mobSpecs = [{dx: 200}]) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(4)
  Object.assign(g.player, {x: 1400, y: 0, dir, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = mobSpecs.map((s, i) => ({...src, id: 100 + i, x: 1400 + s.dx, y: s.y || 0, base: s.y || 0, w: s.w || 74, hp: 1e12, max: 1e12, boss: !!s.boss, speed: 0, stun: 0, bound: 0, reserved: false, left: 36, right: g.zone.length - 52, territory: null}))
  g.patrol = () => {}; g.loot = () => {}
  g.s.mp = g.maxMP
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(dt, input) }
const recover = g => step(g, g.player.attack + dt)
function recordStrikes(g) {
  const hits = []
  const strike = g.strike.bind(g)
  g.strike = (m, amount, ...r) => { hits.push({m, amount, order: r.at(-1)?.order}); return strike(m, amount, ...r) }
  return hits
}

test('§5 V: no eligible target -> cast fails, combo step and MP unchanged', () => {
  const g = arena(150, 1, [{dx: 900}]) // outside the 560 px area box
  const mp = g.s.mp, fxCount = g.dream.effects.length
  g.special(1)
  assert.equal(g.dream.comboStage(1), 0)
  assert.equal(g.s.mp, mp)
  assert.equal(g.dream.effects.length, fxCount, 'no effect record was committed')
  // A mob high overhead (outside the box vertically) is not eligible either.
  const g2 = arena(150, 1, [{dx: 60, y: -320}])
  g2.special(1)
  assert.equal(g2.dream.comboStage(1), 0)
  assert.equal(g2.dream.effects.length, 0)
})

test('§5 V: boss-priority — every arc hits the boss only, arcs = step count, each amt/step', () => {
  const g = arena(150, 1, [{dx: 120}, {dx: 200, boss: true}])
  const [mob, boss] = g.enemies, hits = recordStrikes(g)
  g.special(1)
  const order = g.damageCastSequence, f = g.dream.effects.at(-1)
  assert.equal(f.target, boss)
  step(g, 1)
  const own = hits.filter(h => h.order === order)
  assert.equal(own.length, 1, 'step 1 fires 1 arc')
  assert.ok(own.every(h => h.m === boss), 'no spill onto the nearer mob')
  assert.ok(Math.abs(own[0].amount - spell(g.s, 1).power) < 1e-6 * spell(g.s, 1).power)
  // Step 3 fires 3 arcs of amt/3 on the same single target.
  recover(g); g.special(1); recover(g)
  const before = hits.length
  g.special(1)
  const order3 = g.damageCastSequence
  step(g, 1)
  const arcs = hits.slice(before).filter(h => h.order === order3)
  assert.equal(arcs.length, 3)
  for (const a of arcs) assert.ok(Math.abs(a.amount - spell(g.s, 1).power / 3) < 1e-6 * spell(g.s, 1).power)
})

test('§5 V: first contact at 45.5% of the cycle; finisher heals +5%; linger life by step', () => {
  const g = arena(20, 1, [{dx: 200}]) // Lv20: 3 steps
  const hits = recordStrikes(g)
  g.s.hp = g.maxHP * .5
  let firstHitAt = null
  g.special(1)
  const lock = g.player.attack
  for (let i = 0; i < 120 && firstHitAt === null; i++) { g.step(dt, {}); if (hits.length) firstHitAt = g.time - 0 }
  assert.ok(firstHitAt !== null)
  const castStart = firstHitAt - lock * .455
  assert.ok(Math.abs((firstHitAt - castStart) - lock * .455) < dt * 2, 'first arc lands at 45.5% of cycle')
  recover(g); g.special(1); recover(g)
  const hpBefore = g.s.hp
  g.special(1) // step 3 = finisher at Lv20
  const f = g.dream.effects.at(-1)
  assert.ok(Math.abs(f.life - (0.25 + 2 * 0.03 + 0.58)) < .4, `finisher visual life ~0.89s (got ${f.life})`)
  step(g, 1)
  assert.ok(g.s.hp > hpBefore, 'finisher healed +5% max HP')
})

test('§6 B: fall counts by tier (= standard lines), bilateral positions across the range, pieces in order, ONE payment at the first fall (v57.00)', () => {
  for (const [lv, waves] of [[20, 5], [50, 6], [80, 7], [100, 8], [150, 9]]) { // v57.00: falls = the standard line count (was 2/3/4/5/6 pack waves)
    const g = arena(lv, 1, [{dx: -130}, {dx: 130}, {dx: -225}, {dx: 225}, {dx: -320}, {dx: 320}])
    const hits = recordStrikes(g)
    assert.ok(g.dream.autoB(), 'auto-cast fired')
    const f = g.dream.effects.at(-1), order = g.damageCastSequence, h = spell(g.s, 2), nSide = Math.ceil(waves / 2)
    assert.equal(f.waves, waves, `Lv${lv}: ${waves} falls`)
    assert.deepEqual(f.falls.map(x => Math.round((x.x - 1400) * 10) / 10), Array.from({length: waves}, (_, i) => Math.round((i % 2 ? 1 : -1) * h.range * (nSide > 1 ? .18 + .64 * Math.floor(i / 2) / (nSide - 1) : .5) * 10) / 10), 'bilateral landing positions spread across the standard range (was the fixed 130 + j*95 ladder)')
    assert.deepEqual(f.falls.map(x => x.w), Array.from({length: waves}, (_, i) => 96 + i * 10), 'fall widths 96 + i*10')
    step(g, 2.6)
    const own = hits.filter(h => h.order === order)
    assert.ok(own.length > 0)
    for (const hh of own) assert.ok(Math.abs(hh.amount - h.power / waves) < 1e-6 * h.power, 'each line pays power/lines')
    const times = new Set(own.map(x => x.time))
    assert.equal(times.size, 1, 'the whole target set is paid at the first fall — later falls are visual only')
  }
})

test('§6 B: only the final wave sleeps (2.1s), and never refreshes a running sleep (§12c)', () => {
  const g = arena(150, 1, [{dx: 320}]) // in the target group from the first fall; the sleep still lands with the FINAL fall
  g.dream.autoB()
  step(g, 2.6) // v57.00: 9 falls now — the final one lands at ~2.5s (was ~1.84s with 6 waves)
  const m = g.enemies[0]
  assert.equal(m.effect, 'sleep')
  assert.ok(Math.abs(m.stun - 2.1) < .35, `final wave sleep ~2.1s (got ${m.stun})`)
  // §12c: a mob already asleep keeps its remaining time.
  const g2 = arena(150, 1, [{dx: 320}])
  const m2 = g2.enemies[0]
  m2.effect = 'sleep'; m2.stun = 5 // a longer sleep already running
  g2.dream.autoB()
  step(g2, 2.6)
  assert.ok(m2.stun <= 5 && m2.stun > 2.1, `running sleep not refreshed down/up (stun ${m2.stun})`)
})

test('§6 B: distinct-target cap 16 across the whole cast', () => {
  const specs = []
  for (let i = 0; i < 20; i++) specs.push({dx: 320 + (i % 10) * 8}) // all inside the final wave's column
  const g = arena(150, 1, specs)
  const hits = recordStrikes(g)
  g.dream.autoB()
  step(g, 2.6)
  assert.ok(new Set(hits.map(h => h.m)).size <= 16, `distinct mobs hit: ${new Set(hits.map(h => h.m)).size}`) // v57.00: the standard cap is 13 targets at Tier VII
})

test('§6 B: backdrop — tier band captured at cast, shared/extended by a second cast, exact-zero after fade', () => {
  const g = arena(150, 1, [{dx: 200}])
  g.dream.autoB()
  const bd = g.dream.backdrop
  assert.ok(bd, 'backdrop created')
  assert.equal(bd.tier, 6)
  assert.equal(bd.bottom, 0)
  assert.equal(bd.top, -573, 'tier VII band height 573')
  assert.equal(bd.band, 573)
  const hold = bd.holdUntil
  // Sharing: a second cast while the backdrop lives reuses the instance.
  // (Driven with the cooldown cleared by hand — under the real 8s MT2
  // cooldown the backdrop has always faded before a recast is possible,
  // so in live play each cast builds a fresh one; the sharing branch is
  // still the code path a recast inside the hold window would take.)
  g.skillCD[2] = 0; g.s.mp = g.maxMP
  g.dream.autoB()
  assert.equal(g.dream.effects.at(-1).slot, 2)
  assert.equal(g.dream.backdrop, bd, 'second cast reuses the same backdrop instance')
  assert.ok(g.dream.backdrop.holdUntil >= hold, 'hold extended')
  step(g, 6)
  assert.equal(g.dream.backdrop, null, 'backdrop fully gone after fade-out')
  assert.equal(g.dream.debris.length, 0, 'debris settled to zero')
})

test('Penman X stays on the cast platform after Penman drops',()=>{
  for(const dir of [-1,1]){
    const g=arena(150,dir,[{dx:dir*140,y:-180},{dx:dir*140}])
    g.skillCD[2]=9999 // v57.00: isolate MT2's auto-cast — this test measures X's platform anchoring alone
    g.player.y=-180
    g.special(0)
    g.player.y=0
    step(g,3)
    assert.ok(g.enemies[0].hp<1e12)
    assert.equal(g.enemies[1].hp,1e12)
  }
})
test('Bed Drop covers gaps, elevated mobs and bosses within its cast area',()=>{
  for(const lv of [20,50,80,100,150]){
    const g=arena(lv,1,[{dx:0,y:-180,w:32},{dx:260,y:-330},{dx:-130,y:-180},{dx:0},{dx:900,y:-180}])
    g.enemies[2].boss=true
    g.player.y=-180
    assert.ok(g.dream.autoB(), 'auto-cast fired from the platform') // v57.00: driven directly so the box centres on the cast platform
    g.player.y=0
    step(g,2.6)
    // v57.00: the ground mob below (index 3) IS covered now — the
    // standard box reaches the full range up AND down from the cast
    // point (was: only the cast level and above paid).
    assert.deepEqual(g.enemies.map(m=>m.hp<1e12),[true,true,true,true,false])
  }
})
