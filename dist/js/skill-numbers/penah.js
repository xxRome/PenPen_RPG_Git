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
// Lines/targets/range/delay/tick/cooldown/MP are per-stage values below
// (stage = stageAt(character level, slot)); they do NOT use the Rate
// formula. Combo skills: each step is its own child module under `steps`;
// a field unset on a step inherits from the parent skill module.
// delayFrac/tickFrac are delay/tick as a fraction of the cast's recovery
// (the absolute anchor values are in delay/tick); controllers read the
// spell() values derived from these, so animations track these numbers.
// rawLines/rawRange keep the pre-rework generic solver's lines and
// range for the two kits whose overrides consumed them (Pen Ah's arsenal
// tick spacing, Pinkypen's combo-step range) — value-identical to before.
// v52.02: the stage-row raw profile fields were renamed solver* -> raw*
// (they are live raw-spell inputs, not debris); X carries CHAIN — the
// stage-1/stage-2 lockout, laser, first-fire, span and heli-duration
// timings the controller used to hard-code.
// Stage 0 rows (where present) are the locked, pre-unlock spell() values.
// v50.38 (xxRome, via Skills Edit chat): the EXTRA table is GONE —
// DIRECT_STATS/DIRECT_AIM_PROFILES live on the Z module, X carries its
// DIRECT_STATS slice + DIRECT_AIM_PROFILE row, ROCKET_HOP sits on C.
// v50.43 (xxRome, via Skills Edit chat): V carries its V_AIM_PROFILE
// [range, far-height factor] — Pew Banana's eligibility is a trapezium
// (near = body height at Pen Ah, widening to x3 at 1050), appended to
// DIRECT_AIM_PROFILES as row 5 by progression/penah.js.
// v58.03 (xxRome, via Bug Fixes 1): V_AIM_PROFILE is now a PER-TIER
// table of [range, near full width, far full width] rows indexed by
// tierOf(level)-1 — the length stays 1050 at every tier (xxRome chose
// this over adopting Ah Nine's full ladder), while the widths are Ah
// Nine's V ladder: I-III 330->578, IV 348->609, V 365->639,
// VI 383->670, VII 400->700.
// v52.03: B/D rawCooldown converged to the standard 4s / 40s (were
// 5.5 / 44) — rawCooldown is a timing field (the native profile's
// cooldown); no damage field moved.
export const CLASS_ID=1;
export const CLASS_NAME="Pen Ah";
// v52.02: Pen Ah's explicit spell-layer cast clocks [X,V,B,A,S,D,Z]
// (null = hero rate x CAST_FACTORS), moved here from progression.js so
// every timing constant lives in the numbers files.
export const RANGED_CLOCKS=Object.freeze([.60,.80,1,null,null,1.50,.45]); // v52.03: converged to the timing standard [X,V,B,A,S,D,Z]
// v52.07 (xxRome, via Skills Edit chat): full rebalance to the fitted
// targets in rebalance-targets-v52 — rate = 0.5% of base per SP
// (fractional, stored to 2dp, no floor); per-tier fitted values sit
// on stage-row base/rate overrides where the spell layer weights
// lines; timings, line counts and delivery unchanged.
export const SKILLS={
 "8": {
  "key": "F",
  "slot": 8,
  "name": "Pew Pew Ouch",
  "type": "AOE",
  "unlock": 400,
  "base": 300,
  "rate": 1.5,
  "mp": 32,
  "cooldown": 60,
  "stages": [
   {"stage": 1, "level": 400, "lines": 5, "rangeH": 500, "rangeV": 350, "range": 500, "cooldown": 60, "baseInterval": 1},
   {"stage": 2, "level": 440, "lines": 6, "rangeH": 550, "rangeV": 350, "range": 550, "cooldown": 60, "baseInterval": 1},
   {"stage": 3, "level": 480, "lines": 7, "rangeH": 600, "rangeV": 350, "range": 600, "cooldown": 60, "baseInterval": 1},
   {"stage": 4, "level": 520, "lines": 8, "rangeH": 650, "rangeV": 350, "range": 650, "cooldown": 60, "baseInterval": 1},
   {"stage": 5, "level": 560, "lines": 9, "rangeH": 700, "rangeV": 350, "range": 700, "cooldown": 60, "baseInterval": 1}
  ]
 },
 "0": {
  "key": "X",
  "slot": 0,
  "name": "Pew Heli",
  "type": "MT1",
  "unlock": 10,
  "base": 144,
  "rate": 0.72,
  "mp": 7,
  "stages": [
   {
    "stage": 0,
    "base": 363,
    "rate": 1.82,
    "level": 1,
    "lines": 6,
    "targets": 1,
    "range": 618.95,
    "baseInterval": 0.6,
    "recovery": 0.6,
    "delay": 0.2,
    "tick": 0.7104,
    "delayFrac": 0.333333,
    "tickFrac": 1.184,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 2,
    "rawRange": 455,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.74,
    "rawTargets": 3,
    "rawCooldown": 0
   },
   {
    "stage": 1,
    "base": 361,
    "rate": 1.81,
    "level": 10,
    "lines": 7,
    "targets": 2,
    "range": 618.95,
    "baseInterval": 0.6,
    "recovery": 0.576923,
    "delay": 0.2,
    "tick": 0.683077,
    "delayFrac": 0.346667,
    "tickFrac": 1.184,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 2,
    "rawRange": 455,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.74,
    "rawTargets": 3,
    "rawCooldown": 0
   },
   {
    "stage": 2,
    "base": 361,
    "rate": 1.81,
    "level": 20,
    "lines": 7,
    "targets": 2,
    "range": 618.95,
    "baseInterval": 0.6,
    "recovery": 0.576923,
    "delay": 0.2,
    "tick": 0.683077,
    "delayFrac": 0.346667,
    "tickFrac": 1.184,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 2,
    "rawRange": 503,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.74,
    "rawTargets": 4,
    "rawCooldown": 0
   },
   {
    "stage": 3,
    "base": 240,
    "rate": 1.2,
    "level": 50,
    "lines": 8,
    "targets": 2,
    "range": 618.95,
    "baseInterval": 0.6,
    "recovery": 0.576923,
    "delay": 0.2,
    "tick": 0.341538,
    "delayFrac": 0.346667,
    "tickFrac": 0.591999,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 3,
    "rawRange": 647,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.37,
    "rawTargets": 6,
    "rawCooldown": 0
   },
   {
    "stage": 4,
    "base": 180,
    "rate": 0.9,
    "level": 80,
    "lines": 8,
    "targets": 2,
    "range": 618.95,
    "baseInterval": 0.6,
    "recovery": 0.545455,
    "delay": 0.2,
    "tick": 0.215273,
    "delayFrac": 0.366666,
    "tickFrac": 0.394667,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 4,
    "rawRange": 695,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.246667,
    "rawTargets": 9,
    "rawCooldown": 0
   },
   {
    "stage": 5,
    "base": 180,
    "rate": 0.9,
    "level": 100,
    "lines": 9,
    "targets": 3,
    "range": 618.95,
    "baseInterval": 0.6,
    "recovery": 0.545455,
    "delay": 0.2,
    "tick": 0.215273,
    "delayFrac": 0.366666,
    "tickFrac": 0.394667,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 4,
    "rawRange": 743,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.246667,
    "rawTargets": 10,
    "rawCooldown": 0
   },
   {
    "stage": 6,
    "base": 144,
    "rate": 0.72,
    "level": 150,
    "lines": 12,
    "targets": 3,
    "range": 618.95,
    "baseInterval": 0.6,
    "recovery": 0.545455,
    "delay": 0.2,
    "tick": 0.161455,
    "delayFrac": 0.366666,
    "tickFrac": 0.296001,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 5,
    "rawRange": 791,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.185,
    "rawTargets": 14,
    "rawCooldown": 0
   }
  ],
  "steps": [
   {
    "step": 1,
    "base": 273.75026,
    "rate": 4.58334,
    "percentAtMaxSkillLv": 961.25126,
    "lines": 12,
    "targets": 3,
    "range": 618.947368,
    "delay": 0.174545,
    "tick": 0.161455,
    "recovery": 0.4,
    "baseDelay": 0.4,
    "baseInterval": 0.4,
    "cooldown": 0
   },
   {
    "step": 2,
    "base": 117.32104,
    "rate": 1.96428,
    "percentAtMaxSkillLv": 411.96304,
    "lines": 28,
    "targets": 4,
    "range": 1105.263158,
    "delay": 0.174545,
    "tick": 0.161455,
    "recovery": 2.2,
    "baseDelay": 2.2,
    "baseInterval": 2.2,
    "cooldown": 0
   }
  ]
 ,
  "DIRECT_STATS": {
   "0": [
    {
     "projectileCount": 6,
     "penetration": 1
    },
    {
     "projectileCount": 7,
     "penetration": 2
    },
    {
     "projectileCount": 8,
     "penetration": 2
    },
    {
     "projectileCount": 9,
     "penetration": 3
    },
    {
     "projectileCount": 12,
     "penetration": 3
    }
   ],
   "1": [
    {
     "projectileCount": 8,
     "penetration": 2
    },
    {
     "projectileCount": 10,
     "penetration": 2
    },
    {
     "projectileCount": 12,
     "penetration": 3
    },
    {
     "projectileCount": 14,
     "penetration": 3
    },
    {
     "projectileCount": 18,
     "penetration": 4
    }
   ]
  },
  "DIRECT_AIM_PROFILE": [
   588,
   2.2
  ],
  "CHAIN": {
   "stage1Lockout": 0.5,
   "stage2Lockout": 0.375,
   "stage2Laser": 0.375,
   "stage2FirstFire": 0.375,
   "stage2Span": 0.75,
   "stage2HeliDuration": 1.4
  }
 },
 "1": {
  "key": "V",
  "slot": 1,
  "name": "Pew Banana",
  "type": "ST",
  "unlock": 20,
  "base": 195,
  "rate": 0.98,
  "mp": 9,
  "stages": [
   {
    "stage": 0,
    "base": 292,
    "rate": 1.46,
    "level": 1,
    "lines": 2,
    "targets": 1,
    "range": 1050,
    "baseInterval": 0.8,
    "recovery": 0.8,
    "delay": 0.25,
    "tick": 0.21712,
    "delayFrac": 0.3125,
    "tickFrac": 0.2714,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 4,
    "rawRange": 705,
    "rawDelayFrac": 0.35,
    "rawTickFrac": 0.196667,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 1,
    "base": 292,
    "rate": 1.46,
    "level": 20,
    "lines": 2,
    "targets": 1,
    "range": 1050,
    "baseInterval": 0.8,
    "recovery": 0.769231,
    "delay": 0.25,
    "tick": 0.208769,
    "delayFrac": 0.325,
    "tickFrac": 0.2714,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 4,
    "rawRange": 705,
    "rawDelayFrac": 0.35,
    "rawTickFrac": 0.196667,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 2,
    "base": 292,
    "rate": 1.46,
    "level": 50,
    "lines": 4,
    "targets": 1,
    "range": 1050,
    "baseInterval": 0.8,
    "recovery": 0.769231,
    "delay": 0.25,
    "tick": 0.208769,
    "delayFrac": 0.325,
    "tickFrac": 0.2714,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 4,
    "rawRange": 849,
    "rawDelayFrac": 0.35,
    "rawTickFrac": 0.196667,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 3,
    "base": 234,
    "rate": 1.17,
    "level": 80,
    "lines": 5,
    "targets": 1,
    "range": 1050,
    "baseInterval": 0.8,
    "recovery": 0.727273,
    "delay": 0.25,
    "tick": 0.148036,
    "delayFrac": 0.34375,
    "tickFrac": 0.203549,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 5,
    "rawRange": 897,
    "rawDelayFrac": 0.35,
    "rawTickFrac": 0.1475,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 4,
    "base": 234,
    "rate": 1.17,
    "level": 100,
    "lines": 6,
    "targets": 1,
    "range": 1050,
    "baseInterval": 0.8,
    "recovery": 0.727273,
    "delay": 0.25,
    "tick": 0.148036,
    "delayFrac": 0.34375,
    "tickFrac": 0.203549,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 5,
    "rawRange": 945,
    "rawDelayFrac": 0.35,
    "rawTickFrac": 0.1475,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 5,
    "base": 195,
    "rate": 0.98,
    "level": 150,
    "lines": 7,
    "targets": 1,
    "range": 1050,
    "baseInterval": 0.8,
    "recovery": 0.727273,
    "delay": 0.25,
    "tick": 0.118429,
    "delayFrac": 0.34375,
    "tickFrac": 0.16284,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 6,
    "rawRange": 993,
    "rawDelayFrac": 0.35,
    "rawTickFrac": 0.118,
    "rawTargets": 1,
    "rawCooldown": 0
   }
  ],
  "special": {
   "channel": true
  },
  "V_AIM_PROFILE": [
   [
    1050,
    330,
    578
   ],
   [
    1050,
    330,
    578
   ],
   [
    1050,
    330,
    578
   ],
   [
    1050,
    348,
    609
   ],
   [
    1050,
    365,
    639
   ],
   [
    1050,
    383,
    670
   ],
   [
    1050,
    400,
    700
   ]
  ]
 },
 "2": {
  "key": "B",
  "slot": 2,
  "name": "Hehe BoomBoom",
  "type": "MT2",
  "unlock": 20,
  "base": 200,
  "rate": 1,
  "mp": 14,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 5,
    "targets": 5,
    "range": 450,
    "baseInterval": 1,
    "recovery": 1,
    "delay": 0.35,
    "tick": 0.1441,
    "delayFrac": 0.35,
    "tickFrac": 0.1441,
    "cooldown": 8,
    "mp": 14,
    "rawLines": 5,
    "rawRange": 450,
    "rawDelayFrac": 0.6125,
    "rawTickFrac": 0.16375,
    "rawTargets": 5,
    "rawCooldown": 8
   },
   {
    "stage": 1,
    "level": 20,
    "lines": 5,
    "targets": 5,
    "range": 450,
    "baseInterval": 1,
    "recovery": 0.961538,
    "delay": 0.35,
    "tick": 0.138558,
    "delayFrac": 0.364,
    "tickFrac": 0.1441,
    "cooldown": 8,
    "mp": 14,
    "rawLines": 5,
    "rawRange": 450,
    "rawDelayFrac": 0.6125,
    "rawTickFrac": 0.16375,
    "rawTargets": 5,
    "rawCooldown": 8
   },
   {
    "stage": 2,
    "level": 50,
    "lines": 6,
    "targets": 7,
    "range": 520,
    "baseInterval": 1,
    "recovery": 0.961538,
    "delay": 0.35,
    "tick": 0.092372,
    "delayFrac": 0.364,
    "tickFrac": 0.096067,
    "cooldown": 8,
    "mp": 14,
    "rawLines": 6,
    "rawRange": 520,
    "rawDelayFrac": 0.6125,
    "rawTickFrac": 0.109167,
    "rawTargets": 7,
    "rawCooldown": 8
   },
   {
    "stage": 3,
    "level": 80,
    "lines": 7,
    "targets": 9,
    "range": 590,
    "baseInterval": 1,
    "recovery": 0.909091,
    "delay": 0.35,
    "tick": 0.087333,
    "delayFrac": 0.385,
    "tickFrac": 0.096066,
    "cooldown": 8,
    "mp": 14,
    "rawLines": 7,
    "rawRange": 590,
    "rawDelayFrac": 0.6125,
    "rawTickFrac": 0.109167,
    "rawTargets": 9,
    "rawCooldown": 8
   },
   {
    "stage": 4,
    "level": 100,
    "lines": 8,
    "targets": 11,
    "range": 660,
    "baseInterval": 1,
    "recovery": 0.909091,
    "delay": 0.35,
    "tick": 0.0655,
    "delayFrac": 0.385,
    "tickFrac": 0.07205,
    "cooldown": 8,
    "mp": 14,
    "rawLines": 8,
    "rawRange": 660,
    "rawDelayFrac": 0.6125,
    "rawTickFrac": 0.081875,
    "rawTargets": 11,
    "rawCooldown": 8
   },
   {
    "stage": 5,
    "level": 150,
    "lines": 9,
    "targets": 13,
    "range": 730,
    "baseInterval": 1,
    "recovery": 0.909091,
    "delay": 0.35,
    "tick": 0.0524,
    "delayFrac": 0.385,
    "tickFrac": 0.05764,
    "cooldown": 8,
    "mp": 14,
    "rawLines": 9,
    "rawRange": 730,
    "rawDelayFrac": 0.6125,
    "rawTickFrac": 0.0655,
    "rawTargets": 13,
    "rawCooldown": 8
   }
  ]
 },
 "3": {
  "key": "A",
  "slot": 3,
  "name": "Ah Pen Help",
  "type": "Buff",
  "unlock": 20,
  "buff": {
   "stat": "guard",
   "base": 40,
   "step": 8
  },
  "mp": 18,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 1,
    "targets": 0,
    "range": 148,
    "baseInterval": 0.4,
    "recovery": 0.4,
    "delay": 0.1,
    "delayFrac": 0.25,
    "tickFrac": 0,
    "cooldown": 30,
    "mp": 18,
    "value": 40,
    "duration": 20,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 1,
    "level": 20,
    "value": 40,
    "duration": 20,
    "cooldown": 30,
    "baseInterval": 0.4,
    "recovery": 0.384615,
    "delay": 0.1,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 2,
    "level": 50,
    "value": 48,
    "duration": 23,
    "cooldown": 30,
    "baseInterval": 0.4,
    "recovery": 0.384615,
    "delay": 0.1,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 3,
    "level": 80,
    "value": 56,
    "duration": 25,
    "cooldown": 30,
    "baseInterval": 0.4,
    "recovery": 0.363636,
    "delay": 0.1,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 4,
    "level": 100,
    "value": 56,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.4,
    "recovery": 0.363636,
    "delay": 0.1,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 5,
    "level": 150,
    "value": 56,
    "duration": 40,
    "cooldown": 30,
    "baseInterval": 0.4,
    "recovery": 0.363636,
    "delay": 0.1,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   }
  ],
  "special": {
   "stat": "guard",
   "base": 40,
   "step": 8
  }
 },
 "4": {
  "key": "S",
  "slot": 4,
  "name": "Hehe Boxes",
  "type": "Buff",
  "unlock": 30,
  "buff": {
   "stat": "regen",
   "base": 3,
   "step": 1
  },
  "mp": 15,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 1,
    "targets": 0,
    "range": 148,
    "baseInterval": 0.4,
    "recovery": 0.4,
    "delay": 0.1,
    "delayFrac": 0.25,
    "tickFrac": 0,
    "cooldown": 30,
    "mp": 15,
    "value": 3,
    "duration": 25,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 1,
    "level": 30,
    "value": 3,
    "duration": 25,
    "cooldown": 30,
    "baseInterval": 0.4,
    "recovery": 0.384615,
    "delay": 0.1,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 2,
    "level": 50,
    "value": 4,
    "duration": 28,
    "cooldown": 30,
    "baseInterval": 0.4,
    "recovery": 0.384615,
    "delay": 0.1,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 3,
    "level": 80,
    "value": 5,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.4,
    "recovery": 0.363636,
    "delay": 0.1,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 4,
    "level": 100,
    "value": 5,
    "duration": 35,
    "cooldown": 30,
    "baseInterval": 0.4,
    "recovery": 0.363636,
    "delay": 0.1,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 5,
    "level": 150,
    "value": 5,
    "duration": 45,
    "cooldown": 30,
    "baseInterval": 0.4,
    "recovery": 0.363636,
    "delay": 0.1,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   }
  ],
  "special": {
   "stat": "regen",
   "base": 3,
   "step": 1
  }
 },
 "5": {
  "key": "D",
  "slot": 5,
  "name": "Boom Everything",
  "type": "AOE",
  "unlock": 60,
  "base": 400,
  "rate": 2,
  "mp": 32,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 6,
    "targets": 8,
    "range": 1150,
    "baseInterval": 4.6,
    "recovery": 4.6,
    "delay": 0.5,
    "tick": 0.040857,
    "delayFrac": 0.108696,
    "tickFrac": 0.008882,
    "cooldown": 40,
    "mp": 32,
    "rawLines": 6,
    "rawRange": 970,
    "rawDelayFrac": 0.72,
    "rawTickFrac": 0.031429,
    "rawTargets": 8,
    "rawCooldown": 40
   },
   {
    "stage": 1,
    "level": 60,
    "lines": 6,
    "targets": 8,
    "range": 1150,
    "baseInterval": 4.6,
    "recovery": 4.181818,
    "delay": 0.5,
    "tick": 0.037143,
    "delayFrac": 0.119565,
    "tickFrac": 0.008882,
    "cooldown": 40,
    "mp": 32,
    "rawLines": 6,
    "rawRange": 970,
    "rawDelayFrac": 0.72,
    "rawTickFrac": 0.031429,
    "rawTargets": 8,
    "rawCooldown": 40
   },
   {
    "stage": 2,
    "level": 80,
    "lines": 8,
    "targets": 12,
    "range": 1150,
    "baseInterval": 4.6,
    "recovery": 4.181818,
    "delay": 0.5,
    "tick": 0.037143,
    "delayFrac": 0.119565,
    "tickFrac": 0.008882,
    "cooldown": 40,
    "mp": 32,
    "rawLines": 8,
    "rawRange": 1002,
    "rawDelayFrac": 0.72,
    "rawTickFrac": 0.031429,
    "rawTargets": 12,
    "rawCooldown": 40
   },
   {
    "stage": 3,
    "level": 100,
    "lines": 10,
    "targets": 16,
    "range": 1150,
    "baseInterval": 4.6,
    "recovery": 4.181818,
    "delay": 0.5,
    "tick": 0.037143,
    "delayFrac": 0.119565,
    "tickFrac": 0.008882,
    "cooldown": 40,
    "mp": 32,
    "rawLines": 10,
    "rawRange": 1034,
    "rawDelayFrac": 0.72,
    "rawTickFrac": 0.031429,
    "rawTargets": 16,
    "rawCooldown": 40
   },
   {
    "stage": 4,
    "level": 150,
    "lines": 12,
    "targets": 20,
    "range": 1150,
    "baseInterval": 4.6,
    "recovery": 4.181818,
    "delay": 0.5,
    "tick": 0.0325,
    "delayFrac": 0.119565,
    "tickFrac": 0.007772,
    "cooldown": 40,
    "mp": 32,
    "rawLines": 12,
    "rawRange": 1066,
    "rawDelayFrac": 0.72,
    "rawTickFrac": 0.0275,
    "rawTargets": 20,
    "rawCooldown": 40
   }
  ]
 },
 "6": {
  "key": "Z",
  "slot": 6,
  "name": "Pew PewPew",
  "type": "Basic",
  "unlock": 1,
  "base": 100,
  "rate": 0.5,
  "mp": 0,
  "stages": [
   {
    "stage": 1,
    "base": 100,
    "rate": 0.5,
    "level": 1,
    "lines": 1,
    "targets": 2,
    "range": 1031.58,
    "baseInterval": 0.45,
    "recovery": 0.45,
    "delay": 0,
    "tick": 0,
    "delayFrac": 0,
    "tickFrac": 0,
    "cooldown": 0,
    "mp": 0,
    "rawLines": 1,
    "rawRange": 470,
    "rawDelayFrac": 0,
    "rawTickFrac": 0,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 2,
    "base": 100,
    "rate": 0.5,
    "level": 10,
    "lines": 1,
    "targets": 2,
    "range": 1031.58,
    "baseInterval": 0.45,
    "recovery": 0.432692,
    "delay": 0,
    "tick": 0,
    "delayFrac": 0,
    "tickFrac": 0,
    "cooldown": 0,
    "mp": 0,
    "rawLines": 1,
    "rawRange": 482,
    "rawDelayFrac": 0,
    "rawTickFrac": 0,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 3,
    "base": 100,
    "rate": 0.5,
    "level": 20,
    "lines": 1,
    "targets": 3,
    "range": 1031.58,
    "baseInterval": 0.45,
    "recovery": 0.432692,
    "delay": 0,
    "tick": 0,
    "delayFrac": 0,
    "tickFrac": 0,
    "cooldown": 0,
    "mp": 0,
    "rawLines": 1,
    "rawRange": 494,
    "rawDelayFrac": 0,
    "rawTickFrac": 0,
    "rawTargets": 2,
    "rawCooldown": 0
   },
   {
    "stage": 4,
    "base": 100,
    "rate": 0.5,
    "level": 50,
    "lines": 2,
    "targets": 3,
    "range": 1031.58,
    "baseInterval": 0.45,
    "recovery": 0.432692,
    "delay": 0,
    "tick": 0,
    "delayFrac": 0,
    "tickFrac": 0,
    "cooldown": 0,
    "mp": 0,
    "rawLines": 1,
    "rawRange": 530,
    "rawDelayFrac": 0,
    "rawTickFrac": 0,
    "rawTargets": 2,
    "rawCooldown": 0
   },
   {
    "stage": 5,
    "base": 50,
    "rate": 0.25,
    "level": 80,
    "lines": 2,
    "targets": 3,
    "range": 1031.58,
    "baseInterval": 0.45,
    "recovery": 0.409091,
    "delay": 0,
    "tick": 0.854545,
    "delayFrac": 0,
    "tickFrac": 2.088887,
    "cooldown": 0,
    "mp": 0,
    "rawLines": 2,
    "rawRange": 542,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.94,
    "rawTargets": 3,
    "rawCooldown": 0
   },
   {
    "stage": 6,
    "base": 50,
    "rate": 0.25,
    "level": 100,
    "lines": 2,
    "targets": 4,
    "range": 1031.58,
    "baseInterval": 0.45,
    "recovery": 0.409091,
    "delay": 0,
    "tick": 0.854545,
    "delayFrac": 0,
    "tickFrac": 2.088887,
    "cooldown": 0,
    "mp": 0,
    "rawLines": 2,
    "rawRange": 554,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.94,
    "rawTargets": 4,
    "rawCooldown": 0
   },
   {
    "stage": 7,
    "base": 50,
    "rate": 0.25,
    "level": 150,
    "lines": 3,
    "targets": 5,
    "range": 1031.58,
    "baseInterval": 0.45,
    "recovery": 0.409091,
    "delay": 0,
    "tick": 0.854545,
    "delayFrac": 0,
    "tickFrac": 2.088887,
    "cooldown": 0,
    "mp": 0,
    "rawLines": 2,
    "rawRange": 566,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.94,
    "rawTargets": 5,
    "rawCooldown": 0
   }
  ],
  "steps": [
   {
    "step": 1,
    "base": 189.99981,
    "rate": 2.66666,
    "percentAtMaxSkillLv": 589.99881,
    "lines": 3,
    "targets": 5,
    "range": 1031.578947,
    "delay": 0,
    "tick": 0.854545,
    "recovery": 0.34,
    "baseDelay": 0.34,
    "baseInterval": 0.34,
    "cooldown": 0
   },
   {
    "step": 2,
    "base": 71.25,
    "rate": 1,
    "percentAtMaxSkillLv": 221.25,
    "lines": 8,
    "targets": 5,
    "range": 825.263158,
    "delay": 0,
    "tick": 0.854545,
    "recovery": 0.46,
    "baseDelay": 0.46,
    "baseInterval": 0.46,
    "cooldown": 0
   },
   {
    "step": 3,
    "base": 94.99961,
    "rate": 1.33333,
    "percentAtMaxSkillLv": 294.99911,
    "lines": 6,
    "targets": 8,
    "range": 1547.368421,
    "delay": 0,
    "tick": 0.854545,
    "recovery": 0.52,
    "baseDelay": 0.52,
    "baseInterval": 0.52,
    "cooldown": 0
   },
   {
    "step": 4,
    "base": 570.00041,
    "rate": 8.00001,
    "percentAtMaxSkillLv": 1770.00191,
    "lines": 1,
    "targets": "AoE",
    "range": 1341.052632,
    "delay": 0,
    "tick": 0.854545,
    "recovery": 0.55,
    "baseDelay": 0.55,
    "baseInterval": 0.55,
    "cooldown": 0
   }
  ]
 ,
  "DIRECT_STATS": {
   "0": [
    {
     "projectileCount": 1,
     "penetration": 2
    },
    {
     "projectileCount": 1,
     "penetration": 3
    },
    {
     "projectileCount": 2,
     "penetration": 3
    },
    {
     "projectileCount": 2,
     "penetration": 4
    },
    {
     "projectileCount": 3,
     "penetration": 5
    }
   ],
   "1": [
    {
     "projectileCount": 3,
     "penetration": 3
    },
    {
     "projectileCount": 4,
     "penetration": 3
    },
    {
     "projectileCount": 5,
     "penetration": 4
    },
    {
     "projectileCount": 6,
     "penetration": 4
    },
    {
     "projectileCount": 8,
     "penetration": 5
    }
   ],
   "2": [
    {
     "projectileCount": 3,
     "penetration": 3
    },
    {
     "projectileCount": 3,
     "penetration": 3
    },
    {
     "projectileCount": 4,
     "penetration": 5
    },
    {
     "projectileCount": 5,
     "penetration": 6
    },
    {
     "projectileCount": 6,
     "penetration": 8
    }
   ],
   "3": [
    {
     "projectileCount": 1,
     "blastRadius": 94.73684210526316
    },
    {
     "projectileCount": 1,
     "blastRadius": 94.73684210526316
    },
    {
     "projectileCount": 1,
     "blastRadius": 121.05263157894737
    },
    {
     "projectileCount": 1,
     "blastRadius": 147.3684210526316
    },
    {
     "projectileCount": 1,
     "blastRadius": 178.94736842105263
    }
   ]
  },
  "DIRECT_AIM_PROFILES": [
   [
    980,
    1.5
   ],
   [
    784,
    2.2
   ],
   [
    1470,
    1.3
   ],
   [
    1274,
    1.8
   ]
  ]
 },
 "7": {
  "key": "C",
  "slot": 7,
  "name": "Rocket Hop",
  "type": "Mobility",
  "unlock": 10,
  "mp": 8,
  "stages": [
   {
    "stage": 1,
    "level": 1,
    "distance": 273.684211,
    "cooldown": 0.8,
    "cost": 8,
    "damage": 101.5,
    "targets": null,
    "baseInterval": 0.55,
    "ready": false
   },
   {
    "stage": 2,
    "level": 10,
    "distance": 315.789474,
    "cooldown": 0.8,
    "cost": 8,
    "damage": 101.5,
    "targets": null,
    "baseInterval": 0.585,
    "ready": true
   },
   {
    "stage": 3,
    "level": 20,
    "distance": 357.894737,
    "cooldown": 0.8,
    "cost": 8,
    "damage": 101.5,
    "targets": null,
    "baseInterval": 0.62,
    "ready": true
   },
   {
    "stage": 4,
    "level": 50,
    "distance": 405.263158,
    "cooldown": 0.8,
    "cost": 8,
    "damage": 101.5,
    "targets": null,
    "baseInterval": 0.65,
    "ready": true
   },
   {
    "stage": 5,
    "level": 80,
    "distance": 452.631579,
    "cooldown": 0.8,
    "cost": 8,
    "damage": 101.5,
    "targets": null,
    "baseInterval": 0.68,
    "ready": true
   },
   {
    "stage": 6,
    "level": 100,
    "distance": 547.368421,
    "cooldown": 0.8,
    "cost": 8,
    "damage": 101.5,
    "targets": null,
    "baseInterval": 0.74,
    "ready": true
   },
   {
    "stage": 7,
    "level": 150,
    "distance": 652.631579,
    "cooldown": 0.8,
    "cost": 8,
    "damage": 101.5,
    "targets": null,
    "baseInterval": 0.82,
    "ready": true
   }
  ]
 ,
  "ROCKET_HOP": {
   "damage": 101.5,
   "distance": [
    260,
    300,
    340,
    385,
    430,
    520,
    620
   ],
   "cooldown": [
    0.8,
    0.8,
    0.8,
    0.8,
    0.8,
    0.8,
    0.8
   ],
   "baseInterval": [
    0.55,
    0.585,
    0.62,
    0.65,
    0.68,
    0.74,
    0.82
   ]
  }
 }
};
