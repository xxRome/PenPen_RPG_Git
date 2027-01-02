// v58.04 — Bug Fixes 1 Passport pack (xxRome approved for
// implementation 2027-01-02): Passport keybind P / Family keybind O
// with the v56.39/v57.01-style migration, Passport opens with all
// countries collapsed, hub rows show "X/X dungeons cleared" with
// 'mastered' only on a full hub, collapsed country summaries carry
// the cleared/mastered totals + progress bar, dungeon rows in plain
// words, and a deeper hub indent in the Passport window only.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {defaults,readKeys,changeKey} from '../dist/js/ui/controls.js'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {dungeons,hubs,countries} from '../dist/js/world/international.js'
import {restoreDungeon} from '../dist/js/progression/dungeons.js'
import {passportPanel} from '../dist/js/ui/dungeons.js'

test('v58.04 defaults: passport=KeyP, classes(Family)=KeyO, every default code unique',()=>{
  assert.equal(defaults.passport,'KeyP')
  assert.equal(defaults.classes,'KeyO')
  const codes=Object.values(defaults)
  assert.equal(new Set(codes).size,codes.length,'no two actions share a default key')
})

test('v58.04 migration: a pre-v58.04 save (classes=KeyP, no passport key) lands Family on O and Passport on P',()=>{
  const old={...defaults,classes:'KeyP'}
  delete old.passport // a save written before the 'passport' action existed
  const map=readKeys(JSON.stringify(old))
  assert.equal(map.classes,'KeyO','Family falls back to its new KeyO default')
  assert.equal(map.passport,'KeyP','P becomes Passport')
})

test('v58.04 migration: a deliberate Family rebind in a pre-v58.04 save survives',()=>{
  // Player had swapped Family onto M (Route map took P in exchange).
  const old={...defaults,classes:'KeyM',map:'KeyP'}
  delete old.passport
  const map=readKeys(JSON.stringify(old))
  assert.equal(map.classes,'KeyM','deliberate Family bind is honoured')
  assert.equal(map.map,'KeyP','the key it swapped with is honoured too')
})

test('v58.04 migration: a deliberate bind ONTO KeyP in a pre-v58.04 save replays through the swap logic',()=>{
  // Player had swapped the shortcut alias onto P (Family took T).
  const old={...defaults,shortcut:'KeyP',classes:'KeyT'}
  delete old.passport
  const map=readKeys(JSON.stringify(old))
  assert.equal(map.shortcut,'KeyP','deliberate KeyP bind is honoured')
  assert.equal(map.classes,'KeyT','deliberate Family bind is honoured')
})

test('v58.04 migration: a deliberate Passport rebind (post-v58.04 save) round-trips',()=>{
  const map={...defaults}
  assert.equal(changeKey(map,'passport','KeyO'),true) // swaps with Family
  assert.equal(map.passport,'KeyO');assert.equal(map.classes,'KeyP')
  const loaded=readKeys(JSON.stringify(map))
  assert.equal(loaded.passport,'KeyO','the rebind survives save/load')
  assert.equal(loaded.classes,'KeyP','a deliberate Family=P bind (passport present in the save) is NOT migrated away')
})

test('v58.04 round-trip: current defaults survive readKeys unchanged',()=>{
  assert.deepEqual(readKeys(JSON.stringify(defaults)),defaults)
})

const app=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
test('v58.04 app wiring: passport is a menu-screen action in the keydown handler',()=>{
  assert.ok(app.includes("['guide','bag','map','stats','skills','classes','gear','passport']"),
    "onKey treats 'passport' like the other menu screens (open/close via openMenu)")
  assert.ok(app.includes("else if(kind==='passport')show('Passport',passportPanel(s)+closing)"),
    "openMenu('passport') renders the passport panel")
  assert.ok(app.includes("display(map.classes)"),'the HUD identity title follows the Family bind dynamically')
})

const clears=(list,modes=['normal'])=>{
  const out={}
  for(const d of list){out[d.id]={bestRank:'S'};for(const m of modes)out[d.id][m]=true}
  return out
}
const panelWith=clearsMap=>{
  const g=new Adventure(null,()=>{},dice(3))
  g.s.dungeonClears=clearsMap
  restoreDungeon(g.s)
  return passportPanel(g.s)
}

test('v58.04 passport: every country starts collapsed on open',()=>{
  const html=panelWith({})
  assert.equal((html.match(/data-acc="pp-country"/g)||[]).length,countries.length)
  assert.ok(!/data-acc="pp-country"[^>]*\sopen/.test(html),'no country <details> renders open')
})

test('v58.04 passport: collapsed country summary carries totals + progress bar',()=>{
  const html=panelWith(clears(hubs[0].dungeons))
  assert.ok(html.includes('3/15 dungeons cleared · 1/5 hubs mastered'),
    'first country summary shows data-driven Normal totals')
  assert.ok(html.includes('<span class="retBar"><i style="width:20%"></i></span></summary>'),
    'the Normal-clears progress bar renders inside the country summary')
  assert.ok(html.includes('Souvenirs 3/45 · +15 Attack'),'the summary keeps its Souvenirs/Attack info')
})

test('v58.04 passport: hub rows show the cleared count; mastered only when the hub is fully cleared',()=>{
  const twoOfSecond={...clears(hubs[0].dungeons),...clears(hubs[1].dungeons.slice(0,2))}
  const html=panelWith(twoOfSecond)
  assert.ok(html.includes('3/3 dungeons cleared · mastered'),'fully-cleared hub is mastered')
  assert.ok(html.includes('2/3 dungeons cleared · visited'),'partial hub shows its count and keeps visited')
  assert.ok(!html.includes('2/3 dungeons cleared · mastered'),'a partial hub is never labelled mastered')
})

test('v58.04 passport: dungeon rows are plain words with ✓ / — and bracketed Attack',()=>{
  const html=panelWith(clears(hubs[0].dungeons,['normal','hard']))
  assert.ok(html.includes('Normal ✓ (+5) · Hard ✓ (+15) · Chaos — (+20) · Rank S'))
  assert.ok(!/N \+5 ◆/.test(html),'the old pip row format is gone from the passport render')
})

const css=readFileSync(new URL('../dist/css/style.css',import.meta.url),'utf8')
test('v58.04 css: hub indent is passport-hub-scoped only; summary bar displays as a block track',()=>{
  assert.ok(css.includes('.expedition details[data-acc^="pp-hub-"]{margin-left:18px}'),
    'hub details indent 18px in the expedition (passport) skin')
  assert.ok(!/data-acc="pp-country"\]\{[^}]*margin/.test(css),'country rows keep their existing indent — no margin rule touches them')
  assert.ok(css.includes('.expedition summary .retBar{display:block}'),
    'the in-summary progress bar renders as a block track')
})
