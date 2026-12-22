import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {enhanceAttackBonus, weaponPotentialBonus, attackDetail, template, createGear, scrollBonus, starBonus, baseStats} = await import('../dist/js/progression/gear.js')
const {values} = await import('../dist/js/progression/progression.js')
const {referenceAttack} = await import('../dist/js/progression/balance.js')

// xxRome's simplified damage formula (approved 2026-12-22, applied v38.33):
// Base Damage = Attack stat; per line = Base Damage x Skill %; Crit Damage %
// applies per line on top. The tests below pin his worked examples EXACTLY.

// --- Worked example: scroll/star ceil + minimum +1 ---
test('scroll/star Attack gains: % amounts round UP, minimum +1 (3% of 30 = 0.9 -> 1; 10% of 35 = 3.5 -> 4)', () => {
  assert.equal(enhanceAttackBonus(30, 300), 1)   // 3% of 30 = 0.9 -> ceil 1
  assert.equal(enhanceAttackBonus(35, 1000), 4)  // 10% of 35 = 3.5 -> ceil 4
  assert.equal(enhanceAttackBonus(5, 200), 1)    // 2% of 5 = 0.1 -> minimum +1, never 0
  assert.equal(enhanceAttackBonus(100, 0), 0)    // no enhancement -> no gain
  assert.equal(enhanceAttackBonus(248, 6000), 149) // 60% of 248 = 148.8 -> 149
})

test('a Lv1 weapon scrolled at 2% gains +1 Attack (was 0 under round-once)', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(1); g.select(0)
  const o = createGear(g.s, template(0, 0, 1, 0))
  assert.equal(baseStats(o).attack, 5)
  o.scrollBps = {attack: 200}
  assert.equal(scrollBonus(o).attack, 1)
  o.scrollBps = {}; o.stars = 1 // first star = +1% of base
  assert.equal(starBonus(o).attack, 1)
})

// --- Worked example: Attack % Potential multiplies TOTAL WEAPON ATTACK only ---
test('weapon potential example: base 100 + scroll 20 + star 30 = 150; 10% potential = +15 -> weapon contributes 165', () => {
  assert.equal(weaponPotentialBonus(150, 10), 15)
  assert.equal(150 + weaponPotentialBonus(150, 10), 165)
  assert.equal(weaponPotentialBonus(150, 0), 0)
})

test('values(): Attack % Potential applies to the weapon subtotal only — the character anchor is NOT multiplied', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(150); g.select(6)
  const o = createGear(g.s, template(0, 0, 150, 0))
  o.potential = 3; o.lines = ['attack', 'attack', 'attack'] // 3 x 9% = 27%
  g.s.profiles[g.s.id].kit[0] = o.id
  const d = attackDetail(g.s)
  assert.equal(d.pct, 27)
  assert.ok(d.weapon > 0)
  // Character anchor recomputed from the documented (unchanged) anchor inputs:
  // no AP in Attack (profile stats are 0 in a fresh save), no charms.
  const n = 149, rawBase = 100 * (1 + .11 * n + .0016 * n * n)
  const charAttack = referenceAttack(150) * rawBase / (rawBase * 1.25 + 4.5 * n * (1 + .012 * n))
  const expected = Math.max(1, Math.round(charAttack + d.weapon * (1 + d.pct / 100)))
  assert.equal(values(g.s).attack, expected)
  // And it is far below the pre-v38.33 behaviour (anchor x 1.27):
  assert.ok(values(g.s).attack < charAttack * 1.27)
})

test('values(): flat equipment Attack adds into Attack 1:1 (no hidden rescale)', () => {
  const bare = new Adventure(null, () => {}, () => .99)
  bare.ensureLevel(150); bare.select(6)
  const geared = new Adventure(null, () => {}, () => .99)
  geared.ensureLevel(150); geared.select(6)
  const o = createGear(geared.s, template(0, 0, 150, 0))
  geared.s.profiles[geared.s.id].kit[0] = o.id
  const d = attackDetail(geared.s), d0 = attackDetail(bare.s) // a fresh save starts with a Lv1 starter weapon (flat 5)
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

test('Base Damage is the Attack stat (plain number); buffs fold into it before Skill %', () => {
  const {g} = strikeArena()
  assert.equal(g.baseDamage, values(g.s).attack) // no buffs active: Base Damage == Attack exactly
  assert.equal(g.multiplier, g.baseDamage / 100)
  assert.equal(g.stats.attack, values(g.s).attack)
})
