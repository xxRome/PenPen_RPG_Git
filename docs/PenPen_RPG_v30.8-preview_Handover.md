# PenPen RPG v30.8.0-preview.1 — incomplete CCL Sector 1 revamp

Authoritative parent: v30.7.1 complete archive, SHA-256 `9e7a6f2f7334b3ca9066f73beaa56252841090cefb57c08aa9c974b2f6cc7a54`. All 460 manifest entries and ZIP CRC were checked. Baseline 96 JS and 20 Python tests passed. This is a preview, not a completed v30.8 release.

## Installed scope

| Map | ID | Target world geometry | Art dimensions | Status |
|---|---:|---:|---:|---|
| HarbourFront CCL | 33 | 4000 × 624 | 4000 × 2400 | Type C, provisional new blue-hour artwork |
| Keppel | 34 | 4000 × 468 | 4000 × 1800 | Type A, temporary resized legacy art |
| Telok Blangah | 35 | 4000 × 624 | 4000 × 2400 | Type C, provisional new forest artwork |
| Labrador Park | 29 | 4000 × 468 | 4000 × 1800 | Existing Type A and legacy art entirely unchanged |
| Pasir Panjang | 36 | 4000 × 468 | 4000 × 1800 | Type A, temporary resized legacy art |

All four conversions use exact-size `mapSizes` opt-in, preserve legacy circle.js design lengths, existing platform percentage patterns, all populations/elite and collectible slot counts, two chests per map, exits, campaign order, quotas, boss/enemy stats and progression. HarbourFront and Telok add the centered fourth tier via existing district logic. All other maps' stage/layout hashes match v30.7.1, including Labrador Park. All NEL art, approved reference, stable IDs, cache, launcher and unrelated source are unchanged.

## Artwork and unresolved issues

Generated individual HarbourFront and Telok PNGs are archived separately. The image generation process repeatedly returned multi-panel boards, painted gameplay platforms, inaccurate architecture and no usable standalone Pasir Panjang scene. Those outputs are not installed. HarbourFront and Telok are provisional: estimated principal landmark heights from image bottom ~1263 and ~1855 units, respectively, rather than the 858 target. Their bottom road margins and Telok's tall hillside mean landmark visibility at ordinary camera height needs improvement. Telok also contains an illustrative MRT entrance and viaduct not among the required landmarks. Alkaff Mansion is an approximation. HarbourFront uses the earlier HarbourFront Centre rather than the redevelopment. Both new sources are upscaled proportionally, not generated natively at 4000 × 2400. See ART_METADATA_v30.8-preview.json. Neither has user approval.

Keppel/Pasir Panjang use their existing WebP art as temporary source because original standalone high-resolution PNGs were unavailable. They were proportionally resized/cropped once to the exact target width/height and re-encoded at Q88 method 6, not represented as new art. Their old artificial skyline extension remains. Labrador's existing artwork inaccurately depicts Dragon's Teeth Gate as an actual gate; it remains unchanged until a valid replacement is generated. No cropping of rejected composite boards was done. Next art pass should generate Keppel, Labrador Park and Pasir Panjang individually and refine the two provisional scenes; use the existing preview geometry, no additional migration for an art-only follow-up. Do not move to Sector 2 without user instruction.

Reference photographs inspected in search results (visual references, not copied into the game): VivoCity curved white façade (Flamingo Travels and Wikimedia Commons); earlier HarbourFront Centre banded white façade, rounded glass atrium and teal night signage (Mapletree and PRTimes); cable cars and tower (Go Digit); Keppel Distripark blue cross-braced warehouse (Straits Times); SAM at Tanjong Pagar Distripark beige multi-storey warehouse/murals and black SAM entrance (ArtAsiaPacific and Singapore Art Museum); St Teresa twin white spires and rose window (Getty); Henderson Waves undulating timber ribs (Pinterest reference); Alkaff Mansion white walls, arches, dark window frames and red roof (Trip.com); Telok Blangah Hill Park forest walk (CNA); Dragon's Teeth Gate reddish rock replica (NParks); Berlayer Creek mangrove boardwalk (BYKidO); Fort Labrador weathered concrete ruins (Little Day Out); Pasir Panjang Food Centre blue/red canopy and orange sign (DanielFoodDiary); Reflections at Bukit Chandu white bungalow with red tiled roof (Roots/Visit Singapore); Pasir Panjang Wholesale Centre entrance lettering, wide steel canopy and warehouse access (Cher Hua). Reference likeness is illustrative, not architectural survey accuracy.

## Save migration

New `cclRevampBatch1Version:1` marker and `cclRevampBatch:1` stage classification distinguish the four conversions from earlier pilots and NEL batches. Unmarked saves on affected maps rescale x once by target/previous length, clamp to safe limits, and resume at street y=0. Other maps do not move because of this migration. New/reborn games carry the marker. First migrated local disk write creates permanent `savefile/penpen-save.pre-v30.8.json`. Save schema and envelope remain unchanged. For rollback restore the old backup before loading v30.7.1; don't downgrade migrated saves in place. Existing warning about faulty v30.7 remains.

## Validation and delivery

101 JS and 21 Python tests passed; all 45 dist JS modules syntax checked; all 292 WebP assets decoded. Historical scope tests extended only for actual later changed paths; new immediate-parent strict comparison confirms exact changed runtime scope. Static renderer tests verify camera transforms, dimensions and headroom, platform overlap, patrol and collectible bounds, preserved counts and migration. Static panorama/camera crops visually reviewed, not live screenshots. Native browser or Windows gameplay was not tested. The preview includes the unchanged BAT launcher; no personal savefiles are shipped. The existing v30.7.1 archive remains the recommended stable release until the art pass is completed.
