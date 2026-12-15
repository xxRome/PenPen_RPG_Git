# PenPen RPG v27.1 — Local save update

Baseline: v27, commit bf9dda92649baddae5da226515ae79bdb87ff21d.
Only persistence and local startup are changed. No gameplay or balance changes.

## Install on Windows
1. Close the game and stop the old `python -m http.server` server (Ctrl+C).
2. Back up your extracted v27 game folder and, if you already play at
   localhost:8000, your existing browser save.
3. Extract this update ZIP **into the existing v27 root**, the folder
   containing `package.json` and `dist/`. Merge the dist folder and
   replace dist/app.js when prompted. Do not delete the existing dist folder.
4. Double-click `Play PenPen RPG.bat`. Python 3.9+ is required; no pip
   or npm packages are required. Alternatively run:
   `python local_server.py --open`
5. The browser opens http://localhost:8000/. Keep the server window open
   while playing. Use only one game tab.
6. Confirm progress and open the pause menu: it should report saving to
   `savefile/penpen-save.json`. Check the file in File Explorer.
   Close the game tab before stopping the server with Ctrl+C.

## Files and migration
The server creates `savefile/` beside `dist/` at startup.
- `savefile/penpen-save.json`: main JSON save with game state, keys,
  quick slots and sound settings.
- `savefile/penpen-save.previous.json`: previous distinct valid snapshot,
  created after the next changed save.

On first launch, when no disk save exists, the game imports browser
storage for the current origin, including preferences. Existing
browser storage is retained, not erased. On later launches the disk
save takes precedence. Use the same browser profile and exact URL
(http://localhost:8000) used previously. Saves at 127.0.0.1:8000 or
another port are separate browser origins; open the original origin
with the new server for migration, using `--port` if needed.

Back up the savefile folder when the server is stopped. To restore a
backup, stop the server, make a copy of the existing files, and copy
the desired valid backup over penpen-save.json before restarting.
If a file is corrupt the server refuses to overwrite it automatically.

The local save server listens on loopback only and serves dist/ only.
Do not serve or publish savefile/, the server, or launcher with the
hosted site. The hosted HTTPS build continues using existing browser
Local Storage. The plain Python http.server also continues to use
browser storage; it cannot write local save files.

The existing 900 ms change-based save interval and event-triggered
saves are preserved. Writes are asynchronous and atomic. Small
final requests use keepalive where supported; abrupt browser/process
termination can still lose the most recent unsaved changes. The
latest tab owns the write session; previous tabs cannot overwrite it.

## Changed files
- dist/app.js (modified)
- dist/disk-save.js (new)
- local_server.py (new)
- Play PenPen RPG.bat (new)
- LOCAL_SAVE_UPDATE.md (new)
No deletions. No save data included.

Original dist/app.js SHA-256: bb22abbcf174396a95650f9567cc4213965b53abe28669b7c3c434366ea5e331
Updated dist/app.js SHA-256: 0fbfe26e636ed06e503324537b4f915cd9e1853213e321450610ce2eb8bf1634

## Verification
Passed: Python HTTP endpoint integration (initial load/write/read,
previous snapshot, stale sequence, stale session, invalid payload,
cross-origin rejection, corrupt-save preservation, save directory
not exposed as static content); Node.js syntax checks for both JS
files; JavaScript client/HTTP round trip and hosted/static fallback;
actual v27 Adventure load of the recovered schema-5 fixture.

Browser gameplay test could not be completed: Chromium navigation to
localhost was blocked by the execution environment. Windows launcher
has not been run on a Windows machine. The full original automated
test suite was unavailable because the mounted source ZIP ends partway
through a reference image and has no ZIP central directory. The v27
dist/app.js, all recovered dist entries and the fresh-save fixture
used above passed their archive CRC checks. This is a patch, not a
rebuilt full repository.
