# PenPen RPG v30.12.1 — Sector 4 supplied artwork update

Baseline: v30.12.0-preview.1 (see previous handover for full campaign and design details).


## v30.12.1 — Sector 4 user-supplied artwork update

The five files explicitly supplied by the user supersede the provisional illustrations from v30.12.0-preview.1. No regeneration or architectural edits. The original Sector 4 geometry, landmarks specification and combat tuning remain unchanged. Mountbatten remains provisional and byte-identical. Sector 5 remains reserved.

| Map | Background dimensions | Runtime map dimensions | Source | Prior target landmark:sky |
|---|---:|---:|---|---|
| Stadium | 4000 × 2400 | 4000 × 624 | Stadium MapBackground(1).webp | 30:70 |
| Nicoll Highway | 4000 × 2400 | 4000 × 624 | NicollHighway MapBackground(1).webp | 30:70 |
| Promenade | 4000 × 2400 | 4000 × 656 | Promenade MapBackground(1).webp | 35:65 |
| Esplanade | 4000 × 1800 | 4000 × 468 | Esplanade MapBackground.webp | 35:65 |
| Bras Basah | 3200 × 1800 | 3200 × 468 | BrasBasah MapBackground(1).webp | 35:65 |

User-supplied composition takes precedence over forcing exact ratios. All images scaled uniformly with bottom-aligned fit; Esplanade requires removal of 188.6 original pixels (~20% of source height) from the top sky to fit Type A. All horizontal landmark content retained. Its water foreground is intentionally preserved as supplied. No sky extensions. Previously compressed sources are archived unchanged separately, and Q88 conversion does not recover extra detail. Panoramas WebP Q88 method 6; thumbnails Q85 method 6. Exact ratio compliance and real-world architectural accuracy are not independently certified. See `ART_METADATA_v30.12.1.json` and `PenPen_RPG_v30.12.1_Handover.md`.

Only ten runtime assets changed. No changes to code, platform geometry, progression, enemy sprites, save schema, or Windows launcher. No new migration. Native Windows and live browser gameplay not tested. Install by extracting patch over v30.12 preview after closing game and server and backing up saves. Complete game includes all previous changes.
