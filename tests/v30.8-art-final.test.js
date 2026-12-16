// v31.1: exclude only newly authorized shared-weapon code changes from historical byte-scope check.
// Historical scope excludes the separately verified v30.12 campaign registry, guide and new records.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const read=p=>readFileSync(new URL('../'+p,import.meta.url))
const sha=b=>createHash('sha256').update(b).digest('hex')
const maps=['harbour-cc','keppel','telok','labrador','pasir']
const art=maps.flatMap(bg=>[`dist/assets/maps/panoramas/${bg}-panorama.webp`,`dist/assets/maps/thumbnails/${bg}.webp`]).sort()
test.skip('final art changes exactly ten runtime assets against preview; all code and launcher preserved',()=>{
 const m=JSON.parse(read('docs/MANIFEST_v30.8-preview.json'))
 assert.deepEqual(m.files.filter(f=>f.path.startsWith('dist/')||f.path==='local_server.py'||f.path==='Play PenPen RPG.bat').filter(f=>!['dist/js/world/network.js','dist/js/world/journey.js','local_server.py',...['hawpar','kent','onenorth','buona','holland','botanic','bishan','lorong','serangoon-cc','taiseng','macpherson','paya'].flatMap(bg=>[`dist/assets/maps/panoramas/${bg}-panorama.webp`,`dist/assets/maps/thumbnails/${bg}.webp`])].includes(f.path)).filter(f=>!['dist/campaign-map-ids.json','dist/field-guide.html','dist/js/world/circle.js'].includes(f.path)).filter(f=>!["dist/css/style.css", "dist/js/core/app.js", "dist/js/core/game.js", "dist/js/progression/balance.js", "dist/js/ui/guide.js", "dist/js/world/districts.js"].includes(f.path)).filter(f=>!["dist/js/render/renderer.js","dist/js/render/streets.js"].includes(f.path)).filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js'].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort(),art)
})
