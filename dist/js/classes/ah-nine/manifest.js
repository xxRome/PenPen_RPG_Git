// Ah Nine class pack MANIFEST — every piece of class data the engine's
// shared tables need, in ONE leaf module (imports only the pack's own
// skill-numbers, so any shared module can import it without cycles).
// The engine derives her heroes row, class path, technique row, skill
// numbers entry, damage multiplier, FX/cast colours, cast voice and
// boss factor from this file — see dist/js/classes/packs.js.
//   index.js (this pack)   manifest + skill controller = the class
//   skill-numbers.js       her ONLY numbers file
//   skills.js              her bespoke skill controller (all 8 skills)
//   effects.js             effect/geometry helpers unique to her kit
//   assets/                her own body sprite
import {SKILLS} from './skill-numbers.js'

export const AH_NINE_MANIFEST = {
  id: 9,
  slug: 'ah-nine',
  name: 'Ah Nine',
  // Class path (progression/classes.js): role, weapon, mobility, titles.
  role: 'Psychic',
  weapon: 'Gravity Core',
  mobilityName: 'Wormhole',
  titles: 'Staff Nurse Bing Bong I|Staff Nurse Bing Bong II|Staff Nurse Bing Bong III|Staff Nurse Bing Bong IV|Staff Nurse Bing Bong V|Staff Nurse Bing Bong VI|Staff Nurse Bing Bong VII', // v56.26: ladder = class title + skill-tier numeral (I..VII)
  motionNote: 'Tear a wormhole and blink forward through it.',
  // Roster row (core/data.js heroes): display role, icon, stats, basic.
  heroRole: 'Staff Nurse Bing Bong',
  icon: 'core',
  accent: '#b18cff',
  speed: 340, power: 45, rate: 0.78, reach: 480,
  basicText: 'Fling telekinetic weapons in a combo of real blades — three steps, four from Lv. 50 when the carrot pen joins as the finisher. The last step hits harder (x1.25).',
  basicName: 'Psychic Daggers',
  // Original chibi-human body (NOT a PenPen). Master: assets/ah-nine-body.png;
  // runtime: assets/ah-nine-body.webp. A runtime copy also sits at
  // dist/assets/characters/bodies/p9.webp because the legacy artPath
  // system addresses bodies as p<id>.webp.
  bodyAsset: new URL('./assets/ah-nine-body.webp', import.meta.url).href,
  bodyWidth: 56,
  unlocks: {Z: 1, X: 10, C: 10, V: 20, B: 20, A: 20, S: 30, D: 60},
  numbers: SKILLS,
  // Technique table (progression/techniques.js), slots MT1, ST, MT2,
  // Buff A, Buff S, AOE — plain entries in the attack()/buff() shapes.
  // Slot 4 is attack-shaped on purpose: Psychic Satellite is kit-driven
  // (its numbers module carries the zap %), not a stat buff.
  techniques: [
    {name: 'Blade of Discipline', motion: 1, note: 'Orbiting daggers swarm forward in a psychic cone.'},
    {name: 'Railgun', motion: 4, note: 'Charge a piercing rail beam into one foe, prioritising bosses.'},
    {name: 'Gravity Flux', motion: 6, note: 'Gather enemies into a holo-dome field, lift and hold them above its apex, then slam them down together at its centre.'},
    {name: 'Phase Amplification', stat: 'power', base: 25, step: 3},
    {name: 'Shakebubu', motion: 8, note: 'A little orbiting family follows Ah Nine — Kujipen first, then Scoopen, Ah Pen, Pen Ah, her carrot pen and a banana — taking turns zapping foes, preferring Psychic-Marked ones.'},
    {name: 'Satellite Crash', motion: 8, note: 'Call a satellite down on the centre of the field.'},
  ],
  // Derived one-value tables: FX colour pair, cast-label colour, cast
  // voice [shape, startHz, endHz], boss damage factor (0 = neutral),
  // universal damage multiplier (1 = unchanged).
  fxColors: ['#b18cff', '#67e8ff'],
  castColor: '#b18cff',
  castVoice: ['sine', 1568, 1047],
  bossFactor: 0,
  damageMultiplier: 1,
  legacy: false,
}
