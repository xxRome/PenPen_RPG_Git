# v35.1 test report — Inventory and equipment UI

Baseline: `PenPen_RPG_v35.0_Complete_Game.zip`.

## Results

| Check | Result |
| --- | --- |
| JavaScript regression | 215 passed, 46 historical skips, 0 failed |
| New targeted UI tests | 5 passed |
| Python regression | 32 passed |
| Runtime JS syntax | 61/61 |
| Controlled Chromium viewport sizes | 11/11 |
| Browser page errors | 0 |
| Existing asset integrity | 447/447 byte-identical |
| Runtime changes | Three files only |
| Save schema / balance | Unchanged |

## Targeted automated tests

1. Combined type/rarity/eligibility/search/sort filters without mutating stored equipment order.
2. Equipment/protection filters account for all family loadouts.
3. List/detail, enhancement navigation, replacement filters and potion selection do not mutate saved data.
4. Escaped search input and empty results/reset.
5. Shared weapon semantics, seven equipped slots, replacement action and confirmed individual sale.

## Chromium test

Ran `PENPEN_GEAR_OUTPUT=/mnt/data python tools/check_gear_v35_1.py` using the production UI/Adventure code in a test-only module wrapper with embedded assets and simulated browser storage, without the normal game boot loop. The source Scoopen texture URLs are replaced only in the test wrapper with equivalent resident asset bytes.

Viewports: 1280×800, 1024×768, 844×390, 820×322, 667×375, 641×360, 640×360, 568×320, 480×320, 390×844, 320×568. 49 list/detail layout checks (4 per size plus 5 narrow Back checks); checked visible pane bounds, horizontal overflow and responsive pane visibility. Additional browser interactions: rarity filter, search with literal `<script>` text, no-match state, reset, scroll restoration after Back, replacement slot filter, actual scroll action, Potential navigation, quick-sell preview/cancel, equip/unequip across all nine weapon slots, protected sell button, sale confirmation/cancel, confirmed direct sale, confirmed batch sale, potion consumption without leaving the menu and shortcut assignment. Used an artificial level-60 save with 52 gear items for UI tests. Captures show test data, not personal user saves.

Historical skipped tests remain unchanged. No physical mobile touchscreen or native Windows test performed. No hosted site deployment or server-side modification. New search/sort/filter and layout state are transient. No combat balancing changes.
