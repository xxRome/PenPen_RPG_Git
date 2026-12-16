# PenPen RPG — Master Map Generation Specification

**Effective:** 16 December 2026. Applies to future maps only. Supersedes the legacy A/B/C/D generation templates and earlier composition formulas. Existing maps, approved artwork and gameplay remain unchanged unless explicitly selected for modification. Use the latest verified game source as the implementation baseline.

## 1. Standard map templates

| Specification | Type A — Standard | Type B — Elevated |
|---|---:|---:|
| Background aspect ratio | 16:9 | 4:3 |
| Background dimensions (px) | 4000 × 2250 | 4000 × 3000 |
| Runtime map size (world units) | 4000 × 624 | 4000 × 936 |
| Elevated platform tiers | 4 | 6 |
| Vertical platform spacing | 156 | 156 |
| Platform elevations above street | 156, 312, 468, 624 | 156, 312, 468, 624, 780, 936 |
| Landmark/landscape : sky ratio | 30:70 | 35:65 |
| Lower landscape band (px) | 675 | 1050 |
| Upper sky band (px) | 1575 | 1950 |
| Landmark band above highest platform (nominal) | 51 (8.2%) | 114 (12.2%) |
| Major landmarks | 3 | 3 |

Runtime height means highest platform elevation above street, not the maximum jump height or the background height. Ground level is additional to the elevated tiers. The background spans the entire 4000-unit runtime width at one image pixel per world unit. The nominal height allowances assume bottom alignment; verify actual curb alignment and landmark heights in world coordinates.

Type A suits standard streets, residential, heritage, industrial and park districts. Type B suits tall urban districts, large complexes, elevated terrain and advanced hunting maps. Use the selected template consistently; do not introduce alternate spacing or dimensions without approval. Town, interchange and hunting behavior is a separate layout decision; verify reachability and preserve protected services.

## 2. Artwork and architectural accuracy

- Use the original approved Punggol Coast illustration (`docs/art-reference/punggol-coast-approved.png`) as the primary style reference, not as a source of buildings to copy into other maps.
- Produce a single detailed, semi-realistic painterly anime environment panorama per map. Use refined architectural materials, realistic shadows, detailed vegetation, subtle atmospheric depth and crisp fine detail. Avoid thick cartoon outlines and toy-like architecture.
- Research real-world reference photographs for all three designated landmarks before generating. Match recognizable silhouettes, façades, roofs, materials, colors and distinctive structural features. Do not substitute generic buildings with labels or invent major features. Artistic compression of geographical distances is allowed.
- Distribute landmarks across the full width in one coherent scene. Include readable, naturally integrated landmark signage.
- Use the requested local lighting and time of day; otherwise use appropriate natural daylight. Keep lighting consistent across each scene and any specified batch.

## 3. Composition and generation

- Explicitly specify final canvas dimensions, aspect ratio, lower landscape band and upper sky band in every generation brief. Type A: 4000 × 2250, 30:70. Type B: 4000 × 3000, 35:65.
- Measure the vertical band from the image bottom to the tallest principal landmark; framing foliage is excluded. These are height bands, not percentages of individual sky-colored pixels. Keep the curb near the bottom and verify the actual landmark-to-platform relationship after alignment.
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
- Selected template (A or B):
- Runtime dimensions and platform elevations:
- Final background dimensions and aspect ratio:
- Landmark-to-sky ratio and pixel bands:
- Three designated landmarks and reference photograph sources:
- District characteristics and environmental details:
- Lighting/time of day:
- Layout behavior (hunting, town, interchange or safe zone):
- Map-specific exceptions explicitly approved by user:

Apply sections 1–5 to generation, review, conversion and implementation. Keep map-specific records in separate campaign specifications or development handovers, not in this master generation document.
