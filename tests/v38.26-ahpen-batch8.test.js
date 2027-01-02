import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
// Stub Image before the game modules load so sprite-metric code paths run headless.
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 60; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')
const {spell, nativeSpell} = await import('../dist/js/progression/progression.js')

// v38.26 — Ah Pen pack Batch 8 (rounds 35-41, §10 item 12): two
// followers on anchor discipline, both melee+ranged ladders, the girl's
// draw-time width factor, bubbles, renames, and damage at full strength.
const dt = 1 / 120
function arena(level = 150, dir = 1, mobSpecs = [{dx: 330}]) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level)
  g.s.sharedBuild.learned={0:150,1:150,2:150,5:150,6:150} // skill-numbers rework: tests run at max Skill Lv (calibration anchor)
  g.s.mp = 1000
  Object.assign(g.player, {x: 2400, y: 0, dir, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  const src = g.enemies[0]
  g.enemies = mobSpecs.map((s, i) => ({...src, x: 2400 + s.dx, id: i, y: 0, w: s.w || 80, hp: 1e12, max: 1e12, boss: !!s.boss, skin: src.skin}))
  g.patrol = () => {}; g.loot = () => {}
  return g
}
const step = (g, s, input = {}) => { for (let i = 0; i < Math.ceil(s * 120); i++) g.step(dt, input) }
function thrownSprites(g, seconds) {
  const seen = new Set()
  for (let i = 0; i < Math.ceil(seconds * 120); i++) { g.step(dt, {}); for (const it of g.kit.thrown) seen.add(it.spr) }
  return seen
}

test('12(a) two followers: anchors -78 / +78, hers flips with facing; recast replaces both; expiry clears all', () => {
  const g = arena(150, 1, [])
  g.special(3)
  step(g, 1.2)
  assert.ok(Math.abs(g.kit.summon.x - (g.player.x - 78)) <= 2.5, 'Xxrome at -78')
  assert.ok(Math.abs(g.kit.girl.x - (g.player.x + 78)) <= 2.5, 'girl at +78')
  g.player.dir = -1
  step(g, .9)
  assert.ok(Math.abs(g.kit.summon.x - (g.player.x + 78)) <= 3, 'Xxrome anchor flips behind')
  assert.ok(Math.abs(g.kit.girl.x - (g.player.x - 78)) <= 3, 'girl anchor flips to the new front')
  step(g, 34) // buff (30s) expires, the pair jogs off, CD (35s) lapses
  assert.equal(g.kit.summon, null)
  assert.equal(g.kit.girl, null)
  assert.equal(g.kit.thrown.length, 0, 'no item residue')
  assert.equal(g.kit.penBubble, null, "Ah Pen's bubble pops with the despawn")
  g.s.mp = 1000
  g.special(3) // recast spawns a fresh pair (spawnSummon replaces state wholesale)
  assert.ok(g.kit.summon && g.kit.girl, 'recast spawns a fresh pair')
  step(g, 1.2)
  assert.ok(Math.abs(g.kit.girl.x - (g.player.x + g.player.dir * 78)) <= 2.5, 'fresh pair settles on the anchors')
})

test('12(c/e) per-tier item gates: only the tier signature items are thrown, bed is VII-only', () => {
  const cases = [
    [20, 'sum-iphone', 'aid-bigplaster'], [50, 'sum-thinkpad', 'aid-bigbandage'],
    [100, 'sum-snaredrum', 'aid-monitor'], [150, 'sum-drumset', 'aid-bed']
  ]
  for (const [lv, xx, girlSpr] of cases) {
    const g = arena(lv, 1, [{dx: 330}]) // in both followers' bands, out of contact
    g.special(3)
    const seen = thrownSprites(g, 2.5)
    assert.ok(seen.has(xx), `Lv${lv}: Xxrome throws ${xx} (saw ${[...seen]})`)
    assert.ok(seen.has(girlSpr), `Lv${lv}: girl throws ${girlSpr}`)
    for (const s of seen) assert.ok([xx, girlSpr, 'sum-cymbal', 'sum-snare', 'sum-hihat'].includes(s), `Lv${lv}: no wrong-tier item (${s})`)
    if (lv < 150) assert.ok(!seen.has('aid-bed'), 'bed is VII-only')
  }
  // Tier V: Xxrome's band answer is the spray — he throws NOTHING.
  const g = arena(80, 1, [{dx: 330}])
  g.special(3)
  const seen = thrownSprites(g, 2.5)
  assert.ok(![...seen].some(s => s.startsWith('sum-')), 'tier V: no Xxrome projectile')
  assert.ok(seen.has('aid-bigsyringe'), 'tier V: the girl still throws her syringe')
})

test('12(f) bubbles: the girl rotates her three lines in order; Ah Pen bubbles kuji?? only while A is active', () => {
  const g = arena(150, 1, [])
  assert.equal(g.kit.penBubble, null, 'no bubble before the cast')
  g.special(3)
  const girlIdx = []
  let penShown = false
  for (let i = 0; i < 120 * 26; i++) {
    g.step(dt, {})
    const b = g.kit.girl?.bubble
    if (b && girlIdx[girlIdx.length - 1] !== b.idx) girlIdx.push(b.idx)
    if (g.kit.penBubble?.bubble) penShown = true
  }
  assert.deepEqual(girlIdx.slice(0, 4), [0, 1, 2, 0], `girl rotation in order (saw ${girlIdx})`)
  assert.ok(penShown, "Ah Pen's kuji?? bubble showed while A was active")
})

test('12(g) renames live: V = BananaPewPewPew, B = Wash Hehe, S = Hehe Bananas', () => {
  const g = arena(150, 1, [])
  assert.ok(spell(g.s, 1).name.startsWith('BananaPewPewPew'), spell(g.s, 1).name) // names carry the tier suffix
  assert.ok(spell(g.s, 2).name.startsWith('Wash Hehe'), spell(g.s, 2).name)
  assert.ok(spell(g.s, 4).name.startsWith('Hehe Bananas'), spell(g.s, 4).name)
})

test('12(h) girl sprite bytes are the pack un-narrowed encodes (width lives in the draw factor)', () => {
  const manifest = readFileSync(new URL('../dist/assets/skills/ahpen/girl-idle.webp', import.meta.url))
  assert.equal(createHash('sha256').update(manifest).digest('hex'), 'dda40c2bbe84c3cee61e03de8d37d80555ea276ca2b1ee58bf9e42c78c047553')
  const src = readFileSync(new URL('../dist/js/combat/ahpen-skills.js', import.meta.url), 'utf8')
  assert.ok(/GIRL_W = \.748/.test(src) && /GIRL_W/.test(src.split('drawFollower')[1] || ''), 'GIRL_W applied at draw time')
})

test('12(i) damage stays high: the VII drumset lands 2 lines totalling the A spell power', () => { // v58.09 authorized 2027-01-02: throw damage is standardised on the A module — the drumset pays the A spell's power (3,000% at Skill Lv 1) as 2 lines, replacing the old per-tier power 2200 (lines at Z power x11)
  const g = arena(150, 1, [{dx: 330}])
  const hits = []
  const strike = g.strike.bind(g)
  g.strike = (m, amount, ...rest) => { hits.push(amount); return strike(m, amount, ...rest) }
  const aPower = nativeSpell(g.s, 3).power
  g.special(3)
  step(g, 3)
  const drum = hits.filter(a => Math.abs(a - aPower / 2) < .05)
  assert.ok(drum.length >= 2, `drumset lines at A power / 2 (saw ${hits.map(a => Math.round(a))})`)
})
