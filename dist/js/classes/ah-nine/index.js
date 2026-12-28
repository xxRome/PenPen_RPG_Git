// Ah Nine class pack manifest — everything about Ah Nine lives in this folder:
//   index.js         this manifest (identity, body, unlocks)
//   skill-numbers.js her ONLY numbers file
//   skills.js        her bespoke skill controller (all 8 skills)
//   effects.js       effect/geometry helpers unique to her kit
//   assets/          her own body sprite (original chibi-human design)
// Adding Ah Nine to the game = this folder + one line in
// dist/js/classes/registry.js + the legacy-table rows listed in
// dist/js/classes/README.md (heroes / techniques / classes paths).
import {SKILLS} from './skill-numbers.js'
import {ahNineController} from './skills.js'

export const AH_NINE_CLASS = {
  id: 9,
  name: 'Ah Nine',
  role: 'Psychic',
  weapon: 'Gravity Core',
  mobilityName: 'Wormhole',
  titles: 'Ah Nine Psychic|Ah Nine Telekinetic|Ah Nine Gravity Adept|Ah Nine Eventide|Ah Nine Singularity|Ah Nine Starfall Sovereign',
  accent: '#b18cff',
  // Original chibi-human body (NOT a PenPen): long dark hair, violet
  // psychic accents, neat uniform-style outfit, no props in idle.
  // Master: assets/ah-nine-body.png; runtime: assets/ah-nine-body.webp.
  // A runtime copy also sits at dist/assets/characters/bodies/p9.webp
  // because the legacy artPath system addresses bodies as p<id>.webp.
  bodyAsset: new URL('./assets/ah-nine-body.webp', import.meta.url).href,
  bodyWidth: 56,
  basicText: 'Fling telekinetic daggers in a three-step combo. The final step throws a paired dagger and hits harder.',
  unlocks: {Z: 1, X: 10, C: 10, V: 20, B: 20, A: 20, S: 30, D: 60},
  numbers: SKILLS,
  controller: ahNineController,
  legacy: false,
}
