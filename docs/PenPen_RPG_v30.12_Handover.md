# PenPen RPG v30.12 — Sector 4 playable preview

Baseline: v30.11.2. Release: 30.12.0-preview.1. Six new playable CCL maps, all existing map geometry, combat, assets and save logic preserved. Paya Lebar gains only its right exit to Mountbatten. Sector 5 remains reserved.

## Source and decisions
The original `PenPen_RPG_v30.7.1_Continuation_Handover(1).md`, section 7, and in-game v30.0 handover reserve the six stable IDs, entry levels, landmark lists and enemy/boss names. They explicitly do not assign final map templates, population, HP or EXP. The following new selections are provisional developer decisions for this authorized expansion, using the existing A/B/C sizes and prior progression curve. Promenade is a town-style combat/interchange district with four shops and elevated patrols. No new DTL transfers. 35:65 (landmarks:sky) and stylized 5pm sunset lighting override earlier height guidance.

| Map | ID | Entry Lv | Type | Runtime length × highest platform | Background size | Planned landmarks |
|---|---:|---:|:---:|---:|---:|---|
| Mountbatten | 40 | 84 | B | 3,200 × 468 | 3,200 × 1,800 | Old Airport Road Food Centre; Goodman Arts Centre; Kallang Estate |
| Stadium | 17 | 86 | C | 4,000 × 624 | 4,000 × 2,400 | National Stadium; Indoor Stadium; Kallang Wave Mall |
| Nicoll Highway | 41 | 88 | C | 4,000 × 624 | 4,000 × 2,400 | Golden Mile Complex; The Concourse; Nicoll Highway Bridge |
| Promenade | 16 | 90 | C | 4,000 × 656 | 4,000 × 2,400 | Suntec City; Fountain of Wealth; Singapore Flyer |
| Esplanade | 15 | 92 | A | 4,000 × 468 | 4,000 × 1,800 | Esplanade Theatres; Jubilee Bridge; Merlion Park |
| Bras Basah | 14 | 94 | B | 3,200 × 468 | 3,200 × 1,800 | National Museum; CHIJMES; SMU |

## Combat and progression

| Map | Mobs | Quota | Mob HP | Elite HP | Boss HP | Mob XP | Boss XP | First-clear XP |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mountbatten | 86 | 24 | 400,000 | 960,000 | 3,850,000 | 186 | 744 | 202 |
| Stadium | 88 | 24 | 440,000 | 1,056,000 | 4,200,000 | 190 | 760 | 210 |
| Nicoll Highway | 90 | 24 | 480,000 | 1,152,000 | 4,600,000 | 194 | 776 | 218 |
| Promenade | 92 | 24 | 525,000 | 1,260,000 | 5,000,000 | 198 | 792 | 226 |
| Esplanade | 94 | 24 | 575,000 | 1,380,000 | 5,500,000 | 202 | 808 | 234 |
| Bras Basah | 96 | 24 | 625,000 | 1,500,000 | 6,000,000 | 206 | 824 | 242 |

All regular mob names and bosses follow the handover. The 18 sprite files are reused existing illustrations copied under unique keys, not newly designed enemy art. See `SECTOR4_DESIGN_v30.12.json` for provenance. The 24-defeat quota, four-mob-equivalent boss EXP and first-clear EXP fill two levels exactly; total Sector 4 minimum 144 ordinary defeats and six bosses. All 37 active areas must be visited and all 23 CCL bosses first-cleared at Lv96 for Reborn. Existing Lv84 Paya Lebar clears can continue directly, no resets. Legacy pre-v30 records for reused IDs remain archived, never grant access. Registry updated; local server, save schema and launcher unchanged. Back up savefile before updating; older builds do not accept newly activated map IDs.

## Artwork — provisional, not approved
Six newly generated standalone scenes were selected after rejecting incorrect collages. Images use warm late-afternoon/sunset light and dry foregrounds, but the generator did not reliably reproduce the landmarks or requested 35:65 ratio. These scenes are placeholders for visual refinement, not verified faithful architecture. Proportional full-width resampling and curb cropping with blended sky extensions preserve landscape geometry, but visible joins and floating branch edges remain. Landmark band estimates are approximate, based on the manually marked source curb and highest principal structure; foliage excluded. Target 35% of canvas. Native generated sizes are recorded in `ART_METADATA_v30.12.json`; upscaling does not recover detail. All panoramas WebP Q88 method 6 and thumbnails Q85 method 6. Original sources available separately. No unrequested background changed.

| Map | Estimated landmark band | Estimated height / target | Sky extension px | Visual issues |
|---|---:|---:|---:|---|
| Mountbatten | 41.6% | 748 / 630 | 104 | Three named landmarks present; Goodman and housing are approximate. |
| Stadium | 42.4% | 1018 / 840 | 734 | National Stadium and an approximate Indoor Stadium; Kallang Wave Mall is not recognisable. |
| Nicoll Highway | 37.2% | 894 / 840 | 1117 | Flyover/bridge and waterfront present; Golden Mile Complex and The Concourse missing. |
| Promenade | 42.6% | 1022 / 840 | 1183 | Singapore Flyer present; Suntec City and Fountain of Wealth missing; Esplanade and MBS substituted. |
| Esplanade | 40.8% | 734 / 630 | 121 | Twin theatre domes present; Jubilee Bridge approximate; Merlion Park missing. |
| Bras Basah | 41.5% | 747 / 630 | 789 | Museum dome and chapel spire present; SMU not recognisable. |

Reference searches included the following architectural sources: NEA hawker-centre heritage, Singapore Sports Hub/The Kallang venue pages, SG101/NLB Golden Mile Complex heritage, Suntec Fountain of Wealth, Esplanade architecture, and exterior photos of National Museum and CHIJMES. Searches did not independently verify every landmark against the generated art. No claim of exact real-world geography; 5pm lighting is stylized rather than an astronomical simulation.

## Testing
121/121 JavaScript, 24/24 Python, all 322 WebP decode, all JavaScript syntax checks pass. New tests compare all 31 previous map layouts and zones (only Paya exit added), all existing runtime bytes except four authorized files, exact new IDs and asset set, all six layouts and shop protection, Lv84 gate, legacy archival and new save IDs. Historical scope tests were adjusted to account for newly authorized expansion and Reborn Lv96; immediate-baseline test enforces exact scope. Native Windows and live browser gameplay were not performed. No personal save data included.
