# PenPen RPG v35.0 — Development handover

Authoritative next baseline: PenPen_RPG_v35.0_Complete_Game.zip (overlay applies over v34.7).
The supplied Scoopen package supersedes all earlier Scoopen concepts.

## Implemented skills
- Z Sound Check I–VII: visual thresholds 1/10/20/30/60/100/150. Two stages before 30; three thereafter. Lines 1/2/3. Native budget normalized weights [.82,1,1.28] and recovery weights [.72,.88,1.08] over available stages. Reset .8s after recovery. Ricochet and speaker target formulas exactly as approved. Two quavers share one target set. Speaker release .095s; Flip/Xtreme/Boombox/PartyBox Stage 320 at 30/60/100/150.
- X Sonic Resonance I–VI: 10/20/30/60/100/150, fixed seed 1703+tier*31.
- V Perfect Frequency I–V: 20/30/60/100/150, native locked single target with boss priority.
- B Bass Drop I–V: 20/30/60/100/150, native radial targets and hostile-shot clearing.
- A Presto: Lv20, native buff timing/CD; 100% speed, effective bonus min(300,100+2*prebuff bonus); 184 BPM visual.
- S Blue Refrain: Lv30, native mana regen and cooldown; synced 3s HP/MP recovery remains.
- D Supersonic Concert I–IV: 60/80/100/150 stage/theatre/hall/stadium. Venue visual only.
- C Bass Boost: 10/30/60/100/150, distances 222/244/262/284/310; rise speed 825/849/865/895/921; MP8, 1s cooldown, .35s native motion and .69s effect.
- All native coefficients retained; no rebalancing.
- Eight-beat counter accents casts 4 and 8 except X; no bonus damage.

## Integration
`combat/scoopen-skills.js`: adapted supplied extracted controller and renderer. `combat/scoopen-adapter.js`: shared texture cache and production dependency wiring. `combat/scoopen-config.js`: UI tier/step metadata. `core/game.js` and `combat/combat.js`: lifecycle and dispatch. `core/app.js`: held X/V input routes, including touch. `render/renderer.js`: venue behind actors, custom mobility/resonance behind player, custom attack/projectile and Presto layers before combat text. Existing native damage stacks (0.8s, 27/30px, 23px spacing) and full post-lethal line display retained. `combat/rehearsal.js` handles new preview controller. `progression`/`ui` display real combo metrics and spell names. PNGs under `dist/assets/skills/scoopen/`.

Retain Kujipen's approved v34.4 controller/effects; all eight other characters' skill configurations unchanged. No changes to maps, equipment, economy, saves, mobile HUD/hosting or launcher.
Always include empty root savefile/ in complete and overlay ZIPs, never personal data.

## Verification and next steps
210 active JS tests, 32 Python tests, 61 syntax checks, 235 reference assertions, 144 paired browser cases. See TEST_REPORT_v35.0.md. Browser test harness uses `tools/check_scoopen_v35.py <approved_reference_html> <output_directory>`. Full HTTP startup blocked by environment; controlled comparison uses exact module bodies and embedded original assets. Physical phone/Windows testing and a separate combat balancing exercise remain outstanding.
