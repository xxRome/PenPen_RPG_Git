# PenPen RPG — Universal Skill & Model Tier Ladder

Design and implementation standard for all ten classes. Player level alone determines the global evolution tier; skill points, skill rank, equipment, attack speed and cast count do not. A skill unlocking mid-ladder joins the current global tier.

Runtime authority: `dist/js/progression/tiers.js`. Read alongside `Game_Dev_Guidelines.md`, `SKILL_DESIGN_ORCHESTRATOR.md` and approved class specifications. Explicit user-approved mechanics take precedence over generic creative defaults. Report conflicts rather than silently redesigning existing skills.

**Combo timing (v38):** Ordinary combos reset 1.2 seconds after recovery; approved special mechanical sequence windows remain exceptions. See orchestrator §5.

## 1. Global level ladder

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

## 2. Universal skill roles and unlocks

| Key | Z | X | V | B | A | S | D | C |
|---|---|---|---|---|---|---|---|---|
| Role | Basic attack | MT1 | Single target | MT2 | Buff 1 | Buff 2 | AoE ultimate | Mobility |
| Unlock level | 1 | 10 | 20 | 20 | 20 | 30 | 60 | 10 |
| Unlock tier | I | II | III | III | III | III | IV | II |

Unlocked names use a stable skill name followed by the global Roman tier, e.g. Dream Sanctuary III at Lv30 or Eternal Slumber IV at Lv60. Locked skills retain their base name and show their unlock requirement. Class-specific secondary mechanics remain valid.

The Lv400 capstone (F, shipped v56.39) sits outside this ladder: it unlocks at Lv400 for every class and advances on its own Mastery I–V ladder (auto-ranked at Lv400/440/480/520/560), adding lines and range only. It does not advance the global tier, which stays capped at VII.

## 3. Combo progression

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

## 4. Model ladder — creative direction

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

Class identity guides the arc: Ah Pen celestial banana weaponry; Pen Ah advanced military technology; Kujipen cosmic void; Scoopen concert-scale acoustics; Penman dream constructs; Pendy ribbons; Pengu tides; Pengy royal confectionery; Pinkypen telekinetic constructs; Ah Nine psychic gravity constructs. These are creative examples, not instructions to replace existing assets.

At the combo cap, further tiers may improve models, effects or approved mechanics. For new visual upgrades, compare the same step and phase at adjacent tiers and inspect motion at actual gameplay scale. A new asset ID alone is not evidence of improvement. Recolour or glow alone is generally insufficient for a claimed major model redesign, but can be a valid modest visual enhancement.

## 5. Effects ladder — creative direction and performance

| Tier | Suggested effects character |
|---|---|
| I | Clean anticipation, contact and dissipation; restrained particles and trails |
| II | Richer trails and small secondary effects |
| III | Layered impacts and appropriate material debris or decals |
| IV | Heavier impacts and finite lingering effects |
| V | Secondary beats, echoes or aftershocks where appropriate |
| VI | Advanced or thematic effects matching the class identity |
| VII | Peak spectacle, readable finale and optional delivery evolution |

These are guidelines, not mandatory particle counts, animation lengths or beat counts. Preserve approved timings, damage schedules, hit-stop governor and real-time player movement during hit-stop. Use bounded lifetimes, pooling, cached artwork, adaptive rendering quality and class-specific effect caps. Clean up effects on expiry and appropriate map/class/death transitions. Rendering quality must not change combat results. Prioritise perceived quality at gameplay scale over asset resolution or complexity. Preserve mobile readability and performance; do not introduce smoke, shake or other effects prohibited by a class specification.

## 6. Area, targeting and hitbox ladder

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

## 7. Delivery and collision

Delivery may evolve at any approved global tier; late-tier autonomy or portals are creative options, not requirements. Preserve approved earlier delivery changes.

When the firing origin changes, distinguish:

- Close-range eligibility: player model/body coverage, with approved rear margin.
- Forward aiming region: approved skill aiming origin and geometry.
- Projectile spawn: actual muzzle, weapon, summon or portal.
- Collision: actual projectile trajectory and approved damage geometry.

Do not move body coverage forward with a portal or muzzle. Eligible overlapping targets must remain reachable through the approved trajectory or close-range contact mechanism; eligibility alone must not cause arbitrary damage through obstacles or outside the approved mechanic.

Ordinary non-piercing physical projectiles hit the first eligible enemy contacted. Preserve explicitly approved piercing, homing, locked-target, boss-priority, beam, sweeping and artillery mechanics. Target acquisition priority does not automatically override physical collision. Use swept collision where appropriate to prevent tunnelling. Respect target caps, penetration limits, impact timing and duplicate-hit rules. Do not replace approved mechanics with a universal collision rule.

## 8. Standing design and balance rules

1. Design backwards from Tier VII for new skills, then simplify to the unlock tier.
2. All evolution-related changes occur on global boundaries. Explicit skill unlocks at Lv30/Lv60 and cast-time mechanics are not evolution events.
3. Meaningful progression is a design objective; intentional repeated model/effect rows are valid. Existing approved assets and mechanics remain intact until redesign is authorised.
4. Damage, lines, targets, range, recovery, cooldown, buff strength/duration and mobility follow approved tables and native formulas. No unrequested rebalance. Area and combo changes can affect balance and require review.
5. Compare damage using a defined basis: per line, cast, complete chain, per target and sustained DPS as appropriate. The usual Basic/MT/ST/Ultimate hierarchy is a design objective, not an unconditional per-cast inequality across classes.
6. Preserve class identity, fixed mechanical sequences, approved exceptions and the existing damage-number display cap without changing actual damage.
7. Older approved builds are preserved until migration is requested. Do not import legacy thresholds into new designs.
8. A progression alignment task corrects inconsistencies; new artwork, choreography redesign and mechanical rebalancing require separate approval unless explicitly included in scope.

## 9. Runtime, HUD and preview synchronisation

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

## 10. Mandatory regression and acceptance checks

Test all ten classes and nine slots (the eight ladder slots plus the F capstone) at these player levels:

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

27 levels × 10 classes = 270 class-level configurations; × 8 slots = 2,160 skill-slot checks. These are required coverage targets for a comprehensive progression audit, not claims of executed tests.

For each configuration verify unlocks, global tier, configured model/effect selection, combo maximum, executable stages, names, icons, counter and skill-tab parity. Check that Lv30/Lv60 do not upgrade unrelated skills. Test repeated asset mappings and the Tier VII cap. Exercise actual casts, combo wrap/expiry, held input, insufficient MP, both facings, overlap/rear boundaries, elevation, class switching, save loading and tier transitions. Validate actual damage and timing against approved tables.

For changed visuals inspect adjacent tiers at the same step/phase and in motion at gameplay scale; verify desktop and mobile landscape rendering, finite geometry and bounded effect cleanup. Run the full active regression suite and relevant browser tests; report skipped tests, baseline failures, untested cases and physical-device limitations. Do not claim tests or visual comparisons that were not performed.

## 11. Migration and change control

For existing builds, first identify discrepancies between shared progression, approved class specifications and actual runtime/UI behaviour. Fix confirmed threshold and synchronisation defects while preserving approved assets, mechanics, balance and saves. Document any ambiguous model mapping or intentional exception before changing it. Separate mandatory alignment fixes from optional artistic improvements and changes requiring user approval.

Follow `Game_Dev_Guidelines.md` for baseline commit verification, regression testing, performance, versioning, packaging and reporting. Do not silently overwrite newer repository changes. The universal ladder is authoritative for progression timing, not permission to redesign every class.
