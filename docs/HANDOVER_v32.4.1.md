# PenPen RPG v32.4.1 — Combat text readability

Baseline v32.4. Visual-only change; no save migration. Skill redesign remains deferred.

- Normal damage font: 11 → 16 CSS px. Critical: 13 → 18 CSS px. Existing brief impact scaling, colours, lifetime, individual numbers, and 12-line cap retained.
- Fixed baseline pitch: 145/12 → 19 CSS px at all viewport scales.
- Mob-kill rewards stay on one centred line, with independent colour spans: EXP #63d986 (middle stop of existing EXP meter gradient); Tuna #58ddeb (cyan-teal). XP label renamed EXP. Font reduced from 19 to 16 world units, capped at 13 CSS px. Existing rise and lifetime retained.
- No changes to skill values, equipment, rewards, combat, maps, or local-save logic. Pien/item labels and unrelated floating text unchanged.
- Apply patch over v32.4 or extract full archive into a new directory. Retain existing savefile folder when updating. Windows launcher retained.
- See TEST_REPORT_v32.4.1.md for verification and limitations.
