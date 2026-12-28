# Adding a class (modular class system — fork-local)

Every class is declared through `defineClass()` in `registry.js` and
registered in `CLASS_REGISTRY`. A class definition carries: `id`, `name`,
`role`, `weapon`, `mobilityName`, `titles`, `accent`, `bodyAsset`,
`bodyWidth`, `basicText`, `unlocks` ({Z, X, C, V, B, A, S, D}),
`numbers` (the class's SKILLS object), `controller` (a `(g) => kit`
factory, or `null` for legacy classes), and `legacy`.

## The nine original classes: legacy adapters

`LEGACY_CLASSES` in `registry.js` wraps each original class's existing
modules by reference — heroes row, `classes.js` path, techniques row and
its `dist/js/skill-numbers/<class>.js` file. Nothing about them moved or
renumbered; their controllers stay wired where they always were
(`game.js makeKit()` + dedicated Adventure fields, listed as `wiring` on
each adapter). `tests/ah-nine-class.test.js` pins this: a byte-identical
resolved-spell snapshot of all nine classes
(`tests/fixtures/legacy-spell-snapshot.json`, generated from pristine
HEAD) must match after any registry work.

## Adding a NEW class (worked example: Ah Nine, id 9)

1. Create the pack folder `dist/js/classes/<name>/`:
   - `index.js` — the manifest (identity, accent, body asset + width,
     unlocks, titles). Export one class object.
   - `skill-numbers.js` — the class's ONLY numbers file, in the standard
     SKILLS shape (slots "0".."7": X, V, B, A, S, D, Z, C). All damage %,
     lines, targets, range, delay/tick, cooldowns and tier scaling live
     here and nowhere else. Follow the standard timings (Z .45, X .60/.20,
     V .80/.25, B 1.00/.35 + 4s, A/S .40/.10 + 30s, D 1.50/.50 + 40s,
     C .8s) and the rebalance framework (Rate = 2% of Base per SP).
   - `skills.js` — the controller factory `(g) => kit` implementing
     `cast(slot, input)`, `update(dt)`, `paint(c, behind)`,
     `background(c, view)`, `reset()`, `release()`, `comboNext(slot)`,
     and optionally `body`, `pose()`, `effects`. Casts read every number
     through `spell()` / the pack's numbers module.
   - `effects.js` — pack-local palette/geometry helpers (optional).
   - `assets/` — the class's own sprites. Runtime copies the legacy
     path system requires (see step 3) are generated FROM these masters.
2. Register it: import the manifest in `registry.js` and add ONE line —
   `defineClass(YOUR_CLASS)` — to `CLASS_REGISTRY`.
3. Legacy-table rows the engine still reads directly (each is a single
   appended row/entry, in stable id order; never renumber existing ids):
   - `dist/js/core/data.js` — one `heroes` entry (name, role, colour,
     icon, width, speed, power, rate, reach, basic text).
   - `dist/js/progression/techniques.js` — one row of 6 slot entries
     (MT1, ST, MT2, Buff A, Buff S, AOE D) + one `basics` name.
   - `dist/js/progression/classes.js` — one `paths` row (role, weapon,
     mobility name, 6 tier titles), one `motionNotes` line, and a
     `mobility()` branch reading the pack's slot-7 numbers row.
   - `dist/js/skill-numbers/index.js` — import the pack's SKILLS and
     append it to `SKILL_NUMBERS` (the array index IS the class id).
   - `dist/js/skill-numbers/class-multipliers.js` — one `id: 1.00` entry.
   - `dist/js/render/fx-paint.js` — append one `[primary, alt]` colour
     pair to `colors` (append only; existing indices must not shift).
   - `dist/js/core/game.js` — nothing to edit: `makeKit()` constructs
     any registry pack that carries a `controller` generically.
   - Assets the legacy path system addresses by id: a body copy at
     `dist/assets/characters/bodies/p<id>.webp`, ability icons
     `dist/assets/icons/abilities/<id>-0..7.webp`, and a weapon icon
     `dist/assets/icons/equipment/w<id>.webp` (all generated from the
     pack master, never from another class's art).
4. Do NOT touch the legacy budget solver in `progression.js`: it
   calibrates over the original nine classes only (`heroes.slice(0, 9)`)
   by design, so pack classes can never shift legacy numbers.
5. Tests: extend `tests/ah-nine-class.test.js`'s pattern — registry shape,
   numbers/timings, per-skill delivered line counts in a real Adventure,
   and re-run the whole suite. Note the handful of roster-count pins
   that legitimately move when a class is added (SKILL_NUMBERS length,
   asset accounting total, universal-loadout mirror count, the
   unsupported-save-id case) — update them with a `// fork:` comment.

## Ah Nine's kit at a glance

Psychic/gravity class inspired by Seulbi/Sylvi (Closers) — no Bits
resource. Z Psychic Daggers (3-step combo, final ×1.25), X Blade of
Discipline (dagger swarm wave), V Railgun (ST beam), B Gravity Flux
(scripted lift → hold → slam; bosses never lift), A Phase Amplification
(damage buff), S Psychic Satellite (orbiting zap satellite), D Satellite
Crash (player-centred ulti), C Wormhole (blink). Her body is an original
chibi-human sprite in her pack's `assets/` — not a PenPen model.
