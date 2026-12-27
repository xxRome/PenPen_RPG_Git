// SKILL NUMBERS — the ONE place this class's skill numbers live.
// Standing rule (xxRome, 2026-12-22): any FUTURE skill's numbers module is
// added to its class's file in dist/js/skill-numbers/, nowhere else — not in
// a controller, not in progression.js, not in a new config file.
// Damage per line = Base Damage x (Base % + (Skill Lv - 1) x Rate %),
// where Skill Lv is the in-game Skill Lv: 1 on unlock + 1 per SP point
// spent in the slot (learned[slot]); a locked skill has no Skill Lv.
// Clean-numbers rescale (v41.00, xxRome 2026-12-23): Base % and Rate %
// are WHOLE numbers from the v41.00 table — the old (pre-v41) anchors
// x10, compensated by the new Base Damage formula ((4 x Attack) x
// Weapon / 100), so Z/X/V/B damage is unchanged within rounding.
// Base % sits near 40% of the Skill Lv 100 anchor. Ultis (D) are the
// one deliberate exception: their values are a burst budget — one full
// cast = 5 s of the class's ST (V) DPS — not a x10 carry-over.
// v41.04 (audit Item 1): D %s recalibrated to the LITERAL reading —
// delivered cast total = 5.0 x delivered ST (V) DPS at the Lv100/max-SP
// reference; Base ~40% of the new anchor (anchor = Base + 99 x Rate).
// v50.31 (xxRome, via skill-names chat): MT1 balance pass — X (Very Fast)
// damage x1.6, closest whole-number fit: Base 111 -> 178, Rate 2 -> 3
// (x1.604 at Skill Lv 1, x1.537 at the Skill Lv 100 anchor). Everything
// else about X unchanged.
// Lines/targets/range/delay/tick/cooldown/MP are per-stage values below
// (stage = stageAt(character level, slot)); they do NOT use the Rate
// formula. Combo skills: each step is its own child module under `steps`;
// a field unset on a step inherits from the parent skill module.
// delayFrac/tickFrac are delay/tick as a fraction of the cast's recovery
// (the absolute anchor values are in delay/tick); controllers read the
// spell() values derived from these, so animations track these numbers.
// solverLines/solverRange keep the pre-rework generic solver's lines and
// range for the two kits whose overrides consumed them (Pen Ah's arsenal
// tick spacing, Pinkypen's combo-step range) — value-identical to before.
// Stage 0 rows (where present) are the locked, pre-unlock spell() values.
// v41.04 (audit Item 3, Kujipen early game only): BASIC_EVOLUTIONS
// steps 2 -> 4 (tier I) and 3 -> 4 (tier II, keeping step counts
// non-decreasing across tiers) and tier-I range 180 -> 260, so his Lv1 basics are no longer a
// ~19x outlier on the Lv1 boss. His Lv100 Z anchor (base/rate) and every
// Lv10+ stage/evolution row are unchanged. (Z cadence is NOT read from
// the stage rows — it comes from progression's baseCastInterval, which
// is global and parity-locked, so no cadence lever was taken here.) The
// matching tier-I lunge damping lives in combat/kujipen-combo.js.
// v50.38 (xxRome, via Skills Edit chat): the EXTRA table is GONE —
// every table now lives on its owning skill's module (Z combo, X
// pursuit, V chaos set, B MT_AREA, D UL_AREA, C VOIDSTEP_TIERS).
export const CLASS_ID=2;
export const CLASS_NAME="Kujipen";
export const SKILLS={
 "0": {
  "key": "X",
  "slot": 0,
  "name": "Very Fast",
  "type": "MT1",
  "unlock": 10,
  "base": 178,
  "rate": 3,
  "mp": 7,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 2,
    "targets": 3,
    "range": 270,
    "baseInterval": 0.48,
    "recovery": 0.48,
    "delay": 0.057,
    "tick": 0.3942,
    "delayFrac": 0.11875,
    "tickFrac": 0.82125,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 2,
    "solverRange": 270,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.82125,
    "solverTargets": 3,
    "solverCooldown": 0
   },
   {
    "stage": 1,
    "level": 10,
    "lines": 2,
    "targets": 4,
    "range": 255,
    "baseInterval": 0.45,
    "recovery": 0.432692,
    "delay": 0.069231,
    "tick": 0.315865,
    "delayFrac": 0.16,
    "tickFrac": 0.73,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 2,
    "solverRange": 270,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.82125,
    "solverTargets": 3,
    "solverCooldown": 0
   },
   {
    "stage": 2,
    "level": 20,
    "lines": 3,
    "targets": 5,
    "range": 310,
    "baseInterval": 0.48,
    "recovery": 0.461538,
    "delay": 0.073846,
    "tick": 0.168462,
    "delayFrac": 0.16,
    "tickFrac": 0.365,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 3,
    "solverRange": 318,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.410625,
    "solverTargets": 3,
    "solverCooldown": 0
   },
   {
    "stage": 3,
    "level": 50,
    "lines": 4,
    "targets": 6,
    "range": 365,
    "baseInterval": 0.51,
    "recovery": 0.490385,
    "delay": 0.078462,
    "tick": 0.119327,
    "delayFrac": 0.16,
    "tickFrac": 0.243333,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 5,
    "solverRange": 462,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.205312,
    "solverTargets": 4,
    "solverCooldown": 0
   },
   {
    "stage": 4,
    "level": 80,
    "lines": 6,
    "targets": 8,
    "range": 430,
    "baseInterval": 0.54,
    "recovery": 0.490909,
    "delay": 0.078545,
    "tick": 0.071673,
    "delayFrac": 0.16,
    "tickFrac": 0.146,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 7,
    "solverRange": 510,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.136875,
    "solverTargets": 6,
    "solverCooldown": 0
   },
   {
    "stage": 5,
    "level": 100,
    "lines": 9,
    "targets": 10,
    "range": 505,
    "baseInterval": 0.57,
    "recovery": 0.518182,
    "delay": 0.082909,
    "tick": 0.047284,
    "delayFrac": 0.16,
    "tickFrac": 0.09125,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 8,
    "solverRange": 558,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.117321,
    "solverTargets": 6,
    "solverCooldown": 0
   },
   {
    "stage": 6,
    "level": 150,
    "lines": 12,
    "targets": 12,
    "range": 580,
    "baseInterval": 0.6,
    "recovery": 0.545455,
    "delay": 0.087273,
    "tick": 0.036198,
    "delayFrac": 0.16,
    "tickFrac": 0.066364,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 12,
    "solverRange": 606,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.074659,
    "solverTargets": 8,
    "solverCooldown": 0
   }
  ],
  "special": {
   "pace": 0.8
  }
 ,
  "PURSUIT_TIERS": [
   {
    "level": 10,
    "lines": 2,
    "targets": 4,
    "range": 255,
    "height": 82,
    "duration": 0.45,
    "color": "#a6b6c5",
    "light": "#fffdf3"
   },
   {
    "level": 20,
    "lines": 3,
    "targets": 5,
    "range": 310,
    "height": 96,
    "duration": 0.48,
    "color": "#9cabbc",
    "light": "#f7fbff"
   },
   {
    "level": 50,
    "lines": 4,
    "targets": 6,
    "range": 365,
    "height": 115,
    "duration": 0.51,
    "color": "#594477",
    "light": "#e3d9f3"
   },
   {
    "level": 80,
    "lines": 6,
    "targets": 8,
    "range": 430,
    "height": 145,
    "duration": 0.54,
    "color": "#a475ef",
    "light": "#f3e4ff"
   },
   {
    "level": 100,
    "lines": 9,
    "targets": 10,
    "range": 505,
    "height": 190,
    "duration": 0.57,
    "color": "#9176ff",
    "light": "#e1eaff"
   },
   {
    "level": 150,
    "lines": 12,
    "targets": 12,
    "range": 580,
    "height": 235,
    "duration": 0.6,
    "color": "#c393ff",
    "light": "#fff3e5"
   }
  ]
 },
 "1": {
  "key": "V",
  "slot": 1,
  "name": "ByeBye Void",
  "type": "ST",
  "unlock": 20,
  "base": 108,
  "rate": 1,
  "mp": 14,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 4,
    "targets": 1,
    "range": 355,
    "baseInterval": 0.552,
    "recovery": 0.552,
    "delay": 0.06555,
    "tick": 0.15111,
    "delayFrac": 0.11875,
    "tickFrac": 0.27375,
    "cooldown": 0,
    "mp": 9,
    "solverLines": 4,
    "solverRange": 355,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.27375,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 1,
    "level": 20,
    "lines": 2,
    "targets": 1,
    "range": 264,
    "baseInterval": 0.201923,
    "recovery": 0.201923,
    "delay": 0.022,
    "tick": 0.026923,
    "delayFrac": 0.108952,
    "tickFrac": 0.133333,
    "cooldown": 0,
    "mp": 14,
    "solverLines": 4,
    "solverRange": 355,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.27375,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 2,
    "level": 50,
    "lines": 3,
    "targets": 1,
    "range": 298,
    "baseInterval": 0.201923,
    "recovery": 0.201923,
    "delay": 0.022,
    "tick": 0.026923,
    "delayFrac": 0.108952,
    "tickFrac": 0.133333,
    "cooldown": 0,
    "mp": 14,
    "solverLines": 7,
    "solverRange": 499,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.136875,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 3,
    "level": 80,
    "lines": 4,
    "targets": 1,
    "range": 336,
    "baseInterval": 0.190909,
    "recovery": 0.190909,
    "delay": 0.022,
    "tick": 0.025455,
    "delayFrac": 0.115238,
    "tickFrac": 0.133333,
    "cooldown": 0,
    "mp": 14,
    "solverLines": 10,
    "solverRange": 547,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.09125,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 4,
    "level": 100,
    "lines": 5,
    "targets": 1,
    "range": 378,
    "baseInterval": 0.190909,
    "recovery": 0.190909,
    "delay": 0.022,
    "tick": 0.025455,
    "delayFrac": 0.115238,
    "tickFrac": 0.133333,
    "cooldown": 0,
    "mp": 14,
    "solverLines": 12,
    "solverRange": 595,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.074659,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 5,
    "level": 150,
    "lines": 6,
    "targets": 1,
    "range": 418,
    "baseInterval": 0.190909,
    "recovery": 0.190909,
    "delay": 0.022,
    "tick": 0.025455,
    "delayFrac": 0.115238,
    "tickFrac": 0.133333,
    "cooldown": 0,
    "mp": 14,
    "solverLines": 12,
    "solverRange": 643,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.074659,
    "solverTargets": 1,
    "solverCooldown": 0
   }
  ],
  "steps": [
   {
    "step": 1,
    "base": 126.19322,
    "rate": 1.16846,
    "percentAtMaxSkillLv": 301.46222,
    "lines": 6,
    "targets": 1,
    "range": 418,
    "delay": 0.022,
    "tick": 0.025455,
    "recovery": 0.190909,
    "baseDelay": 0.190909
   },
   {
    "step": 2,
    "base": 96.29658,
    "rate": 0.89163,
    "percentAtMaxSkillLv": 230.04108,
    "lines": 8,
    "targets": 1,
    "range": 418,
    "delay": 0.022,
    "tick": 0.021818,
    "recovery": 0.227273,
    "baseDelay": 0.227273
   },
   {
    "step": 3,
    "base": 77.03716,
    "rate": 0.71331,
    "percentAtMaxSkillLv": 184.03366,
    "lines": 10,
    "targets": 1,
    "range": 418,
    "delay": 0.022,
    "tick": 0.019091,
    "recovery": 0.272727,
    "baseDelay": 0.272727
   },
   {
    "step": 4,
    "base": 64.19731,
    "rate": 0.59442,
    "percentAtMaxSkillLv": 153.36031,
    "lines": 12,
    "targets": 1,
    "range": 418,
    "delay": 0.022,
    "tick": 0.017273,
    "recovery": 0.345455,
    "baseDelay": 0.345455
   }
  ],
  "special": {
   "final": 2
  }
 ,
  "CHAOS_TIERS": [
   {
    "level": 20,
    "lines": [
     2,
     3,
     4,
     5
    ],
    "range": 264,
    "height": 110,
    "accent": "#8a96ad",
    "edge": "#53647e",
    "hot": "#c6d1e2",
    "void": "#1b1f28"
   },
   {
    "level": 50,
    "lines": [
     3,
     4,
     5,
     6
    ],
    "range": 298,
    "height": 118,
    "accent": "#8151bd",
    "edge": "#493477",
    "hot": "#b895df",
    "void": "#1f1730"
   },
   {
    "level": 80,
    "lines": [
     4,
     5,
     6,
     8
    ],
    "range": 336,
    "height": 130,
    "accent": "#6960bb",
    "edge": "#423385",
    "hot": "#a5a0e5",
    "void": "#111627"
   },
   {
    "level": 100,
    "lines": [
     5,
     6,
     8,
     10
    ],
    "range": 378,
    "height": 144,
    "accent": "#994cbb",
    "edge": "#53338d",
    "hot": "#c2a0eb",
    "void": "#170f23"
   },
   {
    "level": 150,
    "lines": [
     6,
     8,
     10,
     12
    ],
    "range": 418,
    "height": 158,
    "accent": "#a045b2",
    "edge": "#4f439c",
    "hot": "#b8a4ee",
    "void": "#120b1c"
   }
  ],
  "LOCKS": [
   0.21,
   0.25,
   0.3,
   0.38
  ],
  "POWER": [
   0.78,
   1,
   1.24,
   1.75
  ],
  "SPACING": [
   0.028,
   0.024,
   0.021,
   0.019
  ],
  "VISUAL_LIFE": [
   0.46,
   0.52,
   0.62,
   0.8
  ]
 },
 "2": {
  "key": "B",
  "slot": 2,
  "name": "Hehe Big Bang",
  "type": "MT2",
  "unlock": 20,
  "base": 511,
  "rate": 8,
  "mp": 14,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 3,
    "targets": 5,
    "range": 330,
    "baseInterval": 0.408,
    "recovery": 0.408,
    "delay": 0.0561,
    "tick": 0.16371,
    "delayFrac": 0.1375,
    "tickFrac": 0.40125,
    "cooldown": 5,
    "mp": 14,
    "solverLines": 3,
    "solverRange": 330,
    "rawDelayFrac": 0.1375,
    "rawTickFrac": 0.40125,
    "solverTargets": 5,
    "solverCooldown": 5
   },
   {
    "stage": 1,
    "level": 20,
    "lines": 3,
    "targets": 5,
    "range": 494,
    "baseInterval": 1.226116,
    "recovery": 1.226116,
    "delay": 0.11,
    "tick": 0.095,
    "delayFrac": 0.089714,
    "tickFrac": 0.07748,
    "cooldown": 1.5,
    "mp": 14,
    "solverLines": 3,
    "solverRange": 330,
    "rawDelayFrac": 0.1375,
    "rawTickFrac": 0.40125,
    "solverTargets": 5,
    "solverCooldown": 5
   },
   {
    "stage": 2,
    "level": 50,
    "lines": 5,
    "targets": 7,
    "range": 611,
    "baseInterval": 1.522237,
    "recovery": 1.522237,
    "delay": 0.11,
    "tick": 0.0475,
    "delayFrac": 0.072262,
    "tickFrac": 0.031204,
    "cooldown": 1.5,
    "mp": 14,
    "solverLines": 6,
    "solverRange": 474,
    "rawDelayFrac": 0.1375,
    "rawTickFrac": 0.1605,
    "solverTargets": 7,
    "solverCooldown": 5
   },
   {
    "stage": 3,
    "level": 80,
    "lines": 7,
    "targets": 9,
    "range": 728,
    "baseInterval": 1.649607,
    "recovery": 1.649607,
    "delay": 0.11,
    "tick": 0.248768,
    "delayFrac": 0.066683,
    "tickFrac": 0.150804,
    "cooldown": 1.5,
    "mp": 14,
    "solverLines": 8,
    "solverRange": 522,
    "rawDelayFrac": 0.1375,
    "rawTickFrac": 0.114643,
    "solverTargets": 8,
    "solverCooldown": 5
   },
   {
    "stage": 4,
    "level": 100,
    "lines": 9,
    "targets": 11,
    "range": 787,
    "baseInterval": 1.730087,
    "recovery": 1.730087,
    "delay": 0.11,
    "tick": 0.196636,
    "delayFrac": 0.063581,
    "tickFrac": 0.113657,
    "cooldown": 1.5,
    "mp": 14,
    "solverLines": 10,
    "solverRange": 570,
    "rawDelayFrac": 0.1375,
    "rawTickFrac": 0.089167,
    "solverTargets": 9,
    "solverCooldown": 5
   },
   {
    "stage": 5,
    "level": 150,
    "lines": 12,
    "targets": 12,
    "range": 845,
    "baseInterval": 1.656342,
    "recovery": 1.656342,
    "delay": 0.11,
    "tick": 0.136304,
    "delayFrac": 0.066411,
    "tickFrac": 0.082292,
    "cooldown": 1.5,
    "mp": 14,
    "solverLines": 12,
    "solverRange": 618,
    "rawDelayFrac": 0.1375,
    "rawTickFrac": 0.072955,
    "solverTargets": 12,
    "solverCooldown": 5
   }
  ],
  "special": {
   "blink": true
  }
 ,
  "MT_AREA": [
   [
    20,
    494,
    175,
    5,
    3,
    1.2141164595541343
   ],
   [
    50,
    611,
    216,
    7,
    5,
    1.5102367377468182
   ],
   [
    80,
    728,
    274,
    9,
    7,
    1.6376074408864953
   ],
   [
    100,
    787,
    315,
    11,
    9,
    1.7180867335485892
   ],
   [
    150,
    845,
    364,
    12,
    12,
    1.6443422254248437
   ]
  ]
 },
 "3": {
  "key": "A",
  "slot": 3,
  "name": "Kuji Double",
  "type": "Buff",
  "unlock": 20,
  "buff": {
   "stat": "echo",
   "base": 39,
   "step": 8
  },
  "mp": 15,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 1,
    "targets": 0,
    "range": 148,
    "baseInterval": 0.288,
    "recovery": 0.288,
    "delay": 0.0864,
    "delayFrac": 0.3,
    "tickFrac": 0,
    "cooldown": 24,
    "mp": 15,
    "value": 39,
    "duration": 12,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 1,
    "level": 20,
    "value": 39,
    "duration": 12,
    "cooldown": 24,
    "baseInterval": 0.288,
    "recovery": 0.276923,
    "delay": 0.083077,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 2,
    "level": 50,
    "value": 47,
    "duration": 14,
    "cooldown": 24,
    "baseInterval": 0.288,
    "recovery": 0.276923,
    "delay": 0.083077,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 3,
    "level": 80,
    "value": 55,
    "duration": 16,
    "cooldown": 24,
    "baseInterval": 0.288,
    "recovery": 0.261818,
    "delay": 0.078545,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 4,
    "level": 100,
    "value": 63,
    "duration": 16,
    "cooldown": 24,
    "baseInterval": 0.288,
    "recovery": 0.261818,
    "delay": 0.078545,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 5,
    "level": 150,
    "value": 71,
    "duration": 16,
    "cooldown": 24,
    "baseInterval": 0.288,
    "recovery": 0.261818,
    "delay": 0.078545,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   }
  ],
  "special": {
   "stat": "echo",
   "base": 26,
   "step": 8
  }
 },
 "4": {
  "key": "S",
  "slot": 4,
  "name": "Kuji Faster",
  "type": "Buff",
  "unlock": 30,
  "buff": {
   "stat": "speed",
   "base": 90,
   "step": 20
  },
  "mp": 18,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 1,
    "targets": 0,
    "range": 148,
    "baseInterval": 0.288,
    "recovery": 0.288,
    "delay": 0.0864,
    "delayFrac": 0.3,
    "tickFrac": 0,
    "cooldown": 28,
    "mp": 18,
    "value": 90,
    "duration": 12,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 1,
    "level": 30,
    "value": 90,
    "duration": 12,
    "cooldown": 28,
    "baseInterval": 0.288,
    "recovery": 0.276923,
    "delay": 0.083077,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 2,
    "level": 50,
    "value": 110,
    "duration": 14,
    "cooldown": 28,
    "baseInterval": 0.288,
    "recovery": 0.276923,
    "delay": 0.083077,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 3,
    "level": 80,
    "value": 130,
    "duration": 16,
    "cooldown": 28,
    "baseInterval": 0.288,
    "recovery": 0.261818,
    "delay": 0.078545,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 4,
    "level": 100,
    "value": 150,
    "duration": 16,
    "cooldown": 28,
    "baseInterval": 0.288,
    "recovery": 0.261818,
    "delay": 0.078545,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 5,
    "level": 150,
    "value": 170,
    "duration": 16,
    "cooldown": 28,
    "baseInterval": 0.288,
    "recovery": 0.261818,
    "delay": 0.078545,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   }
  ],
  "special": {
   "stat": "speed",
   "base": 90,
   "step": 20
  }
 },
 "5": {
  "key": "D",
  "slot": 5,
  "name": "Everything ByeBye",
  "type": "AOE",
  "unlock": 60,
  "base": 2523,
  "rate": 38,
  "mp": 32,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 8,
    "targets": 15,
    "range": 970,
    "baseInterval": 0.648,
    "recovery": 0.648,
    "delay": 0.2592,
    "tick": 0.049989,
    "delayFrac": 0.4,
    "tickFrac": 0.077144,
    "cooldown": 35,
    "mp": 32,
    "solverLines": 8,
    "solverRange": 970,
    "rawDelayFrac": 0.4,
    "rawTickFrac": 0.077143,
    "solverTargets": 15,
    "solverCooldown": 35
   },
   {
    "stage": 1,
    "level": 60,
    "lines": 8,
    "targets": 12,
    "range": 420,
    "baseInterval": 0.962,
    "recovery": 0.962,
    "delay": 0.26,
    "tick": 0.098571,
    "delayFrac": 0.27027,
    "tickFrac": 0.102465,
    "cooldown": 45,
    "mp": 32,
    "solverLines": 8,
    "solverRange": 970,
    "rawDelayFrac": 0.4,
    "rawTickFrac": 0.077143,
    "solverTargets": 15,
    "solverCooldown": 35
   },
   {
    "stage": 2,
    "level": 80,
    "lines": 9,
    "targets": 14,
    "range": 480,
    "baseInterval": 0.962,
    "recovery": 0.962,
    "delay": 0.26,
    "tick": 0.08625,
    "delayFrac": 0.27027,
    "tickFrac": 0.089657,
    "cooldown": 45,
    "mp": 32,
    "solverLines": 10,
    "solverRange": 1002,
    "rawDelayFrac": 0.4,
    "rawTickFrac": 0.06,
    "solverTargets": 16,
    "solverCooldown": 35
   },
   {
    "stage": 3,
    "level": 100,
    "lines": 10,
    "targets": 16,
    "range": 540,
    "baseInterval": 0.962,
    "recovery": 0.962,
    "delay": 0.26,
    "tick": 0.076667,
    "delayFrac": 0.27027,
    "tickFrac": 0.079695,
    "cooldown": 45,
    "mp": 32,
    "solverLines": 12,
    "solverRange": 1034,
    "rawDelayFrac": 0.4,
    "rawTickFrac": 0.049091,
    "solverTargets": 17,
    "solverCooldown": 35
   },
   {
    "stage": 4,
    "level": 150,
    "lines": 12,
    "targets": 20,
    "range": 660,
    "baseInterval": 0.962,
    "recovery": 0.962,
    "delay": 0.26,
    "tick": 0.062727,
    "delayFrac": 0.27027,
    "tickFrac": 0.065205,
    "cooldown": 45,
    "mp": 32,
    "solverLines": 12,
    "solverRange": 1066,
    "rawDelayFrac": 0.4,
    "rawTickFrac": 0.049091,
    "solverTargets": 20,
    "solverCooldown": 35
   }
  ],
  "special": {
   "final": 2
  }
 ,
  "UL_AREA": [
   [
    60,
    420,
    264,
    12,
    8,
    0.95
   ],
   [
    80,
    480,
    306,
    14,
    9,
    0.95
   ],
   [
    100,
    540,
    348,
    16,
    10,
    0.95
   ],
   [
    150,
    660,
    432,
    20,
    12,
    0.95
   ]
  ]
 },
 "6": {
  "key": "Z",
  "slot": 6,
  "name": "Swing Swing",
  "type": "Basic",
  "unlock": 1,
  "base": 38,
  "rate": 1,
  "mp": 0,
  "stages": [
   {
    "stage": 1,
    "level": 1,
    "lines": 1,
    "targets": 1,
    "range": 192,
    "baseInterval": 0.48,
    "recovery": 0.48,
    "delay": 0,
    "tick": 0,
    "delayFrac": 0,
    "tickFrac": 0,
    "cooldown": 0.48,
    "mp": 0,
    "solverLines": 1,
    "solverRange": 192,
    "rawDelayFrac": 0,
    "rawTickFrac": 0,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 2,
    "level": 10,
    "lines": 1,
    "targets": 1,
    "range": 204,
    "baseInterval": 0.48,
    "recovery": 0.461538,
    "delay": 0,
    "tick": 0,
    "delayFrac": 0,
    "tickFrac": 0,
    "cooldown": 0.461538,
    "mp": 0,
    "solverLines": 1,
    "solverRange": 204,
    "rawDelayFrac": 0,
    "rawTickFrac": 0,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 3,
    "level": 20,
    "lines": 2,
    "targets": 1,
    "range": 216,
    "baseInterval": 0.48,
    "recovery": 0.461538,
    "delay": 0,
    "tick": 0.433846,
    "delayFrac": 0,
    "tickFrac": 0.94,
    "cooldown": 0.461538,
    "mp": 0,
    "solverLines": 2,
    "solverRange": 216,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.94,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 4,
    "level": 50,
    "lines": 2,
    "targets": 1,
    "range": 252,
    "baseInterval": 0.48,
    "recovery": 0.461538,
    "delay": 0,
    "tick": 0.433846,
    "delayFrac": 0,
    "tickFrac": 0.94,
    "cooldown": 0.461538,
    "mp": 0,
    "solverLines": 2,
    "solverRange": 252,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.94,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 5,
    "level": 80,
    "lines": 3,
    "targets": 2,
    "range": 264,
    "baseInterval": 0.48,
    "recovery": 0.436364,
    "delay": 0,
    "tick": 0.205091,
    "delayFrac": 0,
    "tickFrac": 0.47,
    "cooldown": 0.436364,
    "mp": 0,
    "solverLines": 3,
    "solverRange": 264,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.47,
    "solverTargets": 2,
    "solverCooldown": 0
   },
   {
    "stage": 6,
    "level": 100,
    "lines": 4,
    "targets": 2,
    "range": 276,
    "baseInterval": 0.48,
    "recovery": 0.436364,
    "delay": 0,
    "tick": 0.136727,
    "delayFrac": 0,
    "tickFrac": 0.313333,
    "cooldown": 0.436364,
    "mp": 0,
    "solverLines": 4,
    "solverRange": 276,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.313333,
    "solverTargets": 2,
    "solverCooldown": 0
   },
   {
    "stage": 7,
    "level": 150,
    "lines": 5,
    "targets": 2,
    "range": 288,
    "baseInterval": 0.48,
    "recovery": 0.436364,
    "delay": 0,
    "tick": 0.102545,
    "delayFrac": 0,
    "tickFrac": 0.235,
    "cooldown": 0.436364,
    "mp": 0,
    "solverLines": 5,
    "solverRange": 288,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.235,
    "solverTargets": 2,
    "solverCooldown": 0
   }
  ],
  "steps": [
   {
    "step": 1,
    "base": 66.49997,
    "rate": 1.75,
    "percentAtMaxSkillLv": 328.99997,
    "lines": 1,
    "targets": 6,
    "range": 316.8,
    "delay": 0.080364,
    "recovery": 0.301364,
    "baseDelay": 0.325
   },
   {
    "step": 2,
    "base": 95.00006,
    "rate": 2.5,
    "percentAtMaxSkillLv": 470.00006,
    "lines": 2,
    "targets": 6,
    "range": 369.6,
    "delay": 0.125091,
    "recovery": 0.365909,
    "baseDelay": 0.395
   },
   {
    "step": 3,
    "base": 123.50003,
    "rate": 3.25,
    "percentAtMaxSkillLv": 611.00003,
    "lines": 4,
    "targets": 6,
    "range": 413.6,
    "delay": 0.164,
    "recovery": 0.457727,
    "baseDelay": 0.495
   },
   {
    "step": 4,
    "base": 152.00039,
    "rate": 4.00001,
    "percentAtMaxSkillLv": 752.00189,
    "lines": 5,
    "targets": 6,
    "range": 440,
    "delay": 0.205091,
    "recovery": 0.527273,
    "baseDelay": 0.57
   }
  ]
 ,
  "BASIC_COMBO_CONFIGS": {
   "1": {
    "duration": 260,
    "gap": 65,
    "reach": 0.72,
    "linePower": 0.35,
    "lines": 1,
    "impact": 0.34
   },
   "2": {
    "duration": 320,
    "gap": 75,
    "reach": 0.84,
    "linePower": 0.5,
    "lines": 2,
    "impact": 0.43
   },
   "3": {
    "duration": 410,
    "gap": 85,
    "reach": 0.94,
    "linePower": 0.65,
    "lines": 4,
    "impact": 0.44
   },
   "4": {
    "duration": 470,
    "gap": 100,
    "reach": 1,
    "linePower": 0.8,
    "lines": 5,
    "impact": 0.48
   }
  },
  "BASIC_EVOLUTIONS": [
   {
    "level": 1,
    "steps": 4,
    "targets": 2,
    "range": 260,
    "height": 82,
    "style": "Twin Fang"
   },
   {
    "level": 10,
    "steps": 4,
    "targets": 3,
    "range": 220,
    "height": 94,
    "style": "Crimson Fang"
   },
   {
    "level": 20,
    "steps": 4,
    "targets": 4,
    "range": 260,
    "height": 106,
    "style": "Phantom Fang"
   },
   {
    "level": 50,
    "steps": 4,
    "targets": 4,
    "range": 305,
    "height": 118,
    "style": "Shadow Echo"
   },
   {
    "level": 80,
    "steps": 4,
    "targets": 5,
    "range": 350,
    "height": 130,
    "style": "Abyssal Fang"
   },
   {
    "level": 100,
    "steps": 4,
    "targets": 5,
    "range": 395,
    "height": 144,
    "style": "Void Crescent"
   },
   {
    "level": 150,
    "steps": 4,
    "targets": 6,
    "range": 440,
    "height": 158,
    "style": "Eclipse Fang"
   }
  ]
 },
 "7": {
  "key": "C",
  "slot": 7,
  "name": "Voidstep",
  "type": "Mobility",
  "unlock": 10,
  "mp": 8,
  "stages": [
   {
    "stage": 1,
    "level": 1,
    "distance": 200,
    "secondDistance": 220,
    "cooldown": 0.5,
    "cost": 8,
    "damage": 0.236,
    "targets": 4,
    "baseInterval": 0,
    "ready": false
   },
   {
    "stage": 2,
    "level": 10,
    "distance": 200,
    "secondDistance": 220,
    "cooldown": 0.5,
    "cost": 8,
    "damage": 0.236,
    "targets": 4,
    "baseInterval": 0,
    "ready": true
   },
   {
    "stage": 3,
    "level": 20,
    "distance": 212,
    "secondDistance": 233,
    "cooldown": 0.5,
    "cost": 8,
    "damage": 0.267,
    "targets": 5,
    "baseInterval": 0,
    "ready": true
   },
   {
    "stage": 4,
    "level": 50,
    "distance": 248,
    "secondDistance": 272,
    "cooldown": 0.5,
    "cost": 8,
    "damage": 0.314,
    "targets": 6,
    "baseInterval": 0,
    "ready": true
   },
   {
    "stage": 5,
    "level": 80,
    "distance": 284,
    "secondDistance": 312,
    "cooldown": 0.5,
    "cost": 8,
    "damage": 0.353,
    "targets": 7,
    "baseInterval": 0,
    "ready": true
   },
   {
    "stage": 6,
    "level": 100,
    "distance": 300,
    "secondDistance": 330,
    "cooldown": 0.5,
    "cost": 8,
    "damage": 0.393,
    "targets": 8,
    "baseInterval": 0,
    "ready": true
   },
   {
    "stage": 7,
    "level": 150,
    "distance": 330,
    "secondDistance": 363,
    "cooldown": 0.5,
    "cost": 8,
    "damage": 0.435,
    "targets": 9,
    "baseInterval": 0,
    "ready": true
   }
  ]
 ,
  "VOIDSTEP_TIERS": [
   [
    10,
    200,
    220
   ],
   [
    20,
    212,
    233
   ],
   [
    50,
    248,
    272
   ],
   [
    80,
    284,
    312
   ],
   [
    100,
    300,
    330
   ],
   [
    150,
    330,
    363
   ]
  ]
 }
};
