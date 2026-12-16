# PenPen RPG v32.4.6 — Damage number animation

Baseline v32.4.5. Visual-only update. Skill redesign remains deferred.

- Normal and critical damage share a 0.80 s lifetime, immediate linear rise at 37.5 CSS px/s, full opacity for 0.32 s, and linear fade over 0.48 s. A simultaneous damage stack rises 30 CSS px over its lifetime. Delayed lines inherit the existing moving cast anchor, have their own full 0.8 s lifetime, and retain tight stack spacing.
- Match approved preview: italic 900 Arial, sans-serif; normal fill #fff1aa and outline #75501e; critical fill #ffc440 and outline #963e17; 3-unit outline at nominal size. Both cached and direct render paths use the same style. Arial availability depends on device; fallback is sans-serif.
- Retain nominal normal/critical size 27/30 and matching CSS-pixel minimums, 23-unit pitch, per-cast 12-line cap, independent stack anchors, newest cast painted last and bottom lines painted last within the cast. No impact size pop. Existing global 900-effect admission guard unchanged.
- EXP and Tuna gain text, reward animation, attack damage, skills, equipment, maps, saves and launcher unchanged. No save migration.

Runtime changes: `dist/js/combat/damage-text.js` (shared visual timing), `dist/js/core/game.js` (damage-only lifetime and spawn time), `dist/js/render/renderer.js` (movement, opacity and font). No additional dependencies or original MapleStory assets.

Installation: back up `savefile/`, overlay patch on v32.4.5 or extract full archive into a new folder and transfer existing `savefile/`. Launch with `Play PenPen RPG.bat`. No hosting changes.

Verification: 136 JavaScript tests passed, 46 unchanged historical skips; 31 Python tests passed; 47 runtime JS files passed syntax checks. Chromium headless launch timed out, so live game visual and Windows verification remain outstanding. Dense overlap and device-specific font fallback should be checked in-game.
