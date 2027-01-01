# PenPen RPG | Authoritative skill design and HTML preview guide

Revision 4 • 28 December 2026 • Shared by 6.2 Sol Instant and Muse Wonder • Applies to PenPen RPG skill work

**What changed in Rev 4:** the v52.07 balance framework replaces the old Basic/MT/ST/Ultimate hierarchy (§2.8, §3); the flat v52.03 timing standard is now an explicit table (§5); hit-stop is removed game-wide (§2.5, §5, §7); delivery honesty is strengthened to xxRome's measured Lv363 dummy standard (§2.7); rear eligibility is standardised to REAR = 135 px (§5); ulti centring is a standing rule (§2.6); the roster is ten classes and grows via the registry — coverage is per `CLASS_REGISTRY`, never a hardcoded count (§2.10); Ah Nine joins the class-identity list with her permanent-props exception (§2.4); the modular class system (one pack folder + one registry line) is documented (§10); finished effects are sprite assets, not procedural shapes (§6); Penman X and Pengu Slide are noted as the standing mob-displacement exceptions (§5); game jump values replace the old preview figures (§5); skill naming is xxRome's fixed name set + auto tier numeral (§2.2).

## 1. Start here

Use this guide for every new skill and requested redesign. Both models follow the same design rules, player-level progression and acceptance tests. Changing model never resets a decision.

1. Identify the requested class, skill keys, latest authorised baseline, approved work to preserve and requested output. If asked for a concept, deliver a concept. If asked for a working preview, build it.
2. Read the class brief and the existing preview or game files supplied for the task. Record the actual version or filename. Do not infer repository access, approval or current game behaviour from chat history.
3. Apply §2 before designing art or writing code. Specify the Tier VII sequence, work backwards to unlock, then implement and test in the canonical arena.
4. Keep one current HTML per class. Save a recoverable checkpoint before replacing an approved version. Change only the requested skills and necessary dependencies.
5. Deliver the preview with evidence and outstanding issues. Moving on does not lock a skill. Only xxRome's explicit approval locks the identified revision. Game implementation requires the separate release checks in §9.

**Authority.** xxRome's latest explicit direction governs the stated scope. `UNIVERSAL_TIER_LADDER.md` governs progression timing; §2 is its synchronised design reference, not an independent ladder. `Game_Dev_Guidelines.md` governs implementation safety, testing and release. This orchestrator governs skill design and preview workflow. The approved 1,200 ms combo reset standard in §5 supplements the ladder. Resolve conflicting copies before implementation. `HUD_STANDARD.md` governs exact preview UI, IDs and styling. Approved class specifications supply the individual values and documented exceptions. Older guides, examples and model preferences cannot silently override these rules. Report unresolved conflicts and continue unaffected work.

**Rule strength.** MUST means required. DEFAULT applies unless a skill specifies a reason to differ. MAY describes an option. A missing tool leaves the corresponding check unverified. It never converts a requirement into a pass.

**Handoff between models.** Send the current orchestrator, universal ladder, game development guidelines and HUD standard plus a short task brief identifying the baseline, canonical template revision, class assets, locked decisions, open issues and next action. Link or attach the required working inputs. When side chats or repository access are unavailable, continue in the current chat with the available files. Keep one master copy of the standards. Report proposed changes back instead of maintaining model-specific forks.

## 2. One player-level clock — universal tier ladder (merged 2026-12-21)

### 1. Global level ladder

| Tier | Player levels | Skill unlock events |
|---|---|---|
| I | 1–9 | Z |
| II | 10–19 | X, C |
| III | 20–49 | V, B, A; S at Lv30 |
| IV | 50–79 | D at Lv60 |
| V | 80–99 | — |
| VI | 100–149 | — |
| VII | 150+ | — |

Evolution boundaries: **10 / 20 / 50 / 80 / 100 / 150**. Lv30 and Lv60 unlock skills only; they must not advance existing skills' evolution. Tier VII remains the maximum above Lv150.

### 2. Universal skill roles and unlocks

| Key | Z | X | V | B | A | S | D | C |
|---|---|---|---|---|---|---|---|---|
| Role | Basic attack | MT1 | Single target | MT2 | Buff 1 | Buff 2 | AoE ultimate | Mobility |
| Unlock level | 1 | 10 | 20 | 20 | 20 | 30 | 60 | 10 |
| Unlock tier | I | II | III | III | III | III | IV | II |

Unlocked names use a stable skill name followed by the global Roman tier, e.g. Dream Sanctuary III at Lv30 or Eternal Slumber IV at Lv60. Locked skills retain their base name and show their unlock requirement. Class-specific secondary mechanics remain valid. Shipped naming is xxRome's fixed name set (63 names, v50.27) with the tier numeral appended automatically by the game: designers supply the fixed base name only and never hand-append tiers in tables.

### 3. Combo progression

- Default: gain one playable input step at each global tier boundary after the skill's unlock tier, up to its approved cap.
- Design the full Tier VII choreography first; lower tiers normally use a prefix. Define shortened-chain completion, finisher benefits, reset windows and hold behaviour explicitly.
- Approved fixed-length sequences, mechanically dependent steps (e.g. grab/throw), and custom tier-indexed schedules are exceptions. Do not split a required sequence or alter existing approved combo counts without approval.
- Input steps are distinct from projectiles, waves, damage lines, summons and internal animation beats.
- Example only, not a statement of current Penman runtime: Z 2/3/4/5/6/7/7; X –/2/3/4/5/6/6; V –/–/3/4/5/6/7 across I–VII.

Reference default (use the existing shared runtime helpers rather than duplicating thresholds):

```js
import { tierOf, comboStepsForTier } from '../progression/tiers.js';
function stepsAt(level, skill) {
  if (!skill.combo || level < skill.unlock) return 0;
  return comboStepsForTier(skill.maxSteps, tierOf(level),
    tierOf(skill.unlock), skill.startSteps);
}
```

The example assumes a module in `dist/js/combat/`; adjust import path as needed. Explicit approved schedules take precedence over this default.

### 4. Model ladder — creative direction

Each new redesign should aim for meaningful evolution at each available rung. A distinct model is desirable where appropriate, but not mandatory: animation, choreography, material, effects or approved mechanical progression can communicate evolution. Reuse approved models across adjacent tiers when appropriate; represent reuse explicitly in a seven-rung mapping. Do not invent props for model-free skills or replace approved artwork merely to fill a rung.

| Tier | Suggested model character |
|---|---|
| I | Simple, restrained, basic materials |
| II | Refined craft, better construction |
| III | Professional, recognisable signature details |
| IV | Advanced, ceremonial or engineered |
| V | High-end, sophisticated or technological |
| VI | Exceptional, advanced or otherworldly, as appropriate |
| VII | Peak class identity; celestial, technological, royal, oceanic or other thematic culmination |

Class identity guides the arc: Ah Pen celestial banana weaponry; Pen Ah advanced military technology; Kujipen cosmic void; Scoopen concert-scale acoustics; Penman dream constructs; Pendy ribbons; Pengu tides; Pengy royal confectionery; Pinkypen telekinetic constructs; Ah Nine psychic/gravity (SingHealth nurse "Bing Bong"; screaming carrot pen + vertical Berangan banana — both props permanent, visible even at idle: her documented exception to the props-only-during-attacks rule). These are creative examples, not instructions to replace existing assets.

PenPen models remain exactly as shipped when not attacking; only skill effects, animations and weapons/props change, and props appear only during attacks — Ah Nine's permanent props (above) are the documented exception.

At the combo cap, further tiers may improve models, effects or approved mechanics. For new visual upgrades, compare the same step and phase at adjacent tiers and inspect motion at actual gameplay scale. A new asset ID alone is not evidence of improvement. Recolour or glow alone is generally insufficient for a claimed major model redesign, but can be a valid modest visual enhancement.

### 5. Effects ladder — creative direction and performance

| Tier | Suggested effects character |
|---|---|
| I | Clean anticipation, contact and dissipation; restrained particles and trails |
| II | Richer trails and small secondary effects |
| III | Layered impacts and appropriate material debris or decals |
| IV | Heavier impacts and finite lingering effects |
| V | Secondary beats, echoes or aftershocks where appropriate |
| VI | Advanced or thematic effects matching the class identity |
| VII | Peak spectacle, readable finale and optional delivery evolution |

These are guidelines, not mandatory particle counts, animation lengths or beat counts. Preserve approved timings and damage schedules. Use bounded lifetimes, pooling, cached artwork, adaptive rendering quality and class-specific effect caps. Clean up effects on expiry and appropriate map/class/death transitions. Rendering quality must not change combat results. Prioritise perceived quality at gameplay scale over asset resolution or complexity. Preserve mobile readability and performance; do not introduce smoke, shake or other effects prohibited by a class specification.

### 6. Area, targeting and hitbox ladder

Specify range, geometry, target caps, penetration and impact radius in approved per-skill tables. Area may grow at global evolution boundaries where approved; do not invent range increases solely to fill a tier.

| Skill | Typical growth (not a mandatory rebalance) |
|---|---|
| Z | Modest reach or coverage |
| V | Focused single-target coverage; approved penetration exceptions |
| X / B | Wider or longer multi-target coverage |
| D | Larger area where specified |
| A / S / C | Radius or movement distance only where justified |

Damage-bearing visuals should communicate actual damage coverage. Decorative trails, glows, residue and cinematics may extend beyond it if they do not imply additional damage. Distinguish target acquisition, projectile collision, damage area and decorative visuals.

Forward cones or trapezoids are suitable where approved. Define near/far widths, vertical tolerance, forward range and rear coverage in consistent units. The near region must cover the player model for applicable direct attacks, including overlapping mobs, without granting excessive rear reach. Preserve approved rear margins and mirror geometry for both facings. A roughly 10% far-edge widening is optional only where explicitly specified; it is not a global multiplier. Test elevated platforms, airborne casts and boundaries.

**Ulti centring.** ALL ultis (D) — backgrounds, assets AND hitbox — are centred on the player at cast: exactly horizontally centred (player at 50% width), vertically the player sits at 30% from bottom / 70% above. No forward/facing offsets. Documented exception: Pinkypen D's entry path (props start behind her, then crash down and land near the middle) is canon — do not symmetrise it.

### 7. Delivery and collision

Delivery may evolve at any approved global tier; late-tier autonomy or portals are creative options, not requirements. Preserve approved earlier delivery changes.

When the firing origin changes, distinguish:

- Close-range eligibility: player model/body coverage, with approved rear margin.
- Forward aiming region: approved skill aiming origin and geometry.
- Projectile spawn: actual muzzle, weapon, summon or portal.
- Collision: actual projectile trajectory and approved damage geometry.

Do not move body coverage forward with a portal or muzzle. Eligible overlapping targets must remain reachable through the approved trajectory or close-range contact mechanism; eligibility alone must not cause arbitrary damage through obstacles or outside the approved mechanic.

Ordinary non-piercing physical projectiles hit the first eligible enemy contacted. Preserve explicitly approved piercing, homing, locked-target, boss-priority, beam, sweeping and artillery mechanics. Target acquisition priority does not automatically override physical collision. Use swept collision where appropriate to prevent tunnelling. Respect target caps, penetration limits, impact timing and duplicate-hit rules. Do not replace approved mechanics with a universal collision rule.

**Delivery honesty (xxRome's measured standard, Lv363 dummy).** Displayed lines = delivered lines. A lone in-range mob takes the same lines and damage point-blank, near, mid and far, in both facings. One hit per cast: over-time and stream skills convert to their full lines at first contact — the approved exception pattern is an open-ended hold-stream (e.g. Ah Pen V), which must be documented as a stream in the skills window, never silently exempt. Visuals must match the actual logic and hitboxes. All former delivery exemptions are CLOSED (rulings: Pengu X deals full damage on first contact; Pinkypen B delivers uniform lines; Pinkypen X is capped at 3 ticks). Skills-window truth: the in-game skills panel must match the actual game surface exactly (verified 0 mismatches, v52.11); any numbers or delivery change must re-verify panel parity, with stream-type skills shown via the panel's metrics-block pattern.

### 8. Standing design and balance rules

1. Design backwards from Tier VII for new skills, then simplify to the unlock tier.
2. All evolution-related changes occur on global boundaries. Explicit skill unlocks at Lv30/Lv60 and cast-time mechanics are not evolution events.
3. Meaningful progression is a design objective; intentional repeated model/effect rows are valid. Existing approved assets and mechanics remain intact until redesign is authorised.
4. Damage, lines, targets, range, recovery, cooldown, buff strength/duration and mobility follow approved tables and native formulas. No unrequested rebalance. Area and combo changes can affect balance and require review.
5. Balance follows the v52.07 rebalance framework (xxRome, 2026-12-28), which supersedes the old Basic/MT/ST/Ultimate hierarchy and all v36.9-era bases. Damage per line = Base Damage × (Base% + (Skill Lv − 1) × Rate%); Skill Lv = 1 on unlock + 1 per SP spent (SP 4/lv since v57.02; SP is derived from level and spend, never stored as a counter). Rate% = exactly 2% of Base% per SP (Base 100 → rate 2 → 102, 104, …); rates are fractional where 2% is not whole (Base 110 → rate 2.2), stored to 2 decimal places, while Base% values are whole numbers — do NOT floor rates to whole numbers. Per-skill growth caps at 1.75× base at the SP cap. Slot targets, per-cast totals relative to a basic Z press: Z ≈ 100% per press (combo finisher ×1.25), with a basic DPS anchor of ≈ 222.5%/s; MT1 (X) = 2.5× basic DPM; MT2 (B) = 4× basic DPM; ST (V) = 5× basic DPM; Ulti (D) ≈ 15× basic DPS per cast (≈ 15 s of basics; e.g. Ah Nine D ≈ 3,300% total). A/S buffs and summon/assist damage sit OUTSIDE this numbers framework unless a class spec says otherwise. Formula core: Weapon = (10 + ItemLv) × Quality; Attack = 10 + (Lv − 1) + AP + charms + flat (AP 5/lv); Base Damage = (4 × Attack) × Weapon / 100 + 50. Shipped per-class skill-numbers tables remain the authority for existing values; this framework governs new designs and rebalances. There is no TTK-based balancing (scrapped). Compare damage on a defined basis — per line, cast, complete chain, per target and sustained DPS as appropriate — within this framework. **Shipped slot standards (xxRome, 2027-01-01) govern the shipped slots and supersede the framework slot targets above for D, B and F:** Ulti (D) standard (v56.41) — Base 400 / Rate 2.00 for every class, lines/targets 6/8 at Lv60, 8/12 at Lv80, 10/16 at Lv100, 12/20 at Lv150, one simultaneous payment timestamp for the whole target set (Penman finale bed visual-only for damage; Pinkypen x2/x4 splits removed; Pengy D power factor 1.75 to 1). MT2 (B) standard (v57.00) — B auto-casts while the player is attacking (no press, no locks, no displacement), fixed 8 s cooldown (attack speed does not shorten it; equipment CDR applies), MP 14, Base 200 / Rate 1.00, lines/targets/range 5/5/450 at Lv20 to 9/13/730 at Lv150, four-direction centred hit area, per-class single damage moments (Kujipen burst-anchored per mob is the documented exception). Lv400 capstone (F) standard (v56.39) — shared AoE + DoT zone core, Base 300 / Rate 1.50, Mastery I-V adds lines and range only. The per-class skill-numbers files carry the shipped values.
6. Preserve class identity, fixed mechanical sequences, approved exceptions and the existing damage-number display cap without changing actual damage.
7. Older approved builds are preserved until migration is requested. Do not import legacy thresholds into new designs.
8. A progression alignment task corrects inconsistencies; new artwork, choreography redesign and mechanical rebalancing require separate approval unless explicitly included in scope.

### 9. Runtime, HUD and preview synchronisation

Use the shared tier resolver and authoritative class configuration for unlocks, executable stages, model/effect mappings and statistics. Prefer seven-rung mappings with explicit repeated entries where fewer assets exist. Do not duplicate raw evolution thresholds in controllers, renderers, previews or UI. Unlock events and non-evolution conditions may use their own approved values.

| Component | Required behaviour |
|---|---|
| Combat | Execute only unlocked skills and stages; use resolved tier and approved statistics |
| Models / VFX | Select the configured rung; no obsolete level-based quality switches |
| Skill names | Stable base name + global Roman tier when unlocked |
| Icons | Correct skill artwork, unlock state and cooldown |
| Combo counter | Top-left of skill icon; next executable step / unlocked maximum; at rest 1/max; wrap/reset correctly |
| Non-combo / locked skills | No misleading active combo counter |
| Skill tab | Actual stages, damage/line weights, hit counts, target caps, range, MP, recovery, cooldown and buff data as applicable; distinguish base from modified values |
| Preview | Same resolved progression and approved choreography as runtime; standalone previews may mirror the shared data with parity tests |
| Level-up | Refresh affected UI and progression immediately; handle active casts safely |
| Class switch / save load | Recalculate from current level and class; clear or preserve transient state according to approved lifecycle rules |

Active casts should retain their approved cast-time snapshots where required; a tier transition must not duplicate hits, corrupt combo state or leave stale locks. Live modifiers remain live where explicitly designed. UI must describe actual executable behaviour, not obsolete preview tables. Internal local artwork indices are not global Roman tiers.

### 10. Mandatory regression and acceptance checks

Test every class in `CLASS_REGISTRY` (currently ten classes, and the roster grows — never a hardcoded count) and all eight slots at these player levels:

| Event | Levels |
|---|---|
| Initial | 1 |
| Tier II | 9, 10, 11 |
| Tier III | 19, 20, 21 |
| S unlock | 29, 30, 31 |
| Tier IV | 49, 50, 51 |
| D unlock | 59, 60, 61 |
| Tier V | 79, 80, 81 |
| Tier VI | 99, 100, 101 |
| Tier VII | 149, 150, 151 |
| Above final tier | 199, 200 |

27 levels × registry length (currently 10 classes) = 270 class-level configurations; × 8 slots = 2,160 skill-slot checks. Recompute these counts from `CLASS_REGISTRY` whenever the roster changes. These are required coverage targets for a comprehensive progression audit, not claims of executed tests.

For each configuration verify unlocks, global tier, configured model/effect selection, combo maximum, executable stages, names, icons, counter and skill-tab parity. Check that Lv30/Lv60 do not upgrade unrelated skills. Test repeated asset mappings and the Tier VII cap. Exercise actual casts, combo wrap/expiry, held input, insufficient MP, both facings, overlap/rear boundaries, elevation, class switching, save loading and tier transitions. Validate actual damage and timing against approved tables.

For changed visuals inspect adjacent tiers at the same step/phase and in motion at gameplay scale; verify desktop and mobile landscape rendering, finite geometry and bounded effect cleanup. Run the full active regression suite and relevant browser tests; report skipped tests, baseline failures, untested cases and physical-device limitations. Do not claim tests or visual comparisons that were not performed.

### 11. Migration and change control

For existing builds, first identify discrepancies between shared progression, approved class specifications and actual runtime/UI behaviour. Fix confirmed threshold and synchronisation defects while preserving approved assets, mechanics, balance and saves. Document any ambiguous model mapping or intentional exception before changing it. Separate mandatory alignment fixes from optional artistic improvements and changes requiring user approval.

Follow `Game_Dev_Guidelines.md` for baseline commit verification, regression testing, performance, versioning, packaging and reporting. Do not silently overwrite newer repository changes. The universal ladder is authoritative for progression timing, not permission to redesign every class.

## 3. Design record before building

Maintain one authoritative runtime configuration source (one table or coordinated tables). HUD, cast logic, hit tests and rendering consume the same resolved data. Keep independent acceptance examples from the approved specification so a mistaken runtime value cannot validate itself.

For each skill record its role, name, unlock, input mode, combo start/cap, resource cost, cooldown origin, targeting policy and movement rules. Fill one row per available tier and step. Mark irrelevant fields as N/A.

| Tier and step | Model ID and visible change | VFX and delivery | Range and shape in px | Lines × damage per line | Targets and penetration | Wind-up, contact, recovery and CD in ms |
|---|---|---|---|---|---|---|
| … | … | … | … | … | … | … |

Record secondary hits, buff duration, status rules, healing triggers, projectile lifetime and cleanup deadline separately. Include an ordered beat map with timestamps, anchors and layers. Distinguish X and B by delivery and function. Design VII first, check the unlock version still feels complete, then fill the intermediate tiers.

Balance follows the v52.07 framework in §2.8 point 5 (Z ≈ 100% per press; MT1 = 2.5×, MT2 = 4×, ST = 5× basic DPM; Ulti ≈ 15× basic DPS per cast; growth = 2% of Base% per SP, capped at 1.75×) — the old Basic < MT1 < MT2 < ST < Ultimate hierarchy no longer governs. Preserve approved balance tables and class-specific exceptions. Compare complete-chain damage divided by chain time, single-target sustained output, aggregate pack damage, cooldown contribution, resource cost and utility separately. Check the 12-line limit and preserve remaining visual lines after early kills without granting extra damage or rewards. Also compare control and status durations across skills: measure them, and flag any lower-tier skill whose control (disable, pull, hold) approaches the Ultimate's — that comparison is part of the balance check, not an afterthought.

## 4. Standard HTML arena

Start from the approved versioned template. Preserve HUD Standard v1, movement, input, physics, overlay and test hooks. Allow class name, accent, skill data, art, effects and designated bottom-strip extras. Reuse shared modules for common behaviours. If the canonical template is missing, use the latest approved preview available as a provisional base and disclose which parity checks remain open.

- Deliver one offline HTML with embedded assets and bundled script. No network requests or saves. Use a 1280 × 720 black arena, ground, test platforms, dashed empty MOB/BOSS boxes and dummy numbers. Keep the standard level, speed, Hitbox, Perf, help, dummy controls, reset and keyboard/touch controls.
- The arena includes TWO test platforms at the game's real platform heights (combat-map rows are 156 px apart: 2nd row at ground-312, 3rd at ground-468), one-way like in game (jump up through, land on top, Down+jump drops through), and mobs/bosses are DRAGGABLE anywhere with mouse/touch — a dragged mob falls and settles on the surface under it and cannot be hit or targeted while held. This exists to test vertical aiming honestly: a ground-level caster using an ordinary direct attack must miss a mob two platforms up when outside its approved geometry. Approved aerial, artillery and large-area attacks follow their own coverage.
- Make every tier boundary and separate unlock level selectable, including 30, **50** and 60. Keep the HUD order from the canonical file. Show next executable step / unlocked maximum at the top left only for actual combos; at rest show 1/max. Show locked level below unlock, no invalid counters, and cooldown for single casts. Abbreviate numbers longer than five digits with K/M/B/T.
- Default to showcase mode. Use a repeatable test fixture for finite MP, healing, overheal, shield absorption and status expiry where applicable. Use the same skill logic and isolated dummy state. Keep extra controls in approved extension points or test hooks.
- Provide `window.__preview` with state(), press(), hold(), release(), setLevel(), spawnPack(), spawnBoss(), setOverlay() and a deterministic steppable clock. Document time units. Expose player state, inputs, active tier and step, captured model ID, cast and hit timestamps, cooldowns, geometry, object counts and resource state. Use the real input path. Pause automatic stepping while the harness controls time.
- Reset clears held and buffered input, transients, counters, cooldowns and selections as specified by the HUD. A preview level switch clears old chains and transient test effects. In game, preserve already released casts using their captured data.

## 5. Timing, motion and combat

**Input.** Explicitly declare repeat, combo, fresh press, charge or channel. Default Z/X/V to held cycling when eligible. A/S/D/C require fresh presses. B (MT2) takes no press since v57.00: it auto-casts while the player is attacking (see the shipped slot standards in section 2.8 point 5). A cooldown defaults to fresh press unless the row explicitly enables held recast. Always respect unlock, MP, recovery and cooldown. Ignore OS repeats. Touch and keyboard share state. Clear input on blur, hidden tab, pointer cancellation or lost capture.

**Timing standard (v52.03) — flat for all classes and tiers.** Animations MUST read timing, range and cooldown from the class's skill-numbers file; never hardcode their own.

| Slot | Cast | Delay | Cooldown |
|---|---|---|---|
| Z (Basic) | 0.45 s | 0 | none |
| X (MT1) | 0.60 s | 0.20 s | — |
| V (ST) | 0.80 s | 0.25 s | — |
| B (MT2) | 1.00 s | 0.35 s | 8 s fixed (auto-cast since v57.00; attack speed does not shorten it, equipment CDR applies) |
| A / S (Buffs) | 0.40 s | 0.10 s | 30 s |
| D (Ulti) | animation length clamped to 3–5 s (ulti band, v52.04) | 0.50 s | 40 s |
| C (Mobility) | — | — | 0.8 s |

Approved exception: Kujipen C cooldown is 0.3 s — his quick/zoomy identity is the exception to the 0.8 s standard. The combo window is 1.2 s uniform (see the combo rule below).

**Clock.** Effective cycle in ms = base cycle in ms divided by the attack speed multiplier (1.0 at baseline). Convert a bonus of 20% to 1.2. A displayed seconds-per-attack value is a duration. Never divide by it as a multiplier or apply speed twice. By default scale cast and combo spacing together; preserve approved fixed timings, support schedules and class cadence. The reset window is real elapsed gameplay time after recovery, independent of attack speed; pause it when gameplay is paused. Declare separate timing for cooldown, projectiles, status ticks and cosmetic tails.

- Use a **1,200 ms (1.2 s) default combo reset window** starting at the end of attack recovery, not at cast start. This replaces the former 600 ms default and ordinary legacy reset windows across all classes when migrated. Preserve explicitly approved special mechanical sequence windows. Holding advances one step per eligible cycle and wraps after the last. Walking, jumping and turning do not reset or refresh the chain. Failed casts (including insufficient MP) consume no step, resource or cooldown and do not refresh the timer. Map/class changes clear the chain. Buffer at most one next action within the declared input window; buffering is separate from combo expiry. Release completes the committed action. At expiry reset to step 1; use a consistent boundary comparison (elapsed >= window).
- At a base cycle of 960 ms and 1.2× speed, recovery is at 800 ms and the chain expires at 2,000 ms from start (assuming no pause). A held skill with a 3,000 ms cooldown measured from cast start still waits at least 3,000 ms.
- Default Z/X/V/B to mobile use, permitting walking, turning, jumping and double-jumping. Preserve approved planted attacks, movement locks, dashes, teleports and choreography; document their duration and release conditions. Capture facing, origin, target or zone, tier, stats and timing at the specified commit point. Turning after summoning must not flip existing summons. Retarget only at declared beats.
- Preserve class walk speed, eased acceleration, faster braking, air control, landing squash and edge clamps. The current game baseline is jump velocities −900 and −825 px/s with gravity 1,730 px/s² (the −824/−755 figures were the old preview reference); use the game values and verify coordinate scale before designing around them. Landing restores both jumps. Walking off or dropping through leaves one. Resolve directional warp input before spending cooldown. Anchor departure and arrival at actual world coordinates.

### Geometry and hit rules

Distinguish the receiving hurtbox, active damaging shape, potential influence area and cosmetic envelope. Derive collision and labelled overlay from shared geometry. Draw the player, mobs, boss, projectiles, active effects, full areas and applicable rear bleed separately for every concurrent cast. Indicate when a telegraph is inactive. The visible damaging core must match active reach. Faint mist, sparks and residual trails grant no damage.

- Audit aiming as THREE separate layers — target eligibility, aim solution, and in-flight behaviour — because the historical "insane vertical hitbox" was barely a hitbox problem at all: eligibility had no vertical limit (any mob in front, however far above/below), aim centre-locked onto the target's exact centre (projectiles flew at near-vertical angles), and endpoints were re-aimed every frame (steering). The swept hit test itself was roughly mob-sized and defensible. All three layers must conform: eligibility gated by the declared cone/area, aim frozen at release by default, with approved tracking, locked-target, channelled or guided exceptions. Shared geometry utilities and skill-specific profiles drive eligibility, aim and overlays consistently; do not force distinct attacks into identical shapes.
- For forward spread, specify muzzle, range and half-angle. Derive far width as 2 × range × tan(half-angle), converting degrees for the math library. The forward area may be drawn and tested as a TRAPEZOID (truncated cone) instead of a point cone: near edge at the muzzle with height equal to the caster's model height, far edge at max range with the cone's full width there, straight edges between (xxRome's shape, adopted on Ah Pen). Whichever shape a skill declares, eligibility, aim and overlay all use that same shape. Illustrative starting half-angles for new designs (not overrides of approved profiles) are 3° handgun, 4° rifle, 6° SMG, 9–14° shotgun and 1.5° rocket. Keep dispersion inside the original cone. For ordinary unguided shots, default assist is at most half the half-angle toward an eligible first target. Preserve approved centre locking, tracking and guided behaviour; do not allow accidental steering.
- Applicable forward direct attacks use REAR = 135 px rear eligibility measured from the player's centre (the Pendy/Pengu standard, now game-wide; e.g. Ah Nine X/V comply, with X measured from its wave launch point). Keep body eligibility separate from muzzle/portal origin and actual collision. Do not duplicate body allowance at remote explosions. Radial and target-centred attacks use their specified shapes (e.g. Ah Nine B is a forward-centred radial field). Larger deviations from the 135 px standard require xxRome's approval.
- Sweep fast movement between simulation positions. Resolve ordinary physical projectile contacts in travel order, subject to approved collision exceptions. Use the projectile body with at most a couple of pixels of grace. Count distinct enemies for penetration, default one contact per projectile per enemy, and stop at the declared limit or range. Specify repeated damage separately. Resolve explosions at actual contact. ST defaults to focused damage; preserve approved boss priority, penetration, splash and secondary hits.
- Melee and dash damage follows the active arc or swept corridor. Camera clipping never changes world geometry. Test boundary overlap using the nearest hurtbox edge. Missing by one pixel beyond specified grace must miss.
- The preview is not the game. Before designing around any game system (knockback, mob AI, status handling, physics), verify its actual in-game behaviour in the repository code — a preview can imply behaviour the game does not have. Previously recorded behaviour (reverify against the current baseline): in-game mobs have a hit-reaction pose only (tilt/squash for ~0.23 s); hits do NOT displace them (bosses react at reduced force, the Ultimate at increased force — still pose only). The standing approved displacement exceptions are Penman X and Pengu Slide; everything else is pose-only. Skills must not silently assume push, gather or juggle displacement; where a design needs real displacement beyond the standing exceptions, state it as a game change for xxRome's decision.

## 6. Art and asset resolution

**Use the smallest asset that still reads correctly at its largest intended gameplay size.** Slight softness, fewer pixels or the loss of a tiny texture detail is acceptable when players cannot readily notice it during play. Preserve tier recognition, silhouettes, open holes, alignment, contact edges and timing.

| Asset | Starting point for the runtime copy | What to inspect |
|---|---|---|
| Fleeting dust, glows, soft smoke | Try 0.5–1× drawn dimensions | Banding, hard edges, visible squares |
| Small fast props and distant scenery | Try 1× | Recognisable shape in motion |
| Prominent weapons, furniture and summons | Try 1–1.5× | Fine edges, attachment points, tier differences |
| Enlarged finale or detailed foreground | Size for peak visible scale | Compare at peak and during motion |
| Canonical PenPen sprites and named existing assets | Copy original bytes | Check identity and preserve idle art |

These are trial sizes, never mandatory minimums. A 32 px puff can start at 16 px. If it looks the same in motion, keep the smaller version. A 200 px prop may need 300 px if its thin details break up. Judge at normal browser zoom in desktop and phone landscape layouts. Check maximum enlargement and high-density displays where available. Use magnification to diagnose defects, not to reject invisible savings.

1. Check existing crop, scaling, compositing and pivots before regenerating. Preserve original idle bodies. Attach props only during their specified action or buff (documented exception: Ah Nine's permanent props, §2.4).
2. For recognisable items, obtain accurate profile references and generate or render the object facing right in orthographic side view. Web images are REFERENCES for generation, never direct embeds — scenery and assets ship only as generated/keyed output of the normal process, however good the source photo looks. Use realistic materials, class palette and consistent lighting. Keep guns highly realistic and vehicles or large props realistic-anime. Preserve relative scale within a model family. Use appropriate generated or cleared scenery for cinematics.
3. Prefer clean native transparency. If keying, remove connected background, inspect enclosed holes separately and preserve dark internal details. Check black, white, grey and representative maps. Trim consistently and record pivots, muzzle, grip and ground anchors after trimming.
4. Keep masters separately. Compare WebP near Q78 against smaller and sharper copies at gameplay size. Use higher quality or lossless only where needed. Reuse identical files. Record ID, source, tier, runtime dimensions, display size, anchors and checksum for protected assets. Never resize collision based on compressed bitmap dimensions.
5. Use generated or rendered art for focal props. Use procedural motion, deformation, trails, lighting, masks and shadows where appropriate. Avoid simple shape substitutes for finished physical objects.

**Effects are sprite assets.** Finished skill effects are sprite assets, not procedural canvas shapes — code-drawn shapes read fake. The pipeline is references → generated assets → implement. Generate effect sprites on pure black and luminance-key them to alpha; solid objects need flood-fill background removal instead. Procedural motion, deformation and trails layered on top of real assets remain fine (per point 5).

## 7. Animation and readability

- Lead the eye from caster or source to the attack and contact. Follow through and settle. For quick attacks start with 100–250 ms anticipation if the cycle allows. Use one clear release accent. Peak impact on the contact event. Express timing in ms, with a short flash around 17–50 ms at normal speed.
- Give complex casts distinct build, travel, secondary impacts and finale beats where needed. Preserve deliberate holds. A supporting layer may stay still. A major effect needs purposeful motion beyond a change of opacity. No screen shake or generic circles, lines or reticles as hit feedback. Debug geometry is separate.
- Convey weight through anticipation, inertia, rotation, material response and recovery. Use one primary trajectory per object. Avoid stacking bobbing and wobble onto a leap. Anchor visible bottoms to the ground. Keep squash visual only. Direct debris along the strike for directional impacts. Allow radial motion for explosions.
- **No hit-stop anywhere** (removed game-wide, v50.40). Do not design, preview or implement hit-stop; effects convey weight through anticipation, inertia, material response and recovery (above), never through time freezes.
- Phase joins are measured, not assumed: when an entity passes between phases or render paths (emergence -> fall, spawn -> travel), ONE anchor function owns its drawn position for its whole life, and the gate samples it every simulation step across the join — drawn on every step, centre never jumps (upward jumps especially), scale continuous. Two render paths anchoring the same entity differently once teleported an ulti finale by up to 224 px in a single frame.
- For moving projectiles use a clear head, tapering position history and independently shed detail at suitable scale. Sample by time or distance. For swings track base and tip, smooth the strip and restrict damage to active frames. On terminal impact remove the head and collision, stop emission and let harmless tails settle briefly. Piercing shots continue until exhausted.
- Use seeded variation, gravity, drag and velocity stretch where appropriate. Separate gameplay randomness from visual randomness. Layer scenery behind actors and selective debris in front. Keep damage numbers and targets readable. Let water spread, pastries crumble, dream objects dissolve into feathers and sound waves attenuate. Avoid identical debris or permanent residue on every hit.

## 8. Verification and performance

Run load and changed-skill checks during iteration. Before implementation complete **all six layers** on the final preview. Use available browser automation or a documented equivalent. Prefer a downloaded offline browser run. Report embedded viewer behaviour separately. If only the viewer fails, compare the same file revision, console, clock and rendered positions before changing mechanics.

1. **Load and identity.** Verify offline load, standard IDs, decoded art, protected sprite hashes, hooks and zero console or page errors. Check idle before and after expiry at the same animation phase.
2. **Movement.** Measure tap versus 550 ms hold, early versus steady displacement, braking, facing, jump apex, double jump, blocked third jump, platform drop, edge clamp and 5 s idle drift. Derive tolerances from class speed, acceleration and timestep. Check X/V/B while walking and jumping, warp direction and recovery, lost keyup and touch cancellation.
3. **Input.** Test press, hold, wrap, buffer overflow, release and reset immediately before, at and after recovery + 1,200 ms (or an approved exception); verify movement, facing, failed casts and attack-speed independence. Inject OS repeats. Compare measured gaps at baseline and boosted speed. Test cooldown, MP, unavailable targets and locks. Exercise simultaneous inputs.
4. **Progression and hits.** Run all eight keys at 1, 10, 20, 30, 50, 60, 80, 100 and 150, both facings, against a pack and a boss separately. Assert rejection for locked keys. Also test 9/19/29/49/59/79/99/149 and 151 for boundary errors. This is the individual preview minimum; comprehensive game progression audits use all 27 levels in §2.10. Compare against approved expectations. Verify each step, model, line, cap, penetration, stationary and moving contact, rear allowance, misses, status and cleanup after the declared lifetime.
5. **Real frames.** Inspect screenshots at unlock and VII in both directions across anticipation, release, transit, contact and aftermath as applicable. Compare adjacent tiers on a matched step. Inspect overlay ON for each skill and OFF for appearance. Check bright backgrounds, clipping, grounding, readability and trails. Track individual objects through frames. Whole-screen pixel changes alone cannot prove movement. Numeric simulation alone cannot establish visual quality.
6. **Performance and recovery.** Use the canonical preview fixed 120 Hz simulation with bounded catch-up and focus recovery; preserve the game runtime timestep unless a change is authorised. Test representative 30/60/120 FPS schedules, slow playback, frame stalls and overlap. Run a 60 s Tier VII stress test, then allow cleanup. Check retained memory trend, particle peak and outstanding entities. Measure rendered frames in the render loop. Distinguish emulation from physical-device results.

Pool high-volume particles, cache repeated gradients and backgrounds, recycle decals and avoid repeated HUD rebuilds. Start with 440–520 pooled particles and 24 decals as ceilings, never quotas. If frame times deteriorate, reduce cosmetic emission towards 35% before sacrificing essential cues. Never alter collision, hit counts, casting or tier models for performance.

Report test environment, version, per-layer passed/failed/skipped counts, levels, facings, inspected frames, console errors and untested areas. Record file bytes, decoded image memory (label estimates), draw operations per frame, peak particles and median/p95 frame time before and after optimisation. Compare the same scene, seed and viewport. Target 16.7 ms at 60 FPS or 33.3 ms at 30 FPS. A missing measurement is unverified.

## 9. Approval and handover

- A draft can be shared for review. Failed or unrun required checks keep it in design. A successful smoke test does not clear the full gate.
- After xxRome approves the preview quality, optimise runtime assets and effects, repeat the six layers, and compare matched frames. Minor imperceptible pixel reductions are acceptable. Reopen review if appearance, choreography or mechanics materially change.
- Only after approval, revalidation and implementation direction, prepare the requested slim pack or authorised repository changes. Include the approved HTML, specification, optimised assets, handoff prompt, version and evidence. Never push without explicit direction.
- Verify the pack against the code before forwarding it: trace every number the implementation document claims to its actual constant or table row in the preview source, and correct fuzzy statements to exact values. Report the check as claim -> code value -> location. A pack with unverified claims is not ready to hand over.
- Pack completeness is audited three ways: every asset the preview uses is in the pack register (key, file, dimensions, hash, used-by skill/tier/step, display size); every shipped visual asset has a valid draw path or documented conditional use (unexplained loaded-but-undrawn assets fail; exercise rare variants and state-dependent paths before classifying them); and an animation inventory lists every animated element per skill (trigger, timing, motion, layering, cleanup). Final sweep: cast everything at every tier and facing against pack and boss, list what is SEEN, and diff both directions against the registers — seen-but-unlisted or listed-but-never-seen both fail.
- The loaded-vs-drawn check must run across ALL tiers and levels before any asset is declared undrawn: tier-gated and random-variant sprites produce false "dead asset" flags in a single-level or short-window pass (verified in the 2026-12-21 game sweep: Kujipen's Starfall bodies only draw at tiers III–VI, Pen Ah's fleet loadouts are tier- and timing-gated — both flagged dead by narrow checks, both actually fine). A dead-asset claim needs the full tier × level matrix behind it, the same standard as the missed-item sweep.
- Damage-bearing contacts must have readable, synchronised, class-appropriate impact feedback. Water, ribbon, pastry, beam and other material-specific effects are valid; generic burst plates are not mandatory. Preserve approved continuous or grouped impact cues for rapid hits. Damage numbers and a white flash alone are insufficient when the specification requires richer feedback; verify referenced impact assets actually draw.
- When a new baseline replaces an approved preview, diff it against the previous version and list explicitly which earlier fixes or behaviours it drops. A replacement ships with its dropped-fixes list, not just its new features; restoring dropped items is xxRome's call.
- Prefer recoverable per-skill batches for redesigns; consolidated releases are valid for shared-system fixes. In either case, lock the data tables with tests first, run the full test sweep (unit, cast sweep, real-browser) before any push, and state plainly when a batch is only part of a revamp rather than the whole of it.
- Optimisation needs three proofs, reported together: measured frame cost before/after, identical hit counts, and visual parity on matched frames. Smaller or faster alone is not a pass.
- Preserve hosting, saves, root `savefile/`, Windows BAT launcher, HUD, menus, mobile controls and unrelated classes. Game release ZIPs include the empty save directory and launcher, never personal saves. Overlay updates preserve existing saves. Check all classes at tier and unlock levels, both facings, cleanup and idle integrity after integration.
- Handoff summary for either model — baseline and template revision, scope, changed keys, unchanged locks, tier table, visual decisions, measured results, unresolved items, approval status and next action. Do not claim access, tests, changes or approvals that did not occur.
- Bug sweeps of implemented work follow the same discipline: reproduce the fault first, fix the root cause (no speculative patches), keep test suites green after each class before moving on, and put anything needing a design/taste/spec decision on a BLOCKERS list for xxRome — never fix a design question by guessing. Bug fixing is not redesign: design flaws found during a sweep go on the blockers list too.

## 10. Modular class system (v54)

Since v54 a class is **one pack folder + one registration**: the pack lives at `dist/js/classes/<slug>/` (`manifest.js`, `skill-numbers.js`, the skills controller, `effects.js`, `assets/`) and is registered in `dist/js/classes/packs.js`. Every shared system — roster, techniques, paths/titles, `SKILL_NUMBERS`, multipliers, FX/cast colours, cast voice, bossFactor, preloads, swap keys and tutorial wording — derives pack entries from `CLASS_REGISTRY`; there are no hand-written per-class rows elsewhere for pack classes.

- A class's numbers live ONLY in its own skill-numbers file — pack-local for pack classes, `dist/js/skill-numbers/<class>.js` for legacy classes — and nowhere else.
- Registry order is **append-only forever**: saves store the hero id as the registry index, so existing ids never move or get reused.
- Scaffold a new class with `node tools/new-class.mjs <slug> "<Name>"`; it prints the registration lines and asset list and never auto-edits the registry.
- The registry contract test (`tests/class-registry-contract.test.js`) must pass for any new or changed class.
- Legacy classes 0–8 stay as adapters over their existing modules; the legacy spell snapshot stays byte-identical through any class work.
- Routing: skill design and previews happen in the class's own chat; implementation goes only through the single Implementation gate chat (currently Implementation 4), one version at a time. Never push main from a design chat.

## Reference notes

The companion `skill-lab/PREVIEW_TEMPLATE_GUIDE.md` describes assembly. Use `skill-lab/tools/headless-audit/` when available. Paths are project-relative and tool availability varies. The earlier five-tier guide is archival. These inherited VFX references are optional reading and do not override project rules.

Sources consulted for this section:
- Riot VFX style guidance via GDAD wiki (shape/timing, core = hitbox,
  three-stage timing): https://gdad.wiki/wiki/game-art/vfx-shape-and-timing
- Kreonit, spell cast anatomy (anticipation/release/travel/impact/decay,
  layer stack): https://kreonit.com/services/vfx-cast-spell-for-game/
- ParticleFX Studio, 2D VFX timing (three beats, frame counts, holds):
  https://particlefx.studio/guides/2d-vfx-timing
- PixelArtVFX Game Feel Lab (hit-stop/flash/squash/knockback anchors):
  https://pixelartvfx.com/game-feel/
- Hypercho / SoYouWannaGameDev, ribbon trails (history strip, two-socket
  weapon trails, Catmull-Rom smoothing):
  http://hypercho.com/dictionary/games/trail-renderers ,
  https://soyouwannagame.dev/watch/sword-trail?code=true
- VFX motion reference (projectile head/ribbons/shed particles, slash
  points staggered along the arc):
  https://github.com/adnvli/vfxskill/blob/main/references/vfx-motion.md
- Crown & Ashes / TaosEngine, particle systems (ranges & randomness,
  rate x lifetime, curl noise): https://www.crownashes.com/articles/particle-systems/ ,
  https://graphics.taosengine.com/29_particles.html
- Vlambeer "Juice it or lose it" / "Art of Screenshake" canon via game-feel
  summaries (layered feedback, permanence, hit pause — shake excluded per
  house rule): https://github.com/jasonkneen/openbyteship/blob/HEAD/.grok/skills/building-games/references/game-feel-juice.md
