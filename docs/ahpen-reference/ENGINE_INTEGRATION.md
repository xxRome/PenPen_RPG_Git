# Engine integration

## Scope and authority
Implement all eight Ah Pen skills from approved v28. Preserve source choreography, art and particles; adapt coordinates, timing and lifecycle to the current game. Do not modify other classes, saves, maps or hosting. The preview is authoritative for appearance and proposed class mechanics; use current native stats, skill ranks, attack speed, CDR, damage, crit, boss rules and progression. Resolve conflicts explicitly rather than silently changing balance.

## Skill contract
| Key | Skill | Unlock | Required behaviour |
|---|---|---:|---|
| Z | Golden Fang | 1 | 2 stages initially, 3 at Lv10, 4 at Lv20. Counts 1/2/5/1; cast-wide caps 1/2/3/5; power multipliers .85/1/1.15/1.5. Stages II/III lose 10% per successive target; IV full damage. Reset .7s after recovery. Preserve exact banana, six-stage textured release, compact impact, confetti and central rear trail. |
| X | Crescent Tempest | 10 | Long forward cone, successive volleys; native lines and target budget. |
| V | Solar Piercer | 20 | Held-key rapid fire, boss priority single target per volley, native 9 MP per volley; release cancels unlaunched shots only. Azure legendary greatbow, Hurricane-inspired aura, continuous wake and contact vortex. |
| B | Heavenly Quiver | 20 | Giant upward banana, portals and aligned bows, downward volleys, final-line stun; boss half duration. |
| A | Windrunner | 20 | 15% shorter recovery and 15% faster movement; native duration/CD. |
| S | Sovereign’s Quiver | 30 | +15% projectile damage, +25% visual size, +1 Z/X cap; V stays single target. |
| D | Banana Kuji Kuji | 60 | Inset tropical cinematic with 15 animated original family sprites, giant bow, rain and final giant banana; native lines/target cap. |
| C | Gale Recoil | 10 | Directional or backward default leap, curved wake through descent, falling decorative bananas, soft landing; 8 MP, 1s CD, 3-target damage budget. |

Visual tiers: 1/10/20/30/60/100/150, scales .75/1/1.25/1.6/2.1/2.7/3.4. Use exact source for detailed timing, particle scaling and render geometry. No Optimal Range mechanic.

## Integration map
The v35.1 reference contains dist/js/combat/combat.js, projectiles.js, motion.js, skill-effects.js, damage-text.js, dist/js/render/fx-ranged.js, renderer.js, skill-art.js, art-cache.js, dist/js/progression/classes.js, balance.js, techniques.js, dist/js/ui/controls.js and hotbar.js. Inspect current equivalents before edits. Follow existing class adapter conventions (e.g. scoopen-adapter.js); do not assume unchanged interfaces.

- Port cast/snapshot/eligible/pierce/startChannel/fireChannel/stopChannel and scheduled hits into native combat; replace dummy damage and preview TABLE with native APIs. Preserve cast-wide deduplication, penetration ordering and line budgets. Decorative shots, confetti, blossoms and mobility bananas never cause damage. Native death/rewards must run once.
- Port drawBow, drawSolarBow, drawHurricaneAura, basicRelease, releaseMist, basicWake, basicShock, emitConfetti/updateConfetti/drawConfetti, drawWake, drawFX, drawFamilyPlay and their dependencies. Keep original textures and procedural artwork, cache expensive canvases, preserve draw order and exact sprite silhouette. Do not replace with generic rings/brackets.
- Replace fixed W/H/G and preview platform array with world bounds, actual collision geometry, camera transform and viewport-relative cinematic inset. C must stop on actual platform contact, maintain continuous curved wake and clear state on map transition/death. Verify intended distance and jump height against native movement; preview v27 changed interpolation and duration, not fully validated.
- Wire keyboard and mobile pointer hold/release/cancel/blur; stop V on target invalidation, map change, death or character switch. Preserve committed MP and launched projectiles. Reset buffs, queued events, trails and particles on lifecycle transitions. Use native simulation clock and bounded cosmetic pools.
- Update skill names/descriptions/icons and skill panel line count, damage, recovery, cooldown and combo details. Keep shared SP/stat system and existing save compatibility.

## Acceptance
Compare side by side with approved preview at every unlocked tier, both facings, ground and elevated mobs, single/boss/multiple targets. Check Z combos and reset, V hold/release and MP, B portal alignment, A/S expiry, D family sprites and damage, C platform landing and wake cleanup. Verify damage text cap and no duplicate rewards. Test mobile landscape and performance under repeated casts. Run existing game regression suite and provide updated full game ZIP with launcher and empty savefile directory.
