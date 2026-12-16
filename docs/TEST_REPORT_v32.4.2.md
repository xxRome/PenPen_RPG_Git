# v32.4.2 verification

- JavaScript: 126 passed, 0 failed, 46 historical skips (unchanged).
- Python: 31 passed, 0 failed.
- JavaScript syntax: 46/46 passed.
- Targeted tests verify actual direct-renderer normal/critical font sizes and pop spacing, uniform 12-line stacks, five viewport scales (0.4–2), reward centering, colours and actual mob-kill gains. The prior fixed-size assertions were updated for the new specification, not skipped.
- Chromium headless smoke launch timed out; no live browser gameplay or native Windows testing completed. Large 12-line stacks may occupy more vertical space and may be clipped near the viewport top; the current anchors and 12-line cap are unchanged.
- All assets, map files, game logic outside reward display metadata, and launcher are byte-identical to v32.4.1.
- Full archive integrity, SHA-256 manifest and patch overlay verified by the packaging script.
