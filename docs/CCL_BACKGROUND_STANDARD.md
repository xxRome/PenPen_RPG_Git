# Map background standard — v30.3 onward

## World geometry
- Use the resolved `stages[id].length`, not `circleAreas[].length`. The existing area constructor scales design lengths by 0.75; do not change physics, length, platforms or saved coordinates to fit artwork.
- Each CCL panoramic WebP must have exactly the resolved runtime width in pixels, and 1,800 px height (world y=-1800 through street y=0). One pixel per world unit; increase height and corresponding renderer metadata/tests together for any future taller maps.
- Render in world coordinates: destination x=-cameraX+shakeX, y=screenFloor-1800+shakeY. The same camera transform applies to terrain, platforms and actors. No independent parallax, screen-fixed cropping, horizontal stretching at runtime, repeating landmarks, or vertical sliding with the player. Normal camera movement remains.
- Design around the complete world extent. Provide distinct landmarks in left, centre and right thirds, street-level scenery with sufficient architecture/treetops and distant scenery at upper-platform heights, and sky/clouds above. Keep street line at the lower edge. Do not bake platforms, monsters, players, titles, game UI or damage numbers into background art.
- Verify both map edges, all landmark positions, highest platform plus double-jump/mobility headroom, portrait/narrow landscape and wide landscape. Unusually tall viewports beyond artwork use an opaque sky-color fallback rather than blank canvas.
- Keep the original NEL panoramas and legacy renderer untouched. Shared station CCL combat variants need separate artwork keys whenever their geometry differs.
- Optimize WebP with a visual check; keep original art separately. Preserve bounded map cache and existing preload policy; profile decoded image cost on target hardware before increasing resolutions further.

## v30.3 implementation
17 full-length opaque panoramas were composed offline from v30.2 source strips, preserving their aspect ratios and existing landmark artwork, with map-specific procedurally illustrated distant skylines/hills and clouds. The top edge is feathered. The generated replacement artwork was a promotional board, not suitable runtime artwork, and was not used. Source strips are recoverable from v30.2 ZIP. The extension is not a fully hand-painted regeneration; older landmark inaccuracies and low-resolution source detail remain. `tools/extend_campaign_backgrounds.py` reproduces these compositions from pristine v30.2 art with Pillow, using `docs/CCL_BACKGROUND_DIMENSIONS_v30.3.json` as input. Never feed already extended images back into that script.

For future generations, produce clean full-height detailed original panoramas directly at these proportions; use the extension workflow only as a fallback for existing shallow art.

## v30.4 pilot template framework (supersedes conflicting dimensions above for pilot maps only)

The four pilot maps use exact runtime widths rather than the legacy 0.75 conversion. `world/network.js` exports `mapSizes`; per-map `backgroundHeight` selects world-anchored drawing even on NEL. All non-pilot maps retain their v30.3 geometry and renderer branch. Do not enable templates globally until each map's art and geometry are approved.

| Type | Width | Height | Elevated levels | Landmarks |
|---|---:|---:|---:|---:|
| A long/medium | 4000 | 1800 | 3 | 3 |
| B medium/medium | 3200 | 1800 | 3 | 3 |
| C long/tall | 4000 | 2400 | 4 | 3 |
| D short/medium | 2400 | 1800 | 2–3 (default 3) | 2 |

Type C requires substantial upper architecture/foliage, not empty sky. Keep ground at the lower edge, map-relative rendering, continuous panorama, and independently rendered game platforms. Match landmark focal sizes to camera viewport (typically 1348 x 758 world units), not just the full panorama. Prefer full-size standalone source scenes for future artwork; this pilot uses a clean 1774 x 887 four-panel source, cropped and resampled. For each map check full view, street-level and upper-platform camera crops, both map edges, shops, transfers, stamps, spawn quotas and save migration. Preserve existing loot slot IDs/counts and populations; do not reset first-clear state. Hougang Village remains outside this revamp.

## v30.4.1 landmark scale and likeness pilot
- Future backgrounds should depict the actual architecture and recognisable features of the chosen real-world landmarks, not generic buildings with added signs. Use architectural references when generating new art; stylised artistic compression remains acceptable.
- Zoom out the landmark composition. As a rough upper limit, the tallest main attraction should extend no more than three platform spacings above the highest platform, measured from street level. At Punggol Coast: highest platform 468, spacing 156, hence target maximum landmark height 936 world units. Sky, clouds and distant scenery can occupy the remaining height. Preserve world anchoring and full map extent.
- v30.4.1 applies this only to Punggol Coast (3200 x 1800). The approved standalone source is cropped at the street edge, isotropically resampled, and padded with plain sky above. The previous geometry and renderer are unchanged. Assess the resulting appearance in gameplay before extending to other maps.

## v30.4.2 scale and clarity pilot (supersedes v30.4.1 height guideline)
- Target the tallest main attraction at approximately 1.5 platform spacings above the highest platform. For Coast this is 468 + 1.5 x 156 = 702 world units. Use approximate visual height, do not distort the architecture to hit an exact number. This pilot is about 658 units (roof y≈590, street y=934 in source).
- Prioritize crisp standalone, high-detail artwork and native target resolution when available. Preserve aspect ratio; use high-quality resampling and mild edge sharpening when upscaling. Use visually appropriate WebP encoding; the Coast pilot is lossless. No runtime asset dimensions or cache limits changed.
- Only Punggol Coast is updated; wait for user playtest before rolling this standard out elsewhere.

## v30.4.3 — approved permanent visual style
- Authoritative art-style reference: `docs/art-reference/punggol-coast-approved.png` (original, unmodified 1672 x 941 PNG; SHA-256 `667caaa4a24e0ad7a297edff7bf642f1b40e19fc4af6bc94d91852abcf0ba608`). Refer to this actual image for every future background generation, not merely its text description.
- Semi-realistic painterly anime environmental illustration: natural lighting and foliage, realistic architectural materials and accurate building forms, refined texture and crisp detail rather than thick cartoon outlines. Use real architectural reference photos and maintain recognizable forms, not generic labelled buildings.
- Retain the four map templates, the approximate 1.5-platform-spacing landmark-height target, seamless world-anchored rendering, street alignment, and landmark counts. Do not distort buildings to meet the target. Use standalone high-resolution source art and preserve original files.
- This pilot keeps the exact approved image composition, cropped at the curb and proportionally scaled. Its tallest architectural roof is visually estimated at about 740 world units, approximately 1.7 platform spacings above the highest platform, slightly above the 702-unit nominal target. The user approved this image; do not regenerate it merely to match the approximate target.
- Only Coast panorama and thumbnail are replaced. Other map revamps remain pending explicit instruction. Keep Hougang Village unchanged.

## v30.6 compression standard
Use WebP lossy Q88, encoder method 6 for new map panoramas and Q85 for new thumbnails. Preserve the original source artwork separately. Do not lower runtime dimensions; never re-encode an already lossy runtime background for further size reduction without its source. The eleven new-style panoramas use Q88; previous legacy map assets and all non-map assets remain unchanged.
