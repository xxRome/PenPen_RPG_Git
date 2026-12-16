# PenPen RPG v33.2 — Natural mob roaming

Baseline: v33.1. Package: 33.2.

## Behaviour

All regular and elite mobs use one horizontal roaming state machine: spawn pause -> walk towards a randomly selected point within their entire existing safe platform territory -> short idle -> new random destination. Walking intervals are randomly 1.5–5.0 s (may end sooner on destination arrival), resting intervals 0.5–2.5 s after braking, initial spawn pause 0.15–0.45 s, and per-spawn roaming speed 85–115% of existing base movement speed. Acceleration and braking take 0.15 s for a full speed change. Random turn hazard 0.1/s, sampled as exponential waiting time; approximately 9.5% probability of a turn in one second of uninterrupted walking. Destination arrival and ledge edges stop safely. Mobs can overlap freely; no separation or jumping between platforms.

Any positive player damage immediately overrides spawn, idle and walking states, using v33's existing 156% base patrol speed pursuit. Pursuit stays active until death/map reload; stun, reservation and confusion continue to interrupt movement. Respawns start with fresh transient roaming fields and no aggro. Roaming uses a separate deterministic RNG per mob, seeded from the existing mob seed and ID, with respawn time salt. This does not consume combat RNG or mutate spawn templates. Boss patrol, proximity activation and arena bounds are unchanged. Protected town corridors are retained. Existing vertical bouncing/hovering and sprite animation are intentionally unchanged: no new species-specific movement types.

## Runtime changes

- `dist/js/combat/mob-movement.js`: full safe territory for regular roaming and displacement, state initialization, random destinations and speed/timing, smooth movement.
- `dist/js/core/game.js`: initialize transient state on load/respawn and clear roaming velocity during immobilization.
- `dist/js/combat/combat.js`: use existing safe territory for regular mob displacement regardless of aggro.

No new save fields, save migration, mob density adjustments, combat stat changes, skill changes, loot/reward changes, respawn delay changes or artwork changes. v33.1 retains 23/33/44/23 non-boss spawns in Punggol Coast/Punggol/Sengkang/Buangkok. All 59 layouts and 4,607 spawn records preserved. Grinding efficiency may change as mobs move beyond their original spawn lanes; no recalibration or live playtesting performed.

Installation: extract the complete archive into a new directory and copy existing `savefile/`, or overlay the patch onto v33.1. Back up saves first. Windows `Play PenPen RPG.bat` included. Hosting unchanged.
