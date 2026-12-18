# PenPen RPG v36.0 — Development handover

Baseline: v35.2 Complete Game. Scope: replace Pengy (character ID 7) with the approved Confectionery Sovereign v9 kit. The supplied README and ENGINE_INTEGRATION.md were read first. The untouched approved offline HTML, original asset manifest, native reference table and integration guide are retained in `docs/pengy-reference/`. Production uses live game formulas, not the reference table.

## Implemented skills

| Key | Slot | Unlock | Skill | Recovery multiplier | Damage multiplier |
|---|---:|---:|---|---:|---:|
| Z | 6 | 1 | Pastry Atelier | 1.65/1.75/1.95/2.10 | same |
| X | 0 | 10 | Pâtisserie Parade | 1.90 | 1.90 |
| V | 1 | 20 | Royal Entremet | 3.60 | 2.40 |
| B | 2 | 20 | Grand Dessert Carousel | 2.80 | 1.60 |
| A | 3 | 20 | Sugarcraft | 1.60 | none |
| S | 4 | 30 | Royal Icing | 1.60 | none |
| D | 5 | 60 | Palace of Sweetness | 3.50 | 1.75 |
| C | 7 | 10 | Frosting Slide | fixed motion | none |

Visual tiers start at levels 1, 10, 20, 30, 60, 100, 150; scales .70/.90/1.15/1.45/1.90/2.45/3.05. Ultimate levels 60/80/100/150/200 share the original 1186×616 WebP. Z uses 2/3/4 stages at Lv1/10/20 and .95s combo grace after recovery. Z/X/V repeat when held. Native other special MP, cooldowns, rank, line count and weights preserved; C 8 MP, fixed 1s cooldown, 520/620/720/830/940/1060 world units and .56/.59/.62/.65/.68/.72s duration by tier, with boundary adjustment. ST first hit .78 of recovery, final hit .92, with the 1.30 boss bonus applied once. Other multi-line hit windows follow supplied v9. Native crit, defense and overkill display accounting remain authoritative.

Recipe cap five, expiry 10s or 15s under Royal Icing. Successful Z/X/B builder contact grants one per cast, final Z stage one extra, active Sugarcraft one extra. Sugarcoat lasts 6s or 9s for new marks under Royal Icing. ST/D spend recipes only on a nonempty cast target set; +3% power per stack and +10% for targets marked at cast; marks consumed on first valid contact. No new generic stat boosts, stun or DOT. Sugarcraft and Royal Icing use native buff durations. Recipes, marks, pending effects and slide reset on class/map/death; transient state is not saved. Native shared build, stats, inventory, save schema, hosting and map data remain unchanged.

## Source and artwork

- `dist/js/combat/pengy-config.js`: approved constants, stage timing, tier/slide and native skill adaptation.
- `dist/js/combat/pengy-skills.js`: class controller, snapshotted targets/stats/mark eligibility, native damage scheduler, recipe, marks, buffs, swept slide motion and lifecycle.
- `dist/js/combat/pengy-art.js`: port of original procedural art, detailed material caches, keyframed effects, multi-layer ST assembly/glaze/decoration/hold/descent/compression/rupture, enhanced stand, frosting wake, original inset photograph, particle and draw passes. Uses camera-relative top for ST headroom and world anchors. Ultimate backdrop is a centered 88%×88% rectangle, tint, feather masks scaled from original 1348×700 canvas, fades and .92 max alpha; it is separate from the world attack. Ultimate rain choreography spans the cast-time visible region and uses a common floor from first target (or caster without targets), while native damage is calculated separately for actual selected targets. Mixed-height individual rain landing positions are not independently platform-mapped.
- `combat.js`, `motion.js`, `rehearsal.js`, `core/game.js`: native dispatch and lifecycle, slide physics and rehearsal. `core/app.js`: held slot input. `progression/classes.js`, `progression/progression.js`, `progression/techniques.js`, `core/data.js`: descriptions, class titles, live multipliers and retired moves. `render/renderer.js`, `render/skill-art.js`, `ui/hotbar.js`, `ui/panels.js`, `field-guide.html`: layer integration, current skill names, recipe/combo UI, icons and information.
- `dist/assets/skills/pengy/materials/penthouse-ultimate.webp`: exact supplied bytes, SHA-256 8020ff0d3790f7405e68f170dc64932d50ed3e3e02d7f84f80204520b578858c. Existing `p7.webp` is already byte-identical to reference, SHA-256 d41f4e9970787b3ab638dec4c89bfbf3fc66eb07f4f95845dd00f79f12f62cf1. Eight Pengy-specific icons generated from original procedural materials. Other 455 existing assets unchanged.

## Deliberate integration decisions and limitations

Internal Warrior role preserved to avoid changing native role-based progression, gear and numerical formulas; display identity updated. Retained existing innate 20% mitigation; removed former samurai-specific 50% reflection and obsolete generic boosts/shield. Existing native damage engine remains authoritative for real defense/critical/gear values; no live balance retuning. Artwork caches lazily generate at first use and reuse materials by tier, not a full prewarm of every tier. Large effects can be clipped by screen boundaries; native geometry and ST headroom take priority rather than shifting targets. The isolated Chromium harness used resident assets and actual production modules, because browser navigation to the hosted/local URL was blocked in this environment. It does not substitute for complete gameplay sessions, physical touch or native Windows testing; sustained frame-rate and first-cast latency are not benchmarked. Renderer comparisons are representative frames, not a pixel-equivalence claim. Mobile skill slots and bindings use the existing dispatch; no physical phone touch testing. Historical test expectations changed only for superseded Pengy kit and authorized icon changes; all existing skips retained.

## Release

Apply overlay on v35.2 only, stop server first, keep existing savefile contents. Complete and overlay contain root `Play PenPen RPG.bat` and explicit empty `savefile/`, never personal saves. Package version 36.0; no save migration. `docs/TEST_REPORT_v36.0.md` covers verification; `docs/MANIFEST_v36.0.json` gives release hashes, excluding itself. Proposed baseline pending user approval.
