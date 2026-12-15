# v30.10.0 verification report

Baseline: v30.9.0-preview.1 complete archive, SHA-256 `af5705d093d4f9fd034c93c2af936dac3988f8d189e53caef3cc3bc44f9a4ac4`. All 485 baseline manifest hashes matched; ZIP CRC passed.

- `npm test`: 112 passed, zero failed (Node 22.16.0).
- `python -B -m unittest discover -s tests -p 'test_*.py'`: 23 passed (Python 3.13.5).
- `node --check`: 45 runtime JS modules passed.
- Pillow: 292 runtime WebP assets decoded; all six new panoramas and thumbnails have exact dimensions.
- New strict scope test against v30.9: 25 unaffected map data/layout hashes identical; only 12 authorized runtime artwork assets, network and journey JS, and local server code changed. Launcher and other runtime files unchanged.
- Six geometry conversions preserve all existing map fields except intended geometry-derived fields; population, elite slot IDs, coin/chest/stamp counts, shop types, exit destinations, supported platforms, patrol bounds and coin uniqueness checked.
- Migration tests check new/old saves, earlier missing markers, no double scaling, and no position change on unrelated maps. Python tests check permanent backup behavior.
- Renderer tests exercise full-height world-anchored placement at three viewport sizes, three horizontal positions, and street/upper-tier camera levels.
- Historical scope allowances expanded only for explicitly authorized Sector 3 changes; all old tests retained. The new immediate-baseline scope test independently protects all other maps and assets.
- No native Windows launch, live browser gameplay, measured FPS or manual jump playtest performed. Geometry reachability checks are static, not a gameplay guarantee.

| Map | World length × top tier | Native source | Runtime artwork | Estimated / target landmark height |
|---|---|---|---|---|
| Bishan | 4000 × 492 | 1870 × 841 | 4000 × 1800 | 684 / 738 |
| Lorong Chuan | 3200 × 468 | 1672 × 941 | 3200 × 1800 | 720 / 702 |
| Serangoon CCL | 4000 × 656 | 1619 × 971 | 4000 × 2400 | 964 / 902 |
| Tai Seng | 4000 × 624 | 1619 × 971 | 4000 × 2400 | 793 / 858 |
| MacPherson | 3200 × 492 | 1672 × 941 | 3200 × 1800 | 746 / 738 |
| Paya Lebar | 4000 × 656 | 1619 × 971 | 4000 × 2400 | 941 / 902 |

Artwork is reused, not generated in this release. Source dimensions differ from runtime dimensions. Curb alignment uses visual estimates, proportional full-width resizing and 108–154 px blended upper sky extensions. Minor sky transitions may remain; architectural likeness is illustrative and has not been newly checked against exterior reference photographs. Landmark heights are approximate and not all exactly on target; Serangoon HDB skyline can extend above the principal NEX roof. No baked gameplay platforms observed in the six sources.
