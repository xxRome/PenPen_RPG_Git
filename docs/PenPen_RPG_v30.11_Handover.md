# PenPen RPG v30.11 — CCL Sector 1 regenerated artwork

Baseline: **v30.10.1**

## Summary
v30.11 regenerates the following CCL Sector 1 map backgrounds one by one, using the approved HarbourFront CCL artwork from v30.10.1 as the vertical-ratio anchor:

- Keppel — new generation
- Telok Blangah — new generation
- Labrador Park — new generation
- Pasir Panjang — new generation
- HarbourFront CCL — retained from v30.10.1 as approved anchor

## Composition rule used
The HarbourFront CCL background in v30.10.1 was treated as the accepted standard:
- preserve a large sky band
- keep the landmark / building band relatively low in the frame
- keep major landmark heights only slightly above the intended highest-platform target, rather than towering over the scene

For regeneration, the prompts explicitly specified:
- exact final background dimensions
- landscape-to-sky ratio guidance
- HarbourFront-like vertical balance
- dry, continuous foreground ground plane where appropriate
- real-world landmark set per station

## Runtime asset status
| Map | Runtime map size | Panorama | Thumbnail | Status |
|---|---:|---:|---:|---|
| HarbourFront CCL | 4000 × 624 | 4000 × 2400 | 430 × 235 | retained from v30.10.1 |
| Keppel | 4000 × 468 | 4000 × 1800 | 430 × 235 | replaced |
| Telok Blangah | 4000 × 624 | 4000 × 2400 | 430 × 235 | replaced |
| Labrador Park | 4000 × 468 | 4000 × 1800 | 430 × 235 | replaced |
| Pasir Panjang | 4000 × 468 | 4000 × 1800 | 430 × 235 | replaced |

## Landmark set used
- **Keppel:** Keppel Distripark, Singapore Art Museum at Tanjong Pagar Distripark, Church of St Teresa, distant port cranes and containers.
- **Telok Blangah:** Henderson Waves, Alkaff Mansion, Telok Blangah Hill Park greenery and paths.
- **Labrador Park:** Dragon's Teeth Gate, Berlayer Creek boardwalk / mangroves, Fort Labrador.
- **Pasir Panjang:** Pasir Panjang Food Centre, Reflections at Bukit Chandu, Pasir Panjang Wholesale Centre, supporting port infrastructure.

## Files changed
- `dist/assets/maps/panoramas/keppel-panorama.webp`
- `dist/assets/maps/panoramas/telok-panorama.webp`
- `dist/assets/maps/panoramas/labrador-panorama.webp`
- `dist/assets/maps/panoramas/pasir-panorama.webp`
- `dist/assets/maps/thumbnails/keppel.webp`
- `dist/assets/maps/thumbnails/telok.webp`
- `dist/assets/maps/thumbnails/labrador.webp`
- `dist/assets/maps/thumbnails/pasir.webp`
- documentation files for v30.11

## Compatibility
- Stable map IDs preserved
- Geometry / platforms unchanged from v30.10.1
- Save compatibility preserved
- Windows BAT launcher preserved
- All non-Sector-1 content preserved
