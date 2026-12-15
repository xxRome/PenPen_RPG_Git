# v30.0 verification report

- Baseline v29.1 ZIP CRC validation passed before extraction.
- Final JavaScript suite: 63/63 passed (57 prior tests, six new campaign-specific tests). Prior tests tied to retired CCL route, map counts/IDs and old artwork manifests were updated for the explicit change; NEL route, save/quit, inventory/enhancement, skill previews, cache and render coverage retained. Existing app VM harness now injects activeSector.
- Python unittest: 14/14 passed (12 existing, two new stage-registry/migration tests). Includes real loopback HTTP tests, stage validation and permanent backup of pre-v30 saves.
- 45 JS module syntax checks and Python syntax check passed.
- All 235 WebP files parsed/verified by Pillow. Asset path test accounts for every runtime WebP. All 215 retained unaffected assets match v29.1 hashes; 2 changed, 20 new, 63 removed. Windows BAT byte-identical.
- Minimum route simulation: a Lv50 Round 1 fixture with NEL completed and zero EXP, 110 distinct nonboss defeats + five bosses, exact Lv60 and zero remaining EXP, 18,050 total EXP. It uses actual reward/gate methods with forced high damage, not a timed live combat playthrough.
- Tested: two species/one boss per map, quotas and populations, elite HP, supported entrance, no skip/express discovery, route backtracking, safe NEL HarbourFront, reload, boss repeat EXP/Pien and 480-second timer, relocation of removed and legacy areas, preservation of family/gear/economy, archive persistence, reserved IDs, Reborn eligibility.
- Current mock renderer draws all active maps and 72 skills. Live Chromium navigation attempt failed: `net::ERR_BLOCKED_BY_ADMINISTRATOR` on loopback. Native Windows launcher, real visual layout/landmark legibility, performance, and actual field combat difficulty/timing are unverified. Generated source artwork is preliminary; small sprite source sizes and shallow strips are disclosed. No real user save was accessed.
