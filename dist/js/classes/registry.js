// CLASS REGISTRY — the modular class system (fork-local, Ah Nine pack).
//
// defineClass(def) is the ONE way a class is declared:
//   { id, name, role, weapon, mobilityName, titles, accent,
//     bodyAsset, bodyWidth, basicText,
//     unlocks: {Z, X, C, V, B, A, S, D},
//     numbers: <the class's SKILLS object from its numbers file>,
//     controller: <factory (g) => kit controller, or null>,
//     legacy: <bool> }
//
// The nine original classes are registered below as LEGACY ADAPTERS:
// each entry wraps the class's EXISTING modules (heroes row, techniques
// row, classes.js path, skill-numbers file) by reference. Nothing about
// them moves, renumbers or changes — the adapter only gives the registry
// a uniform view of them. Their controllers stay wired where they have
// always been wired (game.js makeKit + dedicated Adventure fields).
//
// A NEW class (Ah Nine, id 9, is the worked example) ships as a
// self-contained pack under dist/js/classes/<name>/ and is added by:
//   1. its pack folder (manifest, skill-numbers, skills, effects, assets)
//   2. ONE line in CLASS_REGISTRY below (+ one manifest line in packs.js)
// Everything else — heroes, techniques, class paths, skill numbers,
// multipliers, colours, voices, boss factors — is DERIVED from the
// pack manifest at module init (v54). See README.md in this folder.
import {heroes} from '../core/data.js'
import {classes as classPaths, magic} from '../progression/classes.js'
import {techniques} from '../progression/techniques.js'
import {SKILL_NUMBERS} from '../skill-numbers/index.js'
import {artPath} from '../core/asset-paths.js'
import {AH_NINE_CLASS} from './ah-nine/index.js'

export function defineClass(def) {
  for (const k of ['id', 'name', 'role', 'mobilityName', 'accent', 'numbers', 'unlocks'])
    if (def[k] === undefined) throw new Error('defineClass: missing ' + k + ' for ' + (def.name ?? def.id))
  if (!Number.isInteger(def.id) || def.id < 0) throw new Error('defineClass: bad id ' + def.id)
  for (const [key, lvl] of Object.entries(def.unlocks))
    if (!Number.isInteger(lvl) || lvl < 1) throw new Error('defineClass: bad unlock ' + key + ' for ' + def.name)
  return Object.freeze({...def, titlesList: String(def.titles ?? def.name).split('|')})
}

// Where each legacy kit is constructed today (documentation for the
// adapter; game.js owns the actual wiring and is unchanged for them).
const LEGACY_WIRING = [
  'makeKit: ahpenController', 'makeKit: penahController', 'Adventure fields: twinFang/voidstep/chaosExecution/areaSkills/phantom',
  'Adventure field: acoustic (scoopenController)', 'Adventure field: dream (penmanController)', 'makeKit: pendyController',
  'makeKit: penguController', 'Adventure getter: pengy (pengyController)', 'makeKit: pinkypenController',
]

export const LEGACY_CLASSES = heroes.slice(0, 9).map((h, id) => defineClass({
  id, name: h.name, role: classPaths[id].role, weapon: classPaths[id].weapon,
  mobilityName: classPaths[id].mobility, titles: classPaths[id].names.join('|'),
  accent: h.color, bodyAsset: artPath.body(id), bodyWidth: h.width, basicText: h.basic,
  unlocks: {Z: 1, X: 10, C: 10, V: 20, B: 20, A: 20, S: 30, D: 60},
  numbers: SKILL_NUMBERS[id], controller: null, legacy: true, wiring: LEGACY_WIRING[id],
  magic: magic[id], techniques: techniques[id],
}))

export const CLASS_REGISTRY = Object.freeze([...LEGACY_CLASSES, defineClass(AH_NINE_CLASS)])
export const getClass = id => CLASS_REGISTRY[id]
export const classIds = () => CLASS_REGISTRY.map(c => c.id)
