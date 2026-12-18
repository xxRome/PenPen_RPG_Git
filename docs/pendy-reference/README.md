# Pendy — Ribbon Dancer | Implementation handover

**Approved reference:** final interactive preview approved on 18 December 2026. This package is for the separate PenPen RPG Dev Chat, not a replacement game build.

## Start here

1. Read `integration/ENGINE_INTEGRATION.md` before editing the game.
2. Open `reference/pendy_skills_preview.html` in a browser. This is the unchanged, fully self-contained approved implementation. Test each skill at its unlock level and level 150; use Pause/Step and drag actors to inspect choreography.
3. Use `source/pendy-preview.js` for the actual animation paths, material renderer, state machine, combat reference and timings. Open `source/index.html` to run the same arena with separate assets; keep its relative paths intact. The source is the original JavaScript with only the embedded image/data declarations separated, not a simplified recreation.
4. Adapt these functions to the latest game engine. Preserve its existing live stats, equipment, skill points, map/collision, input rebinding, save, hosting and other classes.
5. Run the included reference checks and the game’s own regression tests. Compare production captures against the reference at every evolution milestone.

## Contents

| Path | Purpose |
|---|---|
| `reference/pendy_skills_preview.html` | Canonical, byte-for-byte approved arena; works offline |
| `source/index.html` | Runnable split-source arena |
| `source/pendy-preview.js` | Full original logic and procedural artwork code; relative image paths |
| `source/native-balance.js` | Exact 200-level v32.4.4 native balance snapshot used by the preview |
| `assets/pendy-sprite.webp` | Exact embedded Pendy preview sprite bytes |
| `assets/eternal-sakura-garden.webp` | Exact embedded ultimate garden art bytes (1648 × 927) |
| `assets/original/eternal-sakura-garden-generated.png` | Original full-resolution generated garden art, for future editing; not the runtime texture |
| `integration/ENGINE_INTEGRATION.md` | Engine integration contract and visual/mechanical acceptance criteria |
| `integration/skill-manifest.json` | Extracted skill metadata and approved preview SHA-256 |
| `tests/verify_reference.py` | Browser-based standalone/split-source equivalence and smoke checks |
| `tests/test_waltz_motion.py` | Reusable basic attack motion and continuity regression from the final iteration |
| `tests/VERIFICATION.md` | Results of package verification and limitations |
| `SHA256SUMS.txt` | File integrity hashes (excluding the checksum file itself) |

No production game files or personal saves are included or modified. The original procedural effects must be ported, not approximated with generic circles, lines or particles. The standalone arena is authoritative if a descriptive note differs from its code. The preview uses v32.4.4 untrained stats and intentionally deterministic damage; the latest production engine was not available for this handover. Do not deploy the preview data table as the live balance table.
