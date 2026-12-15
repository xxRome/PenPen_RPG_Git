# v30.4.3 test report

- v30.4.1 complete ZIP and v30.4.2 patch CRC verified; exact overlay matched all 426 v30.4.2 manifest records with no extra files apart from the manifest itself.
- Baseline: 80 JavaScript + 17 Python tests passed. Updated build: 81 JavaScript + 17 Python tests passed, zero failures or skips.
- All 45 runtime JS modules passed `node --check`; all 292 WebP images decoded. Coast panorama 3200 x 1800 and thumbnail 430 x 235.
- New regression test verifies two runtime asset changes only, unchanged Coast dimensions/platforms, and approved source PNG checksum. All other runtime assets, game modules, local server and launcher are unchanged.
- Preview inspected using actual packaged artwork. Camera crops are illustrative, not live browser screenshots. No live browser/Windows testing, personal saves or migration changes.
- Incremental overlay contains the unchanged BAT, changed files, source reference and new manifest; no removals or save files. Final CRC, overlay and file hashes independently checked by packaging script.
