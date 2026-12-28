import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {references, operate, createGear, template, restoreGear} from '../dist/js/progression/gear.js'
import {inventoryPanel} from '../dist/js/ui/gear-panel.js'

// v38.10 — universal loadouts (xxRome's call, 2026-12-21): every slot is
// shared like the weapon. Equipping writes the same kit entry for all
// nine PenPens; on load, the selected PenPen's kit is mirrored to all
// profiles. This also resolves the v38.09 complaint for real: a replaced
// piece leaves every kit at once, so its bag mark clears everywhere.
function setup() {
  const g = new Adventure(null, () => {}, () => .99)
  const s = g.s
  s.level = 150; s.tuna = 1e12
  return {g, s}
}
const view = () => ({bagTab: 'equipment', filter: 'all', sort: 'recent', rarityFilter: 'all', ownership: 'all', query: '', selected: null, tab: 'item', confirm: false, quickOpen: false, moreFilters: false, view: 'list', message: ''})
const cellFor = (html, name) => {
  const cell = html.split('<button class="bagSlot').find(c => c.includes(name))
  assert.ok(cell, `cell for ${name}`)
  return cell.split('</button>')[0]
}

test('equipping any slot mirrors to all profiles; replacing clears the old item everywhere', () => {
  const {s} = setup()
  const beltA = createGear(s, template(6, null, 10, 0))
  const beltB = createGear(s, template(6, null, 60, 0))
  s.id = 2 // equip from a non-first hero, like a player would
  operate(s, 'equip', beltA.id, [], () => .99, null)
  assert.ok(s.profiles.every(p => p.kit[6] === beltA.id), 'belt A in every kit')
  assert.equal(references(s, beltA).length, s.profiles.length) // v54: mirrors to ALL profiles — count derived from the roster
  const out = operate(s, 'equip', beltB.id, [], () => .99, null)
  assert.match(out.message, /for all PenPens/)
  assert.ok(s.profiles.every(p => p.kit[6] === beltB.id), 'belt B in every kit')
  assert.deepEqual(references(s, beltA), [], 'replaced belt referenced nowhere')
  operate(s, 'equip', beltB.id, [], () => .99, null) // unequip
  assert.ok(s.profiles.every(p => p.kit[6] === null), 'unequip clears every kit')
})

test('load mirrors the selected PenPen\'s kit to all profiles (legacy divergent kits converge)', () => {
  const {s} = setup()
  const beltA = createGear(s, template(6, null, 10, 0))
  const beltB = createGear(s, template(6, null, 60, 0))
  // Divergent legacy state: hero 0 wears A, everyone else wears B.
  s.profiles.forEach((p, i) => { p.kit[6] = i === 0 ? beltA.id : beltB.id })
  s.id = 0
  const snap = JSON.parse(JSON.stringify(s))
  restoreGear(snap, false)
  assert.ok(snap.profiles.every(p => p.kit[6] === beltA.id), 'selected hero\'s belt wins for all')
  assert.equal(snap.universalLoadoutVersion, 1)
})

test('bag marks after a universal replace: new item Equipped, old item unmarked', () => {
  const {g, s} = setup()
  const beltA = createGear(s, template(6, null, 10, 0))
  const beltB = createGear(s, template(6, null, 60, 0))
  s.id = 0
  operate(s, 'equip', beltA.id, [], () => .99, null)
  operate(s, 'equip', beltB.id, [], () => .99, null)
  const html = inventoryPanel(g, null, view())
  assert.ok(cellFor(html, 'Sunrise Belt').includes('>Equipped<'))
  const a = cellFor(html, 'Orchard Belt')
  assert.ok(!a.includes('>Equipped<') && !a.includes('>On others<'), 'replaced belt carries no equipped mark at all')
})
