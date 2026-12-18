# Engine integration — Pendy Ribbon Dancer

## 1. Scope and source of truth

Implement all eight redesigned Pendy skills using the supplied exact source and artwork. The user has approved the final preview as a whole. Preserve the existing game’s live damage/stat pipeline, learned skill levels, character switching, save compatibility, progression and UI. The preview’s numerical reference uses the v32.4.4 untrained/no-gear/no-AP/no-SP table; no current production ZIP was supplied here. Inspect the latest game files and reconcile balance before merging. Do not overwrite newer unrelated changes. No new balance changes are requested in this handover.

Source filenames below are from the supplied package. `source/pendy-preview.js` contains all function implementations with descriptive names, readable lines and the full rendering code. It is an arena script, not a drop-in engine module. `source/native-balance.js` is only a comparison fixture. The exact self-contained HTML is the visual authority.

## 2. Skill mapping and evolution

| Key (default) | Role | Name | Preview slot (zero-based) | Unlock | Visual evolution levels | MP per cast |
|---|---|---|---:|---:|---|---:|
| Z | Basic | Silk Waltz | 6 | 1 | 1,10,20,30,60,100,150 | 0 |
| X | MT1 | Sakura Tempest | 0 | 10 | 10,20,30,60,100,150 | 7 |
| V | ST | Crimson Embrace | 1 | 20 | 20,30,60,100,150 | 9 |
| B | MT2 | Thousand Ribbons | 2 | 20 | 20,30,60,100,150 | 14 |
| A | Buff 1 | Dance of Spring | 3 | 20 | 20,40,50 | 15 |
| S | Buff 2 | Silken Aegis | 4 | 30 | 30,40,50 | 18 |
| D | Ultimate | Eternal Sakura | 5 | 60 | 60,80,100,150 | 32 |
| C | Mobility | Petal Glide | 7 | 10 | 10,60,100,150 | 8 |

These are **preview slot indices**, not guaranteed production hotbar indices. Map to the actual skill IDs and rebindable controls. Do not impose keyboard-only control. The preview’s global renderer tier `tier()` counts thresholds [20,30,60,80,100,150]; skill-specific `rank(k)` uses the table above. The native table has different mechanical rank thresholds. Preserve these distinctions rather than collapsing them into a single evolution index. A/S use native duration and cooldown; D native cooldown; B overrides native cooldown to 3 s. Values listed are the approved preview values, subject to reconciliation with latest game balance.

## 3. Shared mechanics and scheduling

Relevant code: `config`, `stageFor`, `cast`, `impact`, `advance`, `hitLine`, `gainFlow`, `seal`, `bind`, `hurt`, `updateTempest`, `requestCast`.

- Flow is 0–10; one stack per successful offensive cast (not per hit or target), two while Dance of Spring is active. Refresh decay timer to four seconds; then lose one every 0.75 s. At 6–8 stacks +5 percentage points attack speed; at 9–10 +10 pp and ×1.10 damage. No Flow from mobility, buffs or whiffs. Preview visual basic reach multiplier is ×1.10 at Flow ≥3, not a gameplay range modifier.
- Seals are per enemy, max three, expire after 8 s. Successful final line of non-consuming attacks applies one. V3 and D consume existing seals on first successful line and snapshot ×(1+0.06×consumed seals) for that target for the cast; do not multiply repeatedly per line. V3 does not reapply a seal. V3 binds 2.5 s; B 2 s; D 3 s; bosses receive half duration, followed by 3 s resistance. Existing native enemy movement/AI must actually honor the bind.
- Combo factors Z `[.79,.96,1.25]`, V `[.78,.98,1.24]` multiply both attack budget and base lock as the reference does. Combo progression resets after 1.1 s following cast lock (C uses 0.45 s). Treat each damage cast as immutable: target refs, line count, line weights, budget, attack snapshot, seal bonus map. Apply engine damage, crit, defense, equipment, SP, boss multipliers once through the native pipeline; never separately award preview damage. `impact` demonstrates deterministic expected totals (per-line rounding). Preserve native line counts, target caps, ranges and weighting except specifically redesigned geometry. The preview uses untrained stats only.
- Lock = max(.18, native baseInterval/(1+(native speed+Flow+Spring)/100)) × combo factor. B minimum .85 s, D fixed 2.35 s, C fixed stage duration. For attacks with multiple lines, normalized first impact Z .28, X/V1/V2 .21, V3 .43, B .33, D .24; last .94, evenly spaced. For a single line .82. Preserve visual/audio synchronization when adapting game timing. B cooldown 3 s, C nominal .18 s with cast lock as effective minimum, A/S/D use native cooldown. Keep native CDR rules where applicable; verify intended behavior with current engine.
- X sustained attack starts one visual channel and repeatedly pays MP once per full native attack cycle; keep repeat cadence; no artificial fixed maximum duration. Release stops future damage and begins .42 s retract/fade. Insufficient MP, death, switch, map change and other casts should terminate channel safely. Never charge MP on rejected requests. Held Z/V repeat combos; C supports input buffering; mobile release/cancel and keyboard focus loss must clear held state.

## 4. Visual implementation by skill

### Z — Silk Waltz
`waltzSweep`, `waltzWhip`, Z branch of `effect`, `waltzAdvance`, `syncWaltz`, `moveWaltz`, Z setup in `cast`, pose in `player`.

1. Clockwise broad swing from NW → overhead → forward → SW for right facing; mirror left. Light step (24 world units).
2. Follow-through sweep and flowing dash (42 units).
3. Inherit combo 2’s actual ending centreline samples/pose, seed, alpha and twist; do not draw a fresh ribbon from the root. Tension/retraction then fast outward spiral whip crack, tip recoil, sakura impact. Lunge peaks at 64 units, recoils 19% to net 51.84. Dashes are capped by available map room and nearest eligible forward target’s clearance (`m.w/2+34`). Keep root attached to moving character, preserve continuity at t=0, suppress the predecessor after handoff. The approved code retains the Z2 effect for only .55 s after lock even though the combo window is 1.1 s; delayed Z3 after that tail expires uses its fallback pose. For production, retain the last pose separately through the combo window if exact continuity is required for late casts; verify this against the user-approved immediate chain. Movement uses normalized attack time so it follows attack speed; let terrain/gravity handle walking off platforms. Pose lean/stretch is visual only. Do not create additional hits during dashes.

### X — Sakura Tempest (MT1)
`paintTempest`, `tempestHalfHeight`, `tempestTipScale`, `inTempest`, `selectTargets`, `endTempest`, `updateTempest`.

Long cone, narrow at the caster, widening smoothly to the far end; continuous silk helix, sakura vortex and floral crown. Half-height = `24+(112*tipScale-24)*clamp(distance/range,0,1)`. Tip scale at visual tiers is 1.00/1.06/1.12/1.18/1.24/1.30; Lv150 full end width = 291.2 world units, root full width 48. Mirror both cone and hit detection for left. Keep horizontal range and target caps from live balance. Cone membership must be checked at line impact, not merely at cast start. On repeats retain `start` and phase (no visual reset), re-acquire eligible targets per cycle. Visual cone, falling petals and hitbox overlay must share width scaling. Stop immediately on release; retract smoothly over .42 s.

### V — Crimson Embrace (ST)
`embraceCount`, `embraceAlpha`, `embraceTarget`, `embracePattern`, `embracePath`, `embraceTwist`, `embracePose`, `embraceBloom`, V branch of `effect`.

Single forward target, boss priority within valid range. First deploy wide swinging ribbons, then weave those same ribbons into intersecting figure-eights, then morph into a five-petal sakura formation, tighten and whip outwards. Follow-up inherits previous sampled centreline (96 segments/97 samples per strand), opacity, seed and twist clock. Do not redeploy or retract between casts; previous effect marked `vReplaced` to prevent duplicate rendering. The first two stages persist through the 1.1 s post-lock combo window, fading at the end if interrupted. Preserve target tracking and stored fallback coordinates; if target changes, blend from old sampled pose into new target shape. Main ribbon 9 units, secondary 5; elaborate petal formations, blossoms and gold details grow with evolution, not ribbon thickness. V3 consumes seals and binds after final hit.

### B — Thousand Ribbons (MT2)
B branch of `effect`, `sakuraRain`, `ribbon`, `snapBurst`. Bilateral nearby-platform area, native horizontal range and vertical centre tolerance 245 in reference; targets native capped. Cooldown 3 s. Summon blooms overhead, descending ribbons, woven cradles, side swings, contract and snap with sakura rain and ground shockwave. **Approved summon centre = `mob.feetY − 1.20 × mob.height`**, i.e. only 20% of mob height above its head, independent of tier. Use actual target heights and platforms, not a fixed height above the floor or camera. Fallback no-target reference is player feet minus 1.2×74; use equivalent dummy-scale reference for misses. Do not revert to tall overhead summons. Preserve geometry, phase values and ribbons; repeat visual lanes are not additional damage targets. Applies seals and bind.

### A — Dance of Spring (Buff 1)
`springSpeed`, `gainFlow`, A setup, `playerBuff`. 15/20/25 pp attack speed at 20/40/50, extra Flow stack on successful offensive casts. Native duration 12/14/16 s and cooldown 24 s in fixture. Persistent spiralling slim ribbons, blossoms and drifting petals around player. Do not substitute old native A value (25/33/41) for the redesigned attack-speed bonus.

### S — Silken Aegis (Buff 2)
`hurt`, `playerBuff`. Guard 38/47/56% and +5/8/11 pp evasion at 30/40/50; native durations 12/14/16 s and 28 s cooldown in fixture. Woven translucent barrier, moving thin ribbons, falling sakura; visible hit pulse. Integrate guard and evasion with native mitigation and caps; do not duplicate the native reduction or make invulnerable.

### D — Eternal Sakura (Ultimate)
`eternalSakura`, `sakuraScene`, `sakuraCrest`, `ribbon`, `sakuraRain`; exact asset `assets/eternal-sakura-garden.webp`. Screen-scale cinematic garden background fades in behind terrain and actors. Closed buds appear first, open into five-petal blossoms, thin ribbons grow directly from blossom centres, then swing/attack, fade gradually into falling petals. Reference locks 2.35 s, tails .90 s. Sequence normalized: buds .015–.07, opening .035–.165, growth .145–.295, attack sweep .22–.92. Per-anchor stagger, detailed bloom and layered effects across the screen. Use original source easing, ribbon growth and fade. Four scene stages Lv60/80/100/150 share the same approved realistic garden artwork with four lighting treatments, not four different generated environments. Preserve exact approved runtime texture. The original PNG is optional for asset work; no need to ship it to browser. Render scenic layer in viewport coordinates (not a permanent map background); anchor damage and target impact effects in world space. Do not allow camera travel to teleport damage. Native range, targets and line weights; consumes seals and binds. Actual gameplay must remain visible and controllable as intended; restore prior map rendering at fade/end, death or transition.

### C — Petal Glide
`planGlide`, `rawGlidePoint`, `leapPoint`, `requestCast`, `advance`, C branch of `effect`. Three consecutive casts with per-cast MP 8 and nominal cooldown .18; actual lock .25/.23/.38 s. Direction by left/right or facing. Range baseline round(native mobility distance×1.75), stage scales .92/1.06/1.18. Step 1 rises forward by 118 units (clamp top at reference 90), ends airborne; step 2 glides horizontally at same altitude; step 3 advances while easing down onto a real surface. Intercept first descending platform, avoid tunnelling, respect map bounds. 0.45 s airborne linking window after step 1–2; late presses within final .18 s buffer a follow-up. If interrupted, released too long or another skill is cast, clear hover and resume gravity. No damage, Flow or seal application. Trails remain anchored to actual travelled path, peel away and fade independently. Retain the user-approved smooth three-part movement, not a blink or three ground hops. Map real terrain rather than use preview test-platform coordinates.

## 5. Art, coordinate and engine adaptation

- Reuse `ribbon` tessellation, palettes, tapered width, twisting/shaded cloth, golden edge/embroidery, `ribbonSakura`, `sakuraStamp` cached stamps, `sakuraCrest`, `petal`, `petals`, `sakuraRain`, `ring`, `glow`, `snapBurst`, all skill-specific path functions. Procedural code IS the original effects artwork; do not replace with simplified lines or generic sprite bursts. Do not increase ribbon width with level; tier variation should be in movement, amount, colour, embroidery and blossoms. Keep individually fluttering petals and falling sakura across all eight skills.
- Arena coordinates are logical world units; canvas 1348×758, floor 644, actor foot origin. Dummy body centre `cy = feetY − .51*height`, Pendy root `py = feetY −32`. Adapt to production sprite/actor dimensions; preserve relative effects and direction. World-space paths follow camera exactly once. Scene uses viewport-sized cached art, aspect-cover fit and tier lighting; resize/invalidate caches on viewport change. Draw back effects, terrain/actors, front ribbons, damage UI in proper order. Preserve actual world/map dimensions and ground collision; do not import arena platform geometry, dummy spawning, UI or physics constants wholesale.
- Engine state: create Pendy-specific runtime per active actor, store timestamps in a consistent time unit (reference seconds), stable target refs, cast pose snapshots, channel and movement state. Ensure cleanup on character swap, reset, death, map exit, save load; don't serialize transient effects unless live engine explicitly requires it. Prefer adapting exact functions with dependency injection of actor, camera, time, target, renderer, native stat/skill lookup and events. Do not import arena `state`, `opts`, `hud`, `arenaTest`, `spawn` or DOM input handlers into production. Preserve rebindable touch/keyboard controls, no browser scroll on skill gestures, handle pointer cancel and key release. Ensure source assets loaded/cached before Ultimate; preserve fallback if unavailable.
- Performance: cache image decoding and sakura stamp canvases; reuse paths/canvas buffers where safe, cull offscreen decoration; profile mobile and high-tier simultaneous targets; do not alter approved art merely to optimize without comparison. Only production WebP textures need ship. Avoid duplicate renderer passes for foreground effect paths. Never include the fixture table, standalone HTML, generated original PNG, tests or docs in deployable client unless needed.

### Likely integration locations (older baseline only)
In v32.4.4, under `dist/js/`: `progression/classes.js`, `progression/balance.js`, `combat/combat.js`, `combat/motion.js`, `combat/skill-effects.js`, `render/fx-magic.js`, `render/fx-paint.js`, `render/fx-stage.js`, `render/fx-support.js`, `render/renderer.js`, `render/skill-art.js`, `render/art-cache.js`. Verify actual latest paths and interfaces first; no production adapter is asserted to exist here. Existing other-class redesigns must remain intact.

## 6. Production acceptance checklist

- [ ] Compare all 8 skills against approved HTML at unlock, every evolution milestone, max tier, both directions, close/far targets and elevated platforms.
- [ ] Z2→Z3 centreline continuity and matching pose on frame transition, correct dash caps/64-unit peak and recoil; no extra damage from movement.
- [ ] X held input uninterrupted helix; tip width +30% at 150; exact cone hitbox, live re-targeting, MP exhaustion, release/retract and focus-loss behavior.
- [ ] V1→V2→V3 same ribbons, exact transition poses for immediate and delayed casts; no duplicate render, target tracking and natural chain expiry; boss preference, seal consumption, boss bind resistance.
- [ ] B summon height = 1.2× actual mob height from feet on all terrain; weave/contract/snap and 3 s cooldown; no damage from extra lanes.
- [ ] Buff timing, Flow decay, hit/evade/guard math, no stacking duplication; visual effects disappear at expiry.
- [ ] D garden exact texture + proper layer ordering; buds → open blossom → ribbons → swing → fade; four lighting tiers; native damage and cleanup across maps.
- [ ] C airborne rise, same-height second glide, gentle descent with first crossed platform collision, buffered recast, natural interruption, directional mirroring, MP and map-edge bounds.
- [ ] Verify native level/skill/equipment scaling, actual hit line counts, per-target cap, crit/defense, cooldown and damage budget; retain all other classes' behavior, save compatibility and mobile controls. Test low FPS and real camera scrolling.
- [ ] Run current game tests plus this reference harness; capture representative production frames/videos to compare against reference. Confirm no console errors, missing artwork, stale effects, soft locks or performance regressions. Package the game using established release workflow, not this reference ZIP as the release.
