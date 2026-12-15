# v28.4 handover — minimized launcher, manual Save Game and Save & Quit

Baseline: complete v28.3 game. Version 28.4.0. No change to save format (envelope 1, game schema 5).

## Launcher
`Play PenPen RPG.bat` starts a minimized worker CMD using `start /min`; the caller exits. The worker uses existing `py -3` / `python` fallback and `local_server.py --open`. On error it pauses so the minimized window can be restored and the error read.
The server binds loopback IPv4 only. On Windows an exclusive socket bind prevents two listeners on the same port. On bind failure, `launch_server` may reuse only a local HTTP server whose read-only `/__penpen_instance` response exactly matches the PenPen protocol and SHA-256 of the normalized resolved installation path. The probe does not acquire or change save sessions. An occupied port with a different or older installation/unrelated service is rejected. A matching server opens the browser via the existing URL and exits the duplicate launcher. The browser may open a new tab; latest page session owns disk saves as before. Do not play in multiple tabs.

## Save UI
Pause and defeat menus expose Save Game and Save & Quit. Both wait for the disk API response with `ok:true` and the correct API marker. A superseded manual request fails. The 15-second manual disk-request timeout reports lack of confirmation; it does not assert that the server did not save. Manual operations exclude new autosaves and gameplay input while awaiting acknowledgement. Old in-flight requests cannot overwrite a newer sequence. Existing save format and atomic file backup logic remain unchanged. Browser-only manual saves persist the preferences and game through localStorage; they are not durable across private-session closure.

Save Game returns to the menu with a success or failure message. Save & Quit on success stops simulation and further saves, makes HUD inert, and attempts `window.close()`. If blocked, it remains on a locked confirmation screen with Play again (reload) and Close tab. Esc and other gameplay keys cannot resume this screen. The local server intentionally remains running. Failure returns to the prior menu without closing, with instructions to keep the page open and retry. No persistent connection indicator, disconnect pause, reconnect, or export/import functionality was added.

## Files changed
- Play PenPen RPG.bat
- local_server.py
- dist/js/core/app.js
- dist/js/save/disk-save.js
- dist/js/save/save-actions.js (new)
- package.json
- tests/v28.4-save.test.js (new)
- tests/test_v28_4_launcher.py (new)
- README and v28.4 documentation/manifest.

## Verification / limits
46 JS tests (40 existing + 6 new), 10 Python tests (4 existing + 6 new). Actual menu/save code exercised in a VM with mocked DOM/storage/browser; real HTTP tests verify reuse, rejection, non-mutating probe, main browser dispatch (mocked browser), stale snapshot protection and new session reload. All 45 JS modules syntax checked. All 280 assets unchanged. Native Windows shell, terminal host minimization, and real browser tab-closing/gameplay unverified. Chrome may require manually closing the saved confirmation screen. Existing original full development repository remains separate.
