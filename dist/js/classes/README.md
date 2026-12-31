# Adding a class (modular class system — v54)

**New class = one pack folder + one registry line. Everything else
reads the registry.** Concretely, a new class touches exactly three
places, all inside this folder:

1. Its pack folder `dist/js/classes/<slug>/` (create it by hand or run
   `node tools/new-class.mjs <slug> "<Display Name>"`).
2. ONE line in `packs.js` — import the pack's manifest and append it
   to `PACK_CLASSES`.
3. ONE line in `registry.js` — import the pack's class object and
   append `defineClass(YOUR_CLASS)` to `CLASS_REGISTRY`.

No other file is edited. The engine derives everything else from the
pack manifest at module init: the heroes roster row, the class path +
titles + motion note, the technique table + basic name, the
SKILL_NUMBERS entry, the damage multiplier, the FX colour pair, the
cast-label colour, the cast voice, the boss factor, the art preload
lists, the quick-swap defaults and the tutorial swap wording. The one
manual exception is `local_server.py`: Python cannot import JS, so its
`HERO_COUNT` constant is raised by hand — and the roster-drift test
(`tests/test_v28_2_server.py`) asserts it equals the JS roster size, so
it cannot silently drift.

**Registry order is APPEND-ONLY forever.** Saves store the hero id as
the registry index; existing ids and their order never change. The
contract test (`tests/class-registry-contract.test.js`) pins this.

## The pack folder

- `manifest.js` — ALL class data in one LEAF module (it imports only
  the pack's own `skill-numbers.js`, so shared modules can import it
  without import cycles): identity (`id`, `slug`, `name`), class path
  (`role`, `weapon`, `mobilityName`, `titles`, `motionNote`), roster
  row (`heroRole`, `icon`, `accent`, `speed`, `power`, `rate`,
  `reach`, `basicText`, `basicName`), body (`bodyAsset`, `bodyWidth`),
  `unlocks` ({Z, X, C, V, B, A, S, D}), `numbers` (the SKILLS object),
  `techniques` (6 plain entries in the attack/buff shapes: MT1, ST,
  MT2, Buff A, Buff S, AOE), `fxColors` [primary, alt], `castColor`,
  `castVoice` [shape, startHz, endHz], `bossFactor` (0 = neutral),
  `damageMultiplier` (1 = unchanged), `legacy: false`.
- `skill-numbers.js` — the class's ONLY numbers file, in the standard
  SKILLS shape (slots "0".."7": X, V, B, A, S, D, Z, C). All damage %,
  lines, targets, range, delay/tick, cooldowns and tier scaling live
  here and nowhere else. Follow the standard timings (Z .45/0, X
  .60/.20, V .80/.25, B 1.00/.35 + 4s, A/S .40/.10 + 30s, D delay .5 +
  40s with cast animation clamped to the [3, 5]s band, C .8s) and the rebalance
  framework (Rate = 0.5% of per-line Base per SP).
- `skills.js` — the controller factory `(g) => kit` implementing
  `cast(slot, input)`, `update(dt)`, `paint(c, behind)`,
  `background(c, view)`, `reset()`, `release()`, `comboNext(slot)`,
  and optionally `body`, `pose()`, `effects`. Casts read every number
  through `spell()` / the pack's numbers module. `game.js` constructs
  any registry pack that carries a `controller` generically — no
  per-class wiring there.
- `effects.js` — pack-local palette/geometry helpers (optional).
- `assets/` — the pack's own sprites. Runtime copies the id-addressed
  path system needs are supplied alongside (generated FROM the pack
  masters, never from another class's art): body
  `dist/assets/characters/bodies/p<id>.webp`, ability icons
  `dist/assets/icons/abilities/<id>-0..7.webp`, weapon icon
  `dist/assets/icons/equipment/w<id>.webp`; fx sprites live in
  `dist/assets/skills/<slug>/` and are referenced from `skills.js`.

## The nine original classes: legacy adapters

`LEGACY_CLASSES` in `registry.js` wraps each original class's existing
modules by reference — heroes row, `classes.js` path, techniques row
and its `dist/js/skill-numbers/<class>.js` file. Nothing about them
moved or renumbered in v54; their controllers stay wired where they
always were (`game.js makeKit()` + dedicated Adventure fields, listed
as `wiring` on each adapter). Shared modules build the legacy entries
exactly as before and APPEND pack entries derived from the manifests.
`tests/ah-nine-class.test.js` pins a byte-identical resolved-spell
snapshot of all nine classes
(`tests/fixtures/legacy-spell-snapshot.json`), and the budget solver
in `progression.js` still calibrates over the original nine only, so
pack classes can never shift legacy numbers.

## The contract test

`tests/class-registry-contract.test.js` loops over `CLASS_REGISTRY`
and asserts for EVERY class: append-only sequential ids, all 8 numbers
slots with the standard timings, body/icon/weapon asset files exist,
finite stats + finite positive boss factor + finite resolved spells
(pack classes: fully specified, no undefined fields), a portable
save/load round-trip for the id, and a basic-attack delivery sanity
in a real Adventure. A new pack enrols automatically — if it fails,
the pack is not done.

## Ah Nine's kit at a glance

Psychic/gravity class (id 9, the worked example of this system) — no
Bits resource. Z Psychic Daggers (3-step combo, final ×1.25), X Blade
of Discipline (dagger swarm wave), V Railgun (ST beam), B Gravity Flux
(scripted lift → hold → slam; bosses never lift), A Phase
Amplification (damage buff), S Psychic Satellite (orbiting zap
satellite), D Satellite Crash (player-centred ulti), C Wormhole
(blink). Her body is the locked "Bing Bong" model in her pack's
`assets/` — not a PenPen model.
