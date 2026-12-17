# PenPen RPG v34.7 — Handover

Baseline: v34.6.1 Complete Game ZIP. User screenshot from a Chromium-based landscape mobile browser shows unnecessarily tall top controls and a two-row central hotbar containing duplicate actions and empty slots.

## Implementation

Runtime changes are CSS only, appended to `dist/css/style.css`. Compact landscape retains the existing width ≤1090 CSS px OR height ≤650 CSS px breakpoint. Portrait widths ≤740 CSS px receive the same smaller controls. Both top panels are aligned to max(4px, safe-area-inset-top), character panel height 39px, portrait 30px, shortcut buttons 30–36px wide × 31px high, icon artwork 19px (pause 16px). Change PenPen remains visible; Home label wraps inside the smaller panel. At compact landscape widths ≥740px, quest objective fills the gap between the panels; otherwise the objective sits beneath. Map and Tuna move closer to the top; map width constrained on narrow landscape to avoid long-name overlap.

Central hotbar flex-wraps with 30–36px touch targets and 4px spacing. All 14 DOM slots are retained, but compact CSS hides the redundant Basic and Mobility slots, canonical skill slots that are currently assigned to either right-side touch skill, and vacant disabled extra slots. The default six visible slots are Q, E, B, A, S, D. Uses existing data-skill attributes and :has() rather than assuming default bindings. Assigned extras are always visible, even when intentionally duplicating another action. If both side skills are assigned to the same action, the other skills remain visible. No new control state or save changes. Desktop keeps all 14 slots. Primary movement, Jump, Attack, Mobility, potion and side skill hitboxes retain prior sizes. Landscape dock sits 5px above safe bottom; portrait retains previous bottom margin and uses constrained grid tracks so assigned extras wrap without expanding the dock.

## Delivery and verification

- Complete ZIP and overlay patch over v34.6.1; retain BAT launcher and explicit empty root `savefile/` in both. No personal saves or backups included. Preserve existing save files during extraction.
- `tools/check_hud_v34_7.py` is the isolated browser verification harness. It loads actual HTML, CSS, JS and UI art, without starting the world simulation.
- No changes to game JS, HTML, assets, save schema, server, launcher, gameplay or hosting configuration. Hosting has not been updated by this release.
- On physical phones, the smaller secondary buttons (30–36 CSS px) may require adjustment after touch testing. The compact rules use modern CSS :has(), supported by the Chromium-based browser in the user screenshot. Full live gameplay and physical touchscreen testing were not performed.

See test report for detailed checks.
