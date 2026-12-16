# PenPen RPG v34.1 — Three-second regeneration ticks

Baseline: v34.0. Only recovery timing and its UI descriptions are changed. Windows BAT launcher, local save server, hosting, map content and combat animations retained.

- `dist/js/progression/regeneration.js`: shared three-second active-simulation clock. Passive MP rate remains `2 + .018 * maxMP` per second. Equipment HP/MP values remain quoted per five seconds internally and in equipment Potential descriptions; actual recovery accrues at one fifth of those amounts per second and pays at each tick. The stats panel displays three-second amounts. There is no new inherent passive HP recovery without gear or a recovery buff.
- Existing timed HP/MP recovery buffs also accrue on the shared clock. Accrual is proportional to the time a buff is actually active, including partial intervals before expiry. Preserve previous rounded-up HP buff amount per second. Earned recovery can pay at the next tick after the buff expires. Buff strength, duration and cooldown are unchanged.
- HP pays whole units and retains fractional remainder; MP retains numeric precision. Gains cap at max resources. Time spent at full HP/MP does not accumulate recovery. Food, drinks, direct healing skills and full restores remain immediate.
- Clock continues across map loads during a session, pauses outside active play, and resets on reload, revive or Reborn. It is transient; no save migration or schema changes. An unfinished recovery interval is not persisted when the game closes.
- `core/game.js` uses the shared clock instead of continuous passive recovery and old one-second buff payout. UI descriptions in `ui/panels.js`, `ui/gear-panel.js` and `progression/progression.js` clarify tick timing. No other skill logic modified.
- Targeted tests: `tests/v34.1-regeneration.test.js`. See test report for verification.

Next: live playtesting, especially mana sustain during fast continuous attacks. The unchanged average rate can still cause short-term MP shortages between ticks. No combat rebalance performed.
