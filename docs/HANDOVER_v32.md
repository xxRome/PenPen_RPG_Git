# PenPen RPG v32.0 — continuation

Install complete ZIP or overlay patch on v31.3. Preserve savefile and run existing Play PenPen RPG.bat. No migration required from v31.3. All 59 maps and campaign progression remain unchanged. No DTL artwork generated.

## Changes
- One default Classic RPG damage skin: pale yellow normal, gold-orange critical, outlined bold italic text; independent floating numbers, no grouping.
- Fixed 145/12 CSS-pixel stack spacing, rolling 12 visible lines per target; older lines expire/are replaced. Normal 0.85s, critical 1.10s. Compact number formatter preserved. Bounded glyph-string cache.
- All attacking skills capped at 12 lines, with original nominal per-cast budget and per-stage progression conserved. 12 max-level skill entries compressed. First-to-last hit span, targets, range, cooldown, recovery unchanged. Crit variance/rounding and overkill may differ.
- Ordinary skills finish 0.14s after final hit; Ultimates retain >=0.68s tail. Buff cast 0.48s, mobility trail 0.44s; sustained buff visuals removed, buff mechanics unaffected. Scoopen MT1 pressure fronts fade rapidly. Existing assets preserved.

## Validation
See docs/TEST_REPORT_v32.md. Live Chromium blocked by environment policy; actual visual quality and Windows launcher execution still require testing. Baseline v31.3 combat balancing unchanged; do not claim it has been rebenchmarked in live play.
