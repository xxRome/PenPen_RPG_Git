# v30.12 preview test report

- JavaScript regression tests: 121/121 passed.
- Python unittest: 24/24 passed.
- JS syntax: 45/45 passed.
- WebP decode: 322/322 passed.
- Prior 31 map layouts unchanged; Paya Lebar adds the right exit only.
- Existing runtime bytes unchanged except network.js, circle.js, field-guide.html and active-map registry. Exactly 30 new WebP assets (12 background/thumbnail, 18 copied enemy sprites).
- All new save IDs round-trip; retired and pending IDs rejected; existing legacy archive handling unchanged.
- Campaign simulation reaches Lv96 with all 23 bosses cleared; Reborn endpoint and route updated.
- Visual validation: provisional, see handover. Native Windows and live browser gameplay untested.
