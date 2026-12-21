import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {references, operate, createGear, template} from '../dist/js/progression/gear.js'
import {inventoryPanel} from '../dist/js/ui/gear-panel.js'

// v38.09 — the shared bag's "Equipped" mark must mean the CURRENT PenPen
// wears the item. Armour is an individual loadout (only the weapon is
// shared), and legacy saves put the same armour in every hero's kit, so
// a piece the current hero replaced kept showing "Equipped" via the
// other eight kits. Other-hero wear now reads "On others"; the detail
// pane's "Equipped by <names>" line stays the full truth.
function setup() {
  const g = new Adventure(null, () => {}, () => .99)
  const s = g.s
  s.level = 150; s.tuna = 1e12
  const beltA = createGear(s, template(6, null, 10, 0)) // Orchard Belt
  const beltB = createGear(s, template(6, null, 60, 0)) // Sunrise Belt
  // Legacy shape: every hero wears belt A.
  for (const p of s.profiles) p.kit[6] = beltA.id
  return {g, s, beltA, beltB}
}
const view = () => ({bagTab: 'equipment', filter: 'all', sort: 'recent', rarityFilter: 'all', ownership: 'all', query: '', selected: null, tab: 'item', confirm: false, quickOpen: false, moreFilters: false, view: 'list', message: ''})
const cellFor = (html, name) => {
  const cell = html.split('<button class="bagSlot').find(c => c.includes(name))
  assert.ok(cell, `cell for ${name}`)
  return cell.split('</button>')[0]
}

test('replaced piece: current hero mark clears, other-hero wear reads "On others"', () => {
  const {g, s, beltA, beltB} = setup()
  s.id = 0
  operate(s, 'equip', beltB.id, [], () => .99, null)
  assert.deepEqual(references(s, beltA), [1, 2, 3, 4, 5, 6, 7, 8], 'other heroes still wear A (state unchanged)')
  const html = inventoryPanel(g, null, view())
  assert.ok(cellFor(html, 'Sunrise Belt').includes('>Equipped<'), 'new belt marked Equipped for the current hero')
  const a = cellFor(html, 'Orchard Belt')
  assert.ok(a.includes('>On others<'), 'replaced belt no longer reads Equipped')
  assert.ok(!a.includes('>Equipped<'), 'no bare Equipped mark on the replaced belt')
})

test('shared weapon still marks Equipped for everyone', () => {
  const {g, s} = setup()
  const w = createGear(s, template(0, null, 60, 0))
  s.id = 3
  operate(s, 'equip', w.id, [], () => .99, null)
  assert.equal(references(s, w).length, 9, 'weapon mirrored to all kits')
  const html = inventoryPanel(g, null, view())
  assert.ok(cellFor(html, 'Sunrise Weapon').includes('>Equipped<'), 'weapon reads Equipped from any hero')
})
