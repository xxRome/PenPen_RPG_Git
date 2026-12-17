# PenPen RPG v35.1 — Development handover

**Baseline:** v35.0 Complete Game. UI-only inventory/equipment redesign. No gameplay balance, skill, asset, map, save-schema or hosting changes. Release complete ZIP and overlay patch retain `Play PenPen RPG.bat` and explicitly include an empty root `savefile/`. Overlay existing files; do not delete the existing save folder or its contents.

## Changed runtime files

- `dist/js/ui/gear-panel.js`: Shared inventory/equipped navigation, fixed wallet, responsive named rarity cards, item count, type/usable/rarity/status filters and text search, newest/level/rarity sorting, list/detail state, equipped seven-slot overview and replacement shortcut. Existing `workshop` and enhancement mechanics reused. Actual stats retain the Total (Base : Scrolled : Starred : Potential) format, with comparison deltas and expandable explanatory text. Direct and batch sale confirmation/validation remain intact. Potions show recovery, stock and bindings; HP/MP use remains on the panel.
- `dist/css/style.css`: Scoped `.manageGear` styles, side-by-side panes above 640 CSS px; single pane at or below 640 px with sticky Back control. Compact horizontal cards and shorter header/controls in landscape at height ≤510 px. Desktop preserves independent pane scrolling; item names, rarity and labels are visible directly on cards. Fixed modal header and wallet, no placeholder empty inventory tiles. Shops remain on the previous UI.
- `dist/js/core/app.js`: Save/restore visible pane scroll by filter/selection/tab key; preserve focus after re-render; validate search form and limit text to 80 characters. Escape user query in markup. Keep the inventory open when using a potion there, update receipt/HP/MP/stock. Existing action dispatch, `gearAction`, `use`, `assign` and save pathways retained. UI state is transient and not added to save data.

## User-facing workflow

Open Inventory (I) or Equipment (U); switch with Inventory / Equipped tabs. Select gear for its Details, Scrolls, Stars and Potential. In Equipped, select one of seven slots; empty slots open a matching inventory filter, and equipped slots offer Find replacement. Inventory has direct type and sort controls, optional rarity/status/search, reset and quick-sell controls. Select Potions to use supplies or assign existing shortcuts. Narrow layouts open item inspection on a separate pane; Back returns to the previous scroll position. Desktop and wide landscape show both panes.

## Verification

- `node --test tests/*.test.js`: 215 passed, 46 existing historical skips, zero failures (includes five new tests in `tests/v35.1-inventory-ui.test.js`).
- `PYTHONPATH=. pytest -q tests/test_*.py`: 32 passed.
- `node --check` on all 61 runtime JavaScript files: passed.
- `tools/check_gear_v35_1.py`: controlled Chromium using the actual UI module, handlers, game state and styles with simulated browser storage and embedded resident assets. 11 viewport sizes tested; search/filter, list/detail, scroll restoration, equip/unequip, scroll, potential navigation, individual and quick sell, potion use and shortcut assignment checked. No page errors.
- 447 original assets unchanged. Only three runtime files changed. No new migration required.

## Limitations

Browser tests run with an isolated app initialization, not a full network-hosted game session; native Windows and real phone touchscreen use remain untested. Narrow layouts require scrolling to access lower sections. Search is submitted explicitly to avoid re-rendering on every keystroke. Shops are out of scope. No economy or equipment stat rebalance.
