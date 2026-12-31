// CLASS REGISTRY CONTRACT (v54) — the generic gate every registered
// class must pass, legacy and pack alike. Adding a class (one pack
// folder + one packs.js line + one registry line) automatically enrols
// it here: numbers shape, standard timings, asset files, finite stats
// and boss damage, save/load acceptance, and a basic delivered-hit
// sanity. Per-class behaviour stays in the per-class test files; the
// legacy nine's resolved surface stays pinned by the byte-identical
// snapshot in tests/ah-nine-class.test.js.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 100; this.complete = true } }
const {CLASS_REGISTRY, LEGACY_CLASSES} = await import('../dist/js/classes/registry.js')
const {PACK_CLASSES} = await import('../dist/js/classes/packs.js')
const {SKILL_NUMBERS, skillModule} = await import('../dist/js/skill-numbers/index.js')
const {heroes} = await import('../dist/js/core/data.js')
const prog = await import('../dist/js/progression/progression.js')
const {spell} = prog
const {Adventure} = await import('../dist/js/core/game.js')
const {portableSave, parsePortableSave} = await import('../dist/js/save/portable-save.js')
const {defaults, readQuick} = await import('../dist/js/ui/controls.js')
const dist = p => new URL('../dist/' + p, import.meta.url)

test('registry: append-only order — ids are sequential, legacy nine keep their slots and names', () => {
  assert.deepEqual(CLASS_REGISTRY.map(c => c.id), CLASS_REGISTRY.map((_, i) => i),
    'registry order IS the save id order — never reorder, only append')
  assert.deepEqual(LEGACY_CLASSES.map(c => c.name),
    ['Banana Loaf', 'Avocado Loaf', "Ah Pen & Pen Ah's Son", 'Headphone Penpen', 'Sleepy Penpen', 'Ribbon Penpen', 'Big blue Penpen', 'Big pink Penpen', 'Mini Penpen, Pink Suit'])
  assert.equal(CLASS_REGISTRY.length, heroes.length)
  assert.equal(SKILL_NUMBERS.length, CLASS_REGISTRY.length)
  for (const c of PACK_CLASSES) assert.equal(CLASS_REGISTRY[c.id].name, c.name)
})

test('pack manifests: every derivation field present (a new pack cannot half-register)', () => {
  for (const c of PACK_CLASSES) {
    for (const k of ['id', 'slug', 'name', 'role', 'weapon', 'mobilityName', 'titles', 'motionNote',
      'heroRole', 'icon', 'accent', 'speed', 'power', 'rate', 'reach', 'basicText', 'basicName',
      'bodyAsset', 'bodyWidth', 'unlocks', 'numbers', 'techniques', 'fxColors', 'castVoice'])
      assert.ok(c[k] !== undefined, c.name + ' manifest missing ' + k)
    assert.equal(c.techniques.length, 6, c.name + ' techniques: MT1, ST, MT2, Buff A, Buff S, AOE')
    assert.equal(c.fxColors.length, 2)
    assert.equal(c.castVoice.length, 3)
    for (const v of [c.speed, c.power, c.rate, c.reach, c.bodyWidth]) assert.ok(Number.isFinite(v), c.name + ' finite hero stats')
  }
})

test('numbers: every class has all 8 slots with the v52.03 standard timings', () => {
  // Flat standard per slot (baseInterval / delay / cooldown), stage-1 rows.
  const std = {0: [.6, .2, 0], 1: [.8, .25, 0], 2: [1, .35, 4], 3: [.4, .1, 30], 4: [.4, .1, 30], 6: [.45, 0, 0]}
  for (const c of CLASS_REGISTRY) {
    for (let slot = 0; slot < 8; slot++) assert.ok(skillModule(c.id, slot), c.name + ' slot ' + slot + ' module')
    for (const [slot, [interval, delay, cooldown]] of Object.entries(std)) {
      const row = skillModule(c.id, +slot).stages[0]
      assert.equal(row.baseInterval, interval, c.name + ' slot ' + slot + ' baseInterval')
      assert.equal(row.delay, delay, c.name + ' slot ' + slot + ' delay')
      assert.equal(row.cooldown, cooldown, c.name + ' slot ' + slot + ' cooldown')
    }
    const d = skillModule(c.id, 5).stages[0] // ulti: CD 40, delay .5, cast inside the v52.04 band
    assert.equal(d.cooldown, 40, c.name + ' ulti cooldown'); assert.equal(d.delay, .5, c.name + ' ulti delay')
    assert.ok(d.baseInterval >= 1.5 && d.baseInterval <= 5, c.name + ' ulti cast in [1.5,5]s band')
    assert.equal(skillModule(c.id, 7).stages[1].cooldown, .8, c.name + ' mobility cooldown .8')
  }
})

test('assets: body, 8 ability icons and weapon icon exist for every class id', () => {
  for (const c of CLASS_REGISTRY) {
    assert.ok(existsSync(dist('assets/characters/bodies/p' + c.id + '.webp')), 'p' + c.id + '.webp')
    for (let j = 0; j < 8; j++)
      assert.ok(existsSync(dist('assets/icons/abilities/' + c.id + '-' + j + '.webp')), c.id + '-' + j + ' icon')
    assert.ok(existsSync(dist('assets/icons/equipment/w' + c.id + '.webp')), 'w' + c.id + '.webp')
  }
})

test('finite: stats, boss factor and resolved spells are finite for every class (no NaN traps)', () => {
  for (const c of CLASS_REGISTRY) {
    for (const lv of [1, 20, 35, 50, 150]) {
      const s = {id: c.id, level: lv, boosts: [0, 0], power: 0, vitality: 0,
        sharedBuild: {stats: [0, 0, 0, 0, 0], learned: {}}, profiles: Array.from({length: heroes.length}, () => ({kit: []})), gear: []}
      const v = prog.values(s)
      for (const [k, val] of Object.entries(v)) assert.ok(Number.isFinite(val), c.name + ' lv' + lv + ' ' + k)
      assert.ok(Number.isFinite(v.bossFactor) && v.bossFactor > 0, c.name + ' bossFactor finite and positive at lv' + lv)
    }
    // Resolved spells are only fully defined once a slot is unlocked
    // (locked slots legitimately resolve with undefined fields), so the
    // finite sweep runs at Lv150 where every slot is open, plus Lv20
    // for the basic (slot 6, unlock 1).
    for (const [lv, slots] of [[150, [0, 1, 2, 3, 4, 5, 6]], [20, [6]]]) for (const slot of slots) {
      const s = {id: c.id, level: lv, boosts: [0, 0], power: 0, vitality: 0,
        sharedBuild: {stats: [0, 0, 0, 0, 0], learned: {[slot]: lv}}, profiles: Array.from({length: heroes.length}, () => ({kit: []})), gear: []}
      const sp = spell(s, slot)
      // Buff slots (3/4) legitimately carry an undefined percent — their
      // value is a stat buff, not a damage % (the legacy snapshot pins
      // this). Every other resolved field must be finite.
      for (const k of ['percent', 'lines', 'targets', 'range', 'power']) {
        if (k === 'percent' && (slot === 3 || slot === 4) && sp[k] === undefined) continue
        // Legacy kits legitimately leave targets/range undefined on a
        // few spells, or use a string sentinel (Pen Ah's airstrike
        // targets: 'AoE') — both pinned by the legacy snapshot. PACK
        // classes must be fully specified: every resolved field a
        // finite number, no exceptions.
        if (c.legacy && (k === 'targets' || k === 'range') && (sp[k] === undefined || typeof sp[k] === 'string')) continue
        assert.ok(Number.isFinite(sp[k]), c.name + ' lv' + lv + ' slot ' + slot + ' ' + k + ' finite')
      }
    }
  }
})

test('save/load: a portable save round-trips for every registered class id', () => {
  const prefs = {...defaults}, quick = readQuick(null, heroes)
  for (const c of CLASS_REGISTRY) {
    const g = new Adventure(null); g.ensureLevel(20); g.select(c.id)
    const snap = portableSave(g.s, prefs, quick, false)
    const back = parsePortableSave(JSON.stringify(snap), snap.preferences)
    assert.equal((back.candidate?.s ?? back.s).id, c.id, c.name + ' save id round-trips')
  }
})

test('delivery sanity: every class lands its basic attack on a mob in front (finite damage)', () => {
  for (const c of CLASS_REGISTRY) {
    const g = new Adventure(null, () => {}, () => .99)
    g.ensureLevel(150); g.select(c.id)
    g.s.sharedBuild.learned = {0: 150, 1: 150, 2: 150, 3: 150, 4: 150, 5: 150, 6: 150}
    g.s.mp = 5000
    Object.assign(g.player, {x: 1400, y: 0, grounded: true, dir: 1, immune: 20})
    g.patrol = g.loot = () => {}
    const base = g.enemies[0]
    const m = {...base, x: 1500, y: 0, base: 0, w: 52, hp: 1e12, max: 1e12, boss: false,
      left: 0, right: 3960, territory: null, reserved: false}
    g.enemies = [m]
    const before = m.hp
    g.attack()
    for (let i = 0; i < 90; i++) g.step(1 / 60, {})
    assert.ok(Number.isFinite(m.hp), c.name + ' basic: mob hp finite')
    assert.ok(m.hp < before, c.name + ' basic: mob took damage (' + before + ' -> ' + m.hp + ')')
  }
})
