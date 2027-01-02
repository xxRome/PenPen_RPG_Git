// Ah Nine (id 9) — fork-local class pack tests.
// Covers: the class registry (10 classes, 9 legacy adapters untouched),
// Ah Nine's numbers (standard timings, 2%-of-base growth), every skill's
// delivered line counts, Gravity Flux's scripted lift/slam (bosses never
// lifted), Satellite Crash centring, Wormhole, both buffs, and a
// resolved-spell snapshot proving the legacy nine classes are unchanged.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 100; this.complete = true } }
const {CLASS_REGISTRY, getClass, LEGACY_CLASSES} = await import('../dist/js/classes/registry.js')
const {SKILL_NUMBERS, skillModule} = await import('../dist/js/skill-numbers/index.js')
const prog = await import('../dist/js/progression/progression.js')
const {spell, buffValue} = prog
const {mobility} = await import('../dist/js/progression/classes.js')
const {Adventure} = await import('../dist/js/core/game.js')

function arena(lv = 150, dir = 1, liveB = false) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(lv); g.select(9)
  // v57.00: MT2 auto-casts while attacking — tests measuring another
  // skill isolate it (B held on cooldown) so strike counts stay exact.
  // The B test and the boss test pass liveB and drive kit.autoB().
  if (!liveB) g.skillCD[2] = 9999
  g.s.sharedBuild.learned = {0: lv, 1: lv, 2: lv, 3: lv, 4: lv, 5: lv, 6: lv}
  g.s.mp = 5000
  Object.assign(g.player, {x: 1400, y: 0, grounded: true, dir, immune: 20})
  g.patrol = g.loot = () => {}
  const base = g.enemies[0]
  const mob = (dx, boss = false) => ({...base, x: 1400 + dx, y: 0, base: 0, w: 52, hp: 1e12, max: 1e12, boss,
    left: 0, right: 3960, territory: null, reserved: false})
  const strikes = new Map()
  const orig = g.strike.bind(g)
  g.strike = (m, ...rest) => { strikes.set(m, (strikes.get(m) || 0) + 1); return orig(m, ...rest) }
  return {g, mob, strikes}
}
const step = (g, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) g.step(1 / 60, {}) }

test('registry: 10 classes, legacy nine are adapters wrapping existing modules', () => {
  assert.equal(CLASS_REGISTRY.length, 10)
  assert.deepEqual(CLASS_REGISTRY.map(c => c.id), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  assert.equal(LEGACY_CLASSES.length, 9)
  for (const c of LEGACY_CLASSES) { assert.equal(c.legacy, true); assert.equal(c.controller, null); assert.equal(c.numbers, SKILL_NUMBERS[c.id]) }
  const ahNine = getClass(9)
  assert.equal(ahNine.name, 'Ah Nine'); assert.equal(ahNine.legacy, false)
  assert.equal(typeof ahNine.controller, 'function')
  assert.deepEqual(ahNine.unlocks, {Z: 1, X: 10, C: 10, V: 20, B: 20, A: 20, S: 30, D: 60})
  assert.ok(ahNine.bodyAsset.includes('ah-nine-body.webp'))
})

test('numbers: Ah Nine modules for all 8 slots, standard timings, 2%-of-base growth', () => {
  assert.equal(SKILL_NUMBERS.length, 10)
  for (const slot of [0, 1, 2, 3, 4, 5, 6, 7]) assert.ok(skillModule(9, slot), 'slot ' + slot)
  const std = {0: .6, 1: .8, 2: 1, 3: .4, 4: .4, 5: 1.5, 6: .45}
  for (const [slot, interval] of Object.entries(std))
    assert.equal(skillModule(9, slot).stages[0].baseInterval, interval, 'slot ' + slot + ' cast')
  assert.equal(skillModule(9, 0).stages[0].delay, .2)
  assert.equal(skillModule(9, 1).stages[0].delay, .25)
  assert.equal(skillModule(9, 2).stages[0].delay, .35)
  assert.equal(skillModule(9, 2).stages[0].cooldown, 8) // v57.00: MT2 cooldown is 8s for every class (was 4)
  assert.equal(skillModule(9, 5).stages[0].cooldown, 40)
  assert.equal(skillModule(9, 5).stages[0].delay, .5)
  assert.equal(skillModule(9, 7).stages[1].cooldown, .8)
  for (const slot of [0, 1, 6]) { const m = skillModule(9, slot); assert.equal(m.rate, m.base * .02, 'slot ' + slot + ' growth') }
  // v57.00: slot 2 (B) leaves the pack's 2%-of-base growth for the
  // universal MT2 standard — Base 200, Rate 1.00, the same B numbers as
  // every other class.
  { const m = skillModule(9, 2); assert.equal(m.base, 200, 'slot 2 base (v57.00 standard)'); assert.equal(m.rate, 1, 'slot 2 rate (v57.00 standard)') }
  // v56.41: slot 5 (D) leaves the pack's 2%-of-base growth for the
  // universal ulti standard — Base 400, Rate 2.00 (0.5% of base), the
  // same D numbers as every other class.
  { const m = skillModule(9, 5); assert.equal(m.base, 400, 'slot 5 base (v56.41 standard)'); assert.equal(m.rate, m.base * .005, 'slot 5 growth (v56.41 standard)') }
  // Framework totals at Skill Lv 1 (save at each slot's unlock level,
  // stage-1 row): Z 100, X 300, V 500, B 1000 (v57.00: the universal
  // MT2 standard, 5 lines x 200% — was 440), D 2400 (v56.41: the
  // universal ulti standard, 6 lines x 400% — was 3300, ~15s of basics).
  const at = (slot, lv) => spell({id: 9, level: lv, boosts: [0, 0], power: 0, vitality: 0,
    sharedBuild: {stats: [0,0,0,0,0], learned: {}}, profiles: Array.from({length: 10}, () => ({kit: []})), gear: []}, slot)
  assert.equal(at(6, 1).power, 100); assert.equal(at(0, 10).power, 300); assert.equal(at(1, 20).power, 500)
  assert.equal(at(2, 20).power, 1000); assert.equal(at(5, 60).power, 2400)
})

test('legacy snapshot: resolved spells for the nine original classes are unchanged', () => {
  const fixtureRaw = readFileSync(new URL('./fixtures/legacy-spell-snapshot.json', import.meta.url), 'utf8')
  const out = {}
  for (let id = 0; id < 9; id++) for (const lv of [1, 10, 20, 30, 60, 100, 150]) for (let slot = 0; slot < 7; slot++) {
    const s = {id, level: lv, boosts: [0, 0], power: 0, vitality: 0, sharedBuild: {stats: [0,0,0,0,0], learned: {[slot]: lv}}, profiles: Array.from({length: 9}, () => ({kit: []})), gear: []}
    try { const sp = spell(s, slot); out[`${id}/${lv}/${slot}`] = [sp.name, sp.percent, sp.lines, sp.targets, sp.range, sp.power, sp.cooldown, sp.delay, sp.baseInterval] }
    catch (e) { out[`${id}/${lv}/${slot}`] = 'ERR:' + e.message }
  }
  // Byte-identical resolved surface (JSON string compare, so undefined
  // buff percents and key order count too — not just a deep-equal).
  assert.equal(JSON.stringify(out), fixtureRaw.trim())
  assert.equal(createHash('sha256').update(JSON.stringify(out)).digest('hex'),
    'cd4b220ff79b653b3f51cfe8b2e5f529b0e88d1839890059450c4473668212dd') // v57.00: fixture regenerated — verified diff scope: exactly the 63 slot-2 (MT2) entries changed (9 classes x 7 levels), nothing else
    // v58.08 authorized 2027-01-02: fixture regenerated — verified diff scope: exactly the 3 Ah Pen V (0/*/1) range entries changed (714->600, 810->660, 858->690 — the x0.75 trapezoid length ladder), nothing else
    // v58.09 authorized 2027-01-02: fixture regenerated — verified diff scope: exactly the 7 Ah Pen A (0/*/3) entries changed (percent null->module %, lines 1->2, power 0->percent x 2 — the A damage module), nothing else
})

test('Z: four-step combo at Lv150 pays 1 / 1 / 2 / 3 lines, finisher x1.25 on step 4 only', () => {
  const {g, mob, strikes} = arena()
  const m = mob(150); g.enemies = [m]
  const perLine = []
  let prev = m.hp
  g.attack(); step(g, .5); assert.equal(strikes.get(m), 1); perLine.push(prev - m.hp); prev = m.hp
  g.attack(); step(g, .5); assert.equal(strikes.get(m), 2); perLine.push(prev - m.hp); prev = m.hp
  g.attack(); step(g, .6); assert.equal(strikes.get(m), 4); perLine.push((prev - m.hp) / 2); prev = m.hp // step 3: 2 lines at x1.0 (not the finisher any more)
  g.attack(); step(g, .7); assert.equal(strikes.get(m), 7); perLine.push((prev - m.hp) / 3) // step 4: 3 lines at x1.25
  assert.ok(Math.abs(perLine[2] / perLine[0] - 1) < .02, 'step 3 per-line equals step 1 at Lv150')
  assert.ok(Math.abs(perLine[3] / perLine[0] - 1.25) < .02, 'step 4 per-line is x1.25')
  assert.equal(g.kit.comboNext(6), 1) // chain wrapped after step 4
})

test('Z: below Lv50 the chain is 3 steps and step 3 carries the x1.25 finisher', () => {
  const {g, mob, strikes} = arena(20)
  const m = mob(150); g.enemies = [m]
  let prev = m.hp
  g.attack(); step(g, .5); assert.equal(strikes.get(m), 1)
  const d1 = prev - m.hp; prev = m.hp
  g.attack(); step(g, .5); assert.equal(strikes.get(m), 2); prev = m.hp
  g.attack(); step(g, .6); assert.equal(strikes.get(m), 4) // step 3 pays its 2 lines
  const perLine3 = (prev - m.hp) / 2
  assert.ok(Math.abs(perLine3 / d1 - 1.25) < .02, 'step 3 per-line is x1.25 below Lv50')
  assert.equal(g.kit.comboNext(6), 1) // chain wrapped after step 3
})

test('X: swarm wave pays every line to a lone mob, both facings', () => {
  for (const dir of [1, -1]) {
    const {g, mob, strikes} = arena(150, dir)
    const m = mob(dir * 260); g.enemies = [m]
    g.special(0); step(g, 1.2)
    assert.equal(strikes.get(m), spell(g.s, 0).lines, 'dir ' + dir)
  }
})

test('V: railgun pays all lines to the single target', () => {
  const {g, mob, strikes} = arena()
  const m = mob(300), other = mob(500); g.enemies = [m, other]
  g.special(1); step(g, 1.4)
  assert.equal(strikes.get(m), spell(g.s, 1).lines)
  assert.equal(strikes.get(other) || 0, 0)
})

test('rear rule: her forward skills use the narrow 53.1px rear reach (pack §3.1)', () => {
  // 40px behind her centre: inside the 53.1px rear reach — V's beam
  // eligibility pays the mob its full lines (X's stream physically
  // launches from +26 forward, so its rear probe sits at her centre).
  { const {g, mob, strikes} = arena(150, 1)
    const m = mob(-40); g.enemies = [m]
    g.special(1); step(g, 1.6)
    assert.equal(strikes.get(m), spell(g.s, 1).lines, 'V at -40') }
  { const {g, mob, strikes} = arena(150, 1)
    const m = mob(0); g.enemies = [m]
    g.special(0); step(g, 1.6)
    assert.equal(strikes.get(m), spell(g.s, 0).lines, 'X at 0 (stream reach)') }
  // 100px behind: outside 53.1 (the old game-wide 135 no longer
  // applies to her) — neither X nor V reaches it.
  for (const slot of [0, 1]) {
    const {g, mob, strikes} = arena(150, 1)
    const m = mob(-100); g.enemies = [m]
    g.special(slot); step(g, 1.6)
    assert.equal(strikes.get(m) || 0, 0, 'slot ' + slot + ' at -100')
  }
  // Z's trapezoid rear test uses the same reach from its origin
  // (30px ahead of centre): -40 pays, -100 does not.
  { const {g, mob, strikes} = arena(150, 1)
    const m = mob(-40); g.enemies = [m]
    g.attack(); step(g, .6)
    assert.equal(strikes.get(m), 1, 'Z at -40') }
  { const {g, mob, strikes} = arena(150, 1)
    const m = mob(-100); g.enemies = [m]
    g.attack(); step(g, .6)
    assert.equal(strikes.get(m) || 0, 0, 'Z at -100') }
})

test('B: Gravity Flux lifts non-bosses, slams ground-exact, bosses never lift but take full lines', () => {
  const {g, mob, strikes} = arena(150, 1, true)
  const m = mob(250), boss = mob(320, true); g.enemies = [m, boss]
  const lines = spell(g.s, 2).lines
  // v57.00: B is no longer press-cast — kit.autoB() is the entry the
  // combat trigger calls while she attacks.
  assert.ok(g.kit.autoB(), 'auto-cast fired')
  let bossLifted = false, mobLifted = false
  for (let i = 0; i < 110; i++) { g.step(1 / 60, {}); if (boss.y !== 0) bossLifted = true; if (m.y < -60) mobLifted = true }
  assert.ok(mobLifted, 'mob rose into the field')
  assert.equal(bossLifted, false, 'boss stayed grounded')
  assert.equal(m.y, 0, 'mob landed ground-exact')
  // v55.01 convergence (ruled IN): the mob lands GATHERED toward the
  // field centre (gx = cx + (x-cx)*0.22), it does NOT return to origin.
  // v57.00: the field centre is her own position (cx = 1400; was +90
  // forward = 1490 before the standardisation).
  const gx = 1400 + (1650 - 1400) * .22
  assert.ok(Math.abs(m.x - gx) <= 40, 'mob landed gathered near the centre (' + m.x + ' vs ' + gx + ')')
  assert.ok(m.x < 1600, 'mob did not return to its origin x')
  assert.equal(m.reserved, false)
  assert.equal(strikes.get(m), lines, 'all lines on the slam, none while floating')
  assert.equal(strikes.get(boss), lines, 'boss takes full lines')
  assert.ok(g.skillCD[2] > 0, '8s cooldown running')
})

test('A/S: Phase Amplification buffs damage; Shakebubu orbits and zaps', () => {
  const {g, mob, strikes} = arena()
  const m = mob(200); g.enemies = [m]
  assert.ok(spell(g.s, 4).name.includes('Shakebubu'), 'S renamed to Shakebubu')
  g.special(3); assert.ok(g.s.boosts[0] > 0); assert.ok(buffValue(g.s, 'power') > 0)
  g.special(4); assert.ok(g.s.boosts[1] > 0)
  step(g, 2.6); assert.ok((strikes.get(m) || 0) >= 1, 'satellite zapped the nearby mob')
})

test('D: Satellite Crash is centred on the player and pays all lines inside the hitbox only', () => {
  const {g, mob, strikes} = arena()
  const inside = mob(200), outside = mob(900); g.enemies = [inside, outside]
  const px = g.player.x
  g.special(5)
  assert.equal(g.kit.crash.cx, px, 'hitbox centred exactly on the caster')
  step(g, 2.6) // v55.01: the fall takes 2.1s (was 1.5s in the shipped build)
  assert.equal(strikes.get(inside), spell(g.s, 5).lines)
  assert.equal(strikes.get(outside) || 0, 0)
})

test('C: Wormhole blinks forward the numbers-file distance on a 0.8s cooldown', () => {
  // Below Tier VII: a single blink, then the 0.8s cooldown runs.
  const {g} = arena(20)
  const m = mobility(g.s); assert.equal(m.name.startsWith('Wormhole'), true); assert.equal(m.cooldown, .8)
  const x0 = g.player.x
  g.mobility({right: true})
  assert.equal(g.player.x, x0 + m.distance)
  assert.ok(g.s.motionCD > 0)
})

test('C: Tier VII blink chain — 5 blinks inside the window, CD only at chain end', () => {
  const {g} = arena(150)
  const m = mobility(g.s)
  let x = g.player.x
  for (let i = 1; i <= 5; i++) {
    g.mobility({right: true})
    x += m.distance
    assert.equal(g.player.x, x, 'blink ' + i + ' moved the full distance')
    if (i < 5) assert.equal(g.s.motionCD, 0, 'no cooldown mid-chain (blink ' + i + ')')
    step(g, .1)
  }
  assert.ok(g.s.motionCD > 0, '0.8s cooldown starts at the 5th blink')
  // Window-expiry path: one blink, let the .6s window lapse, CD starts.
  const {g: g2} = arena(150)
  g2.mobility({right: true})
  assert.equal(g2.s.motionCD, 0)
  step(g2, .8)
  assert.ok(g2.s.motionCD > 0, 'cooldown starts when the chain window expires')
})

// Regression (xxRome's first Ah Nine playtest, 2026-12-28): casting any Ah Nine
// skill froze the game. playCast() destructured voices[9], which did not
// exist; the throw inside g.step() killed tick()'s rAF re-registration.
// The arena harness never loaded cast-audio, so only the real game hit it.
test('cast audio: playCast has a voice for every hero and never throws', async () => {
  const {playCast} = await import('../dist/js/audio/cast-audio.js')
  const {heroes} = await import('../dist/js/core/data.js')
  const param = () => ({setValueAtTime() {}, exponentialRampToValueAtTime() {}})
  const ctx = {currentTime: 0,
    createOscillator: () => ({type: '', frequency: param(), connect() {}, start() {}, stop() {}}),
    createGain: () => ({gain: param(), connect() {}}), destination: {}}
  for (let id = 0; id < heroes.length; id++)
    for (let slot = 0; slot < 8; slot++)
      assert.doesNotThrow(() => playCast(ctx, id, slot), 'hero ' + id + ' slot ' + slot)
  assert.doesNotThrow(() => playCast(ctx, heroes.length + 5, 0), 'unknown id falls back, never throws')
})

test('save backoff: a failed disk save cannot retrigger the autosave every 900ms', () => {
  const app = readFileSync(new URL('../dist/js/core/app.js', import.meta.url), 'utf8')
  assert.match(app, /saveRetryAfter=performance\.now\(\)\+15000/)
  assert.match(app, /performance\.now\(\)>=saveRetryAfter/)
})

// Regression (xxRome's second Ah Nine playtest, 2026-12-28): Ah Nine dealt 0
// damage to bosses. progression.js bossFactor() indexed a 9-entry table
// by hero id; id 9 -> undefined -> bossFactor NaN -> strike() multiplied
// boss lines by NaN -> dmg 0. Normal mobs never touch bossFactor, so only
// bosses were immune. This is the third hardcoded-9 trap (after
// cast-audio voices and the save validator), so the guard is class-wide:
// EVERY registry class must produce finite stats, and Ah Nine must actually
// move a boss's HP with every damaging skill.
test('stats: values() is finite for every registry class at levels 1/20/35/50/150', () => {
  for (const c of CLASS_REGISTRY) for (const lv of [1, 20, 35, 50, 150]) {
    const s = {id: c.id, level: lv, boosts: [0, 0], power: 0, vitality: 0,
      sharedBuild: {stats: [0, 0, 0, 0, 0], learned: {}}, profiles: Array.from({length: 10}, () => ({kit: []})), gear: []}
    const v = prog.values(s)
    for (const [k, val] of Object.entries(v))
      assert.ok(Number.isFinite(val), c.name + ' lv' + lv + ' stat ' + k + ' = ' + val)
  }
  // Ah Nine's bossFactor table entry is neutral (0): factor exactly 1 at
  // every level, ramping for nobody. Tune that one number to flavour her.
  for (const lv of [1, 20, 35, 50, 150]) {
    const s = {id: 9, level: lv, boosts: [0, 0], power: 0, vitality: 0,
      sharedBuild: {stats: [0, 0, 0, 0, 0], learned: {}}, profiles: Array.from({length: 10}, () => ({kit: []})), gear: []}
    assert.equal(prog.values(s).bossFactor, 1, 'Ah Nine bossFactor lv' + lv)
  }
})

test('boss: Ah Nine damages a boss-flagged mob with Z, X, V, B and D (HP and bossHP tracker move)', () => {
  const cases = [
    ['Z', 150, g => g.attack(), .5],
    ['X', 260, g => g.special(0), 1.2],
    ['V', 300, g => g.special(1), 1.4],
    ['B', 320, g => g.kit.autoB(), 2], // v57.00: B auto-casts (no press cast)
    ['D', 200, g => g.special(5), 2.6],
  ]
  for (const [name, dx, cast, secs] of cases) {
    const {g, mob, strikes} = arena(150, 1, true)
    const boss = mob(dx, true); g.enemies = [boss]
    g.s.bossHP = boss.hp
    const before = boss.hp
    cast(g); step(g, secs)
    assert.ok((strikes.get(boss) || 0) >= 1, name + ': boss was struck')
    assert.ok(boss.hp < before, name + ': boss HP dropped (' + before + ' -> ' + boss.hp + ')')
    assert.equal(g.s.bossHP, boss.hp, name + ': save bossHP tracker follows the boss')
  }
})

// ---- Quick-swap hotkey for Ah Nine (tenth slot on Digit0) ----
const controls = await import('../dist/js/ui/controls.js')
const {heroes} = await import('../dist/js/core/data.js')

test('quick-swap defaults: heroes 0-8 keep Digit1-9, Ah Nine (swap9) is Digit0', () => {
  for (let i = 0; i < 9; i++) assert.equal(controls.defaults['swap' + i], 'Digit' + (i + 1), 'swap' + i)
  assert.equal(controls.defaults.swap9, 'Digit0')
  assert.equal(controls.display(controls.defaults.swap9), '0')
})

test('quick-swap panel: Controls shows a Ah Nine row under Quick switch with her key', () => {
  const {g} = arena()
  const html = controls.bindingsPanel(g.s, {...controls.defaults}, null, heroes, controls.defaultQuick)
  assert.ok(html.includes('Quick switch'), 'section header present')
  assert.ok(html.includes('data-do="bind-swap9"'), 'swap9 bind row present')
  const row = html.slice(html.indexOf('data-do="bind-swap9"'))
  assert.ok(row.includes('Ah Nine'), 'row is labelled with her name')
  assert.ok(row.includes('<kbd>0</kbd>'), 'row shows the 0 key')
})

test('quick-swap rebind: Ah Nine binding persists through readKeys and conflicts swap like any other', () => {
  const map = {...controls.defaults}
  assert.equal(controls.changeKey(map, 'swap9', 'KeyN'), true)
  assert.equal(map.swap9, 'KeyN')
  const loaded = controls.readKeys(JSON.stringify(map))
  assert.equal(loaded.swap9, 'KeyN', 'rebound key survives a save/load round-trip')
  const inverted = Object.fromEntries(Object.entries(loaded).map(([id, key]) => [key, id]))
  assert.equal(inverted['KeyN'], 'swap9')
  assert.equal(inverted['Digit0'], undefined, 'the old key no longer swaps to Ah Nine')
  // Conflict handling is the shared changeKey swap: taking Digit1 moves it.
  const map2 = {...controls.defaults}
  assert.equal(controls.changeKey(map2, 'swap9', 'Digit1'), true)
  assert.equal(map2.swap9, 'Digit1'); assert.equal(map2.swap0, 'Digit0')
})

test('quick-swap dispatch: pressing Digit0 in a real Adventure swaps to Ah Nine', () => {
  const {g} = arena()
  g.select(0); assert.equal(g.s.id, 0)
  // app.js dispatch, replicated exactly: syncKeys inverts the map, the
  // keydown handler resolves the code to an action, swap actions select.
  const bindings = Object.fromEntries(Object.entries({...controls.defaults}).map(([id, key]) => [key, id]))
  const action = bindings['Digit0']
  assert.equal(action, 'swap9')
  assert.ok(action.startsWith('swap'))
  g.select(+action.at(-1))
  assert.equal(g.s.id, 9, 'now playing Ah Nine')
  assert.equal(g.hero.name, 'Ah Nine')
})
