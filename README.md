# PenPen RPG v37.4 — Repo cleanup

Personal save files (`savefile/*.json`, `savefile/*.bak`) are no longer tracked in git and are covered by `.gitignore`; local disk saves beside the game are unaffected. Version markers standardised on the current release across package.json, this README and the changelog file. No gameplay changes — v37.3 (held-combo casting + Lv150 freeze fixes), v37.2 (centred cooldown display), v37.1/v37.0 (shared I–VII tier ladder) are detailed in the changelog (`Version v37.4.md`).

# PenPen RPG v36.2 — Ah Pen

See docs/HANDOVER_v36.2.md for controls and docs/TEST_REPORT_v36.2.md for verification. Apply the overlay only to v36.1. Preserve existing savefile contents.

# PenPen RPG v36.1 — Pengu and Pendy

This update adds the Tidal Yokozuna and Ribbon Dancer skill sets to v36.0. Hold C to steer Pengu or tap C up to three times to glide with Pendy. Hold X to maintain Sakura Tempest. See docs/HANDOVER_v36.1.md and docs/TEST_REPORT_v36.1.md. The overlay targets v36.0. Keep existing savefile contents.

# PenPen RPG v36.0 — Pengy Confectionery Sovereign

Integrates the approved v9 pastry skill kit, original procedural materials and exact inset photorealistic penthouse background. Preserves native live combat budgets with v9 cadence/power multipliers, 2/3/4-stage Z, Recipe Stacks, Sugarcoat, enhanced MT2 stand, staged ST construction and long directional Frosting Slide. All eight other classes, saves, progression, maps, hosting and responsive controls remain intact. Apply the overlay over v35.2 after stopping the local server; preserve `savefile/`. See `docs/HANDOVER_v36.0.md` and `docs/TEST_REPORT_v36.0.md`. Approved offline preview and integration notes: `docs/pengy-reference/`.

# PenPen RPG v35.2 — Penman Dream Mage skill redesign

Integrates the supplied approved Penman controller and renderer, 16 original WebP assets and all eight skill evolution paths. Includes separate Z/X/V combos, Rested, Drowsiness, Dreamfall and Eternal Slumber sleep effects, restorative HP/MP ticks and directional Dream Warp. Existing class damage budgets, SP, equipment, maps, saves, hosting and responsive controls remain intact; Penman-specific recovery/cooldown exceptions follow the approved implementation. Apply the overlay over v35.1 after stopping the local server; do not delete `savefile/`. See `docs/HANDOVER_v35.2.md` and `docs/TEST_REPORT_v35.2.md`. Approved offline preview and integration notes are preserved in `docs/penman-reference/`.

# PenPen RPG v35.1 — Inventory and equipment UI overhaul

Responsive Inventory and Equipped navigation with labelled item cards, advanced filters, search, item comparisons, all seven equipped slots, faster replacement browsing and compact landscape layouts. Narrow windows (≤640 CSS px) use separate list/detail pages with scroll-position retention. Potion use stays inside Inventory. Equipment mechanics and save schema are unchanged. Apply over v35.0; stop the local server before replacing files. See `docs/HANDOVER_v35.1.md` and `docs/TEST_REPORT_v35.1.md`.

# PenPen RPG v35.0 — Scoopen skill redesign

All eight Scoopen skills follow the supplied approved HTML implementation: Sound Check, Sonic Resonance, Perfect Frequency, Bass Drop, Presto, Blue Refrain, Supersonic Concert and Bass Boost. The exact extracted renderer/controller source is adapted to production; the three original PNG material textures are shared and preloaded. Kujipen and the remaining classes, saves, maps, mobile HUD and hosting are preserved. Apply over v34.7. See `docs/HANDOVER_v35.0.md` and `docs/TEST_REPORT_v35.0.md`.

# PenPen RPG v34.7 — Compact mobile HUD

Smaller top panels aligned 4 CSS px from the safe top edge; quest uses the central top gap on wide compact landscape screens. The mobile hotbar hides duplicates of the primary attack, mobility and currently assigned side skills, plus empty extra shortcuts. Assigned extra slots remain visible and wrap as needed. Desktop retains all 14 slots. Apply over v34.6.1. See `docs/HANDOVER_v34.7.md` and `docs/TEST_REPORT_v34.7.md`.

# PenPen RPG v34.6.1 — Change PenPen panel

Cleaner top-left character display with visible Change PenPen hint at all viewport sizes. Compact roster behaviour unchanged. Apply over v34.6. See `docs/HANDOVER_v34.6.1.md` and `docs/TEST_REPORT_v34.6.1.md`.

# PenPen RPG v34.6 — Compact responsive HUD

At viewport width ≤1090 CSS px or height ≤650 CSS px, the left quick-switch roster is replaced by the existing portrait button labelled Family. Short landscape windows use a compact top HUD and a three-column bottom dock with all 14 hotbar slots and status meters. Large windows retain the original layout. Existing key bindings and gameplay unchanged. Complete and overlay ZIPs include an explicit empty root `savefile/` directory; overlays must preserve existing saves. See `docs/HANDOVER_v34.6.md` and `docs/TEST_REPORT_v34.6.md`.

# PenPen RPG v34.5 — Early progression, portable saves and pause menu

Lv1–10 EXP thresholds halved; four early boss kill quotas halved; Kaya Toast restores 150 HP. New pause navigation and JSON import/export. Local BAT opens a launch page; click Play to open a closable game tab. Stop the previous local server before applying the overlay and restart using the BAT. See `docs/HANDOVER_v34.5.md` and `docs/TEST_REPORT_v34.5.md`.

# PenPen RPG v34.4 — Kujipen Chaos Execution, Entropy Rift and Event Horizon

Approved ST material renderer, Entropy Rift and Event Horizon integrated. Apply over v34.3 or use the complete archive. See `docs/HANDOVER_v34.4.md` and `docs/TEST_REPORT_v34.4.md`.

# PenPen RPG v34.3 — Kujipen Void Reaver, Voidstep and Chaos Execution

Integrates the approved X/C/V controllers and procedural effects with original tier tables and provisional damage budgets. Twin Fang Combo and all other skills retained; adds eligible recovery cancellation and combo-aware skill info. Apply over v34.2.1 or use the complete archive. See `docs/HANDOVER_v34.3.md` and `docs/TEST_REPORT_v34.3.md`.

# PenPen RPG v34.2.1 — Complete damage-line sequences

Successful casts display every intended damage line, including visual-only lines after a lethal hit. Original hit timings, stack animation, combat balance and rewards are unchanged. Apply over v34.2 or use the complete archive. See `docs/HANDOVER_v34.2.1.md`.

# PenPen RPG v34.2 — Skill information and ranged balance

Standardized Skills tab for all nine PenPens, including each Kujipen combo step and locked skills. Ah Pen and Pen Ah offensive budgets, delays, hit counts and caps rebalanced with Golden Focus uptime and boss modifiers. Other seven classes and existing skill animations retained. Apply over v34.1 or use the complete archive. See `docs/HANDOVER_v34.2.md`.

# PenPen RPG v34.1 — Three-second regeneration ticks

Passive MP, equipment HP/MP regeneration and timed recovery buffs now pay together every 3 seconds of active gameplay. Average recovery rates retained; food, drinks, direct heals and full restores remain immediate. Existing saves compatible. Apply over v34.0 or use the complete archive. See `docs/HANDOVER_v34.1.md`.

# PenPen RPG v34.0 — Kujipen Twin Fang Combo

Replaces Kujipen Z only with the approved combo choreography, level-based target/step progression, spectral effects and live combo counter. Other skills and saves unchanged. Apply over v33.2 or use the complete archive. See `docs/HANDOVER_v34.0.md`.

# PenPen RPG v33.2 — Natural mob roaming

Regular and elite mobs briefly pause on spawn, then roam freely on their safe supporting platform with randomized destinations, short idle periods, speed variation and smooth acceleration/braking. Taking player damage immediately triggers the existing v33 pursuit. One common horizontal roaming behaviour; boss AI, vertical sprite motion, map populations, combat stats and saves unchanged. Apply over v33.1 or use the complete archive. See `docs/HANDOVER_v33.2.md`.

# PenPen RPG v33.1 — Early-map mob density

Punggol Coast 23, Punggol 33, Sengkang 44 and Buangkok 23 regular/elite spawn slots. Elite mobs, original surviving spawn IDs, progression, artwork and aggro retained. All other maps unchanged. Apply over v33 or use the complete archive. See `docs/HANDOVER_v33.1.md`.

# PenPen RPG v33 — Mob aggro and movement

Regular and elite mobs pursue after taking player damage, can overlap without separation, and stay on their supporting lane. Boss arena limits and protected town corridors remain. Respawns reset aggro; no save migration. Apply over v32.4.6 or use the complete archive. See `docs/HANDOVER_v33.md`.

# PenPen RPG v32.4.6 — Damage number animation

Immediate 30 CSS px rise over 0.8 s, full opacity for 0.32 s, linear fade for 0.48 s, no impact enlargement. Bold italic Arial with preview colours and 3-unit outline; existing 27/30 font sizes and 23-unit pitch retained. Independent attack stacks, reward text and gameplay unchanged. Apply over v32.4.5 or use the complete archive.

# PenPen RPG v32.4.5 — Independent damage stacks

Each cast owns a separate damage stack per enemy. Newer casts paint in front of older casts; delayed hits stay in the original cast. Font sizes, spacing, reward text, damage and saves unchanged. Apply over v32.4.4 or use the complete archive.

# PenPen RPG v32.4.4 — Compact larger damage numbers

Normal/critical damage: 27/30 world units and CSS-pixel minimums. Tight 23-unit baseline pitch with slight digit-edge overlap, and explicit top-to-bottom damage painting. EXP/Tuna and gameplay unchanged. Apply over v32.4.3 or use the complete archive.

# PenPen RPG v32.4.3 — Larger damage numbers

Normal/critical damage increases from 20/23 to 24/27 world units, with matching CSS-pixel minimums. Uniform stack pitch increases from 32 to 36. EXP/Tuna labels, colours and all gameplay mechanics remain unchanged. Apply over v32.4.2 or use the complete archive.

# PenPen RPG v32.4.2 — Nameplate-relative combat text

Normal damage matches the 20-unit player name, critical damage is 23 units and EXP/Tuna rewards are 18 units. All three have matching CSS-pixel minimums. Uniform stack pitch is 32 units (minimum 32 CSS px). Reward colours, lifetimes and combat mechanics unchanged. Apply over v32.4.1 or use the complete archive.

# PenPen RPG v32.4.1 — Combat text readability

Larger damage numbers (16/18 CSS px), 19 px fixed stack pitch, smaller two-colour EXP/Tuna kill rewards. Visual-only update; no save or balance changes. Apply the patch over v32.4 or use the complete archive.

# PenPen RPG v32.4 — Equipment enhancement balance

Percentage scrolls, dynamic uncapped stars, increasing star bonuses and 2% odds from star 31. Potential, rarity drops and item-level income-based prices revised. Existing saves migrate with permanent pre-v32.4 backup. See `docs/HANDOVER_v32.4.md`. Apply the patch over v32.3 or use the complete archive.

# PenPen RPG v32.3 — Dynamic skill level caps

Each unlocked trainable skill is capped at character level; Max spends only up to the cap and available shared SP. Excess allocations from older saves return to the shared pool. Save format remains 5; the local server preserves a permanent pre-v32.3 backup. See `docs/HANDOVER_v32.3.md`. Apply over v32.2 or use the complete archive.

# PenPen RPG v32.2

Effective basic attack interval in seconds, total damage per target in Skills, and dedicated single-target damage advantage at equal SP. See `docs/HANDOVER_v32.2.md` and `docs/CLASS_BALANCE_v32.2.json`. Install over v32.1; no save migration.

# PenPen RPG v32.1

Nine distinct attack clocks, class-scaled casts and damage balance. See `docs/HANDOVER_v32.1.md` and `docs/CLASS_BALANCE_v32.1.json`. Install over v32.0; no save migration.

# PenPen RPG v32

One classic damage skin, fixed 12-line preview spacing, individual stacked numbers, 12 damage-line cap, preserved nominal damage budgets and shorter non-Ultimate effects. Install over v31.3. No save schema change.

# PenPen RPG v31.3

Combat and progression overhaul. See `docs/HANDOVER_v31.3.md` and `docs/COMBAT_BALANCE_v31.3.json`. Existing saves migrate on load with permanent pre-v31.3 disk backup. Apply the patch over v31.2 or use the complete game. All maps and artwork remain unchanged.

# PenPen RPG v31.2 — Equipment expansion

Gloves, Shoes and Belt join Weapon, Top, Bottom and Hat. All three new types support Potential, scrolls, stars, purchase, drops and quick sell; equip slots are per-PenPen while Weapon remains shared. New slots are initially empty. Existing gear and saves are retained.

Back up `savefile/`, then extract the full game to a new folder or overlay the v31.2 patch on v31.1. Run `Play PenPen RPG.bat`. A permanent pre-v31.2 disk save backup is created on migration. See `docs/PenPen_RPG_v31.2_Handover.md` and `docs/TEST_REPORT_v31.2.md`.

## Previous release

# PenPen RPG v31.1 — shared family weapon

All nine PenPens use one equipped weapon. Equipping, unequipping and weapon enhancement apply to the whole family; weapon levels and rarities remain. Old inventory items and enhancements migrate without merging or deleting valid items. The selected PenPen’s previous weapon becomes the shared weapon, including an empty slot. Armor stays independent.

Install over v31.0, or use the full game archive. Back up `savefile/` before upgrading. The local server keeps `savefile/penpen-save.pre-v31.1.json` on first migrated disk save. See `docs/PenPen_RPG_v31.1_Handover.md` and `docs/TEST_REPORT_v31.1.md`.

## Previous release

# PenPen RPG v31.0 — Downtown Line expansion (grey-box preview)

Adds 16 DTL maps from Telok Ayer to Expo, starting at Lv120 and advancing by two levels per map. DT31 Tampines West and DT33 Tampines East are not playable. Tampines (Lv146) is a safe town with four shops, free recovery and three once-per-round landmark stamps bridging Lv146–148. There are 15 new combat encounters, 30 regular species and 15 bosses. All DTL backgrounds and thumbnails are plain neutral grey; enemy illustrations are temporary reused sprites under new unique keys.

Entry: complete Downtown's boss first clear and reach Lv120. The existing CCL milestone remains Lv108; gain the intervening 12 levels through existing combat/EXP. Reborn now requires Lv152, all 59 active map visits and first clears of all 44 CCL/DTL bosses. Existing saves and campaign IDs are retained.

Back up `savefile/`, extract the complete game to a new folder and copy your save folder, or overlay the patch on v30.13.2. Run `Play PenPen RPG.bat` on Windows.

See `docs/PenPen_RPG_v31.0_Handover.md` and `docs/TEST_REPORT_v31.0.md`.
