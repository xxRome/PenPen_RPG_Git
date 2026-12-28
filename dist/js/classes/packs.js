// PACK LIST — every non-legacy class pack's MANIFEST, in id order.
// This is the single list the engine's shared tables derive pack-class
// rows from: heroes (core/data.js), class paths + motion notes
// (progression/classes.js), techniques + basics
// (progression/techniques.js), SKILL_NUMBERS (skill-numbers/index.js),
// damage multipliers, FX colours, cast-label colours, cast voices,
// boss factors, preload/swap/tutorial roster sizes.
//
// Manifests are LEAF modules (a pack's manifest imports only its own
// skill-numbers), so any shared module can import this list without
// import cycles. The skill controllers live in each pack's index.js
// and are wired in registry.js, which is the only other place a new
// class is named. Adding a class: create the pack folder (or run
// tools/new-class.mjs), add ONE import + ONE entry here, and ONE
// defineClass(...) line in registry.js. Registry order is APPEND-ONLY:
// saves store hero id = registry index, so existing ids never move.
import {AH_NINE_MANIFEST} from './ah-nine/manifest.js'

export const PACK_CLASSES = [AH_NINE_MANIFEST]
// The nine original classes are legacy adapters (registry.js); every
// pack class appends after them. Roster-derived wording (tutorial
// quick-swap text) is built from this count, never hardcoded.
export const LEGACY_COUNT = 9
export const rosterCount = () => LEGACY_COUNT + PACK_CLASSES.length
export const swapKeysText = (joiner = 'and') => {
  const n = rosterCount()
  if (n <= 9) return '1–' + n
  if (n === 10) return '1–9 ' + joiner + ' 0'
  return '1–9, 0 ' + joiner + ' the Family page for the rest'
}
export const packClass = id => PACK_CLASSES.find(c => c.id === id)
