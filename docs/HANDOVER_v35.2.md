# PenPen RPG v35.2 — Development handover

**Baseline:** v35.1 Complete Game. Penman Dream Mage skill redesign only. Retain existing hosting, BAT launcher, save schema v5, all original 447 assets, other class controllers, maps, inventory and equipment. Complete and overlay releases explicitly contain an empty root `savefile/`. Overlay v35.1 while local server is stopped; do not delete or replace existing save contents.

## Approved source and runtime architecture

- `dist/js/combat/penman-skills.js`: adapted from the supplied `src/penman-skills.mjs`; original drawing routines, procedural furniture, skies, plush parade, nightmare geometry and dream palettes retained. `penman-config.js` contains approved visual milestones, descriptions and combo multipliers; `penman-adapter.js` injects native spell, contact and obstruction helpers and resolves original resident WebPs. Original design and HTML preview are retained in `docs/penman-reference/`. Sixteen WebPs under `dist/assets/skills/penman/` match source hashes byte-for-byte. Native player body matches the supplied reference. The shared production cast atlas differs from the supplied preview reference and is retained unchanged to preserve other classes. `art-cache.js` awaits decoding. There is no service worker in the v35.1 package; offline local-server files are all included, no new PWA architecture added.
- `game.js`, `combat.js`, `regeneration.js`, `supplies.js`: class-gated dispatch, capture a native damage cast and attack stats, reuse sweeping projectile collision and native damage/crit/boss/SP budgets; retain overkill damage lines without repeated rewards. Penman events, projectiles, statuses, effects and shield reset on swap, map reload or death; native cooldowns remain save-backed. Buff HP/MP use the existing three-second tick. Active Penman regeneration and partly wasted potions feed Rested; potion use when already full remains blocked by existing inventory rules.
- `renderer.js`, `skill-art.js`: D/V backgrounds under terrain and actors; original foreground effects under native damage numbers; suppress duplicate legacy Penman effects. Use actual world coordinates, mob width and viewport, including camera shake. Fit ultimate backdrop to viewport without changing world geometry. Dream Warp uses actual map bounds/platforms and obstruction; horizontal warp preserves vertical momentum. Native portals remain the only way to change maps.
- `progression.js`, `techniques.js`, `classes.js`, `data.js`, `app.js`, `hotbar.js`, `panels.js`, `rehearsal.js`, `field-guide.html`: names, actual combo and buff metrics, cooldowns, hold X/V on keyboard and pointer paths, preview selection (including Lv80), combo counters and class mechanics descriptions. Retain old skill icons and class path titles. Other classes retain native behavior.

## Skill matrix

| Key | Slot | Skill | Visual tiers | Mechanics |
|---|---:|---|---|---|
| Z | 6 | Pillow Toss | 1/10/20/30/60/100/150 | 2 stages before Lv20, 3 thereafter; pillow, mattress, sofa/bedframe; final stage heals 2% once on first hit. |
| X | 0 | Counting PenPen | 10/20/30/60/100/150 | 2-stage hopping plush parade; weighted lines, push regular enemies. |
| V | 1 | Lucid Nightmare | 20/30/60/100/150 | 3-stage boss-priority locked target; dream sphere and implosion; stage 3 heals 5% on successful final hit. |
| B | 2 | Dreamfall | 20/30/60/100/150 | Bilateral falling furniture, 3s cooldown (at least recovery), 2.1s sleep / 1.05s boss. |
| A | 3 | Restorative Dreams | 20/40/50 | 4/5/6% max HP/s and 2/2.5/3% max MP/s, accrued and paid every 3s. Native duration and CDR. |
| S | 4 | Dream Sanctuary | 30/40/50 | Native 50/57/64% damage reduction, reactive bubble; native duration and CDR. |
| D | 5 | Eternal Slumber | 60/80/100/150 | 4 cinematic realms; fixed 1.62s lock, lines .65–1.59s; final 24% HP heal, 2.4s sleep / 1.2s boss; native MP/CDR. |
| C | 7 | Dream Warp | 10/60/100/150 | Directional warp 245/300/355/410 units, 8 MP, 1s cooldown, no damage. |

Z/X/V combo damage/recovery factors follow the supplied source; independent chains reset 1.1s after recovery. Visual tiers separate from native ranks. Rested converts 50% overhealing to shield, cap 12% max HP, expires after 8s; normal mitigation first. Drowsiness adds once per hit cast; 3 stacks cause 0.8s sleep (0.4s boss); stacks expire after 5s, 3s resistance after sleep. B/D direct sleep bypasses resistance per approved preview. No extra damage multiplier. Native target limits, crit and line weights remain authoritative.

## Verification and limitations

See `TEST_REPORT_v35.2.md`. The renderer harness uses native engine modules and embedded resident bytes in isolated Chromium rather than a network-hosted session. The original reference preview and production frame comparisons cover all visual tiers. Real Windows/BAT launch, physical phone input and long-duration device performance are not independently tested. Existing damage labels can overlap cinematic scenes in dense combat; native damage-label behavior retained. Browser screenshots are representative, not pixel-identical: production uses actual mob art, map geometry, camera, damage labels, native regen and current skill budgets.
