# v36.2 verification
- All 72 runtime JavaScript files passed node --check. npm test passed 257 tests with 46 skips and zero failures. Python unittest discovery passed 31 tests.
- Six new tests cover Golden Fang at seven level thresholds in both directions, Solar Piercer release and MP, buffs and class cleanup, Gale Recoil landing and bounds, Heavenly Quiver stun and Ultimate cleanup, and six original asset checksums. Historical assertions were updated for new skill data, artwork and timing. Shared balance checks use native spell values.
- Node canvas sampled 151 arena frames and 24 Punggol Coast frames. The review archive contains 44 level 150 arena samples and all 24 map frames. The map renders use desktop, landscape and portrait dimensions without the browser control overlay.
- Physical touch input, sustained phone frame rates and frame-by-frame agreement with the preview across every tier remain unverified.
