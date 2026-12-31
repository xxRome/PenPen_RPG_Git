import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {enhanceAttackBonus, weaponPotentialBonus, attackDetail, template, createGear, scrollBonus, starBonus, baseStats} = await import('../dist/js/progression/gear.js')
const {values, attackBreakdown} = await import('../dist/js/progression/progression.js')

// xxRome's damage formula history: v38.33 made Base Damage = the Attack
// stat; v41.00 (clean-numbers rescale, xxRome 2026-12-23) separates them:
//   Attack (plain count) = 10 + (Lv - 1) + Attack AP (+1 each)
//     + attack charms (+1 each) + flat gear Attack (weapon base excluded)
//   Weapon = ((10 + ItemLv) x Quality + scrolls + stars)
//     x (1 + Attack % potential)
//   Base Damage = (4 x Attack) x Weapon / 100; per line = Base x Skill %;
//   Crit Damage % applies per crit line on top.
// The tests below pin the v41.00 spec's worked examples (§2/§3/§8)
// EXACTLY. Constants live in progression/damage-numbers.js and
// progression/gear-numbers.js (one file per system).

// --- Worked example: scroll/star ceil + minimum +1, now for ALL stats ---
test('scroll/star gains on every stat: % amounts round UP, minimum +1 (3% of 30 = 0.9 -> 1; 10% of 35 = 3.5 -> 4)', () => {
  assert.equal(enhanceAttackBonus(30, 300), 1)   // 3% of 30 = 0.9 -> ceil 1
  assert.equal(enhanceAttackBonus(35, 1000), 4)  // 10% of 35 = 3.5 -> ceil 4
  assert.equal(enhanceAttackBonus(5, 200), 1)    // 2% of 5 = 0.1 -> minimum +1, never 0
  assert.equal(enhanceAttackBonus(100, 0), 0)    // no enhancement -> no gain
  assert.equal(enhanceAttackBonus(248, 6000), 149) // 60% of 248 = 148.8 -> 149
  // v41.00 spec §7: the floor is no longer Attack-only — a 2% HP scroll
  // on an 8-HP base grants +1 (was +0 under the old combined rounding).
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(1); g.select(0)
  const top = createGear(g.s, template(1, 0, 1, 0)) // slot 1 = Top (template args: slot, owner, level, quality)
  top.scrollBps = {hp: 200}
  assert.equal(scrollBonus(top).hp, 1)
  top.scrollBps = {}; top.stars = 1
  assert.equal(starBonus(top).hp, 2) // v56.06: ceil(1% of 8) = 1 (% gain) + 1 flat per star
})

test('a Lv1 weapon: base Attack is now (10 + ItemLv) x Quality = 11 (v41.00 spec §2; was 75 under the v39 scale)', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(1); g.select(0)
  const o = createGear(g.s, template(0, 0, 1, 0))
  assert.equal(baseStats(o).attack, 11)
  o.scrollBps = {attack: 200}
  assert.equal(scrollBonus(o).attack, 1) // 2% of 11 = 0.22 -> ceil, minimum +1
  o.scrollBps = {}; o.stars = 1 // first star = +1% of base
  assert.equal(starBonus(o).attack, 2) // 1% of 11 = 0.11 -> ceil, minimum +1; v56.06: + 1 flat per star on top
  // Spec §2 spot check, as amended by v56.06: a maxed Lv1 Common weapon =
  // 11 + ceil(30% = 3.3 -> 4) scroll + (ceil(3% = 0.33 -> 1) + 3 flat) star = 19.
  o.scrollBps = {attack: 3000}; o.stars = 3
  assert.equal(baseStats(o).attack + scrollBonus(o).attack + starBonus(o).attack, 19)
})

// --- Worked example: Attack % Potential multiplies TOTAL WEAPON ATTACK only ---
test('weapon potential example: base 100 + scroll 20 + star 30 = 150; 10% potential = +15 -> weapon contributes 165', () => {
  assert.equal(weaponPotentialBonus(150, 10), 15)
  assert.equal(150 + weaponPotentialBonus(150, 10), 165)
  assert.equal(weaponPotentialBonus(150, 0), 0)
})

test('values(): Attack % Potential applies to the weapon subtotal only — Attack stat is a plain count without the weapon', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(150); g.select(6)
  const o = createGear(g.s, template(0, 0, 150, 0))
  o.potential = 3; o.lines = ['attack', 'attack', 'attack'] // 3 x 9% = 27%
  g.s.profiles[g.s.id].kit[0] = o.id
  const d = attackDetail(g.s)
  assert.equal(d.pct, 27)
  assert.equal(d.weapon, 160) // (10 + 150) x 1.0 Common
  // v41.00: the Attack stat is 10 + (150 - 1) = 159 — no AP, no charms,
  // and the weapon is NOT in it. Only the Weapon value gets the x1.27,
  // and Base Damage = (4 x 159) x (160 x 1.27) / 100.
  // v41.03: Base Damage gains the flat term (BASE_DAMAGE.flat) at every
  // level — +10 then, raised to +50 in v50.09 (xxRome).
  assert.equal(values(g.s).attack, 159)
  assert.ok(Math.abs(values(g.s).weapon - 203.2) < 1e-9)
  assert.ok(Math.abs(values(g.s).baseDamage - (4 * 159 * 203.2 / 100 + 50)) < 1e-9)
  const b = attackBreakdown(g.s)
  assert.equal(b.base, 10); assert.equal(b.level, 149); assert.equal(b.total, 159)
  assert.equal(b.weapon, values(g.s).weapon); assert.equal(b.baseDamage, values(g.s).baseDamage)
})

test('values(): flat gear Attack adds into the Attack stat 1:1; the weapon base never does', () => {
  const mk = weapon => {
    const g = new Adventure(null, () => {}, () => .99)
    g.ensureLevel(150); g.select(6)
    if (weapon) { const o = createGear(g.s, weapon); g.s.profiles.forEach(p => p.kit[0] = o.id) }
    return g
  }
  const common = mk(template(0, 0, 150, 0)), mythic = mk(template(0, 0, 150, 5))
  // Same level/AP/charms: swapping a Common weapon (160) for a Mythic
  // (272) leaves the Attack stat untouched and moves only Weapon/Base.
  assert.equal(values(common.s).attack, values(mythic.s).attack)
  assert.equal(values(mythic.s).weapon - values(common.s).weapon, 272 - 160)
  // The flat-gear-Attack term is attackDetail.flat - attackDetail.weapon:
  // with current itemisation only weapons carry flat Attack, so the term
  // is 0 and the breakdown's flat field reports exactly that (the term
  // exists for any future non-weapon flat Attack source).
  const d = attackDetail(mythic.s)
  assert.equal(d.flat - d.weapon, 0)
  assert.equal(attackBreakdown(mythic.s).flat, 0)
  assert.equal(values(mythic.s).attack, 10 + 149)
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

// --- Clean-numbers worked checks (v41.00 spec §3/§8, xxRome 2026-12-23) ---
test('Lv1 naked = 10 Attack (the plain-count base only; Base Damage is the flat +50 without a weapon)', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(1); g.select(0)
  g.s.profiles.forEach(p => p.kit = p.kit.map(() => null)) // naked: no gear at all
  assert.equal(values(g.s).attack, 10)
  // v41.03: was 0 pre-v41.03 — the flat term is part of Base Damage itself,
  // so it applies even with Weapon = 0 (no weapon equipped).
  // v50.09 (xxRome): the flat term is 50 (was 10).
  assert.equal(values(g.s).baseDamage, 50)
  assert.deepEqual(attackBreakdown(g.s), {base: 10, level: 0, ap: 0, charms: 0, flat: 0, total: 10, weaponFlat: 0, weaponPct: 0, weaponBonus: 0, weapon: 0, baseDamageFlat: 50, baseDamage: 50})
})

test('Attack AP is +1 per point and attack charms +1 each, flat at every level', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(50); g.select(0)
  g.s.profiles.forEach(p => p.kit = p.kit.map(() => null))
  const base = values(g.s).attack
  assert.equal(base, 59) // 10 + (50 - 1)
  g.s.sharedBuild.stats = [0, 0, 0, 10, 0]
  assert.equal(values(g.s).attack - base, 10) // 10 AP x 1
  g.s.power = 7
  assert.equal(values(g.s).attack - base - 10, 7) // 7 charms x 1
})

test('spec §8 all-AP reference build: Attack and Base Damage at Lv1/50/100/150/200', () => {
  // Reference build (spec §8): all AP into Attack (5 per level), a Rare
  // unenhanced weapon of the player's own level. Attack pins are exact;
  // the spec's Base Damage column is whole-rounded, so allow < 1.
  // v41.03: every Base pin below is the spec §8 value + the flat
  // BASE_DAMAGE.flat term — +10 then; v50.09 (xxRome) raised the flat to
  // 50, so each pin is the §8 value + 50 (Lv1 5 -> 55).
  for (const [level, attack, base] of [[1, 10, 55], [50, 304, 926], [100, 604, 3239], [150, 904, 6993], [200, 1204, 12186]]) {
    const g = new Adventure(null, () => {}, () => .99)
    g.ensureLevel(level); g.select(0)
    g.allocate(3, 5 * (level - 1))
    const o = createGear(g.s, template(0, 0, level, 2)) // Rare
    g.s.profiles.forEach(p => p.kit[0] = o.id)
    assert.equal(values(g.s).attack, attack, `Lv${level} Attack`)
    assert.ok(Math.abs(values(g.s).baseDamage - base) < 1, `Lv${level} Base ${values(g.s).baseDamage} vs table ${base}`)
  }
})

test('Lv150 maxed Mythic weapon (scrolls +60%, 15 stars +42%, 27% Attack potential): subtotal 566 (spec §2, as amended by v56.06)', () => {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(150); g.select(0)
  g.s.sharedBuild.stats = [0, 0, 0, 149, 0]
  const o = createGear(g.s, template(0, 0, 150, 5))
  o.scrollBps = {attack: 6000} // 10 scroll points maxed on Attack = +60% of base
  o.stars = 15 // starPercent(15) = 42%
  o.potential = 3; o.lines = ['attack', 'attack', 'attack'] // 3 x 9% = 27%
  g.s.profiles.forEach(p => p.kit[0] = o.id)
  const d = attackDetail(g.s)
  assert.equal(d.weapon, 566) // 272 + ceil(60% of 272 = 163.2 -> 164) + (ceil(42% of 272 = 114.24 -> 115) + 15 flat per star, v56.06)
  const weaponTotal = d.weapon * (1 + d.pct / 100)
  assert.ok(Math.abs(weaponTotal - 718.82) < 0.01, 'weapon total 566 x 1.27 = 718.82, got ' + weaponTotal)
  assert.equal(values(g.s).attack, 308) // 10 + 149 + 149 AP; the weapon is NOT in the stat
  assert.ok(Math.abs(values(g.s).baseDamage - (4 * 308 * weaponTotal / 100 + 50)) < 1e-6) // v41.03 flat term; +50 since v50.09
})

test('Base Damage = (4 x Attack) x Weapon / 100 — separate from the Attack stat; buffs fold into it before Skill %', () => {
  const {g} = strikeArena()
  assert.equal(g.baseDamage, values(g.s).baseDamage) // no buffs active: the getter returns values() Base Damage
  assert.notEqual(g.baseDamage, values(g.s).attack) // v41.00: Base Damage is no longer the Attack stat
  assert.equal(g.multiplier, g.baseDamage / 100)
  assert.equal(g.stats.attack, values(g.s).attack)
})
