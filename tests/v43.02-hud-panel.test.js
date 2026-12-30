// v43.02 HUD identity panel: the right side of the top-left panel is
// three stacked lines — the existing PenPen/class name text, "Tap to
// change class" (the call to action, largest font) and a dynamic zone
// HP line read from the LIVE zone values (final numbers, line
// multipliers like EW x2 included). Face + level column unchanged.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stages} from '../dist/js/world/network.js'
import {compact} from '../dist/js/core/numbers.js'
import {zoneHpLine} from '../dist/js/ui/zone-hp.js'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')

test('v43.02: panel markup — name, Tap line, zone HP line; face/level untouched',()=>{
  const html=read('dist/index.html')
  // Left column exactly as before: portrait + level badge inside #face.
  assert.match(html,/<span id="face"><img id="portrait" src="assets\/characters\/bodies\/p0\.webp" alt=""><b id="lv"><\/b><\/span>/)
  // Right column: existing name text, then the Tap call to action, then HP.
  assert.match(html,/<span class="name"><strong id="hero"><\/strong><small id="job"><\/small><\/span>/)
  assert.match(html,/<span id="familyLabel">Tap to change class<\/span>/)
  assert.match(html,/<span id="zoneHp"><\/span>/)
  assert.ok(html.indexOf('id="familyLabel"')<html.indexOf('id="zoneHp"'),'Tap line above HP line')
  // The tap behaviour is the identity button itself, unchanged.
  assert.match(html,/<button id="identity" class="panel" aria-label="Change PenPen — Open Family"/)
})

test('v43.02: app refreshes the HP line on map change through the HUD gate',()=>{
  const app=read('dist/js/core/app.js')
  assert.match(app,/import \{zoneHpLine\} from '..\/ui\/zone-hp\.js'/)
  const zoneBlock=app.slice(app.indexOf('uiZone!==s.stage'))
  assert.match(zoneBlock,/set\('zoneHp',zoneHpLine\(g\.zone\)\)/)
})

test('v43.02: Tap line is the largest of the three lines (CSS)',()=>{
  const css=read('dist/css/style.css')
  const block=css.slice(css.indexOf('/* v43.02'))
  // v50.21 authorized 2026-12-27: xxRome's font bump (all menu/HUD text
  // one step up, x1.12) scaled these three pins 1.3->1.46rem,
  // 1.12->1.25rem, .8->.9rem; the size ORDER (Tap largest) is unchanged.
  assert.match(block,/#familyLabel\{font-size:1\.46rem/)
  assert.match(block,/#identity #hero\{font-size:1\.25rem\}/)
  assert.match(block,/#zoneHp\{font-size:\.9rem/)
})

test('v43.02: safe maps show "Safe area"',()=>{
  for(const id of [0,32,59,77]){ // Hougang Village, Bayfront, Tampines, Expo EWL
    assert.equal(stages[id].mobHealth,0,stages[id].name)
    assert.equal(zoneHpLine(stages[id]),'Safe area',stages[id].name)
  }
  assert.equal(zoneHpLine(null),'Safe area')
  assert.equal(zoneHpLine({mobHealth:0,bossHealth:0}),'Safe area')
})

test('v43.02: combat maps read the live zone mob/boss HP',()=>{
  for(const id of [2,8,45,62]){ // Sengkang, Buangkok, Downtown, Promenade DTL
    const z=stages[id]
    assert.ok(z.mobHealth>0&&z.bossHealth>0,z.name)
    assert.equal(zoneHpLine(z),'Mob HP '+compact(z.mobHealth)+' · Boss HP '+compact(z.bossHealth),z.name)
  }
  // v55.06 (deliberate, xxRome 2026-12-30): Sengkang is in the
  // opening-stretch set (EARLY_BOSS_ZONE_IDS in network.js), so its
  // boss HP is 12,600 x 0.4 = 5,040; mob HP is unchanged.
  // v55.12: the global multiple is x50 now, so it is 10,500 x 0.4 = 4,200.
  assert.equal(zoneHpLine(stages[2]),'Mob HP 210 · Boss HP 4200')
})

test('v43.02: EWL maps show the x2 (EWL_HP_MULTIPLIER) numbers',()=>{
  const z=stages[79] // Pasir Ris EWL, Lv200
  assert.equal(z.mobHealth,2400000)
  assert.equal(z.bossHealth,120000000) // v55.12: x50 derivation (was 144000000 at x60)
  assert.equal(zoneHpLine(z),'Mob HP 2.4M · Boss HP 120M')
})

test('v43.02: combat map with no boss shows "Boss HP —"',()=>{
  for(const id of [5,11]){ // Little India NE, Chinatown NE — patrols, no boss
    const z=stages[id]
    assert.ok(z.mobHealth>0&&z.bossHealth===0,z.name)
    assert.equal(zoneHpLine(z),'Mob HP '+compact(z.mobHealth)+' · Boss HP —',z.name)
  }
  assert.equal(zoneHpLine({mobHealth:2567,bossHealth:0}),'Mob HP 2567 · Boss HP —')
})
