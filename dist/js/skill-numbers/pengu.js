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
// v50.31 (xxRome, via skill-names chat): MT1 balance pass — X (Splash
// Splash) LINES x4 (the X module's X_LINES chain totals per tier 5/9/14/15/16/17
// -> 20/36/56/60/64/68) with the literal damage PER LINE unchanged:
// X's Base/Rate (729/12) are NOT touched, and comboSpec scales X's step
// power x4 alongside the lines so percent (= power / lines) is exactly
// as before and the cast total rises ~x4. Targets/cooldown/MP unchanged.
// (X's hitbox extension lives in pengu-skills.js.)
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
// v50.38 (xxRome, via Skills Edit chat): the EXTRA table is GONE —
// every table now lives on its owning skill's module under its old
// name (X_LINES on X, B_TABLE_BY_TIER on B, ...); the kit-wide tier
// scale TS sits on the Z module, PENGU_NAMES was a duplicate of the
// modules' name fields (pengu-config derives it), and each module
// carries its revised-config tier thresholds as tierThresholds.
export const CLASS_ID=6;
export const CLASS_NAME="Pengu";
export const SKILLS={
 "0": {
  "key": "X",
  "slot": 0,
  "name": "Splash Splash",
  "type": "MT1",
  "unlock": 10,
  "base": 729,
  "rate": 12,
  "mp": 7,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 2,
    "targets": 3,
    "range": 310,
    "baseInterval": 1.061053,
    "recovery": 1.061053,
    "delay": 0.169768,
    "tick": 0.848842,
    "delayFrac": 0.16,
    "tickFrac": 0.8,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 2,
    "solverRange": 310,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.82125,
    "solverTargets": 3,
    "solverCooldown": 0
   },
   {
    "stage": 1,
    "level": 10,
    "lines": 2,
    "targets": 3,
    "range": 310,
    "baseInterval": 1.061053,
    "recovery": 1.020243,
    "delay": 0.163239,
    "tick": 0.816194,
    "delayFrac": 0.16,
    "tickFrac": 0.8,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 2,
    "solverRange": 310,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.82125,
    "solverTargets": 3,
    "solverCooldown": 0
   },
   {
    "stage": 2,
    "level": 20,
    "lines": 2,
    "targets": 4,
    "range": 358,
    "baseInterval": 1.008,
    "recovery": 0.969231,
    "delay": 0.155077,
    "tick": 0.775385,
    "delayFrac": 0.16,
    "tickFrac": 0.8,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 2,
    "solverRange": 358,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.82125,
    "solverTargets": 4,
    "solverCooldown": 0
   },
   {
    "stage": 3,
    "level": 50,
    "lines": 2,
    "targets": 5,
    "range": 502,
    "baseInterval": 0.950943,
    "recovery": 0.914369,
    "delay": 0.146299,
    "tick": 0.731495,
    "delayFrac": 0.16,
    "tickFrac": 0.8,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 2,
    "solverRange": 502,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.82125,
    "solverTargets": 5,
    "solverCooldown": 0
   },
   {
    "stage": 4,
    "level": 80,
    "lines": 3,
    "targets": 7,
    "range": 550,
    "baseInterval": 0.950943,
    "recovery": 0.864494,
    "delay": 0.138319,
    "tick": 0.345798,
    "delayFrac": 0.16,
    "tickFrac": 0.4,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 3,
    "solverRange": 550,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.410625,
    "solverTargets": 7,
    "solverCooldown": 0
   },
   {
    "stage": 5,
    "level": 100,
    "lines": 3,
    "targets": 8,
    "range": 598,
    "baseInterval": 0.950943,
    "recovery": 0.864494,
    "delay": 0.138319,
    "tick": 0.345798,
    "delayFrac": 0.16,
    "tickFrac": 0.4,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 3,
    "solverRange": 598,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.410625,
    "solverTargets": 8,
    "solverCooldown": 0
   },
   {
    "stage": 6,
    "level": 150,
    "lines": 3,
    "targets": 10,
    "range": 646,
    "baseInterval": 0.950943,
    "recovery": 0.864494,
    "delay": 0.138319,
    "tick": 0.345798,
    "delayFrac": 0.16,
    "tickFrac": 0.4,
    "cooldown": 0,
    "mp": 7,
    "solverLines": 3,
    "solverRange": 646,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.410625,
    "solverTargets": 10,
    "solverCooldown": 0
   }
  ],
  "steps": [
   {
    "step": 1,
    "base": 621.89588,
    "rate": 10.23697,
    "percentAtMaxSkillLv": 2157.44138,
    "lines": 3,
    "targets": 10,
    "range": 646,
    "delay": 0.138319,
    "tick": 0.345798,
    "recovery": 0.864494,
    "baseDelay": 0.950943,
    "baseInterval": 0.950943,
    "cooldown": 0
   },
   {
    "step": 2,
    "base": 518.24643,
    "rate": 8.53081,
    "percentAtMaxSkillLv": 1797.86793,
    "lines": 4,
    "targets": 10,
    "range": 646,
    "delay": 0.153688,
    "tick": 0.256146,
    "recovery": 0.960549,
    "baseDelay": 1.056604,
    "baseInterval": 1.056604,
    "cooldown": 0
   },
   {
    "step": 3,
    "base": 570.07074,
    "rate": 9.38388,
    "percentAtMaxSkillLv": 1977.65274,
    "lines": 4,
    "targets": 10,
    "range": 646,
    "delay": 0.169057,
    "tick": 0.281761,
    "recovery": 1.056604,
    "baseDelay": 1.162264,
    "baseInterval": 1.162264,
    "cooldown": 0
   },
   {
    "step": 4,
    "base": 421.50714,
    "rate": 6.93839,
    "percentAtMaxSkillLv": 1462.26564,
    "lines": 6,
    "targets": 10,
    "range": 646,
    "delay": 0.190573,
    "tick": 0.190573,
    "recovery": 1.191081,
    "baseDelay": 1.310189,
    "baseInterval": 1.310189,
    "cooldown": 0
   }
  ]
 ,
  "X_DUR": [
   1.15,
   1.2,
   1.3,
   1.45
  ],
  "X_CHAIN": [
   0.92,
   1,
   1.08,
   1.26
  ],
  "X_LINES": [
   [
    0,
    8,
    8,
    8,
    12,
    12,
    12
   ],
   [
    0,
    12,
    12,
    12,
    12,
    12,
    16
   ],
   [
    0,
    0,
    16,
    16,
    16,
    16,
    16
   ],
   [
    0,
    0,
    0,
    20,
    20,
    24,
    24
   ]
  ],
  "XRANGE_T": [
   0,
   614,
   614,
   678,
   743,
   808,
   872,
   937
  ],
  "XHEAD_W": [
   180,
   210,
   250,
   330
  ],
  "XCREST_H": [
   112,
   200,
   310,
   400
  ],
  "XSIGMA": [
   46,
   60,
   78,
   110
  ],
  "XDAMP": [
   3.4,
   2.8,
   2.3,
   1.9
  ],
  "XBREAK": [
   0.55,
   0.7,
   0.82,
   0.92
  ],
  "XSPRAY": [
   0.1,
   0.2,
   0.32,
   0.45
  ],
  "XCREST_W": [
   215,
   265,
   330,
   440
  ],
  "XCREST_HS": [
   0.5,
   0.75,
   1,
   0.88
  ],
  "XFEED_W": [
   46,
   60,
   78,
   108
  ],
  "X_CAP": 10,
  "X_PUSH": 85,
  "X_WINDUP": 0.18,
  "tierThresholds": [
   10,
   20,
   50,
   80,
   100,
   150
  ]
 },
 "1": {
  "key": "V",
  "slot": 1,
  "name": "Plop Plop",
  "type": "ST",
  "unlock": 20,
  "base": 1472,
  "rate": 23,
  "mp": 9,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 2,
    "targets": 1,
    "range": 360,
    "baseInterval": 1.088825,
    "recovery": 1.088825,
    "delay": 0.315759,
    "tick": 0.598854,
    "delayFrac": 0.29,
    "tickFrac": 0.55,
    "cooldown": 0,
    "mp": 9,
    "solverLines": 4,
    "solverRange": 360,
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
    "range": 360,
    "baseInterval": 1.088825,
    "recovery": 1.046947,
    "delay": 0.303615,
    "tick": 0.575821,
    "delayFrac": 0.29,
    "tickFrac": 0.55,
    "cooldown": 0,
    "mp": 9,
    "solverLines": 4,
    "solverRange": 360,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.27375,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 2,
    "level": 50,
    "lines": 2,
    "targets": 1,
    "range": 504,
    "baseInterval": 1.05616,
    "recovery": 1.015538,
    "delay": 0.294506,
    "tick": 0.558546,
    "delayFrac": 0.29,
    "tickFrac": 0.55,
    "cooldown": 0,
    "mp": 9,
    "solverLines": 4,
    "solverRange": 504,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.27375,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 3,
    "level": 80,
    "lines": 2,
    "targets": 1,
    "range": 552,
    "baseInterval": 1.05616,
    "recovery": 0.960145,
    "delay": 0.278442,
    "tick": 0.52808,
    "delayFrac": 0.29,
    "tickFrac": 0.55,
    "cooldown": 0,
    "mp": 9,
    "solverLines": 4,
    "solverRange": 552,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.27375,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 4,
    "level": 100,
    "lines": 2,
    "targets": 1,
    "range": 600,
    "baseInterval": 1.05616,
    "recovery": 0.960145,
    "delay": 0.278442,
    "tick": 0.52808,
    "delayFrac": 0.29,
    "tickFrac": 0.55,
    "cooldown": 0,
    "mp": 9,
    "solverLines": 4,
    "solverRange": 600,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.27375,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 5,
    "level": 150,
    "lines": 2,
    "targets": 1,
    "range": 648,
    "baseInterval": 1.05616,
    "recovery": 0.960145,
    "delay": 0.278442,
    "tick": 0.52808,
    "delayFrac": 0.29,
    "tickFrac": 0.55,
    "cooldown": 0,
    "mp": 9,
    "solverLines": 4,
    "solverRange": 648,
    "rawDelayFrac": 0.11875,
    "rawTickFrac": 0.27375,
    "solverTargets": 1,
    "solverCooldown": 0
   }
  ],
  "steps": [
   {
    "step": 1,
    "base": 2355.20005,
    "rate": 36.8,
    "percentAtMaxSkillLv": 7875.20005,
    "lines": 2,
    "targets": 1,
    "range": 648,
    "delay": 0.278442,
    "tick": 0.52808,
    "recovery": 0.960145,
    "baseDelay": 1.05616,
    "baseInterval": 1.05616,
    "cooldown": 0
   },
   {
    "step": 2,
    "base": 981.33357,
    "rate": 15.33334,
    "percentAtMaxSkillLv": 3281.33457,
    "lines": 6,
    "targets": 1,
    "range": 648,
    "delay": 0.380311,
    "tick": 0.144256,
    "recovery": 1.311418,
    "baseDelay": 1.44256,
    "baseInterval": 1.44256,
    "cooldown": 0
   },
   {
    "step": 3,
    "base": 2355.20005,
    "rate": 36.8,
    "percentAtMaxSkillLv": 7875.20005,
    "lines": 3,
    "targets": 1,
    "range": 648,
    "delay": 0.359937,
    "tick": 0.34132,
    "recovery": 1.241164,
    "baseDelay": 1.36528,
    "baseInterval": 1.36528,
    "cooldown": 0
   }
  ],
  "special": {
   "final": 2
  }
 ,
  "V_DUR": [
   1.05,
   1.15,
   1.5
  ],
  "VZONE_T": [
   0,
   280,
   280,
   280,
   300,
   320,
   340,
   360
  ],
  "V_STRIKES0": [
   0.33,
   0.72
  ],
  "V_PUSH": [
   10,
   6,
   24
  ],
  "tierThresholds": [
   20,
   50,
   80,
   100,
   150
  ]
 },
 "2": {
  "key": "B",
  "slot": 2,
  "name": "Big Splash",
  "type": "MT2",
  "unlock": 20,
  "base": 4299,
  "rate": 65,
  "mp": 14,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 4,
    "targets": 5,
    "range": 370,
    "baseInterval": 1.08,
    "recovery": 1.08,
    "delay": 0.4644,
    "tick": 0.1584,
    "delayFrac": 0.43,
    "tickFrac": 0.146667,
    "cooldown": 6,
    "mp": 14,
    "solverLines": 3,
    "solverRange": 370,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.35125,
    "solverTargets": 5,
    "solverCooldown": 6
   },
   {
    "stage": 1,
    "level": 20,
    "lines": 4,
    "targets": 5,
    "range": 370,
    "baseInterval": 1.08,
    "recovery": 1.08,
    "delay": 0.4644,
    "tick": 0.1584,
    "delayFrac": 0.43,
    "tickFrac": 0.146667,
    "cooldown": 6,
    "mp": 14,
    "solverLines": 3,
    "solverRange": 370,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.35125,
    "solverTargets": 5,
    "solverCooldown": 6
   },
   {
    "stage": 2,
    "level": 50,
    "lines": 5,
    "targets": 7,
    "range": 514,
    "baseInterval": 1.08,
    "recovery": 1.08,
    "delay": 0.4644,
    "tick": 0.1188,
    "delayFrac": 0.43,
    "tickFrac": 0.11,
    "cooldown": 6,
    "mp": 14,
    "solverLines": 3,
    "solverRange": 514,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.35125,
    "solverTargets": 7,
    "solverCooldown": 6
   },
   {
    "stage": 3,
    "level": 80,
    "lines": 6,
    "targets": 9,
    "range": 562,
    "baseInterval": 1.08,
    "recovery": 1.08,
    "delay": 0.4644,
    "tick": 0.09504,
    "delayFrac": 0.43,
    "tickFrac": 0.088,
    "cooldown": 6,
    "mp": 14,
    "solverLines": 3,
    "solverRange": 562,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.35125,
    "solverTargets": 9,
    "solverCooldown": 6
   },
   {
    "stage": 4,
    "level": 100,
    "lines": 7,
    "targets": 11,
    "range": 610,
    "baseInterval": 1.08,
    "recovery": 1.08,
    "delay": 0.4644,
    "tick": 0.0792,
    "delayFrac": 0.43,
    "tickFrac": 0.073333,
    "cooldown": 6,
    "mp": 14,
    "solverLines": 4,
    "solverRange": 610,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.234167,
    "solverTargets": 11,
    "solverCooldown": 6
   },
   {
    "stage": 5,
    "level": 150,
    "lines": 8,
    "targets": 14,
    "range": 658,
    "baseInterval": 1.08,
    "recovery": 1.08,
    "delay": 0.4644,
    "tick": 0.067886,
    "delayFrac": 0.43,
    "tickFrac": 0.062857,
    "cooldown": 6,
    "mp": 14,
    "solverLines": 4,
    "solverRange": 658,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0.234167,
    "solverTargets": 14,
    "solverCooldown": 6
   }
  ]
 ,
  "B_DUR": 2.4,
  "B_ANT": 0.35,
  "B_LAND": 0.9,
  "B_RANGE": 658,
  "B_CAP": 14,
  "B_PUSH": 54,
  "B_STUN": 1.3,
  "B_STUN_EMP": 1.7,
  "B_CD": 6,
  "B_SWEEP_V": 0.76,
  "B_TABLE_BY_TIER": [
   null,
   null,
   null,
   {
    "phases": 2,
    "cols": 7,
    "lines": 4,
    "rolls": 1
   },
   {
    "phases": 3,
    "cols": 9,
    "lines": 5,
    "rolls": 1
   },
   {
    "phases": 3,
    "cols": 11,
    "lines": 6,
    "rolls": 1
   },
   {
    "phases": 4,
    "cols": 13,
    "lines": 7,
    "rolls": 2
   },
   {
    "phases": 4,
    "cols": 15,
    "lines": 8,
    "rolls": 2
   }
  ],
  "BFORM": [
   null,
   null,
   null,
   {
    "body": "geyser",
    "bw": 124,
    "bh": 232,
    "form": "spikes",
    "fw": 170,
    "fh": 155,
    "sheet": "sheet"
   },
   {
    "body": "geyserSlush",
    "bw": 165,
    "bh": 250,
    "form": "spikes",
    "fw": 170,
    "fh": 155,
    "sheet": "sheet"
   },
   {
    "body": "geyser",
    "bw": 124,
    "bh": 232,
    "form": "pillarCarved",
    "fw": 120,
    "fh": 309,
    "sheet": "sheetBand"
   },
   {
    "body": "geyser",
    "bw": 124,
    "bh": 232,
    "form": "spirePressure",
    "fw": 105,
    "fh": 313,
    "sheet": "sheetBand"
   },
   {
    "body": "geyser",
    "bw": 124,
    "bh": 232,
    "form": "spirePressure",
    "fw": 105,
    "fh": 313,
    "sheet": "sheetBand"
   }
  ],
  "tierThresholds": [
   20,
   50,
   80,
   100,
   150
  ]
 },
 "3": {
  "key": "A",
  "slot": 3,
  "name": "Cold Cold",
  "type": "Buff",
  "unlock": 20,
  "buff": {
   "stat": "power",
   "base": 29,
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
    "baseInterval": 0.672,
    "recovery": 0.672,
    "delay": 0.2016,
    "delayFrac": 0.3,
    "tickFrac": 0,
    "cooldown": 24,
    "mp": 15,
    "value": 29,
    "duration": 12,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 1,
    "level": 20,
    "value": 29,
    "duration": 12,
    "cooldown": 24,
    "baseInterval": 0.672,
    "recovery": 0.646154,
    "delay": 0.193846,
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
    "value": 33,
    "duration": 13,
    "cooldown": 24,
    "baseInterval": 0.672,
    "recovery": 0.646154,
    "delay": 0.193846,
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
    "value": 37,
    "duration": 14,
    "cooldown": 24,
    "baseInterval": 0.672,
    "recovery": 0.610909,
    "delay": 0.183273,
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
    "value": 41,
    "duration": 15,
    "cooldown": 24,
    "baseInterval": 0.672,
    "recovery": 0.610909,
    "delay": 0.183273,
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
    "value": 45,
    "duration": 16,
    "cooldown": 24,
    "baseInterval": 0.672,
    "recovery": 0.610909,
    "delay": 0.183273,
    "mp": 15,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   }
  ],
  "special": {
   "stat": "power",
   "base": 29,
   "step": 8
  }
 ,
  "A_TABLE": [
   null,
   null,
   null,
   {
    "pct": 39,
    "dur": 12
   },
   {
    "pct": 44,
    "dur": 13
   },
   {
    "pct": 49,
    "dur": 14
   },
   {
    "pct": 55,
    "dur": 15
   },
   {
    "pct": 60,
    "dur": 16
   }
  ],
  "A_CAST": 0.7,
  "A_CD": 24,
  "tierThresholds": [
   20,
   50,
   80,
   100,
   150
  ]
 },
 "4": {
  "key": "S",
  "slot": 4,
  "name": "Hehe Cold",
  "type": "Buff",
  "unlock": 30,
  "buff": {
   "stat": "guard",
   "base": 45,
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
    "baseInterval": 0.672,
    "recovery": 0.672,
    "delay": 0.2016,
    "delayFrac": 0.3,
    "tickFrac": 0,
    "cooldown": 28,
    "mp": 18,
    "value": 45,
    "duration": 12,
    "solverLines": null,
    "solverRange": null
   },
   {
    "stage": 1,
    "level": 30,
    "value": 45,
    "duration": 12,
    "cooldown": 28,
    "baseInterval": 0.672,
    "recovery": 0.646154,
    "delay": 0.193846,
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
    "value": 49,
    "duration": 13,
    "cooldown": 28,
    "baseInterval": 0.672,
    "recovery": 0.646154,
    "delay": 0.193846,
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
    "value": 53,
    "duration": 14,
    "cooldown": 28,
    "baseInterval": 0.672,
    "recovery": 0.610909,
    "delay": 0.183273,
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
    "value": 57,
    "duration": 15,
    "cooldown": 28,
    "baseInterval": 0.672,
    "recovery": 0.610909,
    "delay": 0.183273,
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
    "value": 61,
    "duration": 16,
    "cooldown": 28,
    "baseInterval": 0.672,
    "recovery": 0.610909,
    "delay": 0.183273,
    "mp": 18,
    "range": 148,
    "lines": 1,
    "targets": 0,
    "solverLines": null,
    "solverRange": null
   }
  ],
  "special": {
   "stat": "guard",
   "base": 45,
   "step": 8
  }
 ,
  "S_TABLE": [
   null,
   null,
   null,
   {
    "dr": 45,
    "dur": 12,
    "plates": 2
   },
   {
    "dr": 49,
    "dur": 13,
    "plates": 3
   },
   {
    "dr": 53,
    "dur": 14,
    "plates": 3
   },
   {
    "dr": 57,
    "dur": 15,
    "plates": 4
   },
   {
    "dr": 61,
    "dur": 16,
    "plates": 5
   }
  ],
  "S_CAST": 0.8,
  "S_CD": 28,
  "S_KB_MULT": 0.25,
  "SFORM": [
   null,
   null,
   null,
   "berg",
   "wallLashed",
   "wallCarved",
   "wallPressure",
   "wallRampart"
  ],
  "tierThresholds": [
   30,
   50,
   80,
   100,
   150
  ]
 },
 "5": {
  "key": "D",
  "slot": 5,
  "name": "Seafood ByeBye",
  "type": "AOE",
  "unlock": 60,
  "base": 4684,
  "rate": 71,
  "mp": 32,
  "stages": [
   {
    "stage": 0,
    "level": 1,
    "lines": 5,
    "targets": 15,
    "range": 970,
    "baseInterval": 1.65,
    "recovery": 1.65,
    "delay": 0.429,
    "tick": 0.25575,
    "delayFrac": 0.26,
    "tickFrac": 0.155,
    "cooldown": 45,
    "mp": 32,
    "solverLines": 4,
    "solverRange": 970,
    "rawDelayFrac": 0.6875,
    "rawTickFrac": 0.084167,
    "solverTargets": 15,
    "solverCooldown": 45
   },
   {
    "stage": 1,
    "level": 60,
    "lines": 5,
    "targets": 15,
    "range": 970,
    "baseInterval": 1.65,
    "recovery": 1.65,
    "delay": 0.429,
    "tick": 0.25575,
    "delayFrac": 0.26,
    "tickFrac": 0.155,
    "cooldown": 45,
    "mp": 32,
    "solverLines": 4,
    "solverRange": 970,
    "rawDelayFrac": 0.6875,
    "rawTickFrac": 0.084167,
    "solverTargets": 15,
    "solverCooldown": 45
   },
   {
    "stage": 2,
    "level": 80,
    "lines": 7,
    "targets": 17,
    "range": 1002,
    "baseInterval": 1.65,
    "recovery": 1.65,
    "delay": 0.429,
    "tick": 0.1705,
    "delayFrac": 0.26,
    "tickFrac": 0.103333,
    "cooldown": 45,
    "mp": 32,
    "solverLines": 4,
    "solverRange": 1002,
    "rawDelayFrac": 0.6875,
    "rawTickFrac": 0.084167,
    "solverTargets": 17,
    "solverCooldown": 45
   },
   {
    "stage": 3,
    "level": 100,
    "lines": 9,
    "targets": 18,
    "range": 1034,
    "baseInterval": 1.65,
    "recovery": 1.65,
    "delay": 0.429,
    "tick": 0.127875,
    "delayFrac": 0.26,
    "tickFrac": 0.0775,
    "cooldown": 45,
    "mp": 32,
    "solverLines": 4,
    "solverRange": 1034,
    "rawDelayFrac": 0.6875,
    "rawTickFrac": 0.084167,
    "solverTargets": 18,
    "solverCooldown": 45
   },
   {
    "stage": 4,
    "level": 150,
    "lines": 12,
    "targets": 22,
    "range": 1066,
    "baseInterval": 1.65,
    "recovery": 1.65,
    "delay": 0.429,
    "tick": 0.093,
    "delayFrac": 0.26,
    "tickFrac": 0.056364,
    "cooldown": 45,
    "mp": 32,
    "solverLines": 4,
    "solverRange": 1066,
    "rawDelayFrac": 0.6875,
    "rawTickFrac": 0.084167,
    "solverTargets": 22,
    "solverCooldown": 45
   }
  ],
  "special": {
   "slam": true
  }
 ,
  "D_DUR": 3.4,
  "D_BREACH": 0.85,
  "D_SLAM": 1.95,
  "D_WAVE_SPAN": 1.2,
  "D_SETTLE": 2.2,
  "D_RANGE": 1066,
  "D_CAP": 22,
  "D_PUSH": 100,
  "D_STUN": 1.6,
  "D_STUN_EMP": 2.1,
  "D_CD": 45,
  "D_SLAM_R": 210,
  "D_TABLE_BY_TIER": [
   null,
   null,
   null,
   null,
   {
    "lines": 5,
    "geys": 0,
    "food": "foodNigiri",
    "ar": 0.5084,
    "sheet": "sheet",
    "segW": 391,
    "chunk": "chunk"
   },
   {
    "lines": 7,
    "geys": 5,
    "food": "foodMaki",
    "ar": 0.3433,
    "sheet": "sheetLashed",
    "segW": 425,
    "chunk": "chunkCarved"
   },
   {
    "lines": 9,
    "geys": 6,
    "food": "foodBoat",
    "ar": 0.373,
    "sheet": "sheetBand",
    "segW": 459,
    "chunk": "chunkCarved"
   },
   {
    "lines": 12,
    "geys": 7,
    "food": "foodFeast",
    "ar": 0.3684,
    "sheet": "sheetSpirit",
    "segW": 493,
    "chunk": "chunkCarved"
   }
  ],
  "D_RAIN_FROM": 8,
  "D_RAIN_FALL": 0.38,
  "tierThresholds": [
   60,
   80,
   100,
   150
  ]
 },
 "6": {
  "key": "Z",
  "slot": 6,
  "name": "Slap RollRoll",
  "type": "Basic",
  "unlock": 1,
  "base": 867,
  "rate": 14,
  "mp": 0,
  "stages": [
   {
    "stage": 1,
    "level": 1,
    "lines": 1,
    "targets": 1,
    "range": 178,
    "baseInterval": 1.043636,
    "recovery": 1.043636,
    "delay": 0.448764,
    "tick": 0,
    "delayFrac": 0.43,
    "tickFrac": 0,
    "cooldown": 1.043636,
    "mp": 0,
    "solverLines": 1,
    "solverRange": 178,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 2,
    "level": 10,
    "lines": 1,
    "targets": 1,
    "range": 190,
    "baseInterval": 0.984,
    "recovery": 0.946154,
    "delay": 0.406846,
    "tick": 0,
    "delayFrac": 0.43,
    "tickFrac": 0,
    "cooldown": 0.946154,
    "mp": 0,
    "solverLines": 1,
    "solverRange": 190,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 3,
    "level": 20,
    "lines": 1,
    "targets": 1,
    "range": 202,
    "baseInterval": 0.9184,
    "recovery": 0.883077,
    "delay": 0.379723,
    "tick": 0,
    "delayFrac": 0.43,
    "tickFrac": 0,
    "cooldown": 0.883077,
    "mp": 0,
    "solverLines": 1,
    "solverRange": 202,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0,
    "solverTargets": 1,
    "solverCooldown": 0
   },
   {
    "stage": 4,
    "level": 50,
    "lines": 1,
    "targets": 2,
    "range": 238,
    "baseInterval": 0.9184,
    "recovery": 0.883077,
    "delay": 0.379723,
    "tick": 0,
    "delayFrac": 0.43,
    "tickFrac": 0,
    "cooldown": 0.883077,
    "mp": 0,
    "solverLines": 1,
    "solverRange": 238,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0,
    "solverTargets": 2,
    "solverCooldown": 0
   },
   {
    "stage": 5,
    "level": 80,
    "lines": 1,
    "targets": 3,
    "range": 250,
    "baseInterval": 0.9184,
    "recovery": 0.834909,
    "delay": 0.359011,
    "tick": 0,
    "delayFrac": 0.43,
    "tickFrac": 0,
    "cooldown": 0.834909,
    "mp": 0,
    "solverLines": 1,
    "solverRange": 250,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0,
    "solverTargets": 3,
    "solverCooldown": 0
   },
   {
    "stage": 6,
    "level": 100,
    "lines": 1,
    "targets": 3,
    "range": 262,
    "baseInterval": 0.9184,
    "recovery": 0.834909,
    "delay": 0.359011,
    "tick": 0,
    "delayFrac": 0.43,
    "tickFrac": 0,
    "cooldown": 0.834909,
    "mp": 0,
    "solverLines": 1,
    "solverRange": 262,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0,
    "solverTargets": 3,
    "solverCooldown": 0
   },
   {
    "stage": 7,
    "level": 150,
    "lines": 2,
    "targets": 4,
    "range": 274,
    "baseInterval": 0.9184,
    "recovery": 0.834909,
    "delay": 0.242124,
    "tick": 0.4592,
    "delayFrac": 0.29,
    "tickFrac": 0.55,
    "cooldown": 0.834909,
    "mp": 0,
    "solverLines": 1,
    "solverRange": 274,
    "rawDelayFrac": 0.2375,
    "rawTickFrac": 0,
    "solverTargets": 4,
    "solverCooldown": 0
   }
  ],
  "steps": [
   {
    "step": 1,
    "base": 325.12512,
    "rate": 5.25,
    "percentAtMaxSkillLv": 1112.62512,
    "lines": 2,
    "targets": 4,
    "range": 274,
    "delay": 0.242124,
    "tick": 0.4592,
    "recovery": 0.834909,
    "baseDelay": 0.9184,
    "baseInterval": 0.9184,
    "cooldown": 0.834909
   },
   {
    "step": 2,
    "base": 390.15023,
    "rate": 6.3,
    "percentAtMaxSkillLv": 1335.15023,
    "lines": 2,
    "targets": 4,
    "range": 274,
    "delay": 0.277556,
    "tick": 0.5264,
    "recovery": 0.957091,
    "baseDelay": 1.0528,
    "baseInterval": 1.0528,
    "cooldown": 0.957091
   },
   {
    "step": 3,
    "base": 910.3502,
    "rate": 14.7,
    "percentAtMaxSkillLv": 3115.3502,
    "lines": 1,
    "targets": 4,
    "range": 274,
    "delay": 0.455331,
    "tick": 0,
    "recovery": 1.058909,
    "baseDelay": 1.1648,
    "baseInterval": 1.1648,
    "cooldown": 1.058909
   },
   {
    "step": 4,
    "base": 375.70019,
    "rate": 6.06667,
    "percentAtMaxSkillLv": 1285.70069,
    "lines": 3,
    "targets": 4,
    "range": 274,
    "delay": 0.354327,
    "tick": 0.336,
    "recovery": 1.221818,
    "baseDelay": 1.344,
    "baseInterval": 1.344,
    "cooldown": 1.221818
   }
  ]
 ,
  "Z_DUR": [
   1,
   1.05,
   1.35,
   1.2
  ],
  "Z_CHAIN": [
   0.52,
   0.64,
   1.01,
   0.7
  ],
  "Z_PUSH": [
   12,
   20,
   34,
   55
  ],
  "Z_EXTRA_W": {
   "trail": 0.6,
   "burst": 0.8,
   "shock": 0.5
  },
  "TS": [
   0,
   0.85,
   0.95,
   1.05,
   1.15,
   1.25,
   1.35,
   1.45
  ],
  "tierThresholds": [
   1,
   10,
   20,
   50,
   80,
   100,
   150
  ]
 },
 "7": {
  "key": "C",
  "slot": 7,
  "name": "Pengu Slide",
  "type": "Mobility",
  "unlock": 10,
  "mp": 8,
  "stages": [
   {
    "stage": 1,
    "level": 1,
    "distance": 252,
    "cooldown": 1,
    "cost": 8,
    "damage": 95,
    "targets": "null",
    "baseInterval": 0.31,
    "ready": false
   },
   {
    "stage": 2,
    "level": 10,
    "distance": 252,
    "cooldown": 1,
    "cost": 8,
    "damage": 95,
    "targets": "null",
    "baseInterval": 0.31,
    "ready": true
   },
   {
    "stage": 3,
    "level": 20,
    "distance": 266,
    "cooldown": 1,
    "cost": 8,
    "damage": 95,
    "targets": "null",
    "baseInterval": 0.31,
    "ready": true
   },
   {
    "stage": 4,
    "level": 50,
    "distance": 280,
    "cooldown": 1,
    "cost": 8,
    "damage": 95,
    "targets": "null",
    "baseInterval": 0.31,
    "ready": true
   },
   {
    "stage": 5,
    "level": 80,
    "distance": 294,
    "cooldown": 1,
    "cost": 8,
    "damage": 95,
    "targets": "null",
    "baseInterval": 0.31,
    "ready": true
   },
   {
    "stage": 6,
    "level": 100,
    "distance": 308,
    "cooldown": 1,
    "cost": 8,
    "damage": 95,
    "targets": "null",
    "baseInterval": 0.31,
    "ready": true
   },
   {
    "stage": 7,
    "level": 150,
    "distance": 322,
    "cooldown": 1,
    "cost": 8,
    "damage": 95,
    "targets": "null",
    "baseInterval": 0.31,
    "ready": true
   }
  ]
 ,
  "C_TIP": 0.28,
  "C_POP": 0.18,
  "C_DUR_MAX": 5,
  "C_CD": 1,
  "C_PUSH": 115,
  "C_STUN": 0.35,
  "C_MELT": 0.55,
  "C_BUDGET": [
   0,
   0,
   300,
   310,
   320,
   330,
   340,
   350
  ],
  "C_ICE_H": 15,
  "C_ICE_LEAD": 210,
  "C_ICE_FORM": 0.26,
  "C_ICE_REAR": 158,
  "tierThresholds": [
   10,
   20,
   50,
   80,
   100,
   150
  ]
 }
};
