import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {template, createGear, baseStats, starBonus, scrollBonus, enhanceBonus, starPercent, statBreakdown, maxStars} = await import('../dist/js/progression/gear.js')
const {STAR_FLAT_PER_STAR} = await import('../dist/js/progression/gear-numbers.js')

// v56.06 (xxRome, star-enhancement SPEC): stars grant the % gain PLUS a
// flat +STAR_FLAT_PER_STAR per star per base stat — ADDITIVE on top, NOT
// a per-star floor (the floor variant max(ceil %, stars) was offered and
// explicitly declined). Scrolls keep enhanceBonus alone. xxRome's words
// for the defect: "currently, lower leveled weapons and gear may not
// even gain one full stat per star increase" — so beyond the totals
// table, the strict-increase property itself is pinned below.
const fresh = () => { const g = new Adventure(null, () => {}, () => .99); g.ensureLevel(1); g.select(0); return g }
const gear = (g, slot, level, quality = 0) => createGear(g.s, template(slot, 0, level, quality))

test('the flat term is the named constant, +1 per star', () => {
  assert.equal(STAR_FLAT_PER_STAR, 1)
})

test('worked examples from the spec table (additive on top of the % gain)', () => {
  const g = fresh()
  const shoes = gear(g, 4, 1, 0)            // bases: defense 2, evasion 1
  const top = gear(g, 1, 1, 0)              // bases: defense 3, hp 8
  const mythic1 = gear(g, 0, 1, 5)          // Lv1 Mythic weapon: base Attack 19
  const common148 = gear(g, 0, 138, 0)      // Lv138 Common weapon: (10 + 138) x 1.0 = base Attack 148
  assert.equal(baseStats(shoes).evasion, 1)
  assert.equal(baseStats(top).defense, 3)
  assert.equal(baseStats(top).hp, 8)
  assert.equal(baseStats(mythic1).attack, 19)
  assert.equal(baseStats(common148).attack, 148)
  // base 1 (Evasion): % gain stays 1 for many stars — the flat term is the visible gain
  assert.equal(starBonus(shoes, 1).evasion, 2)    // 1 + 1
  assert.equal(starBonus(shoes, 10).evasion, 11) // 1 + 10 (was 1 before v56.06)
  assert.equal(starBonus(shoes, 15).evasion, 16) // 1 + 15
  // base 3 (Defense)
  assert.equal(starBonus(top, 5).defense, 6)      // 1 + 5
  assert.equal(starBonus(top, 15).defense, 17)    // 2 + 15
  // base 8 (HP)
  assert.equal(starBonus(top, 10).hp, 12)         // 2 + 10
  // base 19 (Lv1 Mythic weapon Attack)
  assert.equal(starBonus(mythic1, 10).attack, 15) // 5 + 10
  assert.equal(starBonus(mythic1, 25).attack, 44) // 19 + 25
  // base 148 (Attack)
  assert.equal(starBonus(common148, 10).attack, 43) // 33 + 10 (was 33 before v56.06)
  // every row also equals the formula, not just the table
  for (const [o, n] of [[shoes, 7], [top, 12], [mythic1, 20], [common148, 3]])
    for (const [k, b] of Object.entries(baseStats(o)))
      assert.equal(starBonus(o, n)[k], enhanceBonus(b, starPercent(n) * 100) + n * STAR_FLAT_PER_STAR)
})

test('stars = 0 grants exactly 0 on every stat (weapons, armour and bags)', () => {
  const g = fresh()
  for (const o of [gear(g, 0, 1, 5), gear(g, 1, 1, 0), gear(g, 7, 1, 0)])
    for (const v of Object.values(starBonus(o, 0))) assert.equal(v, 0)
})

test('PROPERTY: on low-base items every star step raises EVERY stat by at least +1', () => {
  const g = fresh()
  // bases 1/2 (shoes), 3/8 (top), and the Lv1 bag (attack 1, moveSpeed 3, dropRate 2, tunaGain 2, hp 50) // v58.05 authorized 2027-01-02: bag base Jump removed
  for (const o of [gear(g, 4, 1, 0), gear(g, 1, 1, 0), gear(g, 7, 1, 0)]) {
    const max = maxStars(o)
    for (let n = 0; n < max; n++)
      for (const k of Object.keys(baseStats(o))) {
        const step = starBonus(o, n + 1)[k] - starBonus(o, n)[k]
        assert.ok(step >= 1, `${k} at ${n}->${n + 1} stars gained ${step} (must be >= 1)`)
      }
  }
})

test('bags get the flat term on every bag stat (same starBonus component)', () => {
  const g = fresh()
  const bag = gear(g, 7, 1, 0) // Duty-Free Plastic Bag
  // v58.05 authorized 2027-01-02: baseStats(bag) has no jump key.
  assert.deepEqual(baseStats(bag), {attack: 1, hp: 50, moveSpeed: 3, dropRate: 2, tunaGain: 2})
  const b = starBonus(bag, 10)
  assert.equal(b.attack, 11)    // 1 (% gain) + 10
  assert.equal(b.moveSpeed, 11) // 1 + 10
  assert.equal(b.jump, undefined) // v58.05 authorized 2027-01-02: no Jump base to enhance
  assert.equal(b.dropRate, 11)  // 1 + 10
  assert.equal(b.tunaGain, 11)  // 1 + 10
  assert.equal(b.hp, 21)        // ceil(22% of 50) = 11 + 10
})

test('scrolls are unchanged by the flat term — enhanceBonus alone, same item', () => {
  const g = fresh()
  const o = gear(g, 0, 1, 0) // Lv1 Common weapon, base Attack 11
  o.scrollBps = {attack: 200}
  assert.equal(scrollBonus(o).attack, enhanceBonus(11, 200)) // 1 — no flat addition
  assert.equal(scrollBonus(o).attack, 1)
  o.stars = 1
  assert.equal(starBonus(o).attack, 2) // the SAME 1% component + 1 flat: stars only
  assert.equal(scrollBonus(o).attack, 1) // scroll side still untouched with stars present
})

test('statBreakdown starred totals still sum (base + scrolled + starred = total)', () => {
  const g = fresh()
  const o = gear(g, 0, 1, 5)
  o.scrollBps = {attack: 3000}; o.stars = 10
  for (const r of statBreakdown(o)) {
    assert.equal(r.total, r.base + r.scrolled + r.starred)
    assert.equal(r.starred, starBonus(o)[r.key])
  }
  const atk = statBreakdown(o).find(r => r.key === 'attack')
  assert.equal(atk.starred, 15) // base 19 at 10 stars: 5 (% gain) + 10 (flat)
})
