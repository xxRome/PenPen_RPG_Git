# PenPen RPG v50.22 — Sungai Petani Hub v7 Art Swap

The Sungai Petani (Kedah) hub gets its v7 panorama: a full redo from xxRome's own Bandar Puteri Jaya reference photos — terraces left, padang centre, Surau Al Hidayah right with its letter-perfect plaque, Gunung Jerai behind. Both cars now render at natural proportions (silver Honda Civic FD and white Proton X50, via single-pass isotropic pre-compensation — no compositing, no seams), superseding the v5 art from v50.15. Art-only: installed byte-identical (sha256 verified) with the thumbnail regenerated; no zone or geometry changes, and the Malaysia hub standard (1100 / floorTop .795) is untouched. Suite 915 / 872 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo clean; live check on the hub shows the player grounded at the .795 floor with both cars natural and all hub nodes on the floor line.

# PenPen RPG v50.21 — Readability v6: Bigger Fonts + Universal Dark Glass

xxRome's follow-up to the v5 glass: every menu and HUD font steps up one size (all font-size values x1.12, per-selector — no zoom, no box resizes), and the liquid glass goes universal at a ~60% darker tint. Menus deepen through the v5 tint variables; the families v5 missed are converted — the NPC dialog cards (Travel PenPen, Passport, dungeon Results) and the Passport seals (dark chips; mint/gold kept as border accents only), the HUD surfaces themselves (class card, Go home, shortcuts, money, hotbar, dock, toasts — hue buttons deepened with hues kept, Auto MT1's gold ON state untouched), and the in-world overlays (map title plate, direction pill, centre toasts) now read clearly over bright sky. In the dungeon menu the selected row trades its pale fill for a lighter-grey step with a bright rim — the most readable row in the menu instead of the least. NPC signboards, skill icons and layout untouched; CSS only. Suite 915 / 872 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo clean; live check over George Town + bright Hougang Village (11 screenshots) with a per-spot overflow audit: every sheet spot clean; three HUD measurements flagged and eyeballed as non-clipping (nowrap label spans; the hotbar keycap overhang is by design).

# PenPen RPG v50.20 — Japan Full Set: 3 Hubs + 36 Dungeon Stages, Japan Hub Standard

Japan is fully live in the Korea realistic grade (BDO-max game-render look): all 39 Japan panoramas are installed byte-identical (sha256 verified 39/39) with regenerated thumbnails — the 3 locked hub panoramas at 4000×1100 (Tokyo v1, Kyoto v1, Sapporo v1; Tokyo's new art replaces the v49.02 layered-dusk panorama at the same path) and all 36 dungeon stages at 4000×1500 (IDs 2010–2045: Senso-ji, Akihabara, Skytree, Fushimi Inari, Arashiyama, Kinkaku-ji, Sapporo Clock Tower, Mt Moiwa, Shiroi Koibito — stage 2045 is the campaign final boss room). The hub standard extends to Japan: the three JP hubs (2001–2003) now run backgroundHeight 1100 / floorTop .795 (floor row 874, front edge 1050), while the hub platform standard (two tiers at −300/−485, 10% opacity) was already in place for them and the dungeons keep the standard 1500 / .849 geometry. No manifest or baseline pins move (international art carries neither). Suite 915 / 872 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo audit clean; live checks on Tokyo (grounded at the .795 hub floor, tiers and nodes in place) and Senso-ji stage 1 via the Dungeon Bot (grounded at .849) pass with zero page errors. With Japan shipped, the international programme is complete: Malaysia, Korea and Japan all run the realistic grade under the shared hub standard.

# PenPen RPG v50.19 — NSL Full Regen: Korea Realistic Grade — All 124 SG Maps Regenerated

The North South Line is regenerated in the Korea-hub realistic grade (photoreal, backdrop-led; every briefed real sign crop-verified — JEM, Lot One, Causeway Point, Northpoint City, Junction 8, ION Orchard, Wisma Atria, Plaza Singapura, Raffles City, The Fullerton Hotel, Merlion, Marina Bay Sands, the Marina South Pier ferry terminal and more). All 27 NSL panoramas (ids 103–129) are installed byte-identical at the SG regen heights (Type A 4000×1400 / Type B 4000×1700) with regenerated thumbnails, and every NSL zone now carries the painted-ground recipe (bgGroundDrop 50 + paintedGround): the code-drawn pavement, fence, street props and street-name blade are skipped on all 27 maps because the walkway is painted into the art — platform slabs, portals and chests unchanged. NSL specifics are preserved exactly: all 27 maps stay combat (no safe hub), transfers and special exits stay on centre Tier 1, town totems stay on Tier 1, Marina South Pier stays the clean terminus, and entry via the Jurong East EWL transfer is untouched. With NSL done, all 124 Singapore campaign maps are regenerated (NEL 14 + CCL 26 + DTL 32 + EWL 25 + NSL 27). Suite 915 / 872 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo audit clean; live spot-checks on Woodlands NSL, Khatib, Marina South Pier and Jurong East NSL show the player grounded on the painted front edge with no code props, and the Changi T3 regression check confirms non-paintedGround ground rendering is unchanged.

# PenPen RPG v50.18 — EWL Full Regen: Korea Realistic Grade

The whole East West Line is regenerated in the Korea-hub realistic grade (photoreal, backdrop-led; every briefed real sign crop-verified — Singapore EXPO, WHITE SANDS, Our Tampines Hub, CENTURY SQUARE, Changi General Hospital, Heartbeat@Bedok, KEMBANGAN PLAZA, GEYLANG SERAI MARKET, PLQ, PAYA LEBAR SQUARE, SINGPOST CENTRE, KALLANG WAVE, ICA Building, RAFFLES CITY, UOB, Pinnacle@Duxton, TANJONG PAGAR PLAZA, TIONG BAHRU MARKET, REDHILL MARKET, QUEENSWAY SHOPPING CENTRE, The Star Vista, Singapore Polytechnic, CLEMENTI MALL, JEM, WESTGATE and more). All 25 EWL panoramas (ids 77–101, incl. Changi Airport EWL) are installed byte-identical at the SG regen heights (Type A 4000×1400 / Type B 4000×1700) with regenerated thumbnails, and every EWL zone now carries the painted-ground recipe (bgGroundDrop 50 + paintedGround): the code-drawn pavement, fence, street props and street-name blade are skipped on all 25 maps because the walkway is painted into the art — platform slabs, portals and chests unchanged. Expo EWL's safe-hub function, the Grab one-way, the line transfers and the Changi T3 facade portal lock are untouched, and non-EWL maps keep their code ground exactly as before. EWL is now 25/25 regenerated. Suite 915 / 872 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo audit clean; live spot-checks on Jurong East EWL, Bedok and Changi Airport EWL show the player grounded on the painted front edge with no code props and the T3 facade portal's lock state unchanged, and the Woodlands NSL control keeps its pavement, fence and props.

# PenPen RPG v50.17 — Korea Full Set: 3 Hubs + 36 Dungeon Stages

South Korea is fully live in the realistic grade (BDO-max game-render look): all 39 Korea panoramas are installed byte-identical (sha256 verified 39/39) with regenerated thumbnails — the 3 locked hub panoramas at 4000×1100 (Seoul v6, Busan v5, Jeju City v3) and all 36 dungeon stages at 4000×1500 (IDs 3010–3045: Gyeongbokgung, N Seoul Tower, DMZ Tunnels, BIFF Square, Gamcheon, Jagalchi, Seongsan, Manjanggul, Hallasan). The Malaysia hub standard extends to Korea: the three KR hubs (3001–3003) now run backgroundHeight 1100 / floorTop .795 (floor row 874, front edge 1050), while the hub platform standard (two tiers at −300/−485, 10% opacity) was already in place for them and the dungeons keep the standard 1500 / .849 geometry. JP hubs unchanged; no manifest or baseline pins move (international art carries neither). Suite 915 / 872 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo audit clean; live checks on Seoul (grounded at the .795 hub floor, tiers and nodes in place) and Gyeongbokgung stage 1 via the Dungeon Bot (grounded at .849) pass with zero page errors.

# PenPen RPG v50.16 — DTL Full Regen: Korea Realistic Grade

Both Downtown Line forks are regenerated in the Korea-hub realistic grade (photoreal, backdrop-led; every briefed real sign crop-verified — SUNTEC CITY, Bugis Junction, SIM LIM SQUARE, LASALLE, Mustafa CENTRE, NEWTON FOOD CENTRE, HWA CHONG INSTITUTION, BEAUTY WORLD CENTRE, BUKIT PANJANG PLAZA, Asia Square, 珍珠坊, APERIA, TAMPINES MALL, Our Tampines Hub, Singapore EXPO and more). All 32 DTL panoramas are installed byte-identical at the SG regen heights (Type A 4000×1400 / Type B 4000×1700) with regenerated thumbnails, and every DTL zone now carries the painted-ground recipe (bgGroundDrop 50 + paintedGround): the code-drawn pavement, fence, street props and street-name blade are skipped on all 32 maps because the walkway is painted into the art — platform slabs, portals and chests unchanged. Downtown's Bayfront-gated unlock and Tampines, the safe hub, take the same ground treatment with their functions untouched, and non-DTL maps keep their code ground exactly as before. DTL is now 32/32 regenerated. Suite 915 / 872 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo audit clean; live spot-checks on Bukit Panjang, Bugis, Tampines and Ubi show the player grounded on the painted front edge with no code props, and the Bedok EWL control keeps its pavement, fence, benches and props.

# PenPen RPG v50.15 — Malaysia Realistic Regen: Korea Grade Art

All 65 Malaysia maps swap their painterly v50.06 art for the Korea realistic grade (BDO-max game-render look), installed byte-identical (sha256 verified 65/65) with regenerated thumbnails: the 5 hub panoramas at 4000×1100 (George Town v7, Sungai Petani v5 — its Civic/X50 car-warp from the v4 remap is fixed and verified in game — Kuala Lumpur v4, Melaka v4, Johor v4) and all 60 dungeon stages at 4000×1500 (IDs 1010–1069). Art-only: no zone or geometry changes — Malaysia hubs keep the v50.06 standard (1100 / floorTop .795) and dungeons keep 1500 / .849. Suite 915 / 872 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo audit clean; live checks on Sungai Petani (grounded at .795, cars at correct proportions) and KOMTAR stage 1 (grounded at .849) pass with zero page errors.

# PenPen RPG v50.14 — CCL Full Regen: Korea Realistic Grade

The whole Circle Line is regenerated in the Korea-hub realistic grade (photoreal, backdrop-led; every briefed real sign crop-verified — plaza singapura, CATHAY, SMU, SUNTEC CITY, KALLANG WAVE, PAYA LEBAR SQUARE, SINGPOST CENTRE, nex, JUNCTION 8, NATIONAL ORCHID GARDEN, The Star Vista, NUH, NUS, HAW PAR VILLA, Singapore Cruise Centre and more). All 26 CCL panoramas are installed byte-identical at the SG regen heights (Type A 4000×1400 / Type B 4000×1700) with regenerated thumbnails, and every CCL zone now carries the painted-ground recipe (bgGroundDrop 50 + paintedGround): the code-drawn pavement, fence, street props and street-name blade are skipped on all 26 maps because the walkway is painted into the art — platform slabs, portals and chests unchanged. Bayfront, the mob-free interchange hub, takes the same ground treatment with its portals/interchange untouched, and non-CCL maps keep their code ground exactly as before. CCL is now 26/26 regenerated. Suite 915 / 872 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo audit clean; live spot-checks on Stadium, Bishan and Bayfront show the player grounded on the painted front edge with no code props, and the Bugis DTL control keeps its pavement, fence and props.

# PenPen RPG v50.13 — NEL Full Regen: Korea Realistic Grade

The whole North East Line is regenerated in the Korea-hub realistic grade (photoreal, backdrop-led; every real sign crop-verified — Waterway Point, SAFRA, COMPASS ONE, Sengkang Grand Mall, nex, TEKKA, Mustafa, plaza singapura, CATHAY, VivoCity and more). All 14 NEL panoramas are installed byte-identical at the new SG regen heights (Type A 4000×1400 / Type B 4000×1700) with regenerated thumbnails, and every NEL zone now carries the Coast pilot's painted-ground recipe (bgGroundDrop 50 + paintedGround): the code-drawn pavement, fence, street props and street-name blade are skipped on all 14 maps because the walkway is painted into the art — platform slabs, portals and chests unchanged, and non-NEL maps keep their code ground exactly as before. Hougang Village's 2250 home height is superseded to 1400; its splash-served thumbnail is not part of this pack and stays unchanged. NEL is now 14/14 regenerated. Suite 915 / 872 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo audit clean; live spot-checks on Sengkang, Serangoon and Hougang Village show the player grounded on the painted front edge with no code props, and the Bras Basah CCL control keeps its pavement, fence and props.

# PenPen RPG v50.12 — Tutorial v2: Stripped to Three Steps

xxRome scrapped the 10-station tutorial. The Singapore Icons Promenade now teaches exactly three steps: switch PenPens, talk to Pen Ah on the deck (Practice Weapon arrives equipped + Practice Cap), and kill the 3 training mobs. Completion grants Kaya Toast ×50 + Teh O ×50 directly (real items, one-time per save) and unlocks the exit portal to Punggol Coast — no buying, no allowance, no stalls, and no Lv2 grant any more, so players start Punggol Coast at Lv1 with the 50/50 stock. The removed stations' props (stalls, shop, boards, booths, preview portal, five signboards) are gone from the zone entirely; the map, deck, raised Skip Tutorial portal, completion flagging and Route Map revisits stay as built. The Guide Book's tutorial unlock grant is removed (its completion/veteran availability rule is unchanged, lessons trimmed to the three surviving ones), the Teh O failsafe and MP-drain trainer went with the deleted drink step, and in-progress old-flow saves migrate on load (steps 0–2 carry over, step ≥3 completes once, a fully-bought 50/50 is never granted twice). Suite 915 / 872 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo audit clean.

# PenPen RPG v50.11 — Fredoka UI Font

xxRome picked Fredoka ("CANDIDATE A — FREDOKA looks the best") from specimens mocked on the v5 glass, and it now replaces Nunito as the UI font on every DOM menu/window and the HUD. The Fredoka variable font (weights 300–700) is self-hosted in dist/assets/fonts/ with its OFL license, the preload and @font-face point at it, 800/900 requests clamp to the real 700, and synthetic bold smearing is off (font-synthesis: none). The v50.10 treatment is untouched — all-white text, crisp zero-blur black outline, no blurred shadows — only the letterforms change. Canvas-rendered text (NPC signboards, damage numbers, map name plates) was scoped out of the pack, so the Nunito file and its @font-face stay for the canvas; no DOM surface keeps Nunito. Text rendering only, no layout/size/content changes. Live check over George Town: Fredoka confirmed loaded, computed families Fredoka across body/sheet/HUD, and an overflow scan of the fixed-size spots (tab labels, hotbar keys, station names, stepper rows, HUD readouts) found no clipped or overflowing labels.

# PenPen RPG v50.10 — Readability v5: Dark-Grey Glass + All-White Text, No Shadows

xxRome's sharpness recipe, replacing the cancelled revert pack and superseding v50.08's navy menus: every menu/window surface is now neutral dark-grey liquid glass (slight backdrop blur, near-black header/summary bands, mid-grey rows, glass rim/sheen kept), and literally every text in menus AND the HUD is pure white #FFFFFF with ONE crisp 1px black outline and zero blurred shadow — the blurred stacks were the smear in every failed version. Rarity colour moves to the bag-cell border, gain/loss keep only their sign, links are white + underlined, disabled labels are white on the flat grey fill; the only carve-out is form-field contents (typed text, the solid light bind select, OS dropdowns), plus two flagged icon units (.skillType icon labels, light keycap pills). HUD glass surfaces, NPC signboards, skill icons and MRT fills untouched; surface-only CSS. Suite 914 / 871 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo clean; live check over bright Punggol Coast + George Town with computed-style audits: zero non-white menu/HUD text, zero blurred text-shadows, 0 page errors.

# PenPen RPG v50.09 — Base Damage Flat 10 → 50

One-knob balance tweak at xxRome's direction: the flat term in Base Damage (BASE_DAMAGE.flat) rises from 10 to 50, so Base Damage = (4 × Attack) × Weapon / 100 + 50 at every level — the Lv1 reference build's Base goes 15.2 → 55.2 and a naked Lv1 starts at 50. All formula text (including the in-game "How stats scale" help) and the test pins were updated to match; no skill %, Attack, mob HP/XP or any other balance number changed. Suite 914 / 871 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo clean.

# PenPen RPG v50.08 — Readability v4: Opaque Liquid Glass Menus + All-Light Text

Menus and windows are now fully opaque liquid glass (deep navy, glass rim/sheen kept) with all-light text — no more smoked-glass mud over warm maps, no smeared outlines, and the "Skill details · MP" links read clearly in bright sky blue. Gold buttons and SP/AP pills take white text, steppers are opaque pink/blue/gold, and disabled buttons stay flat grey. The in-world HUD keeps its translucent glass; nothing moved, resized or reworded — CSS only. Suite 914 / 871 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo clean.

# PenPen RPG v50.07 — Hotfix: Practice Weapon Equipped by Default

The tutorial's Practice Weapon now arrives already equipped the moment Pen Ah hands it over at Station 2 — the equip-the-weapon sub-step is gone from Station 5 entirely (no objective, no highlight, no gating): Station 5 is now just opening the Gear page to see the weapon sitting in its slot, then selling the Old Boot. The Station 7 booths resolve the weapon by id and work unchanged on the default-equipped weapon. Suite 914 / 871 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo clean.

# PenPen RPG v50.06 — Malaysia Locked Set: 5 Hubs at 4000×1100 + 60 Dungeon Stages

The Malaysia set xxRome locked as final lands in one version: all five Malaysia hub panoramas (George Town, Sungai Petani, Kuala Lumpur, Melaka, Johor) are replaced byte-identical with the locked 4000×1100 art, and the 1100 / floorTop .795 override George Town has run since v49.25 becomes the Malaysia-hub standard — plane depth, hub tiers and spans unchanged. All 60 dungeon stage panoramas (KOMTAR through Danga Bay, IDs 1010–1069) are replaced byte-identical with the locked v2 depth art at 4000×1500, no zone changes. Thumbnails regenerated throughout; sha256 verified 65/65. Suite 911 / 868 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0, combo clean; live-verified at Kuala Lumpur, George Town and KOMTAR stage 1.

# PenPen RPG v50.05 — Punggol Coast: Street Furniture Removed + v2 Panorama

xxRome's playtest verdict on the Coast pilot lands: the code-drawn guardrail fence, benches, hedges and bicycle props are gone from painted-ground maps (paintStreet now skips all ground dressing — fence, prop loop and street-name blade — on paintedGround zones only; every other map is untouched), and the approved v2 panorama replaces the pilot art byte-identical — same golden-hour scene, but the painted ground band widens upwards to 226 deep (floor line 1424), so the player stands near the middle of the band. That 226-deep band is now the SG regen recipe standard. Zone values, physics, spawns and platform slabs unchanged. Suite 911 / 868 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions, combo audit clean, live-verified on Punggol Coast (painted ground only, no code furniture) and Punggol (fence/props unchanged).

# PenPen RPG v50.04 — Readability v3: Smoked Glass, Universal Text Outline

xxRome's new governing rule, applied to every single menu, GUI, HUD and window: all text on liquid glass is now white or lighter with a dark outline and a darker shadow behind it — and vice versa, dark text on bright gold gets a light outline. The menu glass flips from milky to smoked (the approved .sdlg recipe) so the white text holds over any map, one universal palette (Ink Navy / Glass Slate / Frost Rim / Text White + Confirm Gold, Plus Blue, Minus Pink, Badge Red, Disabled Grey) replaces every one-off colour, and disabled buttons stay flat grey — now with the light outline, still no glow. Surface-only re-skin: no layout, text or behaviour changes; skill icons untouched. Suite 911 / 868 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions, combo audit clean, live-verified over George Town and Punggol Coast.

# PenPen RPG v50.03 — Tutorial Fix Pack

Four playtest fixes to the Singapore Icons Promenade tutorial: the Skip Tutorial portal moves up onto a new high platform above spawn (double-jump reachable only — skipping first proves you can jump), Station 2 completes on talking to Pen Ah alone, the consumables station gets a guided highlight chain (Inventory → Potions tab → Kaya Toast → Shift → Teh O → Ctrl, one target at a time), and the Teh O drink step can no longer soft-lock on a full MP bar (an MP-draining training mob plus an instructor failsafe drain to 60%). Suite 911 / 868 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions, combo audit clean.

# PenPen RPG v50.02 — Punggol Coast SG-Regen Pilot

First map of the Singapore background regeneration: Punggol Coast gets the regenerated 4000×1700 golden-hour panorama that paints its own ground — the code-drawn ground tile is switched off for this map only (paintedGround), with the painted front edge landing exactly on ground level. Suite 903 / 860 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions, combo audit clean, live-verified in game.

# PenPen RPG v50.01 — Readability Pass

Menus get a reading recipe (HUD/GUI chat's approved sample): a dimming scrim under every sheet, milkier menu glass (blur 26px), near-opaque frosted inner rows, and the outline-pop reversed for small text — micro-labels like the AP counts and route-row meta are now full-opacity dark ink. In-game HUD glass unchanged. Suite 903 / 860 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions, combo audit clean, live-verified over George Town.

# PenPen RPG v50.00 — The Tutorial Release: Singapore Icons Promenade

New players now start on a Marina Bay tutorial promenade (map 133, before Punggol Coast): ten gated stations teach class switching, movement, combat, consumables, inventory, AP/SP, enhancement (Star Enhancing stays LOCKED until every scroll slot is used), the route map, and a preview of the international dungeons — graduating to Punggol Coast at Level 2 with their leftover Kaya Toast / Teh O stock. Suite 903 / 860 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions, combo audit clean, full live playthrough verified end to end.

# PenPen RPG v49.27 — Glass NPC signboards

The international hub name plates and airport NPC tags now use the same liquid glass as the rest of the GUI: dimmed smoked glass, light-frame rim with a faint gold tint, outlined white text. Suite 894 / 851 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.26 — Full-glass dialogs + text pop

The follow-up glass bundle: shortcuts keycaps removed (badges now pulse), dialogs converted to full liquid glass — no cream layer, dimmed heading bars, dark readable summary bands, blur only on the shell — plus outlined "popping" text and flat-grey disabled buttons. Suite 894 / 851 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.25 — George Town 1100 playtest

George Town's playtest background is now the 4000×1100 version (floor row 874, floorTop .795 as its per-map override). Everything else is unchanged — the global Type D height stays 1500 until the playtest verdict. Suite 894 / 851 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.24 — Two hub tiers

International hubs drop the top platform tier: two long glass tiers remain (L1 −300, L2 −485; spans 200–1800 and 2200–3800), 4 platforms per hub. Physics and drop-through chain unchanged; dungeons and Singapore maps untouched. Suite 894 / 851 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.23 — Longer hub platforms

International hub platforms are now long glass spans — x 200–1800 and 2200–3800 on every tier (1600 wide each), replacing the short v49.19 slabs. Heights, opacity, physics and drop-through are unchanged; dungeons and Singapore maps untouched. Suite 894 / 851 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.22 — George Town 1200 playtest

George Town alone now runs its new 4000×1200 panorama (floor line at row 974, floorTop .812 as a per-map override) so it can be judged in game before any other map converts. Everything else — all other Type D maps, depth, tiers, platforms — is exactly as before. Suite 894 / 851 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.21 — Ultra-realistic liquid glass reskin

The whole HUD and GUI now wear the approved ultra-realistic liquid glass: near-clear tinted glass with a hard specular edge, a caustic glow at the base and a whisper of chromatic fringe — main HUD, meters, dock, hotbar, menus, shops, route map, dungeon menu, pause menu and the W interaction prompts. Nothing moved, nothing resized, skill icons untouched — same game, new glass. Suite 894 / 851 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.20 — Grind respawn bugfix

Grind mobs respawn properly now: a purge in the projectile update was silently removing corpses from the game, so respawned mobs came back on paper but never reappeared. They now return to the field at their spawn point, and the Grind respawn wait is a flat 2 seconds for every non-boss mob. Suite 894 / 851 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.19 — Even hub platform layout

The international hub platforms are now even, exactly as drawn: two platforms per tier, all the same width, stacked in two clean vertical columns on every hub — L3 over L2 over L1 over the ground. Heights, 10% transparency, climbing and drop-through behaviour are unchanged; dungeons and Singapore maps untouched. Suite 894 / 851 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.18 — Transparent platform tiers on international hubs

Every international city hub now has the standard three elevated platform tiers above its ground plane, staggered per hub and jump-reachable tier to tier, rendered at just 10% opacity so the backgrounds stay the star of the show. Drop-through now lands you on the next tier down. Dungeon rooms keep their single-ledge layout and physics exactly as before. Suite 894 / 851 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.17 — Dungeon Mechanics bundle: Grind mode, kill-EXP line, new dungeon menu

Three tweaks from the Dungeon Mechanics chat. (1) Clear results now show the escrowed kill EXP as its own line — it was always paid on clear, just invisible. (2) New **Grind** mode: unlocks per dungeon after a Chaos clear, free entry, mobs at triple HP/damage with denser packs and in-run respawns, a 50-kill quota per room, EXP + Tuna paid on every kill (kept even if you bail), and the Normal package on clear — no rank, stamps or charms. (3) The Dungeon Bot menu is rebuilt to the approved liquid-glass mockup: selectable dungeon rows, four colour mode tiles, a Pien pill chip and one big Enter button, with no featured banner and no clears pips. Suite 891 / 848 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.16 — Glassdoor nudges

The airport glass doors shift to xxRome's measured spots: Penang's pair moves right (left 3305, right 6545), and Changi T3's pair moves right and down (left 3270 / dy 50, right 6465 / dy 35). Haneda and Incheon are unchanged. Suite 883 / 840 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.15 — Glass doors move up/down in the editor

The Map Editor can now drag the glassdoor partitions vertically: a door's height is its dy offset, shown in the selected readout and the dev-mode inspector (e.g. `partition divider-glassdoor x=3200 dy=20`), applied by the local override on reload, and patched into the zip export — replacing an existing dy or inserting one for the airports whose doors don't have one yet. Partitions only; everything else is unchanged. Suite 883 / 840 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.14 — Draggable Dev Mode panels

Both Dev Mode panels (Measure and Map Editor) can now be dragged around by their title bars and stay where you put them — positions persist across reloads, clamped so a panel can't get lost off-screen, and dragging a panel never leaks into the canvas tools underneath. Defaults are unchanged when you've never moved them. Suite 882 / 839 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.13 — Dev Mode visibility pass

Dev Mode's overlay is now easy to read on any map: every number and label (grid coordinates, floor/ceiling lines, guides, the ruler readout) is drawn with a dark contrasting halo, and the grid, reference lines, guides and ruler are dual-tone — a light halo under a darker core — instead of the old pale single strokes. Checked in game on bright Changi T3 and dusk-lit George Town: legible on both. Overlay visuals only; no behaviour or gameplay changes. Suite 881 / 838 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.12 — George Town depth-style panorama

The George Town hub gets the approved depth-style pilot art: shophouses with side streets receding into the fake-2.5D plane, KOMTAR and Kek Lok Si as the landmarks, on the standard Type D floor model (line row 1274, band to 1450). The route-map thumbnail is regenerated from the new art, and all five hub nodes (Dungeon Bot, Rest, Kitchen, Traveller, Passport) were checked in game — everything sits on the floor line as before, no position changes. Suite 880 / 837 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.11 — Map Editor

Dev Mode grows an Edit mode (Measure/Edit switch on the dev panel): drag NPCs, portals, signs, glassdoor partitions, gates and stations with snapping to your guides and the floor/tier lines, place props from the current map's art palette, remove items, and tune each map's mobs — spawn points added/removed by clicking, max-alive count +/−, and a respawn timer multiplier, all against the game's real data (mob-spawns.js counts and respawn waits). Edits record as ops with three ways out: a localStorage override that applies at boot in your browser only, a .zip of the anchored-patched source files at their repo paths (stamped with the version you edited against, ready to extract over your clone and git-diff), and a copy-paste export block for Muse. Off by default, and inert when unused. Suite 880 / 837 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.10 — Dev Mode measuring overlay

A playtest measuring overlay (backslash key or the pause menu's new Dev Mode button): world-pixel mouse readout with map name/id, a click-drag ruler showing X–X, Y–Y and diagonal distances, toggleable 100px grid verticals plus each map's floor/ceiling reference lines (rows 676/214 at the airports, 1274/1450 in the 2.5D dungeons), per-map persistent guide lines you can add by click or exact value, and a click inspector that names any NPC, portal, sign or glassdoor partition with its x/y — with a Copy button for the readout. Pure overlay: no gameplay changes, and it's off on every page load (only your guides persist). Suite 872 / 829 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.09 — Airport door and portal nudges

Three alignment nudges on the new airport art: Penang's two Divider Glassdoors shift 30px right (3230/6455), Changi T3's Glassdoors drop lower (left +20px, right +10px via a new per-partition draw offset), and T3's entrance portal moves to x315 — dead centre of the depth-redo panorama's door bank (glass measured x155–475), arrivals landing there too. Suite 866 / 823 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.08 — Airport panorama depth redos

All four airports (Changi T3, Penang, Haneda, Incheon) get their locked depth-redo panoramas in the real-airport depth style, all on the final T3 floor model. Haneda and Incheon adopt that floor model (tier 62, floorTop .845) and every shop, sign and gate is re-measured onto the new art — Haneda's Edo Ko-ji shops now sit compact (Sushi 3700 → Souvenir 5915, Gate 108 at 9050), Incheon's row re-centres (Duty Free 3645 → Souvenir 5955, Gate 12 at 8900), Penang's Nasi Kandar/Souvenir/Gate A4 shift to 3640/5980/8840, and T3's shops and Gate A1 re-centre (DFS 3735, Gate A1 9110). Divider Glassdoors stand centred on the seam pillars in all four: T3 back to 3200/6400, Penang verified at 3200/6425, Haneda and Incheon gain theirs at 3200/6400. Suite 866 / 823 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.07 — International NPC redo: painted PenPens and hub scenes

All 28 international NPCs are redone in the game's painted NPC material. The 19 airport shop PenPens (T3, Penang, Haneda, Incheon) are replaced in place with role-matched versions — pale Ah Pen blue, yellow feet, thin smiley eyes. The 11 hubs get whole-scene assets: the Dungeon Bot with his shuttle and Dungeon Entry hologram (the dungeon node is renamed from Dungeon PenPen), Traveller PenPen with his RV van, per-country Local Kitchen stalls, the Passport office counter, and per-country rest-point family houses replacing the bench. Node interaction and logic are unchanged; hub scenes draw 340 wide on the ground line with the name plate above. Suite 866 / 823 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.06 — Portal redesign: shared vortex and standard signboards

Every portal in the game now draws the same vortex asset for its circle (the old ring/halo recipe and its three drifted copies are removed), with one standard down-arrow on every open portal and the padlock unchanged. All destination signboards are standardised to a single 420×114 liquid-glass board: "Lv. XX · Area type" on top, and code chip(s) + name — or "Country, Map name" for international portals — below. Station models and entrances are unchanged, including the real-T3 facade from v49.01. Suite 866 / 823 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.05 — Ulti centring: every ultimate centred on the player

All nine PenPen ultimates (D) — backgrounds, assets and hitbox — are now centred on the player at cast: exactly horizontally centred (player at 50% width, no forward or facing offsets) and vertically with the player sitting at 30% from the bottom, 70% above. Penman's falling objects now also hit mobs standing on the cast platform inside the hitbox, not just the ground row; Pinkypen's entry path is unchanged (props still start from behind her and crash down near the middle), only her cascade and finale are centred. Sizes, damage, cooldowns and timings are untouched. Suite 866 / 823 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.04 — International hit logic: the hitbox decides, not the lane

On the fake-2.5D international maps, player attacks now damage any mob inside the skill's hitbox, exactly like a normal 2D map — a mob on a different depth lane, plane level or upper platform takes the hit instead of only flashing the hit effect with no damage. The `sameLane` gate is removed from `strike()` and from the three projectile filters (cone, blast splash, hit sweep). Movement, platform landing/drop, mob-to-player damage, boss telegraph lane-dodging and NPC/portal lane checks are unchanged. Suite 866 / 823 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.03 — Docs cleanup: stale versioned docs removed

148 stale versioned documents are removed from `docs/` — the old HANDOVER, TEST_REPORT and Master_Map_Revamp_Spec_v30 series (v27–v36 era), all superseded by the Version changelog and the current master map generation spec, and verified unreferenced by the game code and tests before removal. Git history keeps every file recoverable. The current master spec, the CCL background standard, the local-save doc, the v47 international doc, the class reference folders and the docs/*.json manifests all stay. No game code changes beyond the version strings. Suite 866 / 823 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

# PenPen RPG v49.02 — Tokyo hub: layered dusk panorama

The Tokyo hub panorama is replaced with the layered dusk version: the same post-rain dusk Shibuya scene and flat side-view street as the v48.01 salvage, but with the buildings rebuilt more realistically — window grids, curtain-wall reflections and rooftop detail up front, with mid-rise blocks and a far skyline layered behind. Single asset swap, no code changes. Suite 866 / 823 pass / 0 fail / 43 skipped, python 30/30, bug sweep 756/0, portal audit 0 collisions.

