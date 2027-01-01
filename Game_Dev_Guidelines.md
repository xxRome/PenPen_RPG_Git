# PenPen RPG — Game Development Guidelines

**Baseline:** v57.03 | **Established:** 21 December 2026 | **Last synced:** v57.03, 2 January 2027  
**Audience:** Muse and all future development agents  
**Scope:** Game implementation, integration, bug fixes, testing and release management.

## 1. Authority and scope

These guidelines govern development of PenPen RPG. Read them before changing the repository. The approved skill design specifications and standalone previews govern class-specific creative design and choreography. The latest repository governs existing implementation. Explicit instructions from xxRome override these guidelines; report conflicts rather than silently choosing between incompatible requirements.

MUST denotes a mandatory requirement; SHOULD denotes a default that may be departed from with a documented reason. Do not treat proposed infrastructure as already implemented.

## 2. Repository and release management

- DEV-01: MUST fetch the latest `main` from `xxRome/PenPen_RPG_Git` before starting. Record the baseline version and full commit SHA. If Git clone is unavailable, use a verified source archive or connector; disclose the method and limitations.
- DEV-02: MUST inspect existing code, relevant specifications, tests and changelog before editing. Never use an older ZIP as the baseline when a newer repository revision exists.
- DEV-03: MUST keep changes scoped. Avoid unrelated refactoring, balance changes, asset replacements or UI redesigns.
- DEV-04: MUST recheck remote HEAD before delivery. If it advanced, reconcile changes against the new baseline and rerun affected and full regression tests. Never overwrite concurrent work.
- DEV-05: MUST update the displayed game version and version changelog together. Preserve changelog history; document any file deletions or renames explicitly.
- DEV-06: MUST preserve hosting configuration, Windows launcher `Play PenPen RPG.bat`, root `savefile/` convention, save compatibility, HUD, menus and mobile controls unless explicitly instructed otherwise.
- DEV-07: MUST exclude personal saves, credentials, temporary files, caches, unnecessary masters and generated test artifacts from release overlays. Preserve launcher functionality and Windows-compatible line endings where required.
- DEV-08: Implementation 6 Penpen RPG is the single implementation and push gate (succeeded Implementation 5 on 2027-01-02 after the v57.03 documentation sync; Implementation 5 succeeded Implementation 4 on 2026-12-31). Under xxRome's standing authorization (2026-12-21), the gate implements incoming approved packs, double-checks them, runs the full test battery, fixes bugs, and pushes once bug-free — one version at a time, one worker in the clone at a time, never in parallel with another push. A specific hold from xxRome overrides the standing authorization for that pack. Never force-push or rewrite history.
- DEV-09: MUST verify that applying the overlay to the stated baseline reproduces the tested build. Keep a recoverable baseline.

## 3. Shared skill progression

All ten classes (Ah Pen, Pen Ah, Kujipen, Scoopen, Penman, Pendy, Pengu, Pengy, Pinkypen and Ah Nine) follow the same unlock schedule.

| Key | Role | Unlock level |
|---|---|---:|
| Z | Basic attack | 1 |
| X | MT1 | 10 |
| C | Mobility | 10 |
| V | ST | 20 |
| B | MT2 | 20 |
| A | Buff 1 | 20 |
| S | Buff 2 | 30 |
| D | Ultimate | 60 |
| F | Capstone | 400 |

| Evolution tier | Player levels |
|---|---|
| I | 1–9 |
| II | 10–19 |
| III | 20–49 |
| IV | 50–79 |
| V | 80–99 |
| VI | 100–149 |
| VII | 150+ |

These are the shared progression standards and supersede older evolution schedules. A skill cannot be cast before its unlock level. Evolution is based on player level, not allocated skill points. Class-specific combo counts, timings and mechanics remain governed by approved specifications; additional combo stages should align with approved tier boundaries. Do not force identical combo counts across classes or silently alter an approved exception. Ordinary combo grace is 1.2 seconds after recovery (v38); approved mechanical exceptions remain valid.

- SKL-01: MUST use shared unlock and tier definitions where available; avoid duplicated thresholds that can drift.
- SKL-02: MUST keep runtime values, skill menus, tooltips, icons and previews consistent. Use native damage, MP and stat formulas unless an approved specification explicitly overrides them.
- SKL-03: MUST preserve approved names, hit counts, target caps, ranges, cooldowns, recovery, buffs, durations and choreography. Do not silently rebalance other skills.
- SKL-04: MUST display the correct current/max combo counter at the top-left of the corresponding skill icon. Verify progression, final stage, timeout, interruption, cooldown overlay, class switch and level changes. Do not show another skill's counter or invent combo counters for non-combo skills.
- SKL-05: MUST provide distinct, recognizable skill icons and verify asset decoding, locked states and mobile readability.
- SKL-06: MUST preserve the established 12-line damage display cap. Do not silently change actual damage or approved multi-hit mechanics to enforce a presentation limit.
- SKL-07: MUST preserve idle character artwork; temporary props and buffs must appear only in their intended states.

## 4. Combat, hitboxes and movement

- CMB-01: Forward attacks should cover the full player body at point-blank range where appropriate. Derive rear reach from the actual player model and attack origin; extend only enough to cover the body. Preserve approved larger rear boxes and special targeting rules.
- CMB-02: MUST mirror geometry correctly for both facings. Do not turn forward attacks into unrestricted rear or cross-platform attacks.
- CMB-03: MUST preserve intended forward range, vertical bounds, piercing, target caps, boss priority or first-contact rules. Use swept collision for fast projectiles where appropriate. Aim eligibility and actual contact are distinct concepts; test both.
- CMB-04: MUST synchronize damage with approved impact timing. Avoid duplicate hits, invalid targets, damage after despawn and unintended damage from stale callbacks.
- CMB-05: MUST ensure movement, attack, channel and animation locks terminate correctly on completion, interruption, death, class switch and map transition.
- CMB-06: MUST test walking, jumping, double jumping, landing, platform collisions, wall/map boundaries and mobility combinations. Preserve approved real-time locomotion during hit-stop; do not accidentally accelerate world or cooldown clocks.
- CMB-07: MUST preserve approved buff/mark semantics, resource costs and hold/release behaviour. Do not introduce removed mechanics again.
- CMB-08: MUST clean up invalid projectiles, summons, timers, marks and effects on transitions while preserving explicitly persistent state.
- CMB-09: Early map progression must not require completion of an attack combo. Preserve intended kill quotas and other approved progression gates.

## 5. Assets, rendering and performance

- ART-01: MUST use supplied approved sprites exactly as provided when the specification requires it. Do not redraw, resize or recompress unnecessarily. Ask xxRome for masters or re-exports if needed.
- ART-02: SHOULD prioritize perceived in-game quality over raw pixel count. Preserve character identity, approved visual progression and choreography.
- ART-03: SHOULD preload/cache frequently used assets and avoid repeated image decoding, unnecessary per-frame allocations and expensive repeated drawing operations.
- ART-04: MUST bound particles, projectiles, decals, summons and scheduled effects; every temporary effect needs a lifetime and cleanup path. Respect class-specific caps and adaptive quality rules.
- ART-05: MUST keep authoritative combat independent of rendering quality, frame rate and cosmetic particle counts. Lower quality must not change damage, targeting or timings.
- ART-06: MUST preserve mobile-first rendering and controls. Test desktop, small windows and mobile landscape; test portrait for layout resilience.
- ART-07: MUST verify references before deleting assets, including dynamic paths and hosting dependencies.
- ART-08: SHOULD profile heavy skills before and after changes. For Pengy's approved optimized kit, retain pooled particles (cap 520), decals (cap 24), baked sprite blits, adaptive quality, and no shadowBlur or per-particle gradients unless explicitly revised.

## 6. Mandatory development workflow

1. Fetch latest source and record baseline SHA/version.
2. Read relevant guidelines, specifications, previews and existing implementation.
3. Run baseline tests; record failures and skips before editing.
4. Identify root cause and affected dependencies; separate confirmed defects from suspected defects and design decisions.
5. Implement the smallest reliable fix or requested feature.
6. Add targeted regression tests where practical and execute them.
7. Run the full active regression suite, including JavaScript and Python suites where present.
8. Run browser/runtime checks for affected UI, controls and rendering; profile performance-sensitive changes.
9. Review the diff, check remote HEAD, reconcile concurrent changes and retest as necessary.
10. Update version/changelog, verify overlay application, and deliver files with a test report.

Do not claim completion while required checks are failing or unavailable without explicitly reporting the blocker. Do not disable tests or weaken assertions merely to obtain a passing result. If a test encodes a superseded approved requirement, document the evidence and update it to the new requirement. Keep unrelated baseline failures separate from regressions introduced by the patch.

## 7. Regression test matrix

For broad combat changes, cover all ten classes and all nine skills. For narrow changes, test affected classes and adjacent shared systems, then run the full active suite.

| Area | Required coverage when applicable |
|---|---|
| Unlocks and evolution | Lv1; 9/10; 19/20; 29/30; 49/50; 59/60; 79/80; 99/100; 149/150; 199/200 where supported |
| Skill execution | Locked/unlocked, tap/hold/release, insufficient MP, cooldown, recovery, combo stages and timeout |
| Targeting | Both facings, centre overlap, rear edge, beyond rear edge, forward limit, adjacent platform, multiple mobs, boss and moving target |
| Damage | Hit count, target cap, native scaling, buffs, marks, overkill and duplicate-hit prevention |
| Movement | Ground, air, double jump, landing, platforms, boundaries, hit-stop and interrupted mobility |
| UI | All 90 icons for broad changes; correct counters, cooldowns, locked states, menus, desktop and mobile controls |
| Lifecycle | Death, respawn, map changes, class switches, effect cleanup and repeated casts |
| Progression | Kill quotas, early map gates, safe zones, level-up and shared points |
| Saves | Existing save load, export/import, reload, equipment and shared progression; use synthetic or copied test saves only |
| Hosting | Asset paths, case sensitivity, launcher and deployment compatibility; verify live deployment only when authorized and available |

Browser emulation is not physical-device testing. Static inspection is not runtime verification. Report actual executed case counts, failures, skips and environment.

## 8. Manual and performance validation

Suggested smoke tests: overlap attacks, rapid skill alternation, full combos and resets, switching classes during active effects, movement during hit-stop, map transitions during projectiles, Sengkang progression without a complete combo, and save/reload.

Suggested soak tests (targets, not measured guarantees):

| Scenario | Duration |
|---|---:|
| Repeated Z or ST attacks | 5 minutes each |
| Repeated Ultimates and class switching | 5 minutes each |
| Repeated map transitions | 10 minutes |
| Normal gameplay | 30 minutes |
| AFK stability | 2–12 hours |

Monitor frame times, FPS, memory trend, active effects, projectile/particle counts and runtime exceptions. Aim for 60 FPS desktop and at least 30 FPS on representative mobile hardware; record hardware, browser, viewport and quality settings. These are proposed performance goals, not hard guarantees for every device. Active regression tests should pass with no newly introduced failures or runtime exceptions.

## 9. Reporting and delivery

Every release report MUST include:

- Baseline version and SHA, delivered version, changed files and explicit deletions/renames.
- Confirmed bugs: reproduction, root cause, fix and regression evidence.
- Requested changes that are not bugs, and any balance or design decisions made without explicit direction.
- Test commands, environment, counts, failures, skips and baseline comparisons.
- Remaining suspected bugs, questions requiring xxRome's confirmation, deviations from specifications and untested areas.
- Installation instructions, save/hosting compatibility and whether anything was committed or pushed.

Do not report an unexecuted test as passed. Do not imply exhaustive bug freedom. A successful automated suite does not prove full campaign stability or physical-device performance.

## 10. Development infrastructure backlog

The following are recommended additions, not authorization to implement them during unrelated tasks:

1. GitHub Actions CI for existing regression suites on pushes and pull requests.
2. Centralized skill configuration and validation of unlock/evolution consistency.
3. Playwright browser regression tests for icons, counters, controls and rendering.
4. Developer-only skill arena with class/level selection, configurable mobs, resources and reset controls.
5. Developer-only hitbox overlay showing actual runtime player/mob bounds, attack geometry, projectile sweeps, contact points and platform collision; no gameplay changes when enabled.
6. Performance profiler for frame times, memory where available, particles, projectiles and effects.
7. Save compatibility fixtures, screenshot regression tests and asset reference validation.

Current battery state, measured at v57.02 (2027-01-02): the active Node suite runs 1,430 tests — 1,385 pass / 2 fail / 43 skipped — plus the Python suite at 36/36, the bug sweep at 756/0, the portal audit at 0 candidate collisions, the combo audit clean, and the legacy spell snapshot byte-identical. One Node failure is the pre-existing v55.09-interact CSS landscape-scope pin, which fails identically on the pristine v56.02 baseline (documented there since v56.02; a CSS assertion unrelated to gameplay, left alone until xxRome rules otherwise). The second is the known ah-nine-v55.03 V-shell-boom flake, proven by isolation at v57.02 (its file run 6 times standalone: 4 clean passes, 2 single-failure runs of the same frame-timing paint assertion; it passed outright in that pack's first full run). Two tests are known intermittent flakes — the Pinkypen v38.24 §5 slam timing test and the ah-nine-v55.03 V-shell-boom test; the V-shell-boom test is intermittent even in isolation on pristine HEAD (roughly 1-in-4), so prove a failure is one of these by isolation re-runs before treating it as a regression. Historical disabled tests were retired in earlier cleanups; do not re-enable one without reviewing it against current approved specifications first.

## 11. Definition of done

A change is ready for delivery when its requested behaviour is implemented, relevant tests have been executed, no new unexplained regression remains, the latest baseline has been reconciled, the overlay is verified, and limitations are documented. If any criterion cannot be met, deliver only with a clear qualification and identify what remains necessary.
