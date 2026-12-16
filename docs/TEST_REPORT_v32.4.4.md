# v32.4.4 verification

- JavaScript: 127 passed, 0 failed, 46 historical skips (unchanged).
- Python: 31 passed, 0 failed.
- Runtime JavaScript syntax: 46 files passed node --check.
- Renderer tests: 27/30 damage font sizes, 23-unit pitch, existing pop, estimated digit edge overlap, and top-to-bottom paint order across stacks without changing reward slots or mutating simulation order. Tested at multiple viewport scales.
- Reward renderer and kill gain tests pass unchanged.
- No live browser or native Windows testing performed. Exact overlap is not visually verified.
- Full ZIP integrity, manifest hashes and patch overlay equivalence checked during packaging. Only runtime file changed: dist/js/render/renderer.js.
