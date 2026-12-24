# PenPen RPG v42.25 — Ground-band fix pack DTL-1: the eight worst DTL backgrounds thinned to the ~160px rule — the ground-band programme is complete (43 maps, six packs)

The eight worst DTL violators of xxRome's ~160px foreground-band cap are replaced with surgical lower-portion edits that thin the painted walkway/road band while leaving every landmark and sign untouched: Tampines (~385 → ~150px; the max is the Our Tampines Hub entrance-plaza apron, the checkerboard field itself reads ~90–100), Bukit Panjang (~335 → ~110), Bugis (~295 → ~110 on the street, forecourt aprons ≤ ~150), Bendemeer (~250 → ~110), Downtown (~245 → ~145), Kaki Bukit (~240 → ~145), Little India DTL (~235 → ~140; final round was a vertical rebuild from the shipped original, composition verified identical) and Telok Ayer (~235 → ~115). This is the final ground pack: all 43 audited violators across DTL, CCL and NEL are now at or under the cap. Two notes for xxRome's in-game judgement, carried from the pack notes: at Downtown the glass walkway's deep-blue under-glow band reads slightly like a waterline at the very bottom edge at this thinness (the same caveat previously flagged for Kaki Bukit's glass band), and Kaki Bukit's thin glass strip's top steel edge still reads slightly railing-like at full zoom (that map's pre-existing open flag) — both bands are within the height cap regardless. Thumbnail routing was checked for all eight keys before install: only hougang routes to the splash folder, so all 16 pack files install normally. Art only — no sizes, layouts, data or balance changes; the v31.2 manifest hashes are refreshed for the 10 replaced files that have entries (tampines, bendemeer, downtown, kaki-bukit, telok-ayer — bukit-panjang, bugis and little-india-dtl have none), and the only ART_METADATA file containing any of these keys (downtown's, v30.13/v30.13.2) is read by no active test. Verified by the full suite, the bug sweep, the combo audit and live checks on Tampines, Downtown and Little India DTL — thinned panoramas render, foreground occlusion intact, zero page errors. Suite 677 / 633 pass / 1 fail (pre-existing Ah Pen X cooldown pin) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.24 — Ground-band fix pack NEL: all seven NEL backgrounds thinned to the ~160px rule

All seven NEL violators of xxRome's ~160px foreground-band cap are replaced with surgical lower-portion edits that thin the painted walkway/road band while leaving every landmark and sign untouched: Punggol Coast (~230 → ~90px), Sengkang (~200 → ~60), HarbourFront NE (~185 → ~100), Buangkok (~180 → ~145, MRT apron lowered, dome untouched), Punggol (~170 → ~55), Outram Park (~170 → ~100) and Hougang Village (~310 → ~110, legacy 4000×2250 photo panorama). Note for xxRome's in-game judgement: the bands again landed thinner than the ~150px target (most ~55–110px) — compliant, since the rule is a cap, not a floor; two minor composition side-effects are documented in the changelog (Sengkang's mall entrance steps now end at the hedge line; Hougang Village's lower centre park footpath now ends behind the fence). The pack's 430×235 Hougang thumbnail is deliberately not installed: Hougang's thumbnail is served from the wide splash image (dist/assets/maps/splash/hougang.webp, 2172×724), which is unchanged — refreshing it from the new panorama would be a separate direction. Art only — no sizes, layouts, data or balance changes; the v31.2 manifest hashes are refreshed for the 12 replaced files with maintained entries, and the ART_METADATA files containing these keys are read by no active test. Verified by the full suite, the bug sweep, the combo audit and live checks on Hougang Village, Sengkang and Outram Park — thinned panoramas render, foreground occlusion intact, zero page errors. Suite 677 / 633 pass / 1 fail (pre-existing Ah Pen X cooldown pin) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.23 — Ground-band fix pack CCL-1: the seven worst CCL backgrounds thinned to the ~160px rule

The seven worst CCL violators of xxRome's ~160px foreground-band cap are replaced with surgical lower-portion edits that thin the painted walkway/road band while leaving every landmark and sign untouched: Telok Blangah (~300 → ~150px), one-north (~280 → ~158), Marina Bay (~280 → ~120), Tai Seng (~272 → ~140), Nicoll Highway (~250 → ~150), HarbourFront CCL (~248 → ~130) and Bayfront (~210 → ~150). One composition note for xxRome's in-game judgement: at Marina Bay the towers' paved podium terraces became a planted green slope, so the mid-ground reads greener and more park-like (landmarks unaffected). Bayfront's panorama is verified MBS-free — the hub's only Marina Bay Sands is still the code-drawn rest node — re-confirmed in the live check. Art only — no sizes, layouts, data or balance changes; the v31.2 manifest hashes are refreshed for all 14 replaced files, and the test-validated ART_METADATA hashes for HarbourFront CCL, Telok Blangah (v30.11.2) and Nicoll Highway (v30.12.1). Verified by the full suite, the bug sweep, the combo audit and live checks on Bayfront, HarbourFront CCL and Telok Blangah — thinned panoramas render, foreground occlusion intact, zero page errors. Suite 677 / 633 pass / 1 fail (pre-existing Ah Pen X cooldown pin) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.22 — Ground-band fix pack DTL-3: seven DTL backgrounds thinned to the ~160px rule

Seven DTL panoramas whose painted foreground walkway/road band ran over xxRome's ~160px cap are replaced with surgical lower-portion edits that thin the band while leaving every landmark and sign untouched: King Albert Park (~175 → ~110px), Promenade DTL (~170 → ~110), Hillview (~170 → ~95), Bedok Reservoir (~170 → ~100), Fort Canning (~170 → ~100), Beauty World (~168 → ~110) and MacPherson DTL (~165 → ~95). All seven landed ~40–55px under the ~150px target — compliant (the rule is a cap, not a floor) but a touch thinner than nominal, flagged for xxRome's in-game judgement. Art only — no sizes, layouts, data or balance changes; the v31.2 manifest hashes are refreshed for the replaced files that have entries (Bedok Reservoir, Fort Canning and MacPherson DTL). Verified by the full suite, the bug sweep, the combo audit and live checks on King Albert Park, MacPherson DTL and Bedok Reservoir — thinned panoramas render, foreground occlusion intact, zero page errors. Suite 677 / 633 pass / 1 fail (pre-existing Ah Pen X cooldown pin) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.21 — Ground-band fix pack CCL-2: seven CCL backgrounds thinned to the ~160px rule

Seven CCL panoramas whose painted foreground walkway/road band ran over xxRome's ~160px cap are replaced with surgical lower-portion edits that thin the band while leaving every landmark and sign untouched: Kent Ridge (~207 → ~115px), Buona Vista (~203 → ~105), Labrador Park (~188 → ~150), Pasir Panjang (~175 → ~150), Holland Village (~172 → ~150), Botanic Gardens CCL (~167 → ~85) and Dhoby Ghaut CCL (~165 → ~120). Documented minor side-effects: one already-illegible micro-sign at Kent Ridge re-rendered with slightly different pseudo-glyphs, Buona Vista's MOE sign sits a touch further left, and Holland Village's market entrance steps became planters (at most one low step left). Art only — no sizes, layouts, data or balance changes; the v31.2 manifest hashes are refreshed for all 14 replaced files and the v30.11.2 art-metadata hashes for Pasir Panjang and Labrador Park. Verified by the full suite, the bug sweep, the combo audit and live checks on Kent Ridge, Holland Village and Dhoby Ghaut CCL — thinned panoramas render, foreground occlusion intact, zero page errors. Suite 677 / 633 pass / 1 fail (pre-existing Ah Pen X cooldown pin) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.20 — Ground-band fix pack DTL-2: seven DTL backgrounds thinned to the ~160px rule

Seven DTL panoramas whose painted foreground walkway/road band ran over xxRome's ~160px cap are replaced with surgical lower-portion edits that thin the band while leaving every landmark and sign untouched: Chinatown DTL (~210 → ~145px), Cashew (~205 → ~130), Stevens (~195 → ~115), Ubi (~195 → ~125), Rochor (~190 → ~150), Newton (~180 → ~55 of foreground pavement; the roundabout asphalt behind the hedge stays as scenery) and Botanic Gardens DTL (~180 → ~20 path strip — that foreground now reads grass-first, flagged for xxRome's in-game judgement). Art only — no sizes, layouts, data or balance changes; the v31.2 manifest hashes are refreshed for the replaced files that have entries (Chinatown DTL and Ubi). Verified by the full suite, the bug sweep, the combo audit and live checks on Chinatown DTL, Stevens, Botanic Gardens DTL and Cashew — thinned panoramas render, foreground occlusion intact, zero page errors. Suite 677 / 633 pass / 1 fail (pre-existing Ah Pen X cooldown pin) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.19 — Type B maps drop to five platform levels

Type B maps go from six platform levels to five (xxRome): the unified size definition drops B to 5 levels at the same 4000×1800 size, Type A stays at four, and all 31 Type B maps — the revamped CCL/NEL B maps plus every DTL B map — lose a row of platforms. Most lose their top row; Promenade CCL, Marina Bay, Dhoby Ghaut CCL and Nicoll Highway keep their old single-segment top row as the new top tier instead (so the towns keep exactly one elite lane and Nicoll's high safe ledge stays in jump reach), Punggol Coast makes the same swap for its top safe ledge, and HarbourFront CCL and Clarke Quay get a re-spaced middle row so their safe ledges stay reachable. Coins, elite slots, spawn counts and chests are preserved exactly on every map (previously unpinned coin counts are now pinned by coinCount), every platform passes jump-reachability at the 361 double-jump apex, and a save migration lands anyone saved on a removed top tier safely at street level, once, reload idempotent. Verified by the full suite, the bug sweep, the combo audit and live checks on Bukit Panjang (DTL west), Expo (DTL east), Kent Ridge (CCL) and Sengkang (NEL) — five tiers render, mobs sit right, occlusion intact, zero page errors. Suite 677 / 633 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.18) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.18 — Kujipen's Chaos Execution retargets instead of whiffing

Chaos Execution (V) stages 2–4 used to play their visuals but land zero hits whenever the locked target died or stepped out of range mid-chain — only stage 1 ever chose a target, and the later-stage locked-target check used different geometry (feet-based, no rear bleed). Target validity is now one shared predicate with chooseTarget's exact geometry (centre-height check, range + half the target's width, rear bleed, obstruction): a stage keeps its locked target while it stays valid and otherwise retargets — boss first, then nearest — so only a stage with genuinely nothing in range whiffs. Mid-stage line completion on a dying target is unchanged. Verified headlessly before/after: both repro cases (target walks out, target dies) went 0/8 → 8/8, and an in-range chain still lands 36/36 at Lv150. The skill also grows ×1.2: tier ranges 220/248/280/315/348 → 264/298/336/378/418, heights 92/98/108/120/132 → 110/118/130/144/158, and the paintST effect scale ladder rises to [1.20, 1.32, 1.48, 1.62, 1.79]. Lines are unchanged, and no other balance numbers move. Suite 673 / 629 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.17) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.17 — Every displayed map name carries its line

Every playable map now shows as "<Map Name> <LINE>" wherever a player reads a map name — "Punggol Coast NEL", "Serangoon NEL", "Bayfront CCL", "Bugis DTL" — so duplicate station names across lines are always disambiguated. It is a display-layer change: a displayName() helper in network.js derives the suffix from the chain the map belongs to (NEL route maps → NEL, Circle Line campaign maps → CCL, both Downtown Line forks → DTL) and returns names that already end with their suffix unchanged (HarbourFront CCL, Serangoon CCL, Dhoby Ghaut CCL, Little India DTL, Botanic Gardens DTL, MacPherson DTL, Chinatown DTL, Promenade DTL). Canonical zone names, record lookups, string comparisons and save data are untouched, and no zone field changes — no mob-density baseline moved. Covered surfaces: HUD location label, pause summary, loading texts, portal signs and hints, elevated exit labels, the street blade sign, objective/directions and lock messages, the Route map journey screen, Adventure Board contracts, and map-naming prose in the home/Reborn/reset flows. Duplicate-name pairs now read Serangoon NEL/CCL, Dhoby Ghaut NEL/CCL, MacPherson CCL/DTL, Botanic Gardens CCL/DTL, Promenade CCL/DTL, HarbourFront NEL/CCL, Chinatown NEL/DTL and Little India NEL/DTL. Verified live in game (Serangoon HUD and NE9 portal sign, the HarbourFront CC29 interchange sign, pause summary, Route map board, loading text — zero page errors), with a new test pinning every map's suffix and all eight pairs. Suite 672 / 628 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.16) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.16 — Bayfront's DTL fork portals stack at the right end

Both of the Bayfront hub's DTL fork portals move to the right end of the map, stacked: Downtown (DT17) stays at street level on the standard right-exit margin (x=3824, length−176), and Promenade DTL (DT15) moves onto the first platform tier directly above it (x=3620, y=−164) — that tier's right segment spans x 2200–3760, so 3620 is the closest supported spot to the portal below, with the portal's structure and trigger box fully on the segment and the tier a single jump above the street (verified by the exit-support rule and a BFS reachability check). Destinations, codes, steps and lock behaviour are unchanged — only positions move — and everything else about the hub is untouched: the Marina Bay exit, the 4 shops, the code-drawn Marina Bay Sands rest building, no spawns. The portal positions feed the mob-density zone hash, so that baseline was regenerated for exactly this map (terrain and spawn hashes verified unchanged), and the hub test now pins both positions. Verified live in game: both portals render stacked at the right end, the player jumps up and stands at the DT15 portal, zero page errors. Suite 670 / 626 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.15) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.15 — Serangoon NE gains its third landmark

A small data-only fix: Serangoon NE's landmarks list gains 'Serangoon Central HDB estate' as its third entry — the same naming as the Serangoon CCL record's third landmark — so the list matches the map's v42.12 background, which already shows the estate (its list held only two). No art, size, layout or balance changes. The landmarks string feeds the mob-density zone hash, so that baseline was regenerated for exactly this map (terrain and spawn hashes verified unchanged), and a new test pin sits alongside the Little India NE and Chinatown NE landmark pins. Suite 670 / 626 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.14) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.14 — NEL revamp batch N3: Dhoby Ghaut NE, Clarke Quay, Chinatown NE and Outram Park unified — CCL+NEL revamp complete

The fourth and final NEL revamp batch joins the size unification, completing the revamp: all 39 CCL+NEL maps now sit on the unified sizes. Clarke Quay moves to unified Type B (4000×1800, six platform levels) and Dhoby Ghaut NE, Chinatown NE and Outram Park to unified Type A (4000×1500, four levels) — Dhoby Ghaut NE, Clarke Quay and Outram Park widening from their legacy 3200 length, Chinatown NE from its legacy 2400 — with their new fidelity-first panoramas and thumbnails installed and platform rows authored in full at the new level counts (the town progression for the three towns; Clarke Quay's districts pattern plus two progressively centred continuation rows — no pad rows; a BFS jump-reachability check confirms every platform is reachable on all four maps). All four were already pilots, so their entries gain the unified fields in place: pilot coins, elite slots (Clarke Quay [63,66], Outram Park [56,61,68,74]) and NEL batch markers are untouched, tuned spawn counts are verified, and Chinatown NE gains its locked third landmark, Yue Hwa Chinese Products (its list held only two). The save migration advances to unify wave 10 — the final wave: current-era saves on the newly unified maps rescale once from their pre-unify length and land at street level, earlier-wave maps never rescale again, and — via the entry snapshot of the NEL batch markers — a save whose batch-2 or batch-3 migration is still pending is scaled by that block against the new length and never twice. No coupled skill tests moved this batch. Verified live in game — all four maps render with foreground occlusion intact and zero page errors. Suite 669 / 625 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.13) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.13 — NEL revamp batch N1: Sengkang, Punggol, Buangkok and Punggol Coast unified

The third NEL revamp batch joins the size unification: Sengkang, Punggol and Punggol Coast move to unified Type B (4000×1800, six platform levels) and Buangkok to unified Type A (4000×1500, four levels) — Buangkok and Punggol Coast widening from their legacy 3200 length, Sengkang and Punggol keeping length 4000 — with their new fidelity-first panoramas and thumbnails installed and platform rows authored in full at the new level counts (each map's districts pattern plus progressively centred continuation rows; Buangkok's fourth row is newly authored so its top-tier safe ledge stays jump-reachable — no pad rows). All four were already pilots, so their entries gain the unified fields in place: pilot coins, elite slots (Punggol Coast keeps its single-elite rule) and NEL batch-1 markers are untouched, and tuned spawn counts are verified. The save migration advances to unify wave 9: current-era saves on the newly unified maps rescale once from their pre-unify length and land at street level, earlier-wave maps never rescale again, and — via the entry snapshot of the NEL batch markers — a save whose batch-1 migration is still pending is scaled by that block against the new length and never twice (Punggol Coast, which has no batch marker, is waived like Labrador Park). One coupled skill test is pinned with its reasoning recorded: the Pengu D arena runs on Punggol Coast, and its point-blank all-lines assertion had silently depended on the old territory bound clamping the target's pushback. Verified live in game — all four maps render with foreground occlusion intact and zero page errors. Suite 668 / 624 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.12) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.12 — NEL revamp batch N2: Hougang Central, Serangoon NE, Little India NE and Boon Keng unified

The second NEL revamp batch joins the size unification: Hougang Central, Serangoon NE, Little India NE and Boon Keng move to unified Type A (4000×1500, four platform levels) — Hougang Central and Boon Keng widening from their legacy 3200 length, Serangoon NE and Little India NE from their legacy 2400 — with their new fidelity-first panoramas and thumbnails installed and platform rows authored in full at the new level count (the town progression for the two towns; the maps' own districts patterns pinned in full for the two combat maps — no pad rows). All four were already pilots, so their entries gain the unified fields in place: pilot coins, elite slots and NEL batch markers are untouched, tuned spawn counts are verified, and Little India NE gains its locked third landmark, Mustafa Centre (its list held only two). The save migration advances to unify wave 8: current-era saves on the newly unified maps rescale once from their pre-unify length and land at street level, earlier-wave maps never rescale again, and — via the entry snapshot of the NEL batch markers — a save whose batch-1 or batch-2 migration is still pending is scaled by that block against the new length and never twice (Little India NE, which has no batch marker, is waived like Labrador Park). Verified live in game — all four maps render with foreground occlusion intact and zero page errors. Suite 667 / 623 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.11) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.11 — NEL revamp batch N4: HarbourFront NE unified

The first NEL revamp batch joins the size unification: HarbourFront NE moves to unified Type A (4000×1500, four platform levels), widening from its legacy 2400 length to 4000, with its new fidelity-first panorama and thumbnail installed and its platform rows authored in full at the new level count (the town pattern plus a fourth progressively centred row — no pad row). It was already a pilot, so its entry gains the unified fields in place — pilot coins (34) and elite slots (none) are untouched, and this mob-free NEL town still spawns nothing. The save migration advances to unify wave 7: current-era saves on HarbourFront NE rescale once from their pre-unify length (2400) and land at street level, and earlier-wave maps never rescale again; because its batch marker is the NEL batch-3 marker (whose migration block runs before the unify block), the unify guard now reads an entry snapshot of the NEL batch markers, so a save whose batch-3 migration is still pending is scaled by that block against the new length and never twice. Verified live in game — the panorama renders with foreground occlusion intact and zero page errors. Suite 666 / 622 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.10) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.10 — CCL revamp batch C6: Promenade CCL, Esplanade, Bras Basah, Dhoby Ghaut CCL, Marina Bay and Bayfront unified

The sixth and final CCL revamp batch lands the size unification for the sector-4/5 maps: Promenade CCL, Dhoby Ghaut CCL, Marina Bay and Bayfront move to unified Type B (4000×1800, six platform levels) and Esplanade and Bras Basah move to unified Type A (4000×1500, four levels), all with their new fidelity-first panoramas and thumbnails installed and platform rows authored in full at the new level counts. Size assignments now resolve through the unified DTL size table instead of the legacy map sizes (Bras Basah widens from 3200 to 4000; Esplanade keeps its 'A' letter with its meaning changed); all six were sector records, so they gain minimal pilot entries carrying only the unified size fields — generated coins and the single-elite rule are untouched — and the save migration advances to unify wave 6: current-era saves on the newly unified maps rescale once from their pre-unify length and land at street level, and earlier-wave maps never rescale again. Bayfront stays the mob-free hub — only its background art and size change; its shops, code-drawn Marina Bay Sands rest building and both DTL fork portals are verified unchanged, and the new background contains no Marina Bay Sands. With this batch, all 26 CCL maps are revamped. Verified live in game — all six maps render with foreground occlusion intact and zero page errors. Suite 665 / 621 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.09) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.09 — CCL revamp batch C2: Pasir Panjang, Haw Par Villa, Kent Ridge and one-north unified

The fifth CCL revamp batch lands the size unification for the sector-2 maps: Kent Ridge and one-north move to unified Type B (4000×1800, six platform levels) and Pasir Panjang and Haw Par Villa move to unified Type A (4000×1500, four levels), all with their new fidelity-first panoramas and thumbnails installed and platform rows authored in full at the new level counts. Size assignments now resolve through the unified DTL size table instead of the legacy map sizes (all four maps keep length 4000); pilot coins and elite slots are unchanged and verified preserved (one-north keeps its single-elite rule), and the save migration advances to unify wave 5 — current-era saves on the newly unified maps rescale once from their pre-unify length and land at street level, and earlier-wave maps never rescale again. Verified live in game — all four maps render with foreground occlusion intact and zero page errors. Suite 664 / 620 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.08) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.08 — CCL revamp batch C5: Paya Lebar, Mountbatten, Stadium and Nicoll Highway unified

The fourth CCL revamp batch lands the size unification for Paya Lebar and the sector-4 maps: Paya Lebar, Stadium and Nicoll Highway move to unified Type B (4000×1800, six platform levels) and Mountbatten moves to unified Type A (4000×1500, four levels), all with their new fidelity-first panoramas and thumbnails installed and platform rows authored in full at the new level counts. Size assignments now resolve through the unified DTL size table instead of the legacy map sizes (Mountbatten widens from 3200 to 4000); Paya Lebar's pilot coins and elite slots are unchanged and verified preserved, and the save migration advances to unify wave 4 — current-era saves on the newly unified maps rescale once from their pre-unify length and land at street level, and earlier-wave maps never rescale again. Verified live in game — all four maps render with foreground occlusion intact and zero page errors. Suite 663 / 619 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.07) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.07 — CCL revamp batch C4: Lorong Chuan, Serangoon CCL, Tai Seng and MacPherson CCL unified

The third CCL revamp batch lands the size unification for the sector-3 maps: Serangoon CCL and Tai Seng move to unified Type B (4000×1800, six platform levels) and Lorong Chuan and MacPherson CCL move to unified Type A (4000×1500, four levels), all with their new fidelity-first panoramas and thumbnails installed and platform rows authored in full at the new level counts. Their pilot size assignments now resolve through the unified DTL size table instead of the legacy map sizes (Lorong Chuan and MacPherson CCL widen from 3200 to 4000); pilot coins and elite slots are unchanged and verified preserved, and the save migration advances to unify wave 3 — current-era saves on the newly unified maps rescale once from their pre-unify length and land at street level, and earlier-wave maps never rescale again. Verified live in game — all four maps render with foreground occlusion intact and zero page errors. Suite 662 / 618 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.06) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.06 — CCL revamp batch C1: HarbourFront CCL, Keppel, Telok Blangah and Labrador Park unified

The second CCL revamp batch lands the size unification for the sector-1 maps: HarbourFront CCL and Telok Blangah move to unified Type B (4000×1800, six platform levels) and Keppel and Labrador Park move to unified Type A (4000×1500, four levels), all with their new fidelity-first panoramas and thumbnails installed and platform rows authored in full at the new level counts. Their pilot size assignments now resolve through the unified DTL size table instead of the legacy map sizes; pilot coins and elite slots are unchanged and verified preserved, and the save migration advances to unify wave 2 — current-era saves on the newly unified maps land at street level exactly once, and wave-1 maps never rescale twice. Verified live in game — all four maps render with foreground occlusion intact and zero page errors. Suite 661 / 617 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.05) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.05 — CCL revamp batch C3: Buona Vista, Holland Village, Botanic Gardens and Bishan unified

The first CCL revamp batch lands the size unification: Buona Vista moves to unified Type B (4000×1800, six platform levels) and Holland Village, Botanic Gardens and Bishan move to unified Type A (4000×1500, four levels), all with their new fidelity-first panoramas and thumbnails installed and platform rows authored in full at the new level counts. Their pilot size assignments now resolve through the unified DTL size table instead of the legacy map sizes; pilot coins and elite slots are unchanged and verified preserved, and a one-time save migration rescales pre-unify positions (Holland Village widens from 3200 to 4000) without ever double-scaling older saves. Verified live in game — all four maps render with foreground occlusion intact and zero page errors. Suite 660 / 616 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.04) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.04 — DTL East loop backgrounds: Downtown to Expo

The Downtown Line East loop is fully dressed, completing the DTL background art pass: all seventeen East maps — Downtown, Telok Ayer, Chinatown DTL, Fort Canning, Bencoolen, Jalan Besar, Bendemeer, Geylang Bahru, Mattar, MacPherson DTL, Ubi, Kaki Bukit, Bedok North, Bedok Reservoir, Tampines, Upper Changi and Expo — now load their finished panoramas and thumbnails instead of blank backgrounds. All 32 DTL fork maps are live; zero fork maps remain blank. No map data changed beyond the background flags. Verified live in game — Downtown, Bedok Reservoir, Tampines and Expo render with foreground occlusion intact and zero page errors. Suite 660 / 616 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.03) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.03 — DTL West loop backgrounds: Stevens to Bukit Panjang

The Downtown Line West loop is fully dressed: the remaining ten West maps — Stevens, Botanic Gardens DTL, Tan Kah Kee, Sixth Avenue, King Albert Park, Beauty World, Hume, Hillview, Cashew and Bukit Panjang — now load their finished panoramas and thumbnails instead of blank backgrounds. All 15 West fork maps are live; exactly the 17 East fork maps stay blank for their own later art pass. No map data changed beyond the background flags. Verified live in game — sampled panoramas (including both remaining Type B maps, Botanic Gardens DTL and Bukit Panjang) render with foreground occlusion intact and zero page errors. Suite 660 / 616 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.02) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.02 — DTL backgrounds batch 1: Bugis, Rochor, Little India DTL, Newton

The first batch of Downtown Line background art is in: Bugis, Rochor, Little India DTL and Newton now load their finished panoramas and thumbnails instead of blank backgrounds — five of the 32 fork maps are live, the other 27 stay blank for later batches. Bugis's landmark list also updates per xxRome: Bugis+ replaces the Kwan Im Thong Hood Cho Temple entry (landmarks: Bugis Junction, Bugis Street Market, Bugis+). Verified live in game — all four panoramas render with foreground occlusion intact and zero page errors. Suite 660 / 616 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.01) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.01 — Tile pack Step 3: six new platform tiles, texture on all faces

Six platform tiles are replaced: heritage (large Peranakan encaustic tiles), bazaar (calm warm sandstone slabs), digital (a full rework — a pale aqua-teal glass walkway with steel frames, corner bolts and blue under-glow, replacing the dark navy circuit look), street (large flat brick-red pavers), kampong (brighter, clearer timber planks) and walkway (a visible slab grid on blue-grey concrete). The all-faces platform treatment that plaza received in v42.00 now applies to every theme with a tile: the top texture also covers the front face at ~75% brightness and the sheared right face at ~55%, so platforms read as solid textured slabs from every angle. Code-drawn front-face marks that clashed with the textures are dropped for textured themes — they survive only in the no-texture fallback (the tile-less 'track' theme) — while digital's cyan front light strips and the park/garden/kampong grass-and-flower tufts stay as theme accents, and the front bottom edge line remains as the slab outline. Tiles are shared per theme, so NEL/CCL maps on these themes pick up the new look too. No background, map-data, balance or model changes. Suite 660 / 616 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v42.00) / 43 skipped, bug sweep 756/0.

# PenPen RPG v42.00 — Promenade DTL background art

The first DTL fork map gets its art: Promenade DTL (Lv120) now loads its 4000×1800 MapleStory-style panorama and thumbnail — Suntec City, the Fountain of Wealth and the Singapore Flyer behind a light-stone promenade — instead of the grey blank background. The other 31 fork maps stay blank until their own art pass. DTL background heights are locked (Type A 1500, Type B 1800). The plaza platform tile is replaced with the tile matched to the new background, and plaza platforms now draw that texture on all three faces (top full brightness, front ~75%, right side sheared along the slant at ~55%), so the platforms sit naturally in the scene; the tile is shared per-theme, so Promenade CCL, Bencoolen and Expo pick it up too. Housekeeping: the accumulated old changelog files are deleted — the repo now keeps exactly one `Version v42.00.md` with the full history. Suite 660 / 616 pass / 1 fail (pre-existing Ah Pen X cooldown pin, also failing on v41.19) / 43 skipped, bug sweep 756/0.

# PenPen RPG v41.19 — Auto MT1 toggle

A new text-only button sits beside Go Home in the HUD: **Auto MT1**. It is exactly Go Home's size at every breakpoint with rounder 22px corners and a liquid-glass finish (clear glass when OFF, golden glass when ON, gold glow included). Tap it and MT1 auto-casts repeatedly; tap again to stop. It works by holding a virtual X through the game's normal input path, so each class keeps its own hold behaviour, cooldown, MP cost, recovery and attack-speed scaling — no separate cast loop. Nothing casts while paused or in a menu, the ON state survives PenPen switches, and it is session-only: OFF on every load, never written to the save. Until MT1 unlocks at Lv. 10 the button is greyed out with a tooltip saying why. Suite 660 / 616 pass / 1 fail (a pre-existing Ah Pen X cooldown pin from v41.18, failing identically without this patch) / 43 skipped, bug sweep 756/0.

# PenPen RPG v41.09 — Gentler early-game XP curve

Levelling up at Lv1–40 now costs an exact whole number of regular kills at your own level: the XP-to-level cost is a kills-per-level table in `xp.js` (20 kills at Lv1, 30 at Lv10, 60 at Lv20, 80 at Lv40), replacing the flat formula in the early game for a gentler start. Mob XP is unchanged, and the old coeff formula resumes seamlessly at Lv41 (80.0 kills at Lv40 vs 79.8 from the formula — no cliff; Lv41+ costs are identical to before). Boss (×10) and elite (×2.5) XP multiples and round scaling are unchanged. Existing saves migrate to balanceVersion 7 keeping their level and progress fraction. Suite 650 / 607 pass / 0 fail, sweep 756/0.

# PenPen RPG v41.08 — Stale test fixes

Test-only patch: the three stale tests left behind by the v41.05 patches now assert the intended behaviour — the training dummy defaults to ground placement (`placement:'ground'`, platform still selectable in the panel), and Penman's Dreamfall fixed cooldown is reduced by CDR (2.28s at 24% CDR). No gameplay code changes. Suite back to fully green: 650 tests / 607 pass / 0 fail / 43 skipped, bug sweep 756/0.

# PenPen RPG v41.07 — Pinkypen ulti mean-centring

Cityfall Checkmate's D anchor is cut from 2,619% to 2,346% (Base 960 / Rate 14). Pinkypen's delivered cast is quantised by street-object connections, and pooled sampling (460 casts) showed the v41.04 anchor actually averaged ~5.50× her delivered ST DPS — the 5.02 figure was a small-sample artifact. The cut centres her multi-run mean on the 5.0× rule (verified: 300-cast pooled mean 4.89); individual casts still swing widely, as accepted. Numbers only — no mechanics, lines, targets or cooldown changes, and no other class is touched.

# PenPen RPG v41.06 — Cast labels and camera

All nine classes show the current skill type and combo step in class colours. The hotbar still shows the next step. Horizontal tracking centres on the player with the existing smoothing and map limits.

# PenPen RPG v41.05 — Save protection and combat fixes

- Castling Drift keeps a finite save position. Boot stops on unreadable or rejected progress and preserves the previous save.
- Fixed skill cooldowns use the class stage tables and equipment CDR. Recovery, channel cadence and mobility keep their own clocks. The hotbar reads the active hero’s MT1 timer.
- Each hero retains their cooldowns while inactive. Switching ends buffs. Map transitions retain active buff time and rebuild followers.
- The training grounds offer ground and platform targets. Zero-damage contacts no longer inflate line counts.
- Combat reset and held-input handling share common paths. Only maps with active off-map boss timers are tracked during simulation.

# PenPen RPG v41.04 — v41 audit [DESIGN] fixes: literal ultis, Z-only HP anchor, Kujipen Lv1 boss

The three design items from the v41 audit, applied. **Ultis now follow the literal reading**: every class's D numbers were recalibrated so one delivered cast totals exactly 5.0× that class's delivered single-target (V) DPS at the Lv100/max-SP reference — measured per class, all nine land at 4.98–5.05× (Pinkypen's street-object ulti, the big outlier at ~43× on the old numbers, was averaged over repeated casts; Pengy's came down from 9.63×, Pen Ah and Pengu rose from ~3.4×). Only D percentages changed — no lines, targets, durations or delivery — and the older factor-table reading drifts for adjusted classes, as accepted. **Mob HP is re-anchored to the design TTK curve** (3 + (Lv−1)/30 s) using the reference build's *measured* Z-only damage with its Rare weapon properly equipped (the original derivation's harness never equipped its weapon): new checkpoint HP — Lv1 150, Lv10 410, Lv20 2,100, Lv50 13,000, Lv100 170,000, Lv150 580,000, Lv200 1,200,000 — puts Z-only TTK at 0.97–1.01× of the curve at the checkpoints and within 7% at every level, and the Lv2–9 bump (up to 2.01×, a weapon-bracket artefact) is gone (max 1.01×); boss stays mob ×60 and elite ×2.4. Full rotations still kill faster than the curve — the Z-only anchor governs, as directed. **Kujipen's Lv1 boss outlier is fixed**: he took ~19× the next-slowest class because his tier-I combo had only 2 steps and full-strength lunges walked him through a stationary target; his tier I/II combos now run the full 4 steps, tier-I reach is wider (260), and tier-I lunges are damped to 5% — all strictly Lv1–19, his Lv100 numbers untouched — bringing him to 371s against the 9,000 HP Lv1 boss, 1.71× the next-slowest class (was ~4,300s-equivalent). Z/X/V/B damage parity at Lv100 is bit-identical to v41.03, and the full suite is green (597 pass / 0 fail, sweep 756/0).

# PenPen RPG v41.03 — Base Damage +10 flat

Base Damage is now (4 × Attack) × Weapon / 100 **+ 10** at every level. The +10 is part of Base Damage itself (the constant lives with the other Base Damage numbers in `damage-numbers.js`), so buffs apply on top of it exactly as before — flat buffs add, % buffs multiply. The character panel's derivation line and the field guide both show the +10. Intent is a slightly faster early game (Lv1 reference build Base Damage ~5 → ~15); past Lv50 the difference is negligible. No mob HP or other numbers changed.

# PenPen RPG v41.02 — Audit fixes: field guide HP tables regenerated

Round 2 of the independent v41.00 audit found the **field guide's HP tables were never regenerated** for the clean-numbers rescale: older lines still showed pre-rescale HP (Stadium listed 975,040 regular / 28,092,308 boss against live values of 105,516 / 6,330,960, and its boss ratio contradicted the fixed ×60 rule), and two prose passages were stale — bosses described on an "eight-minute timer" instead of the flat 120-second respawn, and boss HP described as "independently calibrated" instead of a fixed 60× regular HP. Every map row in the guide now matches the live stage values exactly, and the prose is corrected. No gameplay numbers changed in this patch.

# PenPen RPG v41.01 — Audit fixes: weapon rounding and early mob HP

Two fixes from the independent v41.00 audit (round 1), no design values changed. **Weapon base rounding now matches the spec table exactly**: the base formula used round-half-up, which inflated the six half-way cells whose even neighbour is below — a Lv1 Legendary weapon started at 17 instead of the table's 16, and the Lv20/60/100/140/180 Epic bases were each +1 (maxed totals inherit the correction, since scrolls and stars are percentages of the base). **Mob HP between checkpoints is now interpolated log-linearly in HP** instead of linearly in the HP coefficient: the Lv1 coefficient is ~17× the Lv10 one, so the old interpolation made HP *fall* at Lv8–10 — a Lv7 mob had 1,148 HP, three times a Lv10 mob's 380. HP is now monotonic at every level from 1 to 220 (Lv1–12: 59, 73, 89, 110, 135, 166, 204, 251, 309, 380, …), and every checkpoint value — Lv1 mob 59 / boss 3,540 through Lv200 mob 2,300,000 / boss 138,000,000 — is unchanged. Full suite green: 597 pass / 0 fail, sweep 756/0.

# PenPen RPG v41.00 — Clean-numbers rescale

Every combat number is now small enough to verify by hand. **Weapon base Attack = (10 + item level) × rarity** (a maxed Lv150 Mythic weapon totals 551). The **Attack stat is a plain count** — 10 + 1 per level + 1 per Attack AP + 1 per attack charm + flat gear Attack, with the weapon base no longer inside it — and **Base Damage = (4 × Attack) × Weapon / 100**, shown step by step in the stats panel. **Skill %s are whole numbers** on a ten-times scale, so Z/X/V/B deal the same damage as before (measured within ±0.4%); **ultis left the DPM ladder** — one cast is budgeted as 5 seconds of the class's single-target DPS, so they burst without melting bosses. **Scroll and star gains on every stat round up, minimum +1** — no enhancement ever grants +0. **Mob and boss HP are re-derived** on the design time-to-kill curve (Lv1 mob 59 HP, Lv1 boss 3,540; boss = mob × 60 at every level). Under the hood, each system's numbers now live in exactly one file — skill numbers per class, mob HP, equipment, damage and XP each in their own — and saves migrate to balanceVersion 6 with XP, AP/SP and gear untouched.

# PenPen RPG v40.02 — DTL West placeholder mobs: one shared grey cube

Every placeholder mob on the Downtown Line West fork now wears the same skin: a **grey cube with a black outline**. All 15 west maps (Promenade DTL through Bukit Panjang) previously borrowed mismatched enemy art from other lines while their roster awaits its design pass; now both placeholder species, their elite variants and each map's placeholder boss all use the single shared `placeholder-cube` asset (the boss renders it at normal boss scale). The east fork is untouched — its species and bosses are carried-over identities, not placeholders. No HP or numbers changed anywhere: west zone mob and boss HP still come from the level formula, and a new test pins every west zone's mobHealth/bossHealth to those formula values (and the cube skin on every live enemy and spawned boss) so a future skin swap can't drift them.

# PenPen RPG v40.01 — Bug fixes: Pinkypen X combo, hold-to-cast cadence, Pendy Tempest vs bosses

Three player-reported fixes, no numbers changed. **Pinkypen's Psychic Grab** combo step 2 (the smash) could never be cast when no mobs were held — a boss-only grab, or a pile that died to Psychic Crush ticks during the hold: the smash phase was entered with an empty smash list and never exited, wedging X for the rest of the fight. An empty smash now casts as a whiff and closes the cycle cleanly. **Hold-to-auto-cast** was slower than tapping for kit classes (Pinkypen X managed 20 grab cycles in 30 s held vs 43 tapped): the held path in the game loop waited for the generic recovery clock before re-firing, while a fresh key press reaches the cast immediately. The held branches now re-fire through the same path as a key press and every controller's own gating decides — measured held and tapped cadences are identical. **Pendy's Sakura Tempest** hit a boss only once per channel: the cone test measured the target's centre, and a boss sprite's centre rides ~61 px above the aim line, outside the cone's narrow near end — once the boss walked inside ~240 px, no further pulse could hit it while ordinary mobs kept taking damage. Oversized targets are now measured on a standard mob body for the cone test; standard-height targets keep the exact previous cone boundary, and the channel's cycle time, lines and targets are unchanged.

# PenPen RPG v40.00 — DTL completion: Bayfront hub and the two Downtown Line forks

The Downtown Line is rebuilt from scratch. The v31 grey-box DTL was scrapped entirely — its records, placeholder panoramas/thumbnails, enemy skin sets and design doc are gone — and replaced by two explicit forks, every map carrying its own line/branch/station-code tags. **CCL cleanup:** City Hall and Raffles Place are removed (IDs 43/44 retired, never reused — they return with the NSL/EWL; saves standing on them migrate safely to Bayfront with their records archived), the chain re-links Dhoby Ghaut CCL → Marina Bay, and **Bayfront** (Lv104) becomes the last CCL map and a mob-free interchange hub: four shops, the Marina Bay Sands rest building (a unique foreground asset, Bayfront's Family Home equivalent), and two DTL portals showing their lock states. **DTL West** adds 15 new maps (IDs 62–76): Promenade DTL at Lv120 stepping +2 to Bukit Panjang at Lv150, entered via Bayfront's west portal; Bugis is town-style combat with all four shops AND its mobs/boss/quota. **DTL East** re-levels the kept IDs 45–61: Downtown (DT17) is the fork's first map at Lv160 — entered only via Bayfront's east portal after Bukit Panjang's quota and boss are cleared and you reach Lv160 — stepping +2 to Expo at Lv192, with Tampines still a safe hub; Reborn now requires Lv194, all 72 maps visited and all 56 campaign bosses cleared. Routing, locks and the route guide are branch-aware (NEL / CCL / DTL West / DTL East), balancing extends past Lv150 (mob HP coefficient runs to ~25 and TTK to ~9.4s at Lv192, pacing anchors extended so quotas keep growing — 1,073 at Lv160 to 1,723 at Lv192 — gear/loot confirmed scaling to 192, XP coefficient runs to 444), and a measured-TTK pass at Lv160/180/192 confirms the extension tracks the Lv150 plateau. All 32 fork maps have **blank backgrounds** (no panorama/thumbnail files) until the separate art pass; east species/bosses carry over by name under fresh skin keys, while the **west roster is placeholder** (borrowed skins, "Placeholder" names) pending xxRome's design pass. Full test suite green: 589 pass / 0 fail, sweep 756/0.

# PenPen RPG v39.00 — Balancing overhaul part 2: Attack, HP, XP, early-game scaling, spawns

The second half of the balancing stream, replacing the last of the old anchor machinery with formulas a player can verify. **Attack** is now a plain sum — 40 × Level + 20 × Attack AP + 15 × Attack Charms + Weapon, where Weapon = (75 × item level × rarity + scrolls + stars) × (1 + Attack % potential) — and the Stats panel shows the live breakdown; the old mob-HP-referenced Attack construction is deleted outright. **Mob HP** follows a time-to-kill ramp: HP = coefficient × Lv² × TTK ÷ 3 with TTK rising 3s at Lv1 to ~8s at Lv150, the coefficient 8 up to Lv50 then gently bending +0.12 per level to 20 at Lv150 (measured DPM grows super-quadratic once ultis unlock; the bend keeps boss fights near target), and **Boss HP = Mob HP × 60**, one fixed multiple at every level. **XP** is the grindier curve: mob XP = 2Lv² + 10, XP to level = coefficient × Lv² + 100 with the coefficient 160 to Lv50 then +2 per level to 360 at Lv150 (~22 kills per level at Lv1 rising to ~180 at Lv150), Boss XP ×10 (absorbing the old first-clear bonus), Elite ×2.5; existing saves migrate proportionally (balanceVersion 5) so nobody gains or loses a level. **Skill %** now starts chunky instead of at 0.X%: every Rate-derived skill percent is Base % + (Skill Lv − 1) × Rate %, with the base at 40% of the Lv100 anchor and the Lv100 values themselves exactly unchanged — plus a safety-net floor so every player damage line deals at least 1. **Bosses** return after a flat 120 seconds on every map (one boss at a time, as before). The **HarbourFront** arrival no longer pops the new-round prompt — that prompt now appears only when every map is complete. Finally, all **mob spawn counts** live in one file (`dist/js/world/mob-spawns.js`) with universal spawn-rate and respawn-timer multipliers at the top, and the per-map counts are the tuned set: early NEL maps kept low, CCL averaging ~60 with a final-stretch ramp to 90 at Downtown, DTL at 90/100 by tier count. Full test suite green: 581 pass / 0 fail.

# PenPen RPG v38.37 — Balancing overhaul: skill-numbers, 35% DPM rebalance, Pen Ah A/S swap

The whole held Balancing stream lands as one version. All skill numbers now live in one folder — `dist/js/skill-numbers/`, one file per class, combo steps as child modules — and damage scales as Base Damage × (Skill Lv × Rate %): Skill Lv is 1 on unlock and rises +1 per SP spent (saves unchanged, SP still stored per slot), with per-class damage multipliers in one file, all at 1.00. Every controller reads its delays, recovery, ticks, ranges and cooldowns from those files, and the skills panel shows the effective Skill Lv. On top of that structure, every class's skills were rebalanced to the "Rebalanced 35pct" DPM table (single-target DPM at Lv100 with max SP, factor 1.0 = the average basic-attack DPM across classes; every skill column spans ~35% top to bottom, V as the single-target bossing skill): all damaging skills measured within ±5% of target using Rate % alone — no lines, recovery or target counts changed. Pen Ah's buffs swap to the A = damage/summon, S = utility standard: A is now Ah Pen Assist (Lv20) and S is Supply Drop (Lv30), icons, descriptions and stats travelling with the skills, and her Rocket Hop mobility now deals a 38% launch blast. Scoopen's Presto and Pendy's Dance of Spring are now a flat +30% attack speed (×1.30, measured) while active — Presto's old doubling special case is gone, and Pendy's Flow doubling is unchanged. Finally, the repo-wide XXRome → xxRome rename (comments, docs, identifiers and the chibi summon kind). Known open item: at Lv1 (and low levels at low SP) basic attacks can still round to 0 damage under Skill Lv scaling — the minimum-damage decision is still pending, and 4 tests covering those Lv1 cases remain red for exactly that reason.

# PenPen RPG v38.36 — Pendy: Thousand Ribbons frame-cost fix

Render-only optimisation for Pendy's B, which dropped frames in game at high tiers — no numbers, timings, hitboxes or mechanics changed. Profiling B at tier VII counted ~7,500 linear gradients, ~7,500 fills and ~36,600 colour stops built every frame: the ribbon painter created a fresh 5-stop gradient and filled + stroked every one of its ~88 segments per ribbon, and B draws up to 144 ribbons a frame. Ribbon shading is now run-merged — brightness is quantised to 3-point steps (~1% lightness, below antialias noise) and consecutive segments sharing a face/brightness run are filled as one strip with one gradient, keeping the exact same strip geometry and the .6 seam stroke on run outlines. The shared petal scatter now draws the pre-baked sakura stamp (rasterised from the live petal painter itself, same positions, angles, flutter and alpha) instead of constructing a gradient + bezier + stroke per petal. Measured per frame in a counting harness: linear gradients 7,480 → 1,932 (−74%), fills 7,492 → 1,944, strokes 8,326 → 2,778, colour stops 36,584 → 9,570, and JS-side paint time roughly halved — the removed work is the raster-side kind browsers pay most for, so the in-game gain should be at least that. Because the ribbon and petal helpers are shared, Z/V/C/D/A/S get the same cheaper painters with identical geometry.

# PenPen RPG v38.35 — Pendy ladder cleanup

Pendy's buffs finally climb the whole universal ladder. Dance of Spring (A) and Silken Aegis (S) stage rows now run to Lv150: attack speed 15/20/25/30/35 percentage points and guard 38/47/56/65/74% with evasion 5/8/11/14/17 points at tiers III–VII, durations stretching 12/14/16/18/20s — and the live buff values agree with the Skills panel at every tier (both used to stop at the Lv50 rank cap). Her mobility stage row is aligned to the universal ladder too (glide distance already tier-scaled). Silk Waltz (Z) combo flow is smoothed: every follow-up step now inherits the previous step's ribbon pose and morphs out of it — step 2 used to hard-restart from step 1's arc while only step 3 inherited — so the chain reads as one ribbon changing shape. Forward-facing attacks (Z, X, V) now use the standard rear rule, staying eligible until 135px behind her centre (body half 125 + ~10px margin) instead of stopping at her sprite's half width; B and D are bilateral and unchanged, and Sakura Tempest's channel cycle stays flat at 0.86s/7 MP per pulse while its lines, targets and range tier-scale as before.

# PenPen RPG v38.34 — UI text aligned to the simplified damage formula

Text-only follow-up to v38.33 — no formula or numbers changed. The gear help now states the Attack rule correctly: Attack % Potential applies to total weapon Attack only (weapon base + scrolls + stars), while Potential percentages for other stats apply to that stat's combined character and equipment total. The star help now distinguishes rounding: non-Attack bonuses accumulate before rounding, while Attack gains from scrolls and stars round up with a minimum of +1. The Stats panel no longer says equipment is individual — it reflects the universal loadout shared by all nine PenPens since v38.10 — and the Skills preview hint now reads "Damage per line = Base Damage (= Attack) × Skill %". The field guide was swept for the same stale language: its combat-stats stacking paragraph, per-line damage wording, equipment/Potential paragraph, per-PenPen loadout claims, and scroll/star rounding notes all match v38.33 now.

# PenPen RPG v38.33 — xxRome's simplified damage formula

The damage engine now runs xxRome's approved formula (class skill % values are unchanged — rebalancing them is a later step). Base Damage IS the Attack stat, shown as a plain number in the Stats panel (the old "Damage ×" multiplier header is gone): per line = Base Damage × Skill %, and Crit Damage % applies on top of a crit line only. Buffs fold into Base Damage before Skill % — flat buffs add, % buffs multiply. Equipment Attack adds into the Attack stat directly (1:1, no hidden rescale), Attack % Potential multiplies TOTAL WEAPON ATTACK only (weapon base + scroll Attack + star Attack; e.g. 100+20+30 = 150, a 10% line adds +15 → 165), and scroll/star Attack gains round UP with a minimum of +1 (3% of 30 = 0.9 → 1; 10% of 35 = 3.5 → 4). Two legacy layers are NOT in the formula but are retained unchanged pending xxRome's call, because removing them overnight would cut bound-target damage by a third and boss damage by up to 60% for some classes: the bound ×1.5 multiplier and the per-class bossFactor. The character-side Attack anchor (level/AP growth) is also unchanged — where Attack comes from is still an open design item, so gear's share of total Attack is much smaller at high level than before; the numbers re-tune belongs to the deferred balancing step. New tests pin xxRome's worked examples exactly (200 base / 150% / 5 lines / 130% crit = 300 per line, 1,500 total, 1,590 with one crit line). Battery: full suite, bug sweep 756/0 and combo audit clean; live check confirmed the Base Damage panel display and normal combat.

# PenPen RPG v38.32 — Pengu Glacier Batch 6: full-kit gate (rework complete)

The Pengu Glacier Brawler rework is complete: all eight skills (Z/X/V/B/A/S/D/C) now run the approved techniques preview's logic, numbers, timings and geometry, with the shared water system underneath (spring patches, verlet droplets, faked caustics, patchy-drying wet decals, droplet ripple rings, shared wind). This gate version changes no gameplay: the full battery (suite, bug sweep 756/0, combo audit) was re-run clean, and a live in-game regression played the whole kit at Lv150 — Z combo through Body Breaker, X waves, V's Crushing Palm lock-on striking the platform above, B's eruption sweep, A+S buffs together, D's feast slam, and the C slide — plus Lv20 spot checks, with zero page errors. Asset tidy-up outcome: the retired tuna and the four D scenery plates were deleted in v38.31; the nine remaining legacy Pengu materials stay on disk because the legacy fluid layer beneath the pack casts still references them (final asset count 821).

# PenPen RPG v38.31 — Pengu Glacier Batch 5: Leviathan Sovereignty (D)

Leviathan Sovereignty is rebuilt as the pack's centred set piece: Pengu lays an ice sheet (segmented plates with a pressure-dome heave), leaps and hangs while the dome builds, and at the breach a giant seafood dish bursts through — tuna nigiri at Tier IV, maki at V, a sashimi boat at VI and the full feast platter at VII — which he rides down into a slam at 1.95s. The slam line hits a 210·TS radius, then eleven distance-timed wash pulses roll out to the fixed 1066px two-way range, each pushing targets 100px away from the slam point and refreshing a 1.6s stun (2.1s empowered); geyser columns erupt where the fronts pass (freezing from Tier VI fractions, all at VII), Tier VII adds the aurora sky plate behind the cast, aurora afterglow bands, and sky-ice spear rain on the last four lines. Empowered casts consume 5 Momentum at cast start for ×1.15 and D grants no Momentum back; the 45s cooldown and 3.4s cast lock run from cast start, and the post-slam crack overlays stay on the sheet as previewed (the old opening crack plates and the scenery-box background are retired, along with the old tuna and scenery assets). Battery: full suite, bug sweep 756/0 and combo audit run before the push; live in-game check confirmed the dome and sheet, the feast ride-down and slam, two-way wash kills at Tiers IV and VII, and the aurora at Tier VII.

# PenPen RPG v38.30 — Pengu Glacier Batch 4: Glacier Heart (A) + Berg Stance (S) + Pengu Slide (C)

Glacier Heart and Berg Stance are now pack buff casts: the 0.7s / 0.8s casts (scaled by the cast-speed ratio) run their cooldown from cast start, but the buff timer only starts at cast end — a rear-back anticipation with a frosty exhale and shards spiralling into Pengu's flippers for A, ice plates rearing up behind him strip by strip for S. Both buffs follow the five-rung tier ladders (A +29/33/37/41/45% damage, S 45/49/53/57/61% damage reduction, 12–16s), a press while the buff is active does nothing, and the generic auras are retired: A shows the breathing ground ring (Tier VII adds the frost field, Tier VI frost stubs), sheds hit material by tier, and its Spirit counter grants +1 Momentum on every third Z/X/V builder first-hit (B and C never tick it). S draws the previewed ice wall behind Pengu — lashed, carved, pressure and rampart forms by tier, a frost rim at its base, a pulsing vein and two shard sentries at Tier VII — and guarded hits now crack the shell through the kit hit hook: crack decals that seal over with a bright vein (Tier V+ cracks can fork), guard-contact snow and impact at the previewed front offsets, and chip ejecta toward the attacker from Tier VI. Pengu Slide is rebuilt as tip → slide → pop: a 280ms nose-down tip on a crystallising ice patch (sheetFoamT tongue, spring-patch wake with three servos, bow spray and freezing-front specks), a slide at the pack budget speed (548–639 units/s by tier) whose body interval strikes once per target from −160 to +180 around his centre — reversals included — for 115 push and a 0.35s stun, and a 180ms pop; the 1s cooldown starts at slide end and the spent patch sink-melts as a world-anchored remnant. Battery: full suite, bug sweep 756/0 and combo audit run before the push; live in-game check confirmed the A cast and ring, the S wall and a guarded-hit crack, and the slide with its ice patch.

# PenPen RPG v38.29 — Pengu Glacier Batch 3: Glacial Judgment (V) + Floe Breaker (B)

Glacial Judgment is rebuilt as the pack's lock-on chain: Crushing Palm and Glacial Judgment at Tier III, with Hundred Palms joining from Tier IV (chain line totals 4/8/10/11 by tier). The lock prefers bosses, then the nearest target inside the front lock zone (280–360px by tier, rear line at centre −135px, drop range +100px, ±216px vertical gate); the chain keeps its lock across stages, resets with a Momentum refund if the lock is lost, and fizzles with a full MP refund and an on-screen message when nothing is in range. Hits raise a foam water-mark on the target that swells per hit and bursts into the Judgment finisher — a living water column with a crown splash and expanding ring; at 5 Momentum the finisher consumes all 5 for ×1.20 lines and a wider column. Floe Breaker is the pack's leap-and-erupt: Pengu somersaults onto the first target in front (or +220px with no target), then a sheet of columns erupts one by one near-to-far at 760px/s across a 658·TS row — 4/5/6/7/8 lines and 7/9/11/13/15 columns at Tiers III–VII — with linear crack plates racing the sweep, breakthrough spring patches, freeze forms that crawl up and shatter, Tier IV slush decals, Tier VI fracture webs and the Tier VII glacier ridge that shatters as one. B stuns 1.3s (1.7s empowered), pushes 54 per line, grants +2 Momentum with no Spirit tick, and its movement follows the preview: free anticipation, a scripted leap, free again after landing. Battery: 590 tests, 0 failures; bug sweep 756/0; combo audit clean; live in-game check confirmed V locks and kills at Lv150, the no-target fizzle message at Lv20, and the Floe Breaker leap, rotation and ground sheet at Lv150.

# PenPen RPG v38.28 — Pengu Glacier Batch 2: Floe Rush

Floe Rush is rebuilt as the pack's four-stage wave combo — Small Wave, Medium Wave, Large Wave, Tsunami — unlocking stage by stage at Tiers II, III and IV, with the tier line ladder (chain totals 5/9/14/15/16/17) now carried in the spell data itself. Each wave is a spring-chain water surface driven at its travelling front: lines fire at fixed travel fractions of the tier range (614–937px), the rendered front is the hit front, targets are capped at 10 distinct per cast, every landed line pushes 85, and the wave breaks and spends itself on its final line, leaving a settling wake that dries to exact rest. The initial surge covers Pengu's body back to the shared rear line (centre −135px), honouring the rear rule only while the front is within one head-width of the origin. Movement is completely free during the cast — the wave keeps the origin, facing and surface captured at cast — and a chained cast adopts the previous surface when nothing material changed. Held chains cut at the pack's flow points (920/1000/1080/1260ms) with the pose carried into the next stage. Tier VII adds the aurora band behind a tall live surface. A shared-tier-scale bug found during this batch (every pack effect was rendering one tier small) is fixed for Z as well. Battery: 578 tests, 0 failures; bug sweep 756/0; combo audit clean; live in-game check at Lv150 confirmed the Small Wave surface, the four-stage chain to Tsunami and the settling wake.

# PenPen RPG v38.27 — Pengu Glacier Batch 1: water foundation + Flipper Assault

Pengu's Glacier Brawler rework opens with its foundation and a full rebuild of his basic attack. A new shared water engine (spring-chain ground patches, verlet droplets, patchy-drying wet decals, droplet ripple rings, faked caustics and a shared wind field) now sits under the kit, and Flipper Assault is ported from the approved techniques preview stage for stage: Crushing Slap with its 24px step-in and Tier VII water-shock second line, Riptide Sweep as a travelling water jet with a trailing blade from Tier IV (the old 'sweep' sprite form is gone — the head carries a continuous particle splash instead), Body Breaker as a true 300-unit water roll with the body rotation locked to travel, and Tidal Breaker as a rising, collapsing spring wave with up to three pulse lines. Z is pure water at every tier — no ice, no cracks. Hits obey the new rear line (centre −135px), the combo window is 1,200ms from the real cast end, Momentum still caps at 5, and there is no screen shake. His class is renamed Glacier Brawler throughout, with the pack's skill names (Floe Rush, Glacial Judgment, Floe Breaker, Glacier Heart, Berg Stance, Leviathan Sovereignty, Pengu Slide). The canonical player model is untouched. Battery: 570 tests, 0 failures; bug sweep 756/0; combo audit clean; live in-game check at Lv150/Lv20 confirmed all four stages, the roll pose and the stacked line counts.

# PenPen RPG v38.26 — Ah Pen Batch 8: two-follower Kujikuji

Kujikuji now summons a pair. Xxrome (the chibi in the white singlet, renamed everywhere — no visible "xxRome" for the character) holds his spot 78 px behind Ah Pen, and a new chibi girl — slim build, ponytail, round dark-green glasses, yellow crop top — takes the frontline spot 78 px ahead, flipping sides when he turns. The old lunge is gone: both followers hold their anchors and only swing at mobs that come within arm's reach (~125 px), leaving a deliberate dead zone beyond it. Both also carry a ranged answer at every tier, thrown on honest arcs that hit whatever they actually touch: Xxrome throws an iPhone, a ThinkPad, a snare drum and finally his entire drumset (which crashes apart into cymbal, snare and hi-hat debris), while the girl throws a big plaster, bandage, syringe, a heartbeat monitor that tips over after landing, and at the top tier a whole hospital bed. At Tier V Xxrome's ranged slot is the Baygon spray itself — no projectile, and no spray at any other tier. Their damage stays at full strength, exactly as directed: smacks and throws translate at the preview's powers, drumset and bed included. All three bubble systems run — Xxrome's rotation, the girl's "kuji kuji / Shakebubu bing bong bing bong / Ah Pen! Pen Ah!", and Ah Pen's own little "kuji??" that exists only while the buff is up. Three skills also get their new display names: Banana PewPew, Washing hehe, and bananananana.

# PenPen RPG v38.25 — Pinkypen delta Batch 3: full-kit regression

The Pinkypen delta pack closes with its regression batch: a full-kit sweep that casts all eight of her skills at seven levels in both facings against a mob pack plus a boss, asserting finite state throughout and exact-zero cleanup afterwards — no lingering grab flags, no ulti state, no stray projectiles or pending kit events — plus a combined-session test proving the new X cycle (grab, smash, instant re-grab, auto-smash) and the new Cityfall staging back to back. The whole battery is green: 557 tests with no failures, the 756-case bug sweep clean, the combo audit clean, Pinkypen's acceptance script 34/34 and her tier audit 180/180. Saves and progression are untouched by the three delta batches; the only data changes are the X cap table and the new staging constants.

# PenPen RPG v38.24 — Pinkypen delta Batch 2: Cityfall staging

Cityfall Checkmate's staging is rebuilt to the delta pack's design; its damage, sets, flight durations and cooldown are untouched. The street set no longer fades in at her shoulder: each prop starts resting off-screen behind Pinkypen and is yanked in over 0.38 s on a lifting arc, then assembles in a hover cascade at the top corner behind her — arena-clamped near walls, bobbing with a lavender grip glow, drawn in the back layer so the assembly never covers her. Launches now start at 0.80 s (the set must finish gathering first) and fly as steep near-straight slams with an accelerating ease, replacing the old bezier arcs; impacts stay ground-exact. The HDB finale skips the low cascade: after its pull-in it rises for 0.55 s to a high hover with its bottom edge 430 px above the ground line — the building looms with its top out of frame — then slams down whole over the ~430 px descent and shatters exactly on ground contact, king stamp and CHECKMATE as before. The skyline band stays anchored to the cast point.

# PenPen RPG v38.23 — Pinkypen delta Batch 1: Psychic Grab rework

Pinkypen's X is rebuilt to the delta pack's design. The grab cap rises by two per tier (6/6/7/8/9/9/10), and grabbed mobs are now pulled on an arcing lift into a cluster hovering above Pinkypen's head that tracks her while she holds them. Holding is no longer free: Psychic Crush ticks every 0.4 seconds at 30% of the per-line landing percent — three ticks over a full hold, the last one landing the same frame the hold expires — with a constricting psychic ring on each tick. The old heap throw is gone; pressing X again (or letting the hold expire) smashes each mob diagonally down-forward from its cluster slot with an ease-in dive to its own staggered, ground-exact landing, paying the landing lines at ×1.6, splashing bystanders at ×1.3 within 95 px, and crushing a nearby boss at ×1.6 within 170 px — a boss is still never lifted and takes no crush ticks. The 2.5-second cooldown is deleted outright: X can be re-grabbed the moment the smash finishes, gated only by its cycle and 7 MP, and the hotbar sweep is gone with it. One deliberate non-change, on xxRome's call: the lift hit stays at the 78.5% the controller has always dealt, not the 313.9% the skill panel advertised — the panel text was the bug, not the damage.

# PenPen RPG v38.22 — Penman rework Batch 6: verification gate

The Penman rework closes with the pack's full verification gate, run end to end. The asset gate checks all 49 pack assets against the manifest — sha256 and decoded dimensions for the 42 shipped files; for the seven sky/cloud files the pack marked as reused repo materials, the gate found the register's "byte-identical" claim inaccurate (same artwork, but the pack embeds downscaled copies where the repo holds the 1280×640 originals), so the game keeps its higher-resolution originals and the gate pins those by artwork and aspect instead. Boundary levels 9–151 cast cleanly with unlocks landing exactly at Z1 · C/X10 · V/B/A20 · S30 · D60. The combo window is pinned at its edge: a press 1,190 ms after recovery still advances the chain, at 1,210 ms it restarts, and hit-stop cannot stretch the window because the deadline runs on real time. Held X wraps its full six-step cycle and held Dreamfall recasts on its cooldown, while Dreamfall never carries a combo stage. Platform parity is asserted in code: falls strike the ground row only, so a mob standing on a platform inside a fall column takes nothing. A 60-second tier-VII soak against a pack plus a boss ends with every system — effects, particles, debris, glyphs, backdrop, pillow, thought-bubble, projectiles, pending events — back at exact zero. One latent bug fell out of the gate: asking the kit for Dreamfall's combo stage used to throw, since B has no combo state; it now correctly reports no chain.

# PenPen RPG v38.21 — Penman rework Batch 5: Eternal Slumber epic timeline

Eternal Slumber is now the epic the pack specified. Each tier gets its own realm plate (cabin bedroom, apartment, hotel suite, open cloud-bed sky for tiers IV–VII) that materialises over 0.8 s around the cast point and dissolves over the final second. The rain lines fall in three escalating sub-waves inside the first 55 % of the cast — sparse, denser, heaviest — each fall telegraphed by its rift half a second ahead and paying amt/lines on the ground row only. Then the realm darkens, the kit's largest storm rift opens with two counter-rotating layers and a textured moonbeam shaft, and the tier's finale bed (basic single → bunk → king → four-poster canopy king, drawn 210/238/268/302 px) materialises inside it and descends from a single anchor — its bottom edge has one source for its whole life, so the old emergence-to-descent teleport cannot happen; the hitbox stays 210 px at every tier. Impact lands at exactly 0.74 × the tier total (4.2/4.8/5.4/6.0 s): the extra amt × 0.5 finale line, Sleep 2.4 s (never refreshing a sleep already running), the +24 % heal and a 0.12 s hit-stop all fire on that one frame, with a bomb-style dust wall rolling outward along the ground and the bed breaking into six chunks of its own sprite. Cast lock is 1.6 s; after it Penman moves freely while the realm resolves on its own.

# PenPen RPG v38.20 — Penman rework Batch 4: Restorative Dreams pillow, Dream Sanctuary bubble

A and S now run on the pack's tier ladders end to end: Restorative Dreams regenerates 4/5/6/7/8 % max HP per second and Dream Sanctuary guards 50/57/64/71/78 % at tiers III–VII, in the skill panel, in the live regen ticks and in the actual damage calculation alike (the old rank ladder silently capped them at 6 %/s and 64 %). While A is up, the cast tier's rest pillow sits on the ground 60 px behind Penman — flat and lumpy at tier III, luxury silk on its own little cloud at tier VII — easing along as he walks, hopping over him when he turns instead of sliding through, and dissolving away when the buff ends; warm gold Zzz glyphs drift up beside his head the whole time, never the lavender of mob Sleep. While S is up, Penman stands inside the pearlescent dream bubble (drawn the preview's way, at 55 % opacity so he stays clearly visible through it), and a thought-bubble floats above his head with Pendy dreaming inside it — she trails behind him with a soft lag when he runs, never flips, and pops in a puff of mist when the sanctuary expires.

# PenPen RPG v38.19 — Penman rework Batch 3: Lucid Nightmare arcs, Dreamfall furniture rain

V is the pack's single-target nightmare now: eligibility is the declared 560 px player-anchored area box (boss-priority, then nearest) checked before anything is committed, so a whiff consumes no step, MP or cooldown and the combo does not advance. Each step fires exactly that many arcs of amt/step onto the one target, first contact at 45.5% of the 0.55 s cycle, the finisher heals +5% HP, and the construct lingers through a 0.50 s dissipation tail (0.55 s on the finisher) so a held chain never blinks out between steps. B is no longer a combo: six bilateral furniture waves (Chair, Sofa, Mattress, Bedframe, Wardrobe, Grand Bed) rain from dream rifts on a 3 s cooldown — chair drawn at 0.6× and wardrobe at 0.82× of the fall width, at most 16 distinct targets per cast, break-apart debris on impact, and only the final wave puts mobs to sleep for 2.1 s, never refreshing a sleep already running. Each cast also raises its tier's night-sky backdrop, banded from the caster's anchor up by the measured tier height, feathered at both edges; back-to-back casts share and extend the same backdrop instead of stacking a second one.

# PenPen RPG v38.18 — Penman rework Batch 2: Pillow Toss chain, Counting PenPen parade, sleep-warp

Z is now the pack's 7-step prefix chain: pillow and mattress projectiles fly frozen angles inside the ±4° cone (the engine's 45° assist cone and homing re-aim are explicitly overridden per shot), twin pillows pay the full step amount each, twin bolsters roll along the ground at 0.6×, and the sofa, bedframe and grand-bed steps fall out of the sky and break apart into clips of their own sprites on the exact impact frame — every hit landing as a soft feather/cotton/wool/dust mix, never a spark. X is a real leaping parade now: the cumulative roster (2/4/5/6/7/9, Pengu and Pengy BIG at step 6) spawns as a train behind Penman and hops forward on the crouch–air–land leap cycle, each marcher paying its split share once per mob, at most 12 mobs per cast, with the final wave's +56 px push and Drowsiness applied once per mob total. C gained its 0.25 s sleep-droop: direction locks at cast, the teleport and cooldown land at droop end, and obstruction is re-checked on arrival.

# PenPen RPG v38.17 — Penman rework Batch 1: Rev 3 ladders, pack assets, cone helper

Penman's rework lands in batches. Batch 1 is the cross-cutting foundation: the Rev 3 step ladders (Z chains now run 2–7 steps, X 2–6, V 3–7 as prefix chains of the Tier-VII sequence; Dreamfall's falls follow the wave ladder 2–6 and Eternal Slumber's lines the 4/6/8/10 ladder; Restorative Dreams and Dream Sanctuary durations follow the tier ladder 12–20 s), the combo window on real elapsed time so hit-stop can no longer stretch a chain, all 42 pack artwork files placed and hash-verified against the pack manifest (protected sprites verified byte-exact, untouched), and the shared ±4° cone helper that Z's eligibility, aim and overlay will all consume. B's held-recast routing was verified end-to-end in the controls layer — no change needed.

# PenPen RPG v38.16 — Ah Pen: X zone rework, stacked lines, washer parity

Ah Pen's X is a true zone skill now: the homing dive volley (which secretly carried all of X's damage while the rain did nothing) is deleted, and the falling bananas themselves strike — straight down shuffled columns across the whole zone, hitting every mob in the column, ground and platform rows alike, with a short 0.3s strike stun. Every Ah Pen hit lands as stacked damage lines (Z 2/3, X 3, washer tick 2, D rain 2, D finale 5, smack 2, recoil 2; V exempt) with totals exactly unchanged. The washing machine deploys 20% closer, and its wash ticks now hit with a soap pulse — bubbles, suds and droplets instead of explosion plates.

# PenPen RPG v38.15 — Dynamic rows, spawns rematched to platforms

Combat map rows no longer line up in columns: alternate tiers are staggered a few percent of the map length and the widest bars (62%+) split into two with a gap, in the MapleStory style. Mob spawns are rematched to the new geometry — patrol lanes derive from the platforms, so every mob walks the platform it stands on — while per-map populations, thinned counts on the four density maps, elite counts and chest placement are all unchanged (guard baselines regenerated for the 39 combat maps under dated authorization in the guard tests; existing saves see at most a one-cycle respawn-timer shuffle). The v38.14 safe platforms are untouched and remain spawn-free.

# PenPen RPG v38.14 — Safe platforms + inactive portal removal

Every combat map gains spawn-free safe platforms, MapleStory-style: a low perch and a high sanctuary on unsized maps, and gap ledges on existing tiers for the sized pilot/sector maps whose geometry contracts are pinned — 104 new platforms across 39 maps, with not a single existing spawn, elite slot, chest or coin count moved. The eight decorative transfer gates that only ever said "Coming later" (Newton and Bugis at Little India, Somerset and City Hall at Dhoby Ghaut, Telok Ayer and Fort Canning at Chinatown, Tiong Bahru and Tanjong Pagar at Outram Park) are removed, and the guide's "Coming later" section goes with them. Layout and density guard hashes were regenerated for the changed maps under dated authorization comments in the guard tests.

# PenPen RPG v38.13 — Textured platform top surfaces

The 3D slabs' top surfaces now wear generated texture tiles — brick for street, stone pavers for garden/park, dark circuit panels for digital, and 14 more themes (17 in all) — tiled horizontally at native scale and sheared with the surface's slant, never stretched. Front faces, end caps and decorations stay flat palette colours as designed, and any theme whose texture hasn't loaded (or the palette-only track theme) keeps the flat mixed top fill as its fallback.

# PenPen RPG v38.12 — 3D platform redesign

Platforms are now code-drawn 3D slabs: a slanted top surface you stand "in" (near edge just below the stand line, far edge raised, glint line along the back), a parallelogram end face on the right, and the themed front face below — no new assets, and gameplay is untouched (same stand lines, physics and hitboxes). Every per-theme decoration survived the move — market stripes, bazaar charms, river/heritage lanterns, digital light strips, grass tufts and flowers on the surface lip — and actor shadows now sit mid-surface when a PenPen or mob stands on a platform.

# PenPen RPG v38.11 — Skill backgrounds anchored to the cast point

Every skill backdrop now stays where it was cast instead of following the camera or sitting at a fixed world spot: Ah Pen's bedroom backdrop rests its bed line on the ulti's own ground line (platform casts included), Pinkypen's Cityfall skyline and grid stand on her cast field, Pengy's venue band centres on the tower's cast point, Penman's dream realm no longer slides along the screen edge, and Pendy's sakura garden and Pengu's scenery plate render as world boxes centred on the cast point. Kujipen's Event Horizon and Starfall backdrops were already cast-anchored and are unchanged.

# PenPen RPG v38.10 — Universal loadouts for all PenPens

All equipment slots are now shared like the weapon: equip a jacket, belt, gloves — anything — once, and every PenPen wears it; replace it and the old piece leaves every kit at once (which also settles the stale "Equipped" marks from v38.09 for good). On load, your selected PenPen's kit becomes the shared kit for the whole family; other pieces stay in the shared inventory with their enhancements intact. Buttons and labels now say "Equip for all" / "All PenPens" everywhere.

# PenPen RPG v38.09 — Bag "Equipped" mark now means your current PenPen

Armour is an individual loadout (only the weapon is shared by all PenPens), and older saves put the same armour in every hero's kit — so a piece you replaced on your active PenPen kept showing "Equipped" in the shared bag because the other PenPens still had it in their kits. The bag mark is now truthful per hero: "Equipped" only when your current PenPen wears the item, "On others" when only other PenPens wear it (the item detail still names exactly who wears it). No loadouts or save data changed.

# PenPen RPG v38.08 — Ah Pen's ulti finale anchored to him

Bedroom Barrage's finale meteor no longer falls from a fixed world height. The old start point sat below the landing point whenever Ah Pen cast from a platform, so the giant banana travelled upwards to reach the field; the fall is now anchored to his ground line (660px above it) and always drops onto the field, from any height. A regression test samples the fall from the ground and from two platform heights and asserts it never rises.

# PenPen RPG v38.07 — No long-press menu or text selection on touch devices

Press-and-hold on tablet/mobile no longer summons the right-click/context menu anywhere in the game (the block previously covered only the play screen; it is now document-wide, including menus and overlays), and iOS's long-press callout is disabled via -webkit-touch-callout. Text selection was already off globally and stays off, with the buy-quantity and gear-search inputs keeping their deliberate text-editing exception.

# PenPen RPG v38.06 — Hougang v11 panorama + splash, PenPen Armoury rename, storefront artwork

Hougang Village gets its v11 panorama (realistic base, the PenPens on the far sidewalk, a car-occlusion pass, Kujipen scaled down and clear of the tree) and a matching refreshed splash image cropped from it. The Decathlon weapon shop is renamed to the PenPen Armoury across the portals, world data and field guide, with the map layout and mob-density baselines regenerated for the change. Shops and home services also get real artwork: nine new storefront images (hawker stall, kopi & teh, armoury, uniqlo, family home, enhancement workshop, training grounds, adventure board, Tampines rest area) are now drawn fitted to the shop front, with the previous code-drawn fronts kept as fallback.

# PenPen RPG v38.05 — Pendy ST finisher freeze on the training dummy fixed

The training dummy's id was a string, and several kits do arithmetic on mob ids for visual seeds — Pendy's bound-ribbon draw turned it into NaN, throwing a non-finite canvas gradient error every frame while the dummy was bound by her ST finisher, which froze the frame loop. The dummy now uses a numeric id (-901, clear of wave and boss ids), with a regression assertion in the training-dummy tests. Verified live: two full Crimson Embrace cycles against the dummy with zero page errors.

# PenPen RPG v38.04 — Training line gets its own HUD popup

The training dummy's countdown and live "Dummy up! · seconds left · Damage" readout now display on their own dedicated HUD line below the shared toast, so they no longer overwrite (or get overwritten by) the skill-name and target-count cues that use the toast. The final training result still reports through the toast and the Training Grounds panel.

# PenPen RPG v38.03 — Hougang Village panorama

Hougang Village gets a proper panorama at last: the old Google Street View photo strip (4860×850, with people, cars and a watermark baked in) is replaced by an illustrated 4000×2250 panorama built to the map generation standard, exactly matching the map's 4000-unit length and rendered world-anchored (backgroundHeight 2250) instead of through the old cropped-strip renderer. The scene keeps the real place recognisable — the white/grey/yellow multi-storey carparks either side of Neighbourhood N6 Park, its engraved stone, the sheltered walkway and a new small entrance road — with standardised lighting, aligned green guardrails, and four parked cars (black Hyundai i30 on black 5-spoke rims, black Toyota Wish on black rims, silver 2019 Toyota Prius, grey Hyundai Kona EV), each with a PenPen driver. All nine PenPens also appear once each in the background, composited from their exact in-game models. The town layout, platform heights and all home services are unchanged; the three manifest guard tests gained a commented Hougang allowlist entry for this authorised change. Full suite: 489 tests, 443 pass, 0 fail.

# PenPen RPG v38.02 — Live training dummy

The Training Grounds at Hougang Village now spawn a live training dummy in the world, replacing the offline benchmark simulation. Set a duration (5–60 seconds) and a dummy type (normal or boss), confirm, and after a 5-second countdown a static, unlimited-HP dummy appears on the platform above the grounds. Damage dealt to it is captured for exactly that duration — with a live running total shown while you fight — and the final damage dealt (plus DPS, highest line and crit rate) is displayed when the window ends. No EXP, loot or save state is affected.

# PenPen RPG v38 — Universal progression and combo timing

v38 aligns ordinary combo reset timing, progression metadata and legacy tier switches. See Version v38.md.

# PenPen RPG v37.42 — README brought current

Documentation only: this README now covers every release since v37.4 (entries below). No gameplay changes. From here on the README is updated with every push, alongside the changelog file and the in-game version marker.

# PenPen RPG v37.41 — Pen Ah trapezoid hitboxes

Pen Ah's direct-fire weapons (Z pistol/SMG/rifle/rocket and the X shotgun) aim through per-weapon ground-relative trapezoids that widen from her drawn height at the muzzle to a weapon-specific far height, with a half-body-width rear allowance — replacing the old flat 980px front list.

# PenPen RPG v37.40 — Cross-class test & fix pass

Full test suite fully green for the first time (480 tests, 0 failures). Mobs overlapping the player's body are now targetable/capturable across all classes; damage-budget stage anchors aligned to the shared I–VII tier ladder; locked skills no longer show combo badges; Kujipen ST counter fixed; skill names display the global tier; package version synced.

# PenPen RPG v37.39 — Ah Pen aiming port

Z and V aiming ported to the settled trapezoid + first-contact system: one shared trapezoid (model-height near edge, per-tier far heights, rear box behind the model) drives eligibility, aim and hits; V's boss-priority aim removed — projectiles hit the first mob they touch. Player locomotion and the C dash run on real time during hit-stop; left-flying bananas render mirrored instead of upside-down; the X rain cloud sits 25% lower with its hitbox top on the cloud underside.

# PenPen RPG v37.37–v37.38 — Ah Pen Bedroom Barrage cast lock

D's cast lock shortened from the standard 1.45s recovery to the pack's 0.5s, so follow-up skills resume sooner after the ulti (X/V/B remain blocked while the barrage runs).

# PenPen RPG v37.36 — Ah Pen effect plates wired

The five loaded-but-undrawn fx plates (streak ribbons, head glow, cast motes, dash wind, ground decals) are now drawn, per the preview; the D finale shockwave ring is anchored to the ground line instead of floating.

# PenPen RPG v37.34–v37.35 — Five-class bug sweep

Full audit of the five implemented classes (Kujipen, Ah Pen, Pengy, Pinkypen, Pen Ah). Two dead assets removed (Kujipen MT2 trail registrations, a Pengy icing swirl); the remaining classes verified clean, including a runtime loaded-vs-drawn check across all nine heroes with zero errors.

# PenPen RPG v37.33 — Pinkypen X phase-join fix

The X hold→throw transition no longer snaps piled mobs for one frame; the heap tightening now ramps over the flight. Pinkypen confirmed conformant on the Rev 2 aiming, asset-usage and hit-stop lenses.

# PenPen RPG v37.32 — Ah Pen hit effects & washer pull

Every Z/X/V hit now spawns the photorealistic burst plate (with flash/shard accents) that shipped loaded but undrawn. The B washer's boss drag now runs to the eject point instead of stalling mid-cycle, its stop gap matches the preview, and capture is horizontal-zone-only.

# PenPen RPG v37.31 — Repo cleanup

Removed three redundant/corrupt assets (two undecodable Ah Pen backgrounds, one retired Pengy scenery + its dead code). A full audit verified 696/701 assets in use; the apparent-unused remainder were dynamic-path false positives.

# PenPen RPG v37.30 — Pinkypen full tier audit

All eight Pinkypen skills exercised across seven levels (180 checks): one real fix — Z and falling-piece impact sprites were anchored without their impact squash, floating for exactly one frame. Everything else passed.

# PenPen RPG v37.25–v37.29 — Pinkypen V & B fixes

V combo now advances under hold (barrage key registration fixed) and resumes within a 1s grace window after a tap interruption; B's falling chess pieces implemented per the preview; piece opacity raised for readability; V pieces land exactly on the ground line (rook/knight/queen/book anchor fixes). Pause menu now shows the game version (v37.27).

# PenPen RPG v37.24 — Hit-stop governor

Hit-stop requests are rationed on a real-time governor (light stops at most once per 0.15s, heavy per 0.35s with downgrade), ending the V-hold movement pulsing: frozen duty 52.5% → 27.3%, hits per 4s hold 42 → 63.

# PenPen RPG v37.23 — Ah Pen render fixes

The basic-attack shock effect is pre-baked to offscreen frames and the stage-4 gradient is cached per shot — same visuals, less per-frame cost.

# PenPen RPG v37.16–v37.22 — Pengy Confectionery Sovereign pack

Pengy's approved pastry kit implemented: Sugarcoat marks (X/B/Z-final), mark-consuming V and D, Sugarcraft buff, venue finales, pastry-splat hit effects, pooled particles. D unlocks at Lv50. The old spirit-hands mechanic is removed entirely.

# PenPen RPG v37.10–v37.15 — Ah Pen pack

Ah Pen's personally-steered rework: Golden Fang 4-stage chain, Heavenly Quiver cloud rain, Solar Piercer hold-stream, Laundry Cyclone (real pull, hidden wash, eject), Kujikuji xxRome summon, Sovereign's Quiver, Bedroom Barrage with Ah Pen throwing the finale banana himself, and the 720px Gale Recoil dash — all behind the shared tier ladder.

# PenPen RPG v37.5–v37.9 — Kujipen pack

Kujipen's slim pack implemented: buff ladders, Voidstep 5-step chain with exact rear bleed, Void Starfall, Event Horizon with a real pull and the Void Mark (+20% damage taken, applied centrally), Void Reaver return debris, and the Kuji Double clone.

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
