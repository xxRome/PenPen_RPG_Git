# PenPen RPG — Master Map Generation Specification

**Updated 31 December 2026 (v56.09).** The Singapore A/B art guidance below is historical. **Current shipped standard:** the Singapore campaign runs on floor-180 art (v51.00) — background templates 4000 × 1400 (Type A) / 4000 × 1700 (Type B) with the floor upper edge at 180 px and `bgGroundDrop` 110; international hubs are 4000 × 1100 (`floorTop` .795) and international dungeon rooms are 4000 × 1500 (`floorTop` .849). For the international rollout use Type C for long airport interiors and Type D for all city hubs and dungeon rooms. Do not resize existing Singapore maps.

## 1. Standard map templates

| Specification | Type A — Standard | Type B — Elevated | Type C — Interior (Long) |
|---|---:|---:|---:|
| Background aspect ratio | 16:9 | 4:3 | 12:1 |
| Background dimensions (px) | 4000 × 2250 | 4000 × 3000 | 9600 × 800 |
| Runtime map size (world units) | 4000 × 624 | 4000 × 936 | 9600 × 84 |
| Elevated platform tiers | 4 | 6 | 1 |
| Vertical platform spacing | 156 | 156 | — (single tier) |
| Platform elevations above street | 156, 312, 468, 624 | 156, 312, 468, 624, 780, 936 | 84 nominal (= ½ floor band; derive from art) |
| Landmark/landscape : sky ratio | 30:70 | 35:65 | n/a — wall band : floor band ≈ 74:26 (airports: ceiling : wall : floor ≈ 27:58:15) |
| Lower landscape band (px) | 675 | 1050 | ~167–208 (floor band) |
| Upper sky band (px) | 1575 | 1950 | 0 (ceiling closes the frame) |
| Landmark band above highest platform (nominal) | 51 (8.2%) | 114 (12.2%) | n/a |
| Major landmarks | 3 | 3 | 3 interior anchors (e.g. entry/check-in, retail row, gate/portal) |

Runtime height means highest platform elevation above street, not the maximum jump height or the background height. Ground level is additional to the elevated tiers. The background spans the entire 4000-unit runtime width at one image pixel per world unit. The nominal height allowances assume bottom alignment; verify actual curb alignment and landmark heights in world coordinates.

Type A suits standard streets, residential, heritage, industrial and park districts. Type B suits tall urban districts, large complexes, elevated terrain and advanced hunting maps. Use the selected template consistently; do not introduce alternate spacing or dimensions without approval. Town, interchange and hunting behavior is a separate layout decision; verify reachability and preserve protected services.

Type C suits interior maps — inside a building (airport terminals, malls, station concourses). It was established by xxRome on 2026-12-25 for Changi Airport Terminal 3, the first map of the international arc, whose maps use the Closers-inspired style instead of the standard style. Type C layout rules:

- **Floor model.** The background has ONE floor band (nominally 20–26% of background height for general Type C interiors; **destination airports use the locked three-band split in the Airport panorama standard below — ceiling ≈ 27% / wall band ≈ 58% / floor ≈ 15%, floor line at row 676 — which supersedes the nominal range for airports**, as measured on the shipped SG/ICN/HND panoramas). Its top line is where the back wall ends: every storefront, prop, counter and window bottom sits exactly on that line — no podium, mezzanine or steps. The player's ground level is the MIDDLE of the floor band. The single platform's top surface is the floor's top line, so its elevation is half the measured floor band (T3: floor 167px → tier 84). Always measure the floor line from the generated art and derive the elevation; never assume it.
- **Platform.** One continuous full-length piece; players drop through it with ↓. Draw it with the background floor's own tile material at ~30% opacity and no railings, so the player reads as standing on the ground at the back of the floor. The player shadow sits on the feet line so the model never reads as floating.
- **Framing.** Background height is chosen so ~90% of it — floor to near the roof — is visible at once in the 16:9 runtime view (800px tall against the 720-unit view). The ceiling/roof structure closes the top of the frame; there is no sky band.
- **Storefronts and NPCs.** Storefronts line the back wall. Each storefront has a PenPen NPC keeper — a generic coloured PenPen (no banana), wearing an outfit matching the store's theme — standing at the floor's top line; interaction happens at platform level.
- **Signage.** Follow the venue's real signage system, integrated naturally, spelled correctly and readable at native resolution (Changi: matte black panels, white text, yellow highlights). Place wayfinding totem signs along the route to key NPCs and portals.
- **Real-life fidelity (xxRome, 2026-12-25).** Interiors must look as close as possible to their real-life venue. Research the real interior first (photographs): its architecture and ceiling, materials and colours, signature features and the real signage system — those become the map's anchors (e.g. Changi T3's Green Wall with its sandstone waterfall and the louvred butterfly-skylight ceiling; Haneda's Edo Ko-ji street; Incheon's dancheong frieze; Penang's Peranakan mural wall). Generic airport filler where the real venue has an identity feature is a defect.
- **Behaviour.** Type C maps are safe hubs by default (no mobs, boss or quota); other behaviour remains a separate layout decision, as above.
- **Generation.** Author each airport to its measured 9600 × 800 geometry. Changi T3 uses three 3200-pixel sections. Keep the shipped door alignment and positions.

The destination airports use the following two-panel construction within Type C.

- **Two-panel build.** Generate the hall as two 4800 × 800 panels (left half: entry/check-in + first shops; right half: remaining shops + windows + gate), the right panel generated with the left as its style reference. Composite side by side into the single 9600 × 800 panorama.
- **Designed seam (xxRome, 2026-12-25).** The join at x=4800 must be engineered to be invisible: both panels are generated with a **wide plain structural column or blank wall section (≥250px) at the join edge** — no signs, text, plants, murals or objects crossing or touching the join edge (any hanging sign ends ≥200px before it). Colour-match the panels to each other, then crossfade across the join inside the plain zone (the incoming panel rendered ~120–200px wider, fading out over the overlap). A hard cut through content (a sign, mural, plant or shopfront split by the join) is a defect and the panel gets regenerated, not blended over.
- **Floor alignment.** Measure each panel's floor line from the art — across the FULL panel width (shop interiors have decoy floor steps; the line is where prop bases sit width-wide); if the panels differ, shift one vertically so both floor lines coincide (crop/fill the ceiling or floor edge — never stretch a panel). Verify the seam at native resolution before the art ships: floor line, stripes/tiles and prop bases must run level across it, and no tone step or content cut may be visible at the join.
- **Content.** The extra run carries more of the venue: 5 storefronts with PenPen keepers is the norm, spread across both panels, plus the venue's signature showcase (e.g. Haneda's Edo street, Incheon's traditional-craft row, Penang's Peranakan food row).

**Airport panorama standard (xxRome, 2027-01-02 — locked from the approved TPE/PVG v4 backgrounds).** Every destination-airport panorama (9600 × 800) follows all five rules; the approved exemplars are `tpe-4000-airport-v4-spec.webp` (pack `intl-maps-tw/`) and `pvg-5000-airport-v4-spec.webp` (pack `intl-maps-cn/`).

1. **Three zones, one seamless panorama.** Left third = **check-in**: entrance glass doors at the far left, check-in counter row + self-service kiosks, departures board, immigration e-gates closing the third. Middle third = **retail**: the painted shopfront band (rule 4). Right third = **boarding**: full-height apron windows, gate seating rows, the painted gate doorway at the far right (gateX ≈ 9050). The zones flow into one another with no hard breaks — one ceiling and one floor line across all three. Zone seams sit at ≈ x3200 / x6400 on **plain pillars**, where the Divider Glassdoors go.
2. **Vertical proportions are locked — measure them on the final.** Ceiling/roof ≈ the top **27%** (ceiling edge at row ≈ 214 of 800; measured shipped values: Haneda 213, Changi T3 214, Incheon ≈ 195), wall/background band ≈ **58%**, floor line at row **676** (`floorTop` .845), floor ≈ **15%**. A roof that dominates the frame is a defect: TPE v3 (ceiling edge ≈ 430) and PVG v3 (≈ 530) were rejected by xxRome on exactly this. Fix proportions with a global vertical remap of the three bands — never per-column warping.
3. **Base the interior on the real airport.** Research the real departure hall from photographs first and feed the photos as generation references. Use the terminal the apron carriers in the art actually depart from, and carry its signature features as anchors: TPE = **Taoyuan Terminal 2** (dark steel space-truss roof, polka-dot balloon sculpture + suspended airplane, purple island-number gantries, teal counter fronts); PVG = **Pudong Terminal 1** (navy-blue vaulted ceiling with the forest of white pendant light masts, blue oval island letter signs, speckled granite floor with the reddish-brown band). Generic terminal design is a defect (TPE/PVG v2, rejected).
4. **Retail storefronts capture the country's style and essence.** Research the real in-country airport retail first (TPE: Ever Rich's Taoyuan T2 shops — Dadaocheng-inspired red-brick shophouse fronts, wooden window frames, tea/pastry gift displays; PVG: the ZENS tea store at Pudong T1 — bamboo-woven screens, Chinese tiled-eaves trim, carved dark wood, gold-on-dark signs). The five shops stay in the code-grid order — **Food / Duty Free / Drinks / Heritage / Souvenir** — with clean, correctly spelled signage; the shopkeepers stand on the code grid in front of the painted fronts.
5. **Verify by measurement and by eye.** Report the final's measured ceiling-edge and floor-line rows against rule 2, and view the full panorama plus one crop per zone before the art is called done.

### Type D — International hubs and dungeon rooms

Use one world-anchored WebP per map: 4000 × 1100 for hubs, 4000 × 1500 for dungeon rooms. For dungeon rooms, scenery ends at row 1274, the depth plane extends to 1450 and the final 50 pixels form the darker foreground. Measure both transitions in eight 500-pixel slices. Align with one global, piecewise vertical remap. Regenerate bent horizons. Never reshape columns independently.

Use the map’s actual setting and distinct landmarks. Keep the floor free of people and vehicles. Place translucent three-face platforms on scene details at one height, 124 world units above the back edge. Keep services and portals clear. All actors retain one size across the 176-unit plane. See [the v47 audit](v47-international.md) for the measurements.

## 2. Artwork and architectural accuracy

- Use the original approved Punggol Coast illustration (`docs/art-reference/punggol-coast-approved.png`) as the primary style reference, not as a source of buildings to copy into other maps.
- Produce a single detailed, semi-realistic painterly anime environment panorama per map. Use refined architectural materials, realistic shadows, detailed vegetation, subtle atmospheric depth and crisp fine detail. Avoid thick cartoon outlines and toy-like architecture.
- Research real-world reference photographs for all three designated landmarks before generating. Match recognizable silhouettes, façades, roofs, materials, colors and distinctive structural features. Do not substitute generic buildings with labels or invent major features. Artistic compression of geographical distances is allowed.
- Distribute landmarks across the full width in one coherent scene. Include readable, naturally integrated landmark signage.
- Use the requested local lighting and time of day; otherwise use appropriate natural daylight. Keep lighting consistent across each scene and any specified batch.

## 3. Composition and generation

- Explicitly specify final canvas dimensions, aspect ratio, lower landscape band and upper sky band in every generation brief. Type A: 4000 × 2250, 30:70. Type B: 4000 × 3000, 35:65. Type C: 4800 × 800, wall band : floor band ≈ 74:26, no sky band (ceiling closes the frame); destination airports are 9600 × 800 with the locked ceiling : wall : floor split ≈ 27:58:15 (ceiling edge ≈ row 214, floor line row 676 — see the Airport panorama standard in section 1). Type D: hub 4000 × 1100, dungeon room 4000 × 1500.
- Measure the vertical band from the image bottom to the tallest principal landmark; framing foliage is excluded. Target the tallest main attraction at approximately 1.5 platform spacings above the highest platform (do not distort architecture to hit the number exactly).
- World-anchored rendering (folded in from the former CCL background standard, retired in v56.09): the panorama is drawn with the same camera transform as terrain, platforms and actors — one pixel per world unit, no independent parallax, no runtime stretching, cropping or repeating of landmarks, and no vertical sliding with the player. Keep the street line at the lower edge; viewports taller than the artwork use an opaque sky-colour fallback rather than blank canvas. Use the resolved runtime map length, not a design length, and design distinct landmarks across the left, centre and right thirds of the full world extent. These are height bands, not percentages of individual sky-colored pixels. Keep the curb near the bottom and verify the actual landmark-to-platform relationship after alignment.
- Keep natural architectural proportions; achieve the target through wider/distant framing rather than vertical squeezing. Provide continuous sky/cloud detail and sufficient scenery above the highest platform for jumping and mobility.
- Use a side-scrolling street-level composition, continuous dry street or pedestrian path at the bottom, no foreground water below the walking line. Avoid aerial or extreme perspective.
- No repeating landmarks, tiled scenery, visible seams, baked-in platforms, characters, monsters, NPCs, game UI, damage numbers, captions, promotional text, borders, collages or release posters.
- Generate individually at the highest available native resolution and matching aspect ratio. Review each image before implementation; regenerate incorrect landmark combinations or materially incorrect proportions. Do not silently substitute temporary artwork or artificial sky extensions.
- Explicitly approved user-supplied artwork takes precedence over generation targets; disclose any required crop or ratio deviation.

## 4. Asset preparation and rendering

- Preserve original source artwork. Use proportional high-quality resampling to the exact target dimensions; no nonuniform stretching. Upscaling does not recover native detail. Mild sharpening only if visually beneficial.
- Panorama: lossy WebP quality 88, method 6. Thumbnail: WebP quality 85, method 6. Update map-specific loading art where used.
- Anchor the panorama to the world with the same camera transform as terrain. No independent horizontal or vertical parallax, texture sliding or old 0.75 design-length conversion. Preserve normal camera scrolling.
- Verify the entire panorama and street/upper-platform camera crops at left, center and right, including map edges, curb alignment, landmark likeness and heights, and jump/mobility headroom.

## 5. Implementation and regression safeguards

- Modify only explicitly requested maps. Preserve existing stable map IDs, route and campaign progression, enemy statistics and quotas, shop/portal/stamp reachability, loot and collectible slots, protected safe zones and save compatibility unless changes are authorized.
- For authorized geometry changes, use the exact-size framework and a compatible one-time position migration with backup where required. Never reset existing progression or access.
- Preserve performance optimizations, cache limits and the Windows BAT launcher. Include the launcher in complete and patch ZIPs. Do not deploy publicly unless requested.
- Verify platform geometry and reachability, asset dimensions and decoding, existing and new regression tests, manifest hashes, ZIP integrity and patch overlay where applicable. Verify expansion-dependent progression and Reborn requirements against the active map registry when adding maps.
- Report actual test results, visual deviations, provisional assets and untested behavior. Do not claim visual approval or live gameplay testing without evidence.

## 6. Reusable per-map generation brief

Fill in for each future map; do not generate multiple maps in a single image.

- Map name and stable ID:
- Selected template (A, B or C):
- Runtime dimensions and platform elevations:
- Final background dimensions and aspect ratio:
- Landmark-to-sky ratio and pixel bands:
- Three designated landmarks and reference photograph sources:
- District characteristics and environmental details:
- Lighting/time of day:
- Layout behavior (hunting, town, interchange or safe zone):
- Map-specific exceptions explicitly approved by user:

Apply sections 1–5 to generation, review, conversion and implementation. Keep map-specific records in separate campaign specifications or development handovers, not in this master generation document.
