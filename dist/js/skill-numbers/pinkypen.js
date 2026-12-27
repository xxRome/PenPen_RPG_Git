// SKILL NUMBERS — the ONE place this class's skill numbers live.
// v52.02: V/B/D carry ADAPTER_RECOVERY/ADAPTER_DELAY/ADAPTER_TICK —
// the fixed values pinkypen-config's adapter used to hard-code (B's
// delay/tick are coefficients, scaled by the kit speed factor in the
// adapter); the stage-row raw profile fields were renamed solver* ->
// raw* (live raw-spell inputs, not debris).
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
// v50.31 (xxRome, via skill-names chat): MT1 balance pass — X (Grab
// Throw) forward range +50 (the X module's GRAB_RANGE 580 -> 630; damage
// unchanged). The +200 vertical-UP grab tolerance and the +50 throw
// reach live in pinkypen-skills.js / pinkypen-config.js.
// v41.07 (xxRome): Pinkypen's D cast is quantised by street-object
// connections, so the v41.04 small-sample mean (5.02) was an artifact —
// pooled sampling (460 casts) puts her true mean ratio at ~5.50 at the
// 2,619 anchor. D anchor cut to 2,346 (Base 960 / Rate 14, Base ~41% of
// anchor) so the multi-run MEAN delivered cast centres on 5.0 x V DPS.
// Numbers only — connections/quanta/lines/targets/cooldown unchanged.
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
// Stage 0 rows (where present) are the locked, pre-unlock spell() values.
// v50.38 (xxRome, via Skills Edit chat): the EXTRA table is GONE —
// every table now lives on its owning skill's module under its old
// name (GRAB_RANGE on X, D_SETS on D, ...); the kit-wide object
// tables (TIER_SCALE, BOT_PAD, BASE_W) sit on the Z module, whose
// Z_STAGES defines the objects they measure.
export const CLASS_ID=8;
export const CLASS_NAME="Pinkypen";
export const SKILLS={
 "0": {
  "key": "X",
  "slot": 0,
  "name": "Grab Throw",
  "type": "MT1",
  "unlock": 10,
  "base": 64,
  "rate": 2,
  "mp": 7,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 2,
    "targets": 6,
    "range": 630,
    "baseInterval": 0.82,
    "recovery": 0.82,
    "delay": 0.164,
    "tick": 0.6068,
    "delayFrac": 0.2,
    "tickFrac": 0.74,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 2,
    "rawRange": 495,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.74,
    "rawTargets": 3,
    "rawCooldown": 0
   },
   {
    "stage": 1,
    "level": 10,
    "lines": 2,
    "targets": 6,
    "range": 630,
    "baseInterval": 0.82,
    "recovery": 0.788462,
    "delay": 0.157692,
    "tick": 0.583462,
    "delayFrac": 0.2,
    "tickFrac": 0.74,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 2,
    "rawRange": 495,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.74,
    "rawTargets": 3,
    "rawCooldown": 0
   },
   {
    "stage": 2,
    "level": 20,
    "lines": 2,
    "targets": 7,
    "range": 630,
    "baseInterval": 0.82,
    "recovery": 0.788462,
    "delay": 0.157692,
    "tick": 0.291731,
    "delayFrac": 0.2,
    "tickFrac": 0.37,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 3,
    "rawRange": 543,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.37,
    "rawTargets": 4,
    "rawCooldown": 0
   },
   {
    "stage": 3,
    "level": 50,
    "lines": 3,
    "targets": 8,
    "range": 630,
    "baseInterval": 0.82,
    "recovery": 0.788462,
    "delay": 0.157692,
    "tick": 0.194487,
    "delayFrac": 0.2,
    "tickFrac": 0.246667,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 4,
    "rawRange": 687,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.246667,
    "rawTargets": 7,
    "rawCooldown": 0
   },
   {
    "stage": 4,
    "level": 80,
    "lines": 3,
    "targets": 9,
    "range": 630,
    "baseInterval": 0.82,
    "recovery": 0.745455,
    "delay": 0.149091,
    "tick": 0.110327,
    "delayFrac": 0.2,
    "tickFrac": 0.148,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 6,
    "rawRange": 735,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.148,
    "rawTargets": 10,
    "rawCooldown": 0
   },
   {
    "stage": 5,
    "level": 100,
    "lines": 3,
    "targets": 9,
    "range": 630,
    "baseInterval": 0.82,
    "recovery": 0.745455,
    "delay": 0.149091,
    "tick": 0.091939,
    "delayFrac": 0.2,
    "tickFrac": 0.123333,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 7,
    "rawRange": 783,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.123333,
    "rawTargets": 11,
    "rawCooldown": 0
   },
   {
    "stage": 6,
    "level": 150,
    "lines": 4,
    "targets": 10,
    "range": 630,
    "baseInterval": 0.82,
    "recovery": 0.745455,
    "delay": 0.149091,
    "tick": 0.061293,
    "delayFrac": 0.2,
    "tickFrac": 0.082222,
    "cooldown": 0,
    "mp": 7,
    "rawLines": 10,
    "rawRange": 831,
    "rawDelayFrac": 0.2,
    "rawTickFrac": 0.082222,
    "rawTargets": 16,
    "rawCooldown": 0
   }
  ],
  "steps": [
   {
    "step": 1,
    "base": 351.99935,
    "rate": 10.99998,
    "percentAtMaxSkillLv": 2001.99635,
    "lines": 1,
    "targets": 99,
    "range": 831,
    "delay": 0,
    "tick": 0,
    "baseDelay": 0
   },
   {
    "step": 2,
    "base": 255.99952,
    "rate": 7.99998,
    "percentAtMaxSkillLv": 1455.99652,
    "lines": 4,
    "targets": 99,
    "range": 831,
    "delay": 0,
    "tick": 0,
    "baseDelay": 0
   }
  ]
 ,
  "X_CAP": [
   0,
   6,
   6,
   7,
   8,
   9,
   9,
   10
  ],
  "X_LAND_LINES": [
   0,
   2,
   2,
   2,
   3,
   3,
   3,
   4
  ],
  "CLUSTER_OFF": [
   [
    0,
    0
   ],
   [
    -52,
    -6
   ],
   [
    52,
    -6
   ],
   [
    -26,
    -56
   ],
   [
    26,
    -56
   ],
   [
    -80,
    -48
   ],
   [
    80,
    -48
   ],
   [
    0,
    -108
   ],
   [
    -54,
    -102
   ],
   [
    54,
    -102
   ]
  ],
  "GRAB_RANGE": 630,
  "GRAB_LIFT": 0.45,
  "HOLD_WINDOW": 1.2,
  "HOLD_H": 258,
  "X_TICK_EVERY": 0.4,
  "X_TICK_FRAC": 0.3,
  "SMASH_SPLASH": 95
 },
 "1": {
  "key": "V",
  "slot": 1,
  "name": "Chess",
  "type": "ST",
  "unlock": 20,
  "base": 239,
  "rate": 3,
  "mp": 9,
    "ADAPTER_DELAY": 0.64,
  "ADAPTER_TICK": 0.05,
"stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 2,
    "targets": 1,
    "range": 900,
    "baseInterval": 0.943,
    "recovery": 0.943,
    "delay": 0.64,
    "tick": 0.05,
    "delayFrac": 0.678685,
    "tickFrac": 0.053022,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 4,
    "rawRange": 575,
    "rawDelayFrac": 0.225,
    "rawTickFrac": 0.238333,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 1,
    "level": 20,
    "lines": 2,
    "targets": 1,
    "range": 900,
    "baseInterval": 0.943,
    "recovery": 0.906731,
    "delay": 0.64,
    "tick": 0.05,
    "delayFrac": 0.705832,
    "tickFrac": 0.055143,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 4,
    "rawRange": 575,
    "rawDelayFrac": 0.225,
    "rawTickFrac": 0.238333,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 2,
    "level": 50,
    "lines": 3,
    "targets": 1,
    "range": 900,
    "baseInterval": 0.943,
    "recovery": 0.906731,
    "delay": 0.64,
    "tick": 0.05,
    "delayFrac": 0.705832,
    "tickFrac": 0.055143,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 5,
    "rawRange": 719,
    "rawDelayFrac": 0.225,
    "rawTickFrac": 0.17875,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 3,
    "level": 80,
    "lines": 3,
    "targets": 1,
    "range": 900,
    "baseInterval": 0.943,
    "recovery": 0.857273,
    "delay": 0.64,
    "tick": 0.05,
    "delayFrac": 0.746554,
    "tickFrac": 0.058324,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 7,
    "rawRange": 767,
    "rawDelayFrac": 0.225,
    "rawTickFrac": 0.119167,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 4,
    "level": 100,
    "lines": 3,
    "targets": 1,
    "range": 900,
    "baseInterval": 0.943,
    "recovery": 0.857273,
    "delay": 0.64,
    "tick": 0.05,
    "delayFrac": 0.746554,
    "tickFrac": 0.058324,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 8,
    "rawRange": 815,
    "rawDelayFrac": 0.225,
    "rawTickFrac": 0.102143,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 5,
    "level": 150,
    "lines": 4,
    "targets": 1,
    "range": 900,
    "baseInterval": 0.943,
    "recovery": 0.857273,
    "delay": 0.64,
    "tick": 0.05,
    "delayFrac": 0.746554,
    "tickFrac": 0.058324,
    "cooldown": 0,
    "mp": 9,
    "rawLines": 10,
    "rawRange": 863,
    "rawDelayFrac": 0.225,
    "rawTickFrac": 0.079444,
    "rawTargets": 1,
    "rawCooldown": 0
   }
  ],
  "steps": [
   {
    "step": 1,
    "base": 239,
    "rate": 3,
    "percentAtMaxSkillLv": 689,
    "lines": 4,
    "targets": 99,
    "range": 863,
    "delay": 0,
    "tick": 0,
    "baseDelay": 0
   },
   {
    "step": 2,
    "base": 239,
    "rate": 3,
    "percentAtMaxSkillLv": 689,
    "lines": 4,
    "targets": 99,
    "range": 863,
    "delay": 0,
    "tick": 0,
    "baseDelay": 0
   },
   {
    "step": 3,
    "base": 239,
    "rate": 3,
    "percentAtMaxSkillLv": 689,
    "lines": 4,
    "targets": 99,
    "range": 863,
    "delay": 0,
    "tick": 0,
    "baseDelay": 0
   },
   {
    "step": 4,
    "base": 239,
    "rate": 3,
    "percentAtMaxSkillLv": 689,
    "lines": 4,
    "targets": 99,
    "range": 863,
    "delay": 0,
    "tick": 0,
    "baseDelay": 0
   },
   {
    "step": 5,
    "base": 159.33298,
    "rate": 2,
    "percentAtMaxSkillLv": 459.33298,
    "lines": 6,
    "targets": 99,
    "range": 863,
    "delay": 0,
    "tick": 0,
    "baseDelay": 0
   }
  ]
 ,
  "V_LINES": [
   0,
   0,
   2,
   2,
   3,
   3,
   3,
   4
  ],
  "V_MULT": [
   1.55,
   1.57,
   1.6,
   1.66,
   1.72,
   1.88,
   2.35
  ],
  "V_BOOK": {
   "3": "textbook",
   "4": "encyclopedias",
   "5": "bookshelf",
   "6": "library",
   "7": "library"
  },
  "V_BOOK_H": {
   "3": 240,
   "4": 282,
   "5": 342,
   "6": 402,
   "7": 402
  },
  "V_RANGE": 900
 },
 "2": {
  "key": "B",
  "slot": 2,
  "name": "Big Chess",
  "type": "MT2",
  "unlock": 20,
  "base": 855,
  "rate": 13,
  "mp": 14,
    "ADAPTER_RECOVERY": 4.6,
  "ADAPTER_DELAY": 0.35,
  "ADAPTER_TICK": 0.16,
"stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 2,
    "targets": 99,
    "range": 440,
    "baseInterval": 0.697,
    "recovery": 4.6,
    "delay": 0.35,
    "tick": 0.16,
    "delayFrac": 0.076087,
    "tickFrac": 0.034783,
    "cooldown": 6,
    "mp": 14,
    "rawLines": 3,
    "rawRange": 440,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.35125,
    "rawTargets": 5,
    "rawCooldown": 6
   },
   {
    "stage": 1,
    "level": 20,
    "lines": 2,
    "targets": 99,
    "range": 440,
    "baseInterval": 0.697,
    "recovery": 4.6,
    "delay": 0.336538,
    "tick": 0.153846,
    "delayFrac": 0.073161,
    "tickFrac": 0.033445,
    "cooldown": 6,
    "mp": 14,
    "rawLines": 3,
    "rawRange": 440,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.35125,
    "rawTargets": 5,
    "rawCooldown": 6
   },
   {
    "stage": 2,
    "level": 50,
    "lines": 2,
    "targets": 99,
    "range": 584,
    "baseInterval": 0.697,
    "recovery": 4.6,
    "delay": 0.336538,
    "tick": 0.153846,
    "delayFrac": 0.073161,
    "tickFrac": 0.033445,
    "cooldown": 6,
    "mp": 14,
    "rawLines": 5,
    "rawRange": 584,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.175625,
    "rawTargets": 8,
    "rawCooldown": 6
   },
   {
    "stage": 3,
    "level": 80,
    "lines": 2,
    "targets": 99,
    "range": 632,
    "baseInterval": 0.697,
    "recovery": 4.6,
    "delay": 0.318182,
    "tick": 0.145455,
    "delayFrac": 0.06917,
    "tickFrac": 0.031621,
    "cooldown": 6,
    "mp": 14,
    "rawLines": 7,
    "rawRange": 632,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.117083,
    "rawTargets": 12,
    "rawCooldown": 6
   },
   {
    "stage": 4,
    "level": 100,
    "lines": 2,
    "targets": 99,
    "range": 680,
    "baseInterval": 0.697,
    "recovery": 4.6,
    "delay": 0.318182,
    "tick": 0.145455,
    "delayFrac": 0.06917,
    "tickFrac": 0.031621,
    "cooldown": 6,
    "mp": 14,
    "rawLines": 9,
    "rawRange": 680,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.087812,
    "rawTargets": 14,
    "rawCooldown": 6
   },
   {
    "stage": 5,
    "level": 150,
    "lines": 2,
    "targets": 99,
    "range": 728,
    "baseInterval": 0.697,
    "recovery": 4.6,
    "delay": 0.318182,
    "tick": 0.145455,
    "delayFrac": 0.06917,
    "tickFrac": 0.031621,
    "cooldown": 6,
    "mp": 14,
    "rawLines": 12,
    "rawRange": 728,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.063864,
    "rawTargets": 20,
    "rawCooldown": 6
   }
  ]
 ,
  "B_COLS": {
   "3": [
    1,
    3,
    4,
    6
   ],
   "4": [
    0,
    2,
    5,
    7,
    3
   ],
   "5": [
    0,
    2,
    5,
    7,
    3
   ],
   "6": [
    0,
    2,
    4,
    6,
    1,
    5
   ],
   "7": [
    0,
    1,
    3,
    4,
    6,
    7,
    2,
    5
   ]
  },
  "B_DROP_OBJ": {
   "3": "rock",
   "4": "rock",
   "5": "rock",
   "6": "taxi",
   "7": "tank"
  },
  "B_FINALE": {
   "3": {
    "obj": "tank",
    "lines": 4,
    "mult": 2.2,
    "scale": 0.85
   },
   "4": {
    "obj": "mrt",
    "lines": 4,
    "mult": 2.2,
    "scale": 0.85
   },
   "5": {
    "obj": "mrt",
    "lines": 4,
    "mult": 2.2,
    "scale": 0.85
   },
   "6": {
    "obj": "hdb",
    "lines": 5,
    "mult": 2.8,
    "scale": 1
   },
   "7": {
    "obj": "hdb",
    "lines": 5,
    "mult": 2.8,
    "scale": 1
   }
  },
  "B_CD": 6
 },
 "3": {
  "key": "A",
  "slot": 3,
  "name": "Big Brain",
  "type": "Buff",
  "unlock": 20,
  "buff": {
   "stat": "crit",
   "base": 69.4,
   "step": 0
  },
  "mp": 15,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 1,
    "targets": 0,
    "range": 148,
    "baseInterval": 0.492,
    "recovery": 0.492,
    "delay": 0.1476,
    "delayFrac": 0.3,
    "tickFrac": 0,
    "cooldown": 30,
    "mp": 15,
    "value": 69.4,
    "duration": 30,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 1,
    "level": 20,
    "value": 69.4,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.492,
    "recovery": 0.473077,
    "delay": 0.141923,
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
    "value": 69.4,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.492,
    "recovery": 0.473077,
    "delay": 0.141923,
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
    "value": 69.4,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.492,
    "recovery": 0.447273,
    "delay": 0.134182,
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
    "value": 69.4,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.492,
    "recovery": 0.447273,
    "delay": 0.134182,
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
    "value": 69.4,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.492,
    "recovery": 0.447273,
    "delay": 0.134182,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   }
  ],
  "special": {
   "stat": "crit",
   "base": 35,
   "step": 0
  }
 },
 "4": {
  "key": "S",
  "slot": 4,
  "name": "IQ Up",
  "type": "Buff",
  "unlock": 30,
  "buff": {
   "stat": "speed",
   "base": 26,
   "step": 0
  },
  "mp": 18,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 1,
    "targets": 0,
    "range": 148,
    "baseInterval": 0.492,
    "recovery": 0.492,
    "delay": 0.1476,
    "delayFrac": 0.3,
    "tickFrac": 0,
    "cooldown": 30,
    "mp": 18,
    "value": 26,
    "duration": 30,
    "rawLines": null,
    "rawRange": null
   },
   {
    "stage": 1,
    "level": 30,
    "value": 26,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.492,
    "recovery": 0.473077,
    "delay": 0.141923,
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
    "value": 26,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.492,
    "recovery": 0.473077,
    "delay": 0.141923,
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
    "value": 26,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.492,
    "recovery": 0.447273,
    "delay": 0.134182,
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
    "value": 26,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.492,
    "recovery": 0.447273,
    "delay": 0.134182,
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
    "value": 26,
    "duration": 30,
    "cooldown": 30,
    "baseInterval": 0.492,
    "recovery": 0.447273,
    "delay": 0.134182,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "rawLines": null,
    "rawRange": null
   }
  ],
  "special": {
   "stat": "speed",
   "base": 26,
   "step": 0
  }
 },
 "5": {
  "key": "D",
  "slot": 5,
  "name": "Throw ByeBye",
  "type": "AOE",
  "unlock": 60,
  "base": 960,
  "rate": 14,
  "mp": 32,
    "ADAPTER_RECOVERY": 2.7,
  "ADAPTER_DELAY": 0.93,
  "ADAPTER_TICK": 0.05,
"stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 3,
    "targets": 99,
    "range": 970,
    "baseInterval": 1.107,
    "recovery": 2.7,
    "delay": 0.93,
    "tick": 0.05,
    "delayFrac": 0.344444,
    "tickFrac": 0.018519,
    "cooldown": 30,
    "mp": 32,
    "rawLines": 8,
    "rawRange": 970,
    "rawDelayFrac": 0.4,
    "rawTickFrac": 0.077143,
    "rawTargets": 15,
    "rawCooldown": 45
   },
   {
    "stage": 1,
    "level": 60,
    "lines": 3,
    "targets": 99,
    "range": 970,
    "baseInterval": 1.107,
    "recovery": 2.7,
    "delay": 0.93,
    "tick": 0.05,
    "delayFrac": 0.344444,
    "tickFrac": 0.018519,
    "cooldown": 30,
    "mp": 32,
    "rawLines": 8,
    "rawRange": 970,
    "rawDelayFrac": 0.4,
    "rawTickFrac": 0.077143,
    "rawTargets": 15,
    "rawCooldown": 45
   },
   {
    "stage": 2,
    "level": 80,
    "lines": 3,
    "targets": 99,
    "range": 1002,
    "baseInterval": 1.107,
    "recovery": 2.7,
    "delay": 0.93,
    "tick": 0.05,
    "delayFrac": 0.344444,
    "tickFrac": 0.018519,
    "cooldown": 30,
    "mp": 32,
    "rawLines": 9,
    "rawRange": 1002,
    "rawDelayFrac": 0.4,
    "rawTickFrac": 0.0675,
    "rawTargets": 18,
    "rawCooldown": 45
   },
   {
    "stage": 3,
    "level": 100,
    "lines": 3,
    "targets": 99,
    "range": 1034,
    "baseInterval": 1.107,
    "recovery": 2.7,
    "delay": 0.93,
    "tick": 0.05,
    "delayFrac": 0.344444,
    "tickFrac": 0.018519,
    "cooldown": 30,
    "mp": 32,
    "rawLines": 11,
    "rawRange": 1034,
    "rawDelayFrac": 0.4,
    "rawTickFrac": 0.054,
    "rawTargets": 22,
    "rawCooldown": 45
   },
   {
    "stage": 4,
    "level": 150,
    "lines": 3,
    "targets": 99,
    "range": 1066,
    "baseInterval": 1.107,
    "recovery": 2.7,
    "delay": 0.93,
    "tick": 0.05,
    "delayFrac": 0.344444,
    "tickFrac": 0.018519,
    "cooldown": 30,
    "mp": 32,
    "rawLines": 12,
    "rawRange": 1066,
    "rawDelayFrac": 0.4,
    "rawTickFrac": 0.049091,
    "rawTargets": 30,
    "rawCooldown": 45
   }
  ]
 ,
  "D_SETS": {
   "4": [
    "tank",
    "mrt"
   ],
   "5": [
    "rock",
    "taxi",
    "tank",
    "mrt"
   ],
   "6": [
    "rock",
    "taxi",
    "tank",
    "mrt"
   ],
   "7": [
    "rock",
    "taxi",
    "bus",
    "tank",
    "mrt"
   ]
  },
  "D_FLY": {
   "rock": 0.4,
   "taxi": 0.44,
   "bus": 0.52,
   "tank": 0.48,
   "mrt": 0.56
  },
  "D_CD": 30,
  "D_HOVER": [
   [
    150,
    268
   ],
   [
    212,
    312
   ],
   [
    274,
    356
   ],
   [
    336,
    400
   ],
   [
    398,
    444
   ],
   [
    430,
    330
   ]
  ],
  "D_PULL_DUR": 0.38,
  "D_PULL_STAGGER": 0.05,
  "D_LAUNCH0": 0.8,
  "D_LAUNCH_STEP": 0.095,
  "D_RISE_DUR": 0.55,
  "D_FINALE_HOVER_LIFT": 430
 },
 "6": {
  "key": "Z",
  "slot": 6,
  "name": "Throw Throw",
  "type": "Basic",
  "unlock": 1,
  "base": 208,
  "rate": 2,
  "mp": 0,
  "stages": [
   {
    "stage": 1,
    "level": 1,
    "lines": 2,
    "targets": 99,
    "range": 480,
    "baseInterval": 0.82,
    "recovery": 0.82,
    "delay": 0,
    "tick": 0,
    "delayFrac": 0,
    "tickFrac": 0,
    "cooldown": 0.82,
    "mp": 0,
    "rawLines": 1,
    "rawRange": 480,
    "rawDelayFrac": 0,
    "rawTickFrac": 0,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 2,
    "level": 10,
    "lines": 2,
    "targets": 99,
    "range": 492,
    "baseInterval": 0.82,
    "recovery": 0.788462,
    "delay": 0,
    "tick": 0,
    "delayFrac": 0,
    "tickFrac": 0,
    "cooldown": 0.788462,
    "mp": 0,
    "rawLines": 1,
    "rawRange": 492,
    "rawDelayFrac": 0,
    "rawTickFrac": 0,
    "rawTargets": 1,
    "rawCooldown": 0
   },
   {
    "stage": 3,
    "level": 20,
    "lines": 2,
    "targets": 99,
    "range": 504,
    "baseInterval": 0.82,
    "recovery": 0.788462,
    "delay": 0,
    "tick": 0,
    "delayFrac": 0,
    "tickFrac": 0,
    "cooldown": 0.788462,
    "mp": 0,
    "rawLines": 1,
    "rawRange": 504,
    "rawDelayFrac": 0,
    "rawTickFrac": 0,
    "rawTargets": 2,
    "rawCooldown": 0
   },
   {
    "stage": 4,
    "level": 50,
    "lines": 2,
    "targets": 99,
    "range": 540,
    "baseInterval": 0.82,
    "recovery": 0.788462,
    "delay": 0,
    "tick": 0.741154,
    "delayFrac": 0,
    "tickFrac": 0.94,
    "cooldown": 0.788462,
    "mp": 0,
    "rawLines": 2,
    "rawRange": 540,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.94,
    "rawTargets": 2,
    "rawCooldown": 0
   },
   {
    "stage": 5,
    "level": 80,
    "lines": 2,
    "targets": 99,
    "range": 552,
    "baseInterval": 0.82,
    "recovery": 0.745455,
    "delay": 0,
    "tick": 0.350364,
    "delayFrac": 0,
    "tickFrac": 0.47,
    "cooldown": 0.745455,
    "mp": 0,
    "rawLines": 3,
    "rawRange": 552,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.47,
    "rawTargets": 3,
    "rawCooldown": 0
   },
   {
    "stage": 6,
    "level": 100,
    "lines": 3,
    "targets": 99,
    "range": 564,
    "baseInterval": 0.82,
    "recovery": 0.745455,
    "delay": 0,
    "tick": 0.350364,
    "delayFrac": 0,
    "tickFrac": 0.47,
    "cooldown": 0.745455,
    "mp": 0,
    "rawLines": 3,
    "rawRange": 564,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.47,
    "rawTargets": 4,
    "rawCooldown": 0
   },
   {
    "stage": 7,
    "level": 150,
    "lines": 3,
    "targets": 99,
    "range": 576,
    "baseInterval": 0.82,
    "recovery": 0.745455,
    "delay": 0,
    "tick": 0.233576,
    "delayFrac": 0,
    "tickFrac": 0.313333,
    "cooldown": 0.745455,
    "mp": 0,
    "rawLines": 4,
    "rawRange": 576,
    "rawDelayFrac": 0,
    "rawTickFrac": 0.313333,
    "rawTargets": 5,
    "rawCooldown": 0
   }
  ],
  "steps": [
   {
    "step": 1,
    "base": 277.33337,
    "rate": 2.66667,
    "percentAtMaxSkillLv": 677.33387,
    "lines": 3,
    "targets": 99,
    "range": 576,
    "delay": 0,
    "tick": 0.233576,
    "recovery": 0.745455,
    "baseDelay": 0.2,
    "baseInterval": 0.82,
    "cooldown": 0.745455
   },
   {
    "step": 2,
    "base": 270.3994,
    "rate": 2.59999,
    "percentAtMaxSkillLv": 660.3979,
    "lines": 4,
    "targets": 99,
    "range": 576,
    "delay": 0,
    "tick": 0.233576,
    "recovery": 0.745455,
    "baseDelay": 0.24,
    "baseInterval": 0.82,
    "cooldown": 0.745455
   },
   {
    "step": 3,
    "base": 343.1996,
    "rate": 3.3,
    "percentAtMaxSkillLv": 838.1996,
    "lines": 4,
    "targets": 99,
    "range": 576,
    "delay": 0,
    "tick": 0.233576,
    "recovery": 0.745455,
    "baseDelay": 0.28,
    "baseInterval": 0.82,
    "cooldown": 0.745455
   },
   {
    "step": 4,
    "base": 357.76023,
    "rate": 3.44,
    "percentAtMaxSkillLv": 873.76023,
    "lines": 5,
    "targets": 99,
    "range": 576,
    "delay": 0,
    "tick": 0.233576,
    "recovery": 0.745455,
    "baseDelay": 0.32,
    "baseInterval": 0.82,
    "cooldown": 0.745455
   },
   {
    "step": 5,
    "base": 374.39965,
    "rate": 3.6,
    "percentAtMaxSkillLv": 914.39965,
    "lines": 6,
    "targets": 99,
    "range": 576,
    "delay": 0,
    "tick": 0.233576,
    "recovery": 0.745455,
    "baseDelay": 0.38,
    "baseInterval": 0.82,
    "cooldown": 0.745455
   }
  ]
 ,
  "Z_STAGES": [
   {
    "piece": "pawn",
    "objs": {
     "1": "iphone18",
     "2": "iphone18",
     "3": "thinkpad",
     "4": "thinkpad",
     "5": "nzxt",
     "6": "nzxt",
     "7": "nzxt"
    },
    "lines": 2,
    "mult": 1,
    "splash": 88,
    "lift": 0.2,
    "rec": 0.08,
    "note": "e4",
    "word": ""
   },
   {
    "piece": "knight",
    "obj": "taxi",
    "lines": 3,
    "mult": 1.3,
    "splash": 114,
    "lift": 0.24,
    "rec": 0.1,
    "note": "Nf3",
    "word": ""
   },
   {
    "piece": "rook",
    "obj": "bus",
    "lines": 3,
    "mult": 1.65,
    "splash": 142,
    "lift": 0.28,
    "rec": 0.12,
    "note": "Re1",
    "word": "CRASH!"
   },
   {
    "piece": "queen",
    "obj": "tank",
    "lines": 4,
    "mult": 2.15,
    "splash": 170,
    "lift": 0.32,
    "rec": 0.14,
    "note": "Qh5",
    "word": ""
   },
   {
    "piece": "king",
    "obj": "mrt",
    "lines": 5,
    "mult": 2.7,
    "splash": 210,
    "lift": 0.38,
    "rec": 0.2,
    "note": "Kg1",
    "word": "SMASH!"
   }
  ],
  "TIER_SCALE": [
   0,
   0.9,
   0.95,
   1,
   1.04,
   1.08,
   1.16,
   1.26
  ],
  "BOT_PAD": {
   "iphone18": 0,
   "thinkpad": 0,
   "nzxt": 0,
   "rock": 0,
   "taxi": 0.007,
   "bus": 0,
   "tank": 0.006,
   "mrt": 0.017,
   "hdb": 0,
   "pawn": 0,
   "knight": 0,
   "rook": 0,
   "queen": 0,
   "king": 0,
   "bishop": 0,
   "textbook": 0,
   "encyclopedias": 0,
   "bookshelf": 0,
   "library": 0
  },
  "BASE_W": {
   "iphone18": 66,
   "thinkpad": 131,
   "nzxt": 121,
   "rock": 172,
   "taxi": 300,
   "bus": 390,
   "tank": 440,
   "mrt": 510,
   "hdb": 470
  }
 },
 "7": {
  "key": "C",
  "slot": 7,
  "name": "Castling Drift",
  "type": "Mobility",
  "unlock": 10,
  "mp": 8,
  "stages": [
   {
    "stage": 1,
    "level": 1,
    "distance": 285,
    "cooldown": 2.12,
    "cost": 8,
    "damage": 0,
    "targets": 0,
    "baseInterval": 0.3,
    "ready": false
   },
   {
    "stage": 2,
    "level": 10,
    "distance": 308,
    "cooldown": 2.03,
    "cost": 8,
    "damage": 0,
    "targets": 0,
    "baseInterval": 0.3,
    "ready": true
   },
   {
    "stage": 3,
    "level": 20,
    "distance": 330,
    "cooldown": 1.94,
    "cost": 8,
    "damage": 0,
    "targets": 0,
    "baseInterval": 0.3,
    "ready": true
   },
   {
    "stage": 4,
    "level": 50,
    "distance": 353,
    "cooldown": 1.85,
    "cost": 8,
    "damage": 0,
    "targets": 0,
    "baseInterval": 0.3,
    "ready": true
   },
   {
    "stage": 5,
    "level": 80,
    "distance": 375,
    "cooldown": 1.76,
    "cost": 8,
    "damage": 0,
    "targets": 0,
    "baseInterval": 0.3,
    "ready": true
   },
   {
    "stage": 6,
    "level": 100,
    "distance": 420,
    "cooldown": 1.58,
    "cost": 8,
    "damage": 0,
    "targets": 0,
    "baseInterval": 0.3,
    "ready": true
   },
   {
    "stage": 7,
    "level": 150,
    "distance": 465,
    "cooldown": 1.4,
    "cost": 8,
    "damage": 0,
    "targets": 0,
    "baseInterval": 0.3,
    "ready": true
   }
  ]
 ,
  "C_DIST": [
   285,
   308,
   330,
   353,
   375,
   420,
   465
  ],
  "C_CD": [
   2.12,
   2.03,
   1.94,
   1.85,
   1.76,
   1.58,
   1.4
  ]
 }
};
