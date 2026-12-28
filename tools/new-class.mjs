#!/usr/bin/env node
// new-class.mjs — scaffold a new PenPen Quest class pack (v54).
//
//   node tools/new-class.mjs <slug> <display-name>
//
// Creates dist/js/classes/<slug>/ with a manifest (all class data in
// one leaf module), a skill-numbers file in the standard SKILLS shape
// with the v52.03 standard timings, a stub skill controller, an
// effects stub and an assets folder — then prints the TWO registration
// lines to add by hand (packs.js + registry.js) and the asset files to
// supply. It deliberately does NOT edit packs.js or registry.js:
// registering a class is a deliberate one-line act in each, and the
// registry order is APPEND-ONLY (saves store hero id = registry index).
//
// Refuses: missing args, a slug that is not kebab-case, an existing
// pack folder, an existing slug, or a display name already registered.
import {existsSync, mkdirSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join, dirname} from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const [slug, ...nameParts] = process.argv.slice(2)
const displayName = nameParts.join(' ').trim()
if (!slug || !displayName) {
  console.error('usage: node tools/new-class.mjs <slug> <display-name>')
  process.exit(2)
}
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(slug)) {
  console.error('slug must be kebab-case (e.g. ah-ten): ' + slug)
  process.exit(2)
}
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 100; this.complete = true } }
const {CLASS_REGISTRY} = await import(new URL('../dist/js/classes/registry.js', import.meta.url))
const {PACK_CLASSES} = await import(new URL('../dist/js/classes/packs.js', import.meta.url))
const id = CLASS_REGISTRY.length
if (existsSync(join(root, 'dist/js/classes', slug))) { console.error('pack folder already exists: dist/js/classes/' + slug); process.exit(1) }
if (PACK_CLASSES.some(c => c.slug === slug)) { console.error('slug already registered in packs.js: ' + slug); process.exit(1) }
if (CLASS_REGISTRY.some(c => c.name === displayName)) { console.error('display name already registered: ' + displayName); process.exit(1) }

const UPPER = slug.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase()).replace(/^[a-z]/, ch => ch.toUpperCase())
const camel = UPPER[0].toLowerCase() + UPPER.slice(1)
const SCREAM = slug.replaceAll('-', '_').toUpperCase()
const dir = join(root, 'dist/js/classes', slug)
mkdirSync(join(dir, 'assets'), {recursive: true})

const numbers = `// SKILL NUMBERS — ${SCREAM} (class id ${id}). The ONE place this class's
// skill numbers live: a future skill's numbers go in its class's
// numbers file, nowhere else. This file sits inside the class pack and
// reaches SKILL_NUMBERS[${id}] through the pack manifest (packs.js).
//
// PLACEHOLDER numbers in the rebalance frame — tune before shipping:
//   Damage per line = Base Damage x (Base % + (Skill Lv - 1) x Rate %)
//   Rate % = 2% of Base % per SP. Z total ~100% per press (final x1.25),
//   X ~2.5-3x a basic press, V ~5x, B ~4x, D ~15s of basics.
// Timings are the v52.03 standard, flat per slot: Z .45/0, X .60/.20,
// V .80/.25, B 1.00/.35 + 4s CD, A/S .40/.10 + 30s CD, D delay .5 +
// 40s CD (cast = animation length in [1.5,5]s), C .8s CD.
export const CLASS_ID = ${id}
export const CLASS_NAME = '${displayName}'

const row = (stage, level, o) => ({stage, level, rawLines: o.lines ?? null, rawRange: o.range ?? null,
  rawTargets: o.targets ?? null, rawCooldown: o.cooldown ?? 0, rawDelayFrac: 0, rawTickFrac: 0, ...o})
const dmg = (stage, level, o) => row(stage, level, {delayFrac: 0, tickFrac: 0, ...o})

export const SKILLS = {
  // X — MT1. TODO: name + numbers.
  '0': {key: 'X', slot: 0, name: 'TODO MT1', type: 'MT1', unlock: 10, base: 50, rate: 1, mp: 7,
    stages: [
      dmg(0, 1,   {lines: 6, targets: 5, range: 560, baseInterval: .6, recovery: .6, delay: .2, tick: .07, cooldown: 0, mp: 7}),
      dmg(1, 10,  {lines: 6, targets: 5, range: 560, baseInterval: .6, recovery: .6, delay: .2, tick: .07, cooldown: 0, mp: 7}),
      dmg(2, 150, {lines: 8, targets: 8, range: 710, baseInterval: .6, recovery: .6, delay: .2, tick: .05, cooldown: 0, mp: 7}),
    ]},
  // V — ST. TODO: name + numbers.
  '1': {key: 'V', slot: 1, name: 'TODO ST', type: 'ST', unlock: 20, base: 100, rate: 2, mp: 9,
    stages: [
      dmg(0, 1,   {lines: 5, targets: 1, range: 760, baseInterval: .8, recovery: .8, delay: .25, tick: .09, cooldown: 0, mp: 9}),
      dmg(1, 20,  {lines: 5, targets: 1, range: 760, baseInterval: .8, recovery: .8, delay: .25, tick: .09, cooldown: 0, mp: 9}),
      dmg(2, 150, {lines: 7, targets: 1, range: 920, baseInterval: .8, recovery: .8, delay: .25, tick: .07, cooldown: 0, mp: 9}),
    ]},
  // B — MT2. TODO: name + numbers.
  '2': {key: 'B', slot: 2, name: 'TODO MT2', type: 'MT2', unlock: 20, base: 110, rate: 2.2, mp: 14,
    stages: [
      dmg(0, 1,   {lines: 4, targets: 6,  range: 430, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 4, mp: 14}),
      dmg(1, 20,  {lines: 4, targets: 6,  range: 430, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 4, mp: 14}),
      dmg(2, 150, {lines: 5, targets: 10, range: 590, baseInterval: 1, recovery: 1, delay: .35, tick: 0, cooldown: 4, mp: 14}),
    ]},
  // A — Buff 1. TODO: stat/value.
  '3': {key: 'A', slot: 3, name: 'TODO Buff 1', type: 'Buff', unlock: 20, mp: 15,
    buff: {stat: 'power', base: 25, step: 3},
    stages: [
      row(0, 1,   {lines: 1, targets: 0, range: 148, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 15, value: 25, duration: 12}),
      row(1, 20,  {lines: 1, targets: 0, range: 148, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 15, value: 25, duration: 12}),
      row(2, 150, {lines: 1, targets: 0, range: 148, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 15, value: 31, duration: 16}),
    ]},
  // S — Buff 2. TODO: behaviour + numbers.
  '4': {key: 'S', slot: 4, name: 'TODO Buff 2', type: 'Buff', unlock: 30, base: 45, rate: .9, mp: 18,
    stages: [
      dmg(0, 1,   {lines: 1, targets: 1, range: 520, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 18, duration: 16}),
      dmg(1, 30,  {lines: 1, targets: 1, range: 520, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 18, duration: 16}),
      dmg(2, 150, {lines: 1, targets: 1, range: 620, baseInterval: .4, recovery: .4, delay: .1, tick: 0, cooldown: 30, mp: 18, duration: 24}),
    ]},
  // D — Ulti (AOE). Centred on the player at cast (ulti rule: exactly
  // horizontally centred, player at 30% from the bottom of the backdrop).
  '5': {key: 'D', slot: 5, name: 'TODO Ulti', type: 'AOE', unlock: 60, base: 300, rate: 6, mp: 32,
    stages: [
      dmg(0, 1,   {lines: 11, targets: 12, range: 480, width: 960,  baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .11, cooldown: 40, mp: 32}),
      dmg(1, 60,  {lines: 11, targets: 12, range: 480, width: 960,  baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .11, cooldown: 40, mp: 32}),
      dmg(2, 150, {lines: 12, targets: 18, range: 600, width: 1200, baseInterval: 1.5, recovery: 1.5, delay: .5, tick: .09, cooldown: 40, mp: 32}),
    ]},
  // Z — Basic. TODO: combo shape.
  '6': {key: 'Z', slot: 6, name: 'TODO Basic', type: 'Basic', unlock: 1, base: 100, rate: 2, mp: 0,
    steps: [
      {step: 1, lines: 1, factor: 1},
      {step: 2, lines: 1, factor: 1},
      {step: 3, lines: 2, factor: 1.25},
    ],
    stages: [
      dmg(1, 1,   {lines: 1, targets: 1, range: 430, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
      dmg(2, 150, {lines: 1, targets: 3, range: 535, baseInterval: .45, recovery: .45, delay: 0, tick: 0, cooldown: 0, mp: 0}),
    ]},
  // C — Mobility. TODO: name + distance ladder.
  '7': {key: 'C', slot: 7, name: 'TODO Mobility', type: 'Mobility', unlock: 10, mp: 8,
    stages: [
      {stage: 1, level: 1,   distance: 340, cooldown: .8, cost: 8, damage: 0, targets: 0, baseInterval: 0, ready: false},
      {stage: 2, level: 10,  distance: 360, cooldown: .8, cost: 8, damage: 0, targets: 0, baseInterval: 0, ready: true},
      {stage: 7, level: 150, distance: 490, cooldown: .8, cost: 8, damage: 0, targets: 0, baseInterval: 0, ready: true},
    ]},
}
`

const manifest = `// ${displayName} class pack MANIFEST — every piece of class data the
// engine's shared tables need, in ONE leaf module (imports only the
// pack's own skill-numbers, so any shared module can import it without
// cycles). The engine derives this class's heroes row, class path,
// technique row, skill numbers entry, damage multiplier, FX/cast
// colours, cast voice and boss factor from this file — see
// dist/js/classes/packs.js. Fill in every TODO before registering.
import {SKILLS} from './skill-numbers.js'

export const ${SCREAM}_MANIFEST = {
  id: ${id},
  slug: '${slug}',
  name: '${displayName}',
  // Class path (progression/classes.js): role, weapon, mobility, titles.
  role: 'TODO Role',
  weapon: 'TODO Weapon',
  mobilityName: 'TODO Mobility',
  titles: '${displayName} Tier1|${displayName} Tier2|${displayName} Tier3|${displayName} Tier4|${displayName} Tier5|${displayName} Tier6',
  motionNote: 'TODO: one line describing the mobility move.',
  // Roster row (core/data.js heroes): display role, icon, stats, basic.
  heroRole: 'TODO Display Role',
  icon: 'core',
  accent: '#ffffff',
  speed: 340, power: 45, rate: 0.78, reach: 480,
  basicText: 'TODO: describe the basic attack (Z).',
  basicName: 'TODO Basic',
  bodyAsset: new URL('./assets/${slug}-body.webp', import.meta.url).href,
  bodyWidth: 56,
  unlocks: {Z: 1, X: 10, C: 10, V: 20, B: 20, A: 20, S: 30, D: 60},
  numbers: SKILLS,
  // Technique table (progression/techniques.js), slots MT1, ST, MT2,
  // Buff A, Buff S, AOE — plain entries in the attack()/buff() shapes:
  // attack = {name, motion, note}, buff = {name, stat, base, step}.
  techniques: [
    {name: 'TODO MT1', motion: 1, note: 'TODO.'},
    {name: 'TODO ST', motion: 4, note: 'TODO.'},
    {name: 'TODO MT2', motion: 6, note: 'TODO.'},
    {name: 'TODO Buff 1', stat: 'power', base: 25, step: 3},
    {name: 'TODO Buff 2', motion: 8, note: 'TODO.'},
    {name: 'TODO Ulti', motion: 8, note: 'TODO.'},
  ],
  fxColors: ['#ffffff', '#cccccc'],
  castColor: '#ffffff',
  castVoice: ['sine', 1200, 800],
  bossFactor: 0,
  damageMultiplier: 1,
  legacy: false,
}
`

const skills = `// ${displayName} (hero ${id}) bespoke skill controller — STUB.
// Implement the kit here: all numbers come from ./skill-numbers.js via
// spell()/skillModule(); no hit-stop anywhere; delivery honesty
// (displayed lines = delivered lines, one cast pays each in-range mob
// its full lines exactly once, both facings). The player body sprite
// stays untouched while idle; props/effects exist only during casts.
import {spell, unlock, rank} from '../../progression/progression.js'
import {skillModule} from '../../skill-numbers/index.js'

export function ${camel}Controller(g) {
  const s = g.s, p = g.player
  function cast(slot, input) { return false } // TODO: implement per slot
  function update(dt) {} // TODO: advance kit state
  function paint(c, behind) {} // TODO: draw effects
  function background(c) {} // TODO: ulti backdrop (centred, 30/70 rule)
  function reset() {} // TODO: clear all kit state
  return {
    cast, update, paint, background, reset,
    release() {},
    before() { return undefined },
    after() {},
    pose(c) { return false },
    comboNext(slot) { return 1 },
    comboSteps(slot) { return skillModule(${id}, slot)?.steps?.length || 0 },
    get effects() { return [] },
  }
}
`

const effects = `// ${displayName} pack-local effect/geometry helpers. Put palette
// constants and drawing helpers unique to this kit here — shared
// helpers live in dist/js/render/fx-paint.js.
export const PALETTE = ['255,255,255']
`

const index = `// ${displayName} class pack entry — the manifest (all class data, leaf
// module) plus the skill controller. Registering this class = this
// pack folder + one line in dist/js/classes/packs.js + one
// defineClass(...) line in dist/js/classes/registry.js. Nothing else.
import {${SCREAM}_MANIFEST} from './manifest.js'
import {${camel}Controller} from './skills.js'

export const ${SCREAM}_CLASS = {...${SCREAM}_MANIFEST, controller: ${camel}Controller}
`

writeFileSync(join(dir, 'skill-numbers.js'), numbers)
writeFileSync(join(dir, 'manifest.js'), manifest)
writeFileSync(join(dir, 'skills.js'), skills)
writeFileSync(join(dir, 'effects.js'), effects)
writeFileSync(join(dir, 'index.js'), index)
writeFileSync(join(dir, 'assets', 'README.md'),
  `# ${displayName} pack assets\n\nPut the body master here as ${slug}-body.webp (the manifest's bodyAsset\npoints at it). Runtime copies addressed by id live at:\n- dist/assets/characters/bodies/p${id}.webp\n- dist/assets/icons/abilities/${id}-0.webp … ${id}-7.webp\n- dist/assets/icons/equipment/w${id}.webp\nSkill fx sprites go in dist/assets/skills/${slug}/ and are referenced\nfrom skills.js by path (assets/skills/${slug}/fx-….webp).\n`)

console.log(`Scaffolded class pack: dist/js/classes/${slug}/ (id ${id}, "${displayName}")`)
console.log('')
console.log('Next steps (by hand — the scaffold never edits these):')
console.log('  1. Fill in every TODO in manifest.js, skill-numbers.js and skills.js.')
console.log('  2. Supply the assets:')
console.log(`       dist/js/classes/${slug}/assets/${slug}-body.webp`)
console.log(`       dist/assets/characters/bodies/p${id}.webp`)
console.log(`       dist/assets/icons/abilities/${id}-0.webp … ${id}-7.webp`)
console.log(`       dist/assets/icons/equipment/w${id}.webp`)
console.log('  3. Add ONE line to dist/js/classes/packs.js:')
console.log(`       import {${SCREAM}_MANIFEST} from './${slug}/manifest.js'   (and append ${SCREAM}_MANIFEST to PACK_CLASSES)`)
console.log('  4. Add ONE line to dist/js/classes/registry.js:')
console.log(`       import {${SCREAM}_CLASS} from './${slug}/index.js'   (and append defineClass(${SCREAM}_CLASS) to CLASS_REGISTRY)`)
console.log('  5. Raise HERO_COUNT in local_server.py to ' + (id + 1) + ' (the roster-drift test guards it).')
console.log('  6. Run the contract test: node --test tests/class-registry-contract.test.js')
