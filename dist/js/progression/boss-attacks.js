// v55.11 — Ball standard for the four early NEL bosses (xxRome,
// Bosses & mechanics chat, 2026-12-31; spec:
// boss-mechanics/BOSS_ATTACKS_STANDARD.md). This module is the ONE
// home of the standard: every ball-standard boss reads these values
// and nothing is stored per-boss, so tuning the standard means
// editing this file only.
//
// Scope: ONLY the bosses of zones 9 (Punggol Coast, Lv1), 3 (Punggol,
// Lv3), 2 (Sengkang, Lv5) and 8 (Buangkok, Lv7). Every other boss
// keeps the legacy fan shot in game.js patrol, ranged style-3 mobs
// are untouched, and dungeon bosses (bossCast) never read this file.
export const BALL_STANDARD_ZONE_IDS=new Set([9,3,2,8])
// One ball every 5 s. The cycle INCLUDES the wind-up: the boss walks
// (contact threat only) for the first 4 s, charges for the last
// BALL_WINDUP_SECONDS, then fires exactly one ball.
export const BALL_CYCLE_SECONDS=5
// Visible charge/glow warning before each ball (the standard's 1.0 s
// warning floor for the early line). Aim is taken at the fire moment.
export const BALL_WINDUP_SECONDS=1
// Flat orb speed for the standard — identical form for every boss.
// It is the old fan's fastest early-stretch speed (245 + 2*35 = 315
// px/s at zone tier z=2) raised 10%: 315 x 1.1 = 346.5, rounded.
export const BALL_VELOCITY=347
// Ball damage scales with the ZONE LEVEL (never a flat number):
// Coast 22, Punggol 26, Sengkang 30, Buangkok 34.
export const ballDamage=zoneLevel=>20+2*zoneLevel
