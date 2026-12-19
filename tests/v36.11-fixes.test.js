import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell} from '../dist/js/progression/progression.js'
import {slotComboText} from '../dist/js/ui/hotbar.js'

const fresh = (id, level) => { const g = new Adventure(null, () => {}, () => .5); g.ensureLevel(level); g.select(id); return g }

test('every kit controller implements release() (app.js calls it on input clear)', () => {
  for (let id = 0; id < 9; id++) {
    const g = fresh(id, 60)
    if (!g.kit) continue
    assert.equal(typeof g.kit.release, 'function', `id ${id} kit.release`)
    g.kit.release() // must not throw
  }
})

test('Pinkypen Checkmate cycle is 5 steps at every tier, hotbar max matches', () => {
  for (const level of [20, 60, 100, 150]) {
    const g = fresh(8, level)
    assert.equal(spell(g.s, 1).comboSteps.length, 5, `Lv${level} V steps`)
    assert.equal(spell(g.s, 1).combo.steps, 5)
    assert.equal(slotComboText(g, 1), '1/5', `Lv${level} V badge`)
  }
})
