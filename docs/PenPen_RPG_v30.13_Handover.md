# PenPen RPG v30.13.0-preview.1 — Sector 5 implementation

## v30.13.0-preview.1 — Sector 5 activation

**Baseline:** v30.12.1, verified against its 569-file manifest. Sector 5 activation authorized by the user. The six map IDs, entry levels, landmarks and enemy names follow the original v30.0 handover; the map types and dimensions follow the subsequently approved v30.13 plan. All older maps and artwork are retained except Bras Basah's new outbound portal to Dhoby Ghaut CCL. Previous references to a reserved Sector 5 above are historical and superseded by this section.

| Map | ID | Entry → exit level | Type | World width × highest platform | Panorama | Landmarks | Lighting |
|---|---:|---:|:---:|---:|---:|---|---|
| Dhoby Ghaut CCL | 42 | 96 → 98 | C | 4000 × 656 | 4000 × 2400 | Plaza Singapura; The Cathay; Istana Park | 7pm late sunset / early blue hour |
| City Hall | 43 | 98 → 100 | A | 4000 × 492 | 4000 × 1800 | National Gallery; St Andrew’s Cathedral; Raffles City | 7pm late sunset / early blue hour |
| Raffles Place | 44 | 100 → 102 | C | 4000 × 656 | 4000 × 2400 | UOB Plaza; One Raffles Place; Fullerton Hotel | 7pm late sunset / early blue hour |
| Marina Bay | 31 | 102 → 104 | C | 4000 × 656 | 4000 × 2400 | Marina One; Singapore Conference Hall; Marina Bay waterfront | 7pm late sunset / early blue hour |
| Bayfront | 32 | 104 → 106 | C | 4000 × 656 | 4000 × 2400 | Marina Bay Sands; ArtScience Museum; Supertree Grove | 7pm late sunset / early blue hour |
| Downtown | 45 | 106 → 108 | C | 4000 × 624 | 4000 × 2400 | Marina Bay Financial Centre; Asia Square; One Raffles Quay | 7pm late sunset / early blue hour |

Type A uses three 164-unit tiers for City Hall; Type C uses four 164-unit tiers in the five town-style maps other than Downtown (four 156-unit tiers). Dhoby Ghaut CCL is independent of the safe NEL Dhoby Ghaut. Town-style maps retain the established protected street shops and elevated patrols. Downtown is a hunting map. Each map uses three landmark entries, two regular species, one boss and 24 distinct local defeats before its first boss summon. Combat stats are new provisional tuning choices extending Sector 4's approximate 9% HP step.

| Map | Regular mobs | Boss | Population | Regular HP | Elite HP | Boss HP |
|---|---|---|---:|---:|---:|---:|
| Dhoby Ghaut CCL | Shopping Bag Mimic, Cinema Reel Sprite | Plaza Phantom | 98 | 685,000 | 1,644,000 | 6,550,000 |
| City Hall | Heritage Statue Golem, Gallery Frame Mimic | Civic Guardian | 100 | 750,000 | 1,800,000 | 7,150,000 |
| Raffles Place | Briefcase Mimic, Gold Coin Sprite | Bull Market Sovereign | 102 | 820,000 | 1,968,000 | 7,800,000 |
| Marina Bay | Waterfront Spirit, Luxury Yacht Mimic | Marina Leviathan | 104 | 900,000 | 2,160,000 | 8,550,000 |
| Bayfront | Supertree Spirit, Crystal Lotus Sprite | Skyline Empress | 106 | 985,000 | 2,364,000 | 9,350,000 |
| Downtown | Financial Terminal Bot, Stock Chart Sprite | Market Overlord | 108 | 1,080,000 | 2,592,000 | 10,200,000 |

### Artwork rules and deviations

Target composition remains 35:65 landscape/sky: 630/1170 px for City Hall; 840/1560 px for all Type C maps. Use 7pm late-sunset/early blue-hour lighting, actual architectural references, integrated signage, uninterrupted dry street, no gameplay ledges or UI, full-world anchored panorama. WebP Q88 method 6; thumbnails Q85 method 6. Artwork is **provisional**, not visually approved. Five full standalone generations are installed without nonuniform architectural scaling. Downtown uses an explicitly temporary generated panel-derived composition because repeated standalone attempts produced release posters. All six panoramas have correct file dimensions, but none meets the target landmark proportions. Estimated bands are approximate roof-to-image-bottom measurements and include the foreground path; foliage and perspective make these estimates approximate.

| Map | Estimated occupied lower band | Target | Visual limitation |
|---|---:|---:|---|
| Dhoby Ghaut CCL | 46.4% | 35% | Mall and cinema recognizable; Istana Park arch is approximate rather than its exact Festival Arch. |
| City Hall | 68.6% | 35% | Gallery, church and cylindrical Raffles City tower recognizable; no readable landmark signs; buildings too large. |
| Raffles Place | 65.0% | 35% | UOB and Fullerton identified; One Raffles Place is an approximate silhouette, oversized skyline. |
| Marina Bay | 64.7% | 35% | Marina One is illustrative rather than exact; hall and waterfront present; MBS appears in distance. |
| Bayfront | 58.8% | 35% | Three major silhouettes present; oversized hotel and incomplete landmark signage. |
| Downtown | 55.9% | 35% | No usable standalone generated; low-resolution environmental panel cropped from generated poster, title/UI excluded; upper sky and dry foreground borrowed from Raffles Place. Visible joins and approximate buildings. |

Architecture references searched before generation: CapitaLand Plaza Singapura (https://www.capitaland.com/sg/en/lease/mall-listing/plaza-singapura.html), NParks Istana Park (https://www.nparks.gov.sg/visit/parks/park-detail/istana-park), National Gallery exterior (https://traveltriangle.com/blog/national-gallery-singapore/), UOB Plaza (https://www.uob.com.sg/gallery/reachingforthesky.html), Marina One architect (https://a61.com.sg/projects/marina-one), MBFC gallery (https://www.mbfc.com.sg/gallery/), and additional Bayfront, City Hall and skyline reference image searches. These served as visual guidance, not proof of architectural accuracy. The generated images are illustrative composites rather than a single physically exact viewpoint. Original source PNGs and the reproducible conversion script are archived separately; Pillow and NumPy are used for artwork preparation only, not required at runtime. Distinct reused provisional sprites are assigned unique asset keys; no dedicated sprite generation in this release.

### Campaign, saves and Reborn

43 active maps: 14 NEL and 29 CCL campaign maps. Bras Basah → Dhoby Ghaut CCL → City Hall → Raffles Place → Marina Bay → Bayfront → Downtown; campaign completion level 108 (not a maximum character level). Reborn requires all 43 visits, all 29 CCL boss first clears and level ≥108, in the same round. Existing Reborn logic is dynamic over active map IDs and CCL boss flags, so expansion automatically updates the predicate and pause counter; the field guide was corrected to explicitly state the new requirements. New rounds keep the existing level, family builds, gear and currencies while resetting route progress. No new save migration or scaling is required. Legacy IDs 31/32 remain archived for pre-v30 saves and do not grant new campaign travel. Retired IDs 18/22/30 remain inactive. Existing save files at Bras Basah can continue to Sector 5 after the existing boss and level gates. Native Windows, live browser gameplay and timed difficulty balancing were not tested.

## Verification
127 JavaScript tests, 25 Python tests, 45 JS syntax checks and 352 WebP decodes passed. New strict baseline scope test preserves all 37 previous map layouts and all prior runtime bytes except the three authorized campaign registry, guide and data files. The three runtime changes add 30 artwork/sprite assets. Historical assertions updated only for authorized expansion.

Install the complete game in a new folder or extract patch over v30.12.1 after closing game/server and backing up `savefile/`. Windows BAT launcher is unchanged.
