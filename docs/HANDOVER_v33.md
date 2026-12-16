# PenPen RPG v33 — Mob aggro and movement

Baseline: v32.4.6. Package version: 33.0. No save migration.

## Runtime behaviour
- Regular and elite mobs patrol their existing spawn ranges until a positive damage hit from the player (including reflection). A miss or zero damage does not provoke them. Each mob acquires aggro independently; nearby untouched mobs do not join automatically.
- Aggro lasts until the mob dies or the map is reloaded, including revive/re-entry. Respawns use their original neutral spawn templates. No new saved fields.
- Pursuit uses the existing 1.56× active movement multiplier. Mobs move towards the player's horizontal position with no collision/separation or minimum distance, stop without overshooting, and may share identical coordinates. No cross-platform navigation is added.
- Combat ground territory: x=135 through map length minus 180. Elevated mobs stay on their supporting ledge with 14-unit edge clearance. Town/market territory is restricted to safe ledge corridors (30-unit edge clearance and 165-unit exclusion around protected landmarks, chests and nodes). Existing safe-town protections remain.
- Bosses retain proximity activation and original arena limits; positive damage also activates persistent pursuit. Ranged attacks still require the existing proximity range and vertical tolerance. Neutral mobs retain contact damage after play begins; player immunity and defense remain intact.
- Stun, bind (via existing stun mechanics), reservations and confusion interrupt or redirect pursuit. Knockback, pull and charge respect the expanded territory rather than snapping provoked mobs back to their spawn patrol bounds.
- No change to combat formulas, target caps, HP, rewards, progression, artwork, skills, damage-number style or launcher. Overlapping mobs can also overlap health bars and damage labels; each enemy still takes its own damage.

## Source changes
- `dist/js/combat/mob-movement.js`: lane/territory calculation, pursuit and displacement helpers.
- `dist/js/core/game.js`: transient aggro initialization, damage trigger and patrol movement integration.
- `dist/js/combat/{combat,motion,projectiles}.js`: use pursuit bounds for displacement.
- `tests/v33-mob-aggro.test.js`: eleven focused tests.

## Installation
Extract complete archive into a new folder and transfer existing `savefile/`, or overlay patch onto v32.4.6. Back up saves before replacing files. Use `Play PenPen RPG.bat`. No public hosting changes.

## Limits
Same-platform horizontal pursuit only; no jumping, dropping or platform pathfinding. Grouping changes practical combat efficiency, but mob HP/EXP and progression targets have not been recalibrated. Browser/Windows live gameplay and actual grinding time are not verified by headless tests. Skill redesign remains deferred.
