24-12-2026 v42.06 - CCL revamp batch C1: size unification and new backgrounds for HarbourFront CCL, Keppel, Telok Blangah and Labrador Park. HarbourFront CCL and Telok Blangah become unified Type B (4000x1800, 6 platform levels); Keppel and Labrador Park become unified Type A (4000x1500, 4 platform levels) — their pilot size assignments now resolve through the unified DTL size table, superseding the legacy mapSizes entries, and platform rows are authored in full at the new level counts (six rows for the Type B maps, four for the Type A maps, appended above the existing rows in the progressively centred style). New panoramas and thumbnails installed for all four maps. Pilot coins and elite slots unchanged and verified preserved (Labrador Park keeps its single-elite rule); mob-density baseline, v31.2 layout hashes, v31.2 manifest entries and sector-1 art metadata regenerated for exactly these four maps. Save migration extends cclUnifyVersion to wave 2: a current-era save on a newly unified map rescales x once from preUnifyLength (4000 for all four, so x is unchanged) and resets y to street level; wave-1 maps never rescale twice, pre-v42.05 saves still migrate exactly as before, and Labrador Park — which has no batch marker — is covered by the same block (new migration tests pin all cases). Panorama coverage tests for the unified maps now sample the real double-jump apex (361) per the height-lock derivation, tolerating the renderer's sky-fallback band at extreme viewports. Live puppeteer check on all four maps: panoramas render, foreground occlusion intact, zero page errors. No balance or model changes. Suite 661 / 617 pass / 1 fail (pre-existing v37.10 Ah Pen X cooldown pin, failing identically on pristine v42.05 HEAD) / 43 skipped, sweep 756/0, combo audit clean
24-12-2026 v42.05 - CCL revamp batch C3: size unification and new backgrounds for Buona Vista, Holland Village, Botanic Gardens and Bishan. Buona Vista becomes unified Type B (4000x1800, 6 platform levels); Holland Village, Botanic Gardens and Bishan become unified Type A (4000x1500, 4 platform levels) — their pilot size assignments now resolve through the unified DTL size table, superseding the legacy mapSizes entries, and platform rows are authored in full at the new level counts (Buona Vista six rows, the others four). New panoramas and thumbnails installed for all four maps. Pilot coins and elite slots unchanged and verified preserved; mob-density baseline, v31.2 layout hashes and v31.2 manifest entries regenerated for exactly these four maps. New save migration (cclUnifyVersion): pre-unify positions rescale once — Holland Village x scales from its 3200 length to 4000, the other three keep their length and reset y to street level; older saves without batch markers still migrate through the batch blocks against the new length without double-scaling. Panorama coverage tests for the unified maps now sample the real double-jump apex (361) per the height-lock derivation, tolerating the renderer's sky-fallback band at extreme viewports. Live puppeteer check on all four maps: panoramas render, foreground occlusion intact, zero page errors. No balance or model changes. Suite 660 / 616 pass / 1 fail (pre-existing v37.10 Ah Pen X cooldown pin, failing identically on pristine v42.04 HEAD) / 43 skipped, sweep 756/0, combo audit clean
24-12-2026 v42.04 - DTL East loop backgrounds: panoramas and thumbnails installed for all seventeen East maps — Downtown (45), Telok Ayer (46), Chinatown DTL (47), Fort Canning (48), Bencoolen (49), Jalan Besar (50), Bendemeer (51), Geylang Bahru (52), Mattar (53), MacPherson DTL (54), Ubi (55), Kaki Bukit (56), Bedok North (57), Bedok Reservoir (58), Tampines (59), Upper Changi (60) and Expo (61) — all seventeen drop blankBackground and render their finished art (4000x1500 Type A; 4000x1800 Type B for Chinatown DTL, Fort Canning, Bendemeer, MacPherson DTL, Ubi, Kaki Bukit, Tampines and Expo). All 32 DTL fork maps are now live; zero fork maps remain blank — the DTL background art pass is complete. No map-data changes beyond the blankBackground flags. Asset manifest 805 -> 839 (+34 map assets). Mob-density baseline regenerated for exactly the 17 moved zone hashes (terrain and spawn hashes verified unchanged by the regen script). Live puppeteer check on Downtown, Bedok Reservoir, Tampines and Expo: panoramas render, foreground occlusion intact, zero page errors. No balance or model changes. Suite 660 / 616 pass / 1 fail (pre-existing v37.10 Ah Pen X cooldown pin, failing identically on pristine v42.03 HEAD) / 43 skipped, sweep 756/0, combo audit clean
24-12-2026 v42.03 - DTL West loop backgrounds: panoramas and thumbnails installed for the remaining ten West maps — Stevens (67), Botanic Gardens DTL (68), Tan Kah Kee (69), Sixth Avenue (70), King Albert Park (71), Beauty World (72), Hume (73), Hillview (74), Cashew (75) and Bukit Panjang (76) — all ten drop blankBackground and render their finished art (4000x1500 Type A; 4000x1800 Type B for Botanic Gardens DTL, King Albert Park and Bukit Panjang). All 15 West fork maps are now live; exactly the 17 East fork maps stay blank until their own art pass. No map-data changes beyond the blankBackground flags. Asset manifest 785 -> 805 (+20 map assets). Mob-density baseline regenerated for exactly the 10 moved zone hashes (terrain and spawn hashes verified unchanged by the regen script). Live puppeteer check on Stevens, Botanic Gardens DTL, Tan Kah Kee, King Albert Park and Bukit Panjang: panoramas render, foreground occlusion intact, zero page errors. No balance or model changes. Suite 660 / 616 pass / 1 fail (pre-existing v37.10 Ah Pen X cooldown pin, failing identically on pristine v42.02 HEAD) / 43 skipped, sweep 756/0, combo audit clean
24-12-2026 v42.02 - DTL backgrounds batch 1: panoramas and thumbnails installed for Bugis (63), Rochor (64), Little India DTL (65) and Newton (66) — all four drop blankBackground and render their finished art (4000x1500 Type A for Bugis/Rochor/Newton, 4000x1800 Type B for Little India DTL); the other 27 fork maps stay blank until their own batches. Bugis data change (xxRome): the third landmark 'Kwan Im Thong Hood Cho Temple' is replaced by 'Bugis+' — landmarks now Bugis Junction, Bugis Street Market, Bugis+. Asset manifest 777 -> 785 (+8 map assets). Mob-density baseline regenerated for exactly the 4 moved zone hashes (terrain and spawn hashes verified unchanged by the regen script). Live puppeteer check on all 4 maps: panoramas render, foreground occlusion intact, zero page errors. No balance, map-data (beyond the Bugis landmark) or model changes. Suite 660 / 616 pass / 1 fail (pre-existing v37.10 Ah Pen X cooldown pin, failing identically on pristine v42.01 HEAD) / 43 skipped, sweep 756/0, combo audit clean
24-12-2026 v42.01 - Tile pack Step 3: six platform tiles replaced (heritage REDO — large Peranakan encaustic tiles in cream with terracotta/teal motifs; bazaar REDO — calm warm sandstone slabs; digital FULL REWORK — pale aqua-teal glass walkway with steel frames, corner bolts and blue under-glow, replacing the dark navy circuit tile; street polish — large flat brick-red pavers; kampong polish — brighter, clearer timber planks; walkway polish — visible slab grid on blue-grey concrete), and the v42.00 plaza all-faces platform treatment is generalised to every theme with a platform-top texture: top face 100%, front face texture under a 25% black overlay (~75%), right side face texture sheared along the slant under a 45% black overlay (~55%) — black overlays, not canvas filter; flat-fill fallback kept, platform geometry unchanged (36px top / +33 slant / 21px front), front bottom edge line kept as the slab outline. Renderer judgement calls: front-face marks that fought the texture are dropped for textured themes and now draw only in the no-texture fallback (today just the tile-less 'track' theme) — the per-segment highlight/notch strips, the market/bazaar/riverside/street patterned-box fills, the river/heritage hanging lanterns, the railway/harbour front strips and the walkway/mall under-slab brackets; two theme-identity accents are kept over the texture: digital's cyan front light strips and the park/garden/kampong top-edge grass/flower tufts. Tiles are per-theme shared, so NEL/CCL maps on these themes update too (plaza precedent). No background, map-data, balance or model changes. Suite 660 / 616 pass / 1 fail (pre-existing v37.10 Ah Pen X cooldown pin, failing identically on pristine v42.00 HEAD) / 43 skipped, sweep 756/0, combo audit clean
24-12-2026 v42.00 - Promenade DTL background art installed (first DTL fork art pass): the 4000x1800 MapleStory-style panorama and thumbnail for Promenade DTL (id 62) are in — it is no longer blankBackground, while the other 31 fork maps stay blank until their own art pass. DTL background heights locked in dtlMapSizes (Type A 1500, Type B 1800; lengths and platform levels unchanged). The matched plaza platform tile replaces top-plaza.webp (shared per-theme: Promenade CCL, Bencoolen and Expo get it too), and plaza platforms now draw the texture on all three faces — top at full brightness, front clipped to its strip at ~75%, right side sheared along the slant at ~55% — with the code-drawn front-face detail marks dropped for plaza so the texture reads cleanly; flat-fill fallback kept, platform geometry unchanged. Repo cleanup (xxRome): the accumulated Version v41.04-v41.19 changelog files are deleted — from now on exactly one Version file exists, this one, carrying the full prepended history. Suite 660 / 616 pass / 1 fail (pre-existing v37.10 Ah Pen X cooldown pin, failing identically on pristine v41.19 HEAD) / 43 skipped, sweep 756/0, combo audit clean
24-12-2026 v41.19 - Auto MT1 toggle: a text-only liquid-glass button beside Go Home (same size at every breakpoint, 22px corners; clear glass OFF, golden glass ON) that auto-casts MT1 while on. It registers a virtual X-hold through the normal pressSkill/input path, so every class keeps its own hold behaviour, cooldown, MP cost, recovery and attack-speed scaling; nothing casts while paused or in a menu, the state is session-only (OFF on load, never saved), the button is disabled with an explanatory tooltip until MT1 unlocks at Lv. 10, and the ON state is kept across PenPen switches. Suite 660 / 616 pass / 1 fail (pre-existing v37.10 Ah Pen X cooldown pin, failing identically on pristine v41.18 HEAD) / 43 skipped, sweep 756/0
24-12-2026 v41.18 - Shared left-side supplies, glass AP/SP buttons and Skills tab without Cast.
24-12-2026 v41.17 - Remove the quick-switch sidebar and place Family confirmation before skill details.
24-12-2026 v41.16 - Hold camera during Kujipen Void Reaver and resume smooth tracking after return.
23-12-2026 v41.15 - Penman X follows casting height. Dreamfall covers enemies across its area.
23-12-2026 v41.14 - Five-point skill investment and refunds.
23-12-2026 v41.13 - Browser persistence request, storage status and automatic IndexedDB recovery for missing or unreadable browser saves.
23-12-2026 v41.12 - Top-aligned HUD, safe-area spacing and mobile scroll containment.
23-12-2026 v41.11 - Ability Points (AP) labels, explicit five-point refunds, responsive AP and skill cards, expandable metrics and field guide corrections. Retains the shared save format and progression rates.
23-12-2026 v41.10 - Sliding directional input, simultaneous supplies and skills, mobile supply placement, split inventory and compact equipment summary.
23-12-2026 v41.09 - XP curve adjustment (xxRome, via Balancing): gentler early game. Lv1-40 XP-to-level is now a kills-per-level checkpoint table in xp.js — xpCost(L) = K(L) x mobXP(L) exactly, so kills-per-level is a whole number by construction: K = 20-30 across Lv1-10, 33-60 across Lv11-20, 61-80 (+1/level) across Lv21-40 (checkpoints: Lv1 240, Lv5 1,440, Lv10 6,300, Lv15 20,700, Lv20 48,600, Lv25 81,900, Lv30 126,700, Lv35 184,500, Lv40 256,800). mobXP (2L^2 + 10) unchanged; the coeff formula (160 to Lv50, +2/level past it, +100 flat) resumes unchanged at Lv41 — the seam is smooth (Lv40 = 80.0 kills vs Lv41 formula = 79.8 kills, no cliff; Lv41+ costs byte-identical). Boss XP x10 / elite x2.5 and round scaling unchanged. Saves migrate balanceVersion 6 -> 7 proportionally (level and progress fraction preserved, idempotent; a no-op at Lv41+ where the curve did not move). Field-guide EXP prose updated. Suite 650 / 607 pass / 0 fail / 43 skipped, sweep 756/0, server tests 30/30
23-12-2026 v41.08 - Test-only fix: the 3 stale tests left behind by the v41.05 patches updated to the intended behaviour — v38.02 training dummy now asserts the v41.05 ground placement (settings placement:'ground', dummy spawns at ground level by default, platform still selectable), v35.2 Penman now asserts CDR applies to Dreamfall's fixed cooldown (2.28s at the test gear's 24% CDR). No gameplay code changes (suite 650 / 607 pass / 0 fail / 43 skipped, sweep 756/0)
23-12-2026 v41.07 - Pinkypen ulti mean-centring: Cityfall Checkmate D anchor cut 2,619 -> 2,346 (Base 960 / Rate 14) so her multi-run MEAN delivered cast centres on 5.0x delivered ST (V) DPS — pooled sampling (460 casts) showed the v41.04 anchor actually averaged ~5.50x, the 5.02 reading was a small-sample artifact of her street-object quantisation. Numbers only; connections, quanta, lines, targets, cooldown and durations unchanged, all other classes untouched. Verified: fresh pooled sample (300 casts) mean ratio 4.89, median ~5.2, individual casts still swing ~1.8-9.2 as accepted. Note: 3 pre-existing test failures on v41.06 HEAD (v38.02 training dummy x2, v35.2 Penman x1, from the v41.05/v41.06 patches) are unchanged by this patch — suite 650 / 604 pass / 3 fail both before and after; sweep 756/0.
23-12-2026 v41.06 - Shared transparent cast HUD with class-coloured outlined text, live combo steps, and horizontally centred camera tracking with unchanged smoothing.
23-12-2026 v41.05 - Protect saves during Castling Drift and failed loads, separate hero cooldowns, apply CDR to fixed skills, preserve buffs on travel, add a ground dummy, correct HUD timers and streamline combat updates.
23-12-2026 v41.04 - v41 audit [DESIGN] fixes: ultis recalibrated to the literal reading (delivered cast = 5.0x delivered ST DPS at Lv100, all 9 classes), mob HP re-anchored to measured Z-only TTK on the design curve (Lv2-9 bump fixed), Kujipen Lv1 boss fix (tier I/II combo steps 4, tier-I range 260, tier-I lunge damped)
23-12-2026 v41.03 - Base Damage flat +10 at every level (BASE_DAMAGE.flat in damage-numbers.js; part of Base Damage itself, buffs apply on top as before; panel derivation and field guide show the +10; slightly faster early game, no mob HP changes)
23-12-2026 v41.02 - Audit fixes (v41.00 clean-numbers rescale, round 2): field guide regenerated — every map row's regular/elite/boss HP now matches the live stage values from the v41 formulas (the tables still carried pre-rescale HP, off by ~4-9x on older lines, with a ~28.8x boss ratio contradicting the fixed x60 rule); guide prose corrected (boss respawn is a flat 120 seconds with one boss per map, not an eight-minute timer; boss HP is a fixed 60x regular HP, not independently calibrated). Also restores the mob-density baseline JSON to its original 1-space formatting (content unchanged from v41.01). No gameplay numbers changed (suite 640 / 597 pass / 0 fail / 43 skipped, sweep 756/0)
23-12-2026 v41.01 - Audit fixes (v41.00 clean-numbers rescale, round 1): weapon base rounding is now round-half-even, matching the spec §2 table exactly (6 cells were +1 under Math.round: Lv1 Legendary base 17 -> 16, Lv20/60/100/140/180 Epic bases, with maxed totals following); mob HP interpolation between checkpoints is now log-linear in HP (coefficient derived from interpolated HP), fixing non-monotonic HP at Lv2-10 where a Lv7 mob had 3x a Lv10 mob's HP — checkpoint HP/boss values unchanged, HP now monotonic Lv1-220; zone density hashes regenerated for the non-checkpoint HP moves (terrain/spawn hashes verified unchanged); two regression tests added (suite 640 / 597 pass / 0 fail / 43 skipped, sweep 756/0)
23-12-2026 v41.00 - Clean-numbers rescale: weapon base Attack is now (10 + ItemLv) x Quality; the Attack stat is a plain count (10 + (Lv-1) + Attack AP + charms + flat gear Attack, weapon base excluded) and Base Damage = (4 x Attack) x Weapon / 100; every skill % is a whole number on the x10 scale (Z/X/V/B damage unchanged), ultis are a burst budget of 5s of the class's ST DPS instead of a DPM-ladder row; scroll/star gains on ALL stats round up with minimum +1; mob/boss HP re-derived per the checkpoint table (Lv1 mob 59, boss 3,540; boss = mob x60); balance numbers consolidated one file per system (skill-numbers per class, mob-hp.js, gear-numbers.js, damage-numbers.js, xp.js); save migration balanceVersion 5 -> 6 (XP curve unchanged, AP/SP and gear carry over)
23-12-2026 v40.02 - DTL West placeholder mobs unified on one shared skin: a grey cube with a black outline (placeholder-cube) for both species, elites and the boss on all 15 west maps; HP values unchanged and formula-pinned
23-12-2026 v40.01 - Bug fixes: Pinkypen X combo step 2 no longer breaks when no mobs are held (empty smash closes the cycle), hold-to-auto-cast now matches tap cadence for self-gating kits (held-branch p.attack pre-gate removed), Pendy Sakura Tempest keeps damaging bosses at close range (cone test measures oversized targets on a standard mob body)
23-12-2026 v40.00 - DTL completion: v31 DTL scrapped and rebuilt as two forks from a mob-free Bayfront interchange hub (CCL cleanup: City Hall/Raffles Place removed, IDs 43/44 retired; Dhoby Ghaut CCL re-linked to Marina Bay), DTL West 15 new maps (IDs 62-76, Lv120-150, Bugis town-style combat with full shops), DTL East re-levelled (Downtown DT17 first at Lv160 via Bayfront east portal after DTL West clear, Expo terminus Lv192, Reborn at Lv194), branch-aware routing/locks/route guide, balancing extended past Lv150 (pacing anchors to 192, measured-TTK verification), all 32 fork backgrounds blank until the art pass, west roster placeholder pending design
23-12-2026 v39.00 - Balancing overhaul part 2: simplified Attack formula (40xLv + 20xAP + 15xCharms + Weapon), mob/boss HP on the TTK ramp with gentle bend (Boss = Mob x60), grindier XP curve (Boss x10, Elite x2.5, save migration to balanceVersion 5), skill % base offset (40% base, Lv100 anchors exact) + minimum-1 damage floor, boss respawn flat 120s, HarbourFront new-round prompt removed, mob spawn counts centralised in mob-spawns.js with tuned per-map counts
23-12-2026 v38.37 - Balancing overhaul: skill-numbers folder (one numbers file per class, Skill Lv x Rate % scaling, class multipliers 1.00), 35% DPM rebalance to the Rebalanced 35pct table at Lv100/max-SP, Pen Ah A/S swap (A = Ah Pen Assist, S = Supply Drop) + Rocket Hop blast 38%, Scoopen Presto and Pendy Dance of Spring attack speed +30%, repo-wide Jerome -> xxRome rename
22-12-2026 v38.36 - Pendy B (Thousand Ribbons) frame-cost fix: run-merged ribbon shading + baked-stamp petals (render only, no numbers/mechanics changes)
22-12-2026 v38.35 - Pendy ladder cleanup: A/S buffs scale to tier VII, Z combo flow smoothing, rear-rule hitboxes for forward attacks
22-12-2026 v38.34 - UI text alignment for the simplified damage formula (no formula or numbers changes)
22-12-2026 v38.33 - xxRome's simplified damage formula (calculation engine + Attack build)
22-12-2026 v38.32 - Pengu Glacier Batch 6: full-kit gate (rework complete)
22-12-2026 v38.31 - Pengu Glacier Batch 5: Leviathan Sovereignty (D)
22-12-2026 v38.30 - Pengu Glacier Batch 4: Glacier Heart (A) + Berg Stance (S) + Pengu Slide (C)
22-12-2026 v38.29 - Pengu Glacier Batch 3: Glacial Judgment (V) + Floe Breaker (B)
22-12-2026 v38.28 - Pengu Glacier Batch 2: Floe Rush (X) wave combo
22-12-2026 v38.27 - Pengu Glacier Batch 1: water foundation + Flipper Assault (Z) rework
22-12-2026 v38.26 - Ah Pen Batch 8: two-follower Kujikuji (Xxrome + the girl, anchor discipline, both ladders, renames)
22-12-2026 v38.25 - Pinkypen delta Batch 3: full-kit regression sweep
22-12-2026 v38.24 - Pinkypen delta Batch 2: Cityfall staging (pull-in, hover cascade, high HDB hover)
22-12-2026 v38.23 - Pinkypen delta Batch 1: Psychic Grab rework (cluster, crush DoT, diagonal smash, no cooldown)
22-12-2026 v38.22 - Penman rework Batch 6: verification gate
22-12-2026 v38.21 - Penman rework Batch 5: Eternal Slumber epic timeline
22-12-2026 v38.20 - Penman rework Batch 4: Restorative Dreams pillow, Dream Sanctuary bubble
22-12-2026 v38.19 - Penman rework Batch 3: Lucid Nightmare arcs, Dreamfall furniture rain
22-12-2026 v38.18 - Penman rework Batch 2: Pillow Toss chain, Counting PenPen parade, sleep-warp
22-12-2026 v38.17 - Penman rework Batch 1: Rev 3 ladders, pack assets, cone helper
22-12-2026 v38.16 - Ah Pen: X zone rework, stacked lines, washer parity
22-12-2026 v38.15 - Dynamic rows, spawns rematched to platforms
22-12-2026 v38.14 - Safe platforms + inactive portal removal
22-12-2026 v38.13 - Textured platform top surfaces
22-12-2026 v38.12 - 3D platform redesign
21-12-2026 v38.11 - Skill backgrounds anchored to the cast point
21-12-2026 v38.10 - Universal loadouts for all PenPens
21-12-2026 v38.09 - Bag Equipped mark is per current PenPen
21-12-2026 v38.08 - Ah Pen ulti finale anchored to his ground line
21-12-2026 v38.07 - Disable long-press menu and text selection on touch devices
21-12-2026 v38.06 - Hougang v11 panorama + splash, PenPen Armoury rename, storefront artwork
21-12-2026 v38.05 - Fix Pendy ST finisher freeze on the training dummy
21-12-2026 v38.04 - Training dummy readout on its own HUD line
21-12-2026 v38.03 - Hougang Village panorama
21-12-2026 v38.02 - Live training dummy at Hougang Village
21-12-2026 v38.01 - Compact HUD and portrait camera
21-12-2026 v38
21-12-2026 v37.43
21-12-2026 v37.42
21-12-2026 v37.41 1640hrs
21-12-2026 v37.40
21-12-2026 v37.39
21-12-2026 v37.38
21-12-2026 v37.37
21-12-2026 v37.36
21-12-2026 v37.35
21-12-2026 v37.34
21-12-2026 v37.33
21-12-2026 v37.32
21-12-2026 v37.31
21-12-2026 v37.30
21-12-2026 v37.29
21-12-2026 v37.28
21-12-2026 v37.27
21-12-2026 v37.26
21-12-2026 v37.25
21-12-2026 v37.24
21-12-2026 v37.23
21-12-2026 v37.22
21-12-2026 v37.21
20-12-2026 v37.20
20-12-2026 v37.19
20-12-2026 v37.18
20-12-2026 v37.17
20-12-2026 v37.16
20-12-2026 v37.15
20-12-2026 v37.14
20-12-2026 v37.13
20-12-2026 v37.12
20-12-2026 v37.11
20-12-2026 v37.10
20-12-2026 v37.9
20-12-2026 v37.8
20-12-2026 v37.7
20-12-2026 v37.6
20-12-2026 v37.5
20-12-2026 v37.4
20-12-2026 v37.3
19-12-2026 v37.2
19-12-2026 v37.1
19-12-2026 v37.0
19-12-2026 v36.11
19-12-2026 v36.10
19-12-2026 v36.9
19-12-2026 v36.8
19-12-2026 v36.7
19-12-2026 v36.6
