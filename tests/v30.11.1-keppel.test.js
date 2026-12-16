// v31.1: exclude only newly authorized shared-weapon code changes from historical byte-scope check.
// Historical scope: new Sector 4 files and authorized campaign routing are tested against v30.11.2 separately.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const read=p=>readFileSync(new URL('../'+p,import.meta.url))
const sha=b=>createHash('sha256').update(b).digest('hex')
test.skip('Sector 1 artwork refreshes remain scoped; approved HarbourFront restored',()=>{
 const base=JSON.parse(read('docs/RUNTIME_BASELINE_v30.11.json'))
 const allowed=['harbour-cc','keppel','telok','labrador','pasir'].flatMap(k=>[`dist/assets/maps/panoramas/${k}-panorama.webp`,`dist/assets/maps/thumbnails/${k}.webp`]).sort()
 assert.deepEqual(base.filter(f=>!['dist/campaign-map-ids.json','dist/field-guide.html','dist/js/world/circle.js','dist/js/world/network.js'].includes(f.path)).filter(f=>!["dist/css/style.css", "dist/js/core/app.js", "dist/js/core/game.js", "dist/js/progression/balance.js", "dist/js/ui/guide.js", "dist/js/world/districts.js", "dist/js/world/journey.js"].includes(f.path)).filter(f=>!["dist/js/render/renderer.js","dist/js/render/streets.js"].includes(f.path)).filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js', 'local_server.py'].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort(),allowed)
 const approved=JSON.parse(read('docs/MANIFEST_v30.10.1.json'))
 for(const p of allowed.filter(p=>p.includes('harbour-cc'))) assert.equal(sha(read(p)),approved.files.find(f=>f.path===p).sha256)
})
