# PenPen RPG v30.4.3 — approved semi-realistic anime Coast pilot

Prerequisite: v30.4.2 (v30.4.1 complete game plus v30.4.2 Coast patch). Stop server, back up savefile, extract into game root, replace matching files, restart using included unchanged BAT. No migration or gameplay changes. Only two runtime assets changed.

The user explicitly approved the generated semi-realistic anime Punggol Coast illustration as the visual guideline for future map backgrounds. The exact source PNG is preserved in `docs/art-reference/punggol-coast-approved.png`, outside the served dist tree. SHA-256: `667caaa4a24e0ad7a297edff7bf642f1b40e19fc4af6bc94d91852abcf0ba608`. Source dimensions 1672 x 941. Keep the original unchanged and supply it as visual reference when designing subsequent maps. See `docs/CCL_BACKGROUND_STANDARD.md`.

Processing: crop original at y=886 (curb), Lanczos scale to 3200 x 1696, mild unsharp mask, extend upper edge by 104 pixels using reflected top strip to avoid stretching the existing canopy, lossless WebP. The map remains 3200 x 1800. Thumbnail retains 430 x 235 dimensions. Approximate tallest roof height 740 units (about 1.7 spacings above the 468-unit highest platform); the approved composition is retained despite slight variance from the approximate 702-unit target. No native-resolution detail invented by upscaling. See `tools/prepare_coast_background_v30_4_3.py`.

No other map changes, new campaign content or save migration. No live browser or native Windows tests.
