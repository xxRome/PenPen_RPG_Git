# PenPen RPG v34.0 — Kujipen Twin Fang Combo

Baseline: v33.2. Apply the overlay to v33.2 or use the complete archive. Windows launcher and localhost:8000 retained. No save migration. Do not import the standalone preview arena into runtime. No further skill redesigns approved for this release.

## Authoritative source
`kujipen_basic_attack_preview(1).html` (user-provided); SHA-256: afce5996b249794a0b70df031bdb475d27c898149f1afcd4add45ff938ffd608.

## Implementation
- `dist/js/combat/kujipen-combo-config.js`: level evolution, four step configs and timing. Levels 1/10/20/30/60/100/150, steps 2/3/4/4/4/4/4, target limits 2/3/4/4/5/5/6, range 180/220/260/305/350/395/440, height 82/94/106/118/130/144/158. Step motion durations 260/320/410/470ms times clamp(referenceRecovery/.48,.76,1.20), gaps 65/75/85/100ms, impact fractions .34/.43/.44/.48, reach multipliers .72/.84/.94/1, line counts 1/2/4/5, provisional per-line power multipliers .35/.50/.65/.80 of the existing Z budget (including SP). 550ms reset after recovery.
- `dist/js/combat/kujipen-combo.js`: isolated cast state, impact event, original weapon pose/ribbon lighting routines, lunge and squash, spectral Ah Pen/Pen Ah (visual only), interruption, cleanup, rendering. Real targets selected at impact; one damage cast per step, no redundant old basic FX. Existing atlas and body assets reused. Bounded ribbon samples and visual arrays.
- `combat.js`, `motion.js`, `core/game.js`: route Kujipen Z to controller, update and reset with game lifecycle, interrupt on transition. Other skill logic unchanged.
- `renderer.js`: actual character sprite, weapon, ribbon and rush drawing in world coordinates; short camera shake. Existing current damage labels and rewards unchanged.
- `progression.js`, `techniques.js`, `core/data.js`, `ui/panels.js`, `ui/hotbar.js`, `combat/rehearsal.js`, HTML/CSS: name, descriptions, step stats, UI combo counter, in-game skill preview. Counter 0/N when reset; actual current step while active or within combo window. Reference speed and step-specific intervals shown separately. No test arena, dummy controls or reference equipment in runtime.

## Next steps
Perform live Windows/mobile gameplay, inspect actual attack feel and sprite placement, rebalance provisional damage and progression in a later exercise. Do not alter other eight heroes or Kujipen's other skills without instruction. For remaining limitations and comparison methodology see TEST_REPORT_v34.0.md and COMPARISON_v34.0.json.
