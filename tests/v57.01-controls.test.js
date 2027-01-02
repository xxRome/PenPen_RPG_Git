import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {defaults,readKeys,changeKey} from '../dist/js/ui/controls.js'

// v57.01 Item 1: T becomes the Auto button's own keybind action
// ('auto', default KeyT); the extra shortcut alias ('shortcut'),
// whose default was KeyT, moves to KeyY — the v56.39 F/capstone
// pattern. KeyY was verified unused: no occurrence anywhere in
// dist/ or tests/ before this pack, and no other default holds it.
test('defaults: auto=KeyT, shortcut=KeyY, every default code unique',()=>{
  assert.equal(defaults.auto,'KeyT')
  assert.equal(defaults.shortcut,'KeyY')
  assert.equal(defaults.capstone,'KeyF','the v56.39 capstone bind is untouched')
  const codes=Object.values(defaults)
  assert.equal(new Set(codes).size,codes.length,'no two actions share a default key')
})

test('migration: a pre-v57.01 save (shortcut=KeyT, no auto key) lands Auto on T and the shortcut on Y',()=>{
  const old={...defaults,shortcut:'KeyT'}
  delete old.auto // a save written before the 'auto' action existed
  const map=readKeys(JSON.stringify(old))
  assert.equal(map.auto,'KeyT','T becomes Auto')
  assert.equal(map.shortcut,'KeyY','the shortcut alias falls back to its new default, not lost')
})

test('migration: a deliberate shortcut bind to another key survives the T migration',()=>{
  // A real pre-v57.01 save where the player had swapped the shortcut
  // onto P (classes took the shortcut's old T in exchange).
  const old={...defaults,shortcut:'KeyP',classes:'KeyT'}
  delete old.auto
  delete old.passport // v58.04 authorized 2027-01-02: a pre-v58.04 save has no 'passport' action either (the spread picks up the new default, which would double-book KeyP in the synthetic save)
  const map=readKeys(JSON.stringify(old))
  assert.equal(map.shortcut,'KeyP','deliberate shortcut bind is honoured')
  assert.equal(map.classes,'KeyT','the key it swapped with is honoured too')
})

test('migration: a deliberate Auto rebind (post-v57.01 save) round-trips and T stays with the shortcut',()=>{
  const map={...defaults}
  assert.equal(changeKey(map,'auto','KeyY'),true) // in-game rebind: swaps with the shortcut
  assert.equal(map.auto,'KeyY');assert.equal(map.shortcut,'KeyT')
  const loaded=readKeys(JSON.stringify(map))
  assert.equal(loaded.auto,'KeyY','the rebind survives save/load')
  assert.equal(loaded.shortcut,'KeyT','a deliberate shortcut=T bind (auto present in the save) is NOT migrated away')
})

test('round-trip: current defaults survive readKeys unchanged',()=>{
  assert.deepEqual(readKeys(JSON.stringify(defaults)),defaults)
})

const app=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
test('app wiring: the key dispatch runs the same cycleAuto() as the button',()=>{
  assert.ok(app.includes("else if(action==='auto')cycleAuto()"),"onKey dispatches the 'auto' action to cycleAuto()")
  assert.ok(app.includes("$('autoMT1').onclick=()=>cycleAuto()"),'the on-screen Auto button delegates to the same function')
  assert.ok(app.includes('function cycleAuto()'),'cycleAuto is a named shared function')
})

const css=readFileSync(new URL('../dist/css/style.css',import.meta.url),'utf8')
test('dropdown fix: opened-list options and group labels are black, scoped to modal selects',()=>{
  assert.ok(css.includes('#modal #sheet select option,#modal #sheet select optgroup'),
    'the v57.01 rule targets options + optgroups of selects inside the modal sheet')
  const rule=css.slice(css.indexOf('#modal #sheet select option'),css.indexOf('}',css.indexOf('#modal #sheet select option')))
  assert.ok(rule.includes('color:#000!important'),'option text is black, outranking the §7 blanket for optgroup')
})
