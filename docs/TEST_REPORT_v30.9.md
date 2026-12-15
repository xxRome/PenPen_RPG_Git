# PenPen RPG v30.9.0-preview.1 — CCL Sector 2

Baseline verified: all 476 entries of v30.8 manifest matched before editing. This preview implements all five Sector 2 exact-size conversions and installs six provisional new-style backgrounds. It is not a finished visual revamp. The patch is cumulative over v30.7.1 or v30.8 (including the Sector 1 preview). Use the complete archive for a clean installation. Preserve a copy of the previous game and `savefile/` first; stop local server before extracting. No user saves included.

| Map | ID | Runtime length × upper platform | Art dimensions | Target/estimated landmark height |
|---|---:|---|---|---|
| Haw Par Villa | 28 | 4000 × 468 | 4000 × 1800 | 702 / 894 |
| Kent Ridge | 27 | 4000 × 624 | 4000 × 2400 | 858 / 578 |
| one-north | 26 | 4000 × 624 | 4000 × 2400 | 858 / 770 |
| Buona Vista | 25 | 4000 × 656 | 4000 × 2400 | 902 / 841 |
| Holland Village | 24 | 3200 × 468 | 3200 × 1800 | 702 / 479 |
| Botanic Gardens | 23 | 4000 × 492 | 4000 × 1800 | 738 / 552 |

All heights are rough visual estimates of principal buildings from the cropped curb, not exact measurements. Kent Ridge's distant radar tower and trees are not included in the principal building estimate. Source images all 1870 × 841; none generated natively at runtime dimensions. All prepared proportionally at full width; foreground road below approximate curb cropped; sky extended and crossfaded by 61–723px (source-derived sky, visible transitions/duplicated clouds possible). No horizontal landmark crop or non-uniform stretching; WebP Q88 method 6, thumbnails Q85 430×235. Original sources and reproducible preparation script are in a separate archive. No gameplay platforms, UI or multi-panel boards included in runtime assets.

Visual review: Haw Par Villa depicts the arch, cave and statues, but entrance is too large and inscriptions/guardian likeness approximate. Kent Ridge lacks recognisable NUH and NUS signs/structures. one-north's twin towers and skybridge are approximations, not accurate Fusionopolis/Biopolis/Mediapolis. Buona Vista lacks the actual Star Vista angular façade, MOE and recognisable EW21/CC22 entrance. Holland Village lacks the specified market and windmill motif. Botanic Gardens has orchids and gazebo-like structures but Swan Lake absent. All six art assets are provisional. Reference images were returned for the NUH entrance, Haw Par Villa cave, Fusionopolis, Biopolis, Mediapolis, Star Vista, MOE, Buona Vista station, Lorong Mambong, Holland Village market and garden gazebo; coverage was not complete for all 18 landmarks. Further targeted generation needed to satisfy full architectural brief. Do not treat installation as approval.

Reference leads: SG101 Haw Par Villa (https://www.sg101.gov.sg/resources/archives/haw-par-villa/), NUS virtual tour (https://nus.edu.sg/oam/nus-experience/virtual-tour), one-north NParks (https://www.nparks.gov.sg/visit/parks/park-detail/one-north-park/), Star Vista photos (https://commons.wikimedia.org/wiki/Category:The_Star_Vista), MOE building (https://commons.wikimedia.org/wiki/Category:MOE_Building), Buona Vista exits (https://journey.smrt.com.sg/journey/station_info/buona-vista/exits/), Holland Village market (https://commons.wikimedia.org/wiki/Category:Holland_Village_Market_and_Food_Centre), Botanic Gardens heritage landscapes (https://sbg.nparks.gov.sg/attractions/heritage-trees-and-landscapes/). Visual output is generated art, not a photo reproduction.

## Implementation

`world/network.js`: five new exact-size entries, keep original design lengths and coin/elite slot counts. `world/journey.js`: new independent `cclRevampBatch2Version:1` marker; rescale affected current x once, clamp, resume at y=0. one-north remains old pilot, no new geometry/migration. `local_server.py`: permanent first-migration backup `savefile/penpen-save.pre-v30.9.json`; previous backup rules retained. Stable IDs, routes, level gates, enemy IDs and balancing, loot counts, shops, schema and protocol unchanged. Earlier maps byte-identical in assets and identical layout snapshots. All four shops retained on Buona Vista and Botanic Gardens. No new cache settings or launcher changes.

## Verification

107/107 JS tests, 22/22 Python tests, 45 runtime JS syntax checks, all 292 WebP assets decoded. Exact dimensions and world anchoring tested, one-time save migration tested with and without earlier markers, permanent backup tested, unaffected map geometry hash compared to v30.8, all runtime paths except 12 art files and 3 scoped code files unchanged. Historical asset-scope allowlists updated only for this batch. Camera previews are static illustrations with actual platform position guides; black margins below the background represent area not painted by the panorama (game draws terrain). Native Windows and live browser gameplay were not tested. No deployment or sectors 3–5 implementation.

Overall: 24/30 template geometries and 24/30 new-style artwork installed, of which six Sector 2 are provisional. CCL geometry 11/17, artwork installed 11/17. Sector 3 remaining six geometry conversions and six backgrounds, in addition to any requested art corrections. Continue only after explicit user scope.
