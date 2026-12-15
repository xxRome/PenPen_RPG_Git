# v28.4 test report

- Node 22.16.0: 46/46 regression tests passed.
- Python unittest: 10/10 passed on Linux, including real loopback HTTP save and launcher probes.
- Syntax: all 45 JavaScript modules passed `node --check`; Python server and test files compiled.
- 280/280 asset files SHA-256 identical to v28.3.
- Manual save confirmation, failed save and quit, superseded request, new-tab session protection, browser-only save and quota failure, stopped post-quit simulation/writes, menu wiring: passed with mocked browser/DOM.
- Same-folder server reuse, duplicate invocation browser dispatch (mocked browser), wrong-folder/foreign service refusal, read-only identity, stale in-flight write rejection, persisted Level 8 new-session reload: passed.
- Original saves/schema and autosave policy unchanged.
- Native Windows BAT execution, Windows socket exclusive bind, Windows Terminal minimization, actual tab closing and live graphical gameplay not independently tested.
