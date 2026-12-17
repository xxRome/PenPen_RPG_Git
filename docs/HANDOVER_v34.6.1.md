# PenPen RPG v34.6.1 — Handover

Baseline: v34.6. UI-only update to top-left character panel.

- `dist/index.html`: visible **Change PenPen** text and disclosure arrow; accessible name and tooltip identify Family navigation.
- `dist/css/style.css`: simpler rounded rectangular panel, aligned portrait/level badge, name and class arranged vertically on large layouts, gold change hint always visible. Compact portrait and landscape retain existing panel heights; class title hidden on phones; arrow hidden at portrait width ≤355 px to keep label readable. Existing compact breakpoint (width ≤1090 or height ≤650) and desktop roster policy unchanged.
- `dist/js/core/app.js`: update tooltip with actual configured key. Existing identity-to-Family handler and keyboard controls unchanged.
- Updated existing HUD regression test and isolated browser harness to verify the new label and containment.

Install complete game or overlay patch on v34.6. Preserve existing savefile contents. Both ZIPs include the Windows BAT launcher and explicit empty root savefile directory. No personal saves included. No changes to gameplay, assets, hosting, save schema or other menu behaviour.

See test report for verification and limitations. Current baseline v34.6.1.
