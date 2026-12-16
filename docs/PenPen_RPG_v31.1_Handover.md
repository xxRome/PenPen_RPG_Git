# PenPen RPG v31.1 — Shared weapon handover

Baseline: v31.0 DTL Complete Game. All 59 active maps, DTL grey backgrounds, 44 required campaign boss first clears and Lv152 Reborn requirement unchanged.

## Weapon behavior
- All nine PenPens equip one shared weapon. The item ID is mirrored into each profile's existing `kit[0]` for compatibility, while slots 1–3 remain per-character. `operate()` is the sole equipment mutation path and updates all nine weapon slots atomically.
- Universal templates use `owner:null` and `templateId:0-all-LEVEL-QUALITY`. Names use the existing tier prefix plus Weapon; icon is the existing `w8` core asset for all weapons. Old signature weapon imagery in combat and class metadata remain unchanged. Existing icons retained in repository for compatibility.
- New saves contain one starter weapon, one top, one bottom and one hat. Weapon shop stock and loot generation no longer depend on character ID. Existing price, tier, rarity, level eligibility, scrolls, stars, Potential, sale and quick-sell protection formulas unchanged. Bonuses apply once, not nine times.
- `restoreGear()` normalizes existing valid items, retaining ID, rarity, level, enhancements, paid pending potential, pity and inventory. The previously selected character's valid equipped weapon (or empty slot) becomes the family weapon. No merging, automatic selling or deleting of valid legacy weapons. Other previously equipped items remain available in inventory. Existing invalid-save sanitization is unchanged except owner no longer restricts weapon validity.
- Save remains format 1 / game version 5; `sharedWeaponVersion:1` marks migrated saves. Server permanently preserves `penpen-save.pre-v31.1.json` before the first migrated disk write. Browser fallback attempts a one-time `.backup-v31.0` copy (subject to storage availability). No AP/SP reset.
- Equipment and shop UI explicitly labels the shared weapon and equip/unequip for all. Class combat animations, progression, armor, inventory and currencies retained.

## Verification
136 JavaScript tests and 27 Python tests passed. New exact runtime scope regression compares against v31.0. Older scope tests exclude only authorized later weapon changes; prior manifests remain unchanged. No native Windows or live browser gameplay testing.
