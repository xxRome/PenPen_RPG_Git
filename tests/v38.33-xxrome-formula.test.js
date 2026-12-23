import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {enhanceAttackBonus, weaponPotentialBonus, attackDetail, template, createGear, scrollBonus, starBonus, baseStats} = await import('../dist/js/progression/gear.js')
const {values, attackBreakdown} = await import('../dist/js/progression/progression.js')

// xxRome's simplified damage formula (approved 2026-12-22, applied v38.33):
// Base Damage = Attack stat; per line = Base Damage x Skill %; Crit Damage %
// applies per line on top. The tests below pin his worked examples EXACTLY.
//
// Attack simplification (xxRome, 2026-12-23): Attack = 40 x Lv + 20 x
// Attack AP + 15 x Attack charms + Weapon, with Weapon = (75 x ItemLv x
// Quality + scroll + star) x (1 + Attack % potential). The old mob-HP
// referenceAttack anchor and growth() curve are gone entirely.

// --- Worked example: scroll/star ceil + minimum +1 ---
test('scroll/star Attack gains: % amounts round UP, minimum +1 (3% of 30 = 0.9 -> 1; 10% of 35 = 3.5 -> 4)', () => {
  assert.equal(enhanceAttackBonus(30, 300), 1)   // 3% of 30 = 0.9 -> ceil 1
  assert.equal(enhanceAttackBonus(35, 1000), 4)  // 10% of 35 = 3.5 -> ceil 4
  assert.equal(enhanceAttackBonus(5, 200), 1)    // 2% of 5 = 0.1 -> minimum +1, never 0
  assert.equal(enhanceAttackBonus(100, 0), 0)    // no enhancement -> no gain
  assert.equal(enhanceAttackBonus(248, 6000), 149) // 60% of 248 = 148.8 -> 149
})

test('a Lv1 weapon: base Attack is now 75 x ItemLv x Quality = 75 (was 5 under the old scale)', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(1); g.select(0)
  const o = createGear(g.s, template(0, 0, 1, 0))
  assert.equal(baseStats(o).attack, 75)
  o.scrollBps = {attack: 200}
  assert.equal(scrollBonus(o).attack, 2) // 2% of 75 = 1.5 -> ceil 2
  o.scrollBps = {}; o.stars = 1 // first star = +1% of base
  assert.equal(starBonus(o).attack, 1) // 1% of 75 = 0.75 -> ceil, minimum +1
})

// --- Worked example: Attack % Potential multiplies TOTAL WEAPON ATTACK only ---
test('weapon potential example: base 100 + scroll 20 + star 30 = 150; 10% potential = +15 -> weapon contributes 165', () => {
  assert.equal(weaponPotentialBonus(150, 10), 15)
  assert.equal(150 + weaponPotentialBonus(150, 10), 165)
  assert.equal(weaponPotentialBonus(150, 0), 0)
})

test('values(): Attack % Potential applies to the weapon subtotal only — the character terms are NOT multiplied', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(150); g.select(6)
  const o = createGear(g.s, template(0, 0, 150, 0))
  o.potential = 3; o.lines = ['attack', 'attack', 'attack'] // 3 x 9% = 27%
  g.s.profiles[g.s.id].kit[0] = o.id
  const d = attackDetail(g.s)
  assert.equal(d.pct, 27)
  assert.ok(d.weapon > 0)
  // Simplified formula: character part is just 40 x Lv (no AP in Attack in a
  // fresh save, no charms); only the weapon subtotal gets the x1.27.
  const expected = Math.max(1, Math.round(40 * 150 + d.weapon * (1 + d.pct / 100)))
  assert.equal(values(g.s).attack, expected)
  const b = attackBreakdown(g.s)
  assert.equal(b.level, 6000); assert.equal(b.total, values(g.s).attack)
})

test('values(): flat equipment Attack adds into Attack 1:1 (no hidden rescale)', () => {
  const bare = new Adventure(null, () => {}, () => .99)
  bare.ensureLevel(150); bare.select(6)
  const geared = new Adventure(null, () => {}, () => .99)
  geared.ensureLevel(150); geared.select(6)
  const o = createGear(geared.s, template(0, 0, 150, 0))
  geared.s.profiles[geared.s.id].kit[0] = o.id
  const d = attackDetail(geared.s), d0 = attackDetail(bare.s) // a fresh save starts with a Lv1 starter weapon (flat 75 under the new weapon base)
  assert.equal(values(geared.s).attack - values(bare.s).attack, d.weapon - d0.weapon) // exactly the flat Attack difference, 1:1 (no potential lines)
})

// --- Worked example: Base 200, 150%/line, 5 lines, Crit Damage 130% ---
function strikeArena() {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(150); g.select(6)
  const m = {...g.enemies[0], x: 1500, y: 0, hp: 1e9, max: 1e9, bound: 0, boss: false, stun: 0}
  g.enemies = [m]
  return {g, m}
}
test('skill damage example: Base Damage 200 x 150% = 300/line, 5 lines = 1,500; one crit line at 130% -> 390, total 1,590', () => {
  const {g, m} = strikeArena()
  const scale = 200 / 100 // scale = Base Damage / 100, so amount 150 == Skill 150%
  const plain = {crit: 0, critDamage: 130, bossFactor: 1}
  const crit = {crit: 100, critDamage: 130, bossFactor: 1}
  let cast = g.beginDamageCast()
  for (let i = 0; i < 5; i++) g.strike(m, 150, 0, scale, false, plain, cast)
  assert.equal(1e9 - m.hp, 1500)
  m.hp = 1e9
  cast = g.beginDamageCast()
  for (let i = 0; i < 4; i++) g.strike(m, 150, 0, scale, false, plain, cast)
  g.strike(m, 150, 0, scale, false, crit, cast)
  assert.equal(1e9 - m.hp, 1590)
})

// --- Attack simplification worked checks (xxRome, 2026-12-23) ---
test('Lv1 naked = 40 Attack (40 x Lv floor only)', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(1); g.select(0)
  g.s.profiles.forEach(p => p.kit = p.kit.map(() => null)) // naked: no gear at all
  assert.equal(values(g.s).attack, 40)
  assert.deepEqual(attackBreakdown(g.s), {level: 40, ap: 0, charms: 0, flat: 0, weapon: 0, weaponPct: 0, weaponBonus: 0, total: 40})
})

test('Attack AP is +20 per point and attack charms +15 each, flat at every level', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(50); g.select(0)
  g.s.profiles.forEach(p => p.kit = p.kit.map(() => null))
  const base = values(g.s).attack
  assert.equal(base, 2000) // 40 x 50
  g.s.sharedBuild.stats = [0, 0, 0, 10, 0]
  assert.equal(values(g.s).attack - base, 200) // 10 AP x 20
  g.s.power = 7
  assert.equal(values(g.s).attack - base - 200, 105) // 7 charms x 15
})

test('Lv150, 149 Attack AP, 0 charms, plain Mythic weapon = 6,000 + 2,980 + 19,125 = 28,105', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(150); g.select(0)
  g.s.sharedBuild.stats = [0, 0, 0, 149, 0]
  const o = createGear(g.s, template(0, 0, 150, 5)) // Mythic, no scrolls/stars/potential
  assert.equal(baseStats(o).attack, 19125) // 75 x 150 x 1.7
  g.s.profiles.forEach(p => p.kit[0] = o.id)
  assert.equal(values(g.s).attack, 28105)
})

test('Lv150 maxed Mythic weapon (scrolls +60%, 15 stars +42%, 27% Attack potential) ≈ 49,100; total ≈ 58,043', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(150); g.select(0)
  g.s.sharedBuild.stats = [0, 0, 0, 149, 0]
  const o = createGear(g.s, template(0, 0, 150, 5))
  o.scrollBps = {attack: 6000} // 10 scroll points maxed on Attack = +60% of base
  o.stars = 15 // starPercent(15) = 42%
  o.potential = 3; o.lines = ['attack', 'attack', 'attack'] // 3 x 9% = 27%
  g.s.profiles.forEach(p => p.kit[0] = o.id)
  const d = attackDetail(g.s)
  assert.equal(d.weapon, 38633) // 19,125 + ceil(60% = 11,475) + ceil(42% = 8,032.5 -> 8,033)
  const weaponTotal = d.weapon * (1 + d.pct / 100)
  assert.ok(Math.abs(weaponTotal - 49100) < 50, 'weapon ≈ 49,100, got ' + weaponTotal) // 49,063.91
  // Unrounded total is 58,043.91 -> rounds to 58,044 (design table says ≈58,043).
  assert.equal(values(g.s).attack, 58044)
})

test('Base Damage is the Attack stat (plain number); buffs fold into it before Skill %', () => {
  const {g} = strikeArena()
  assert.equal(g.baseDamage, values(g.s).attack) // no buffs active: Base Damage == Attack exactly
  assert.equal(g.multiplier, g.baseDamage / 100)
  assert.equal(g.stats.attack, values(g.s).attack)
})
