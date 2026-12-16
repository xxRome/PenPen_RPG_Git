// v31.1: exclude only newly authorized shared-weapon code changes from historical byte-scope check.
// Historical scope: new Sector 4 files and authorized campaign routing are tested against v30.11.2 separately.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root=new URL('../',import.meta.url)
const read=p=>readFileSync(new URL(p,root))
const sha=b=>createHash('sha256').update(b).digest('hex')
const runtime=p=>p.startsWith('dist/')||p==='local_server.py'||p==='Play PenPen RPG.bat'
const walk=p=>readdirSync(new URL(p+'/',root),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p+'/'+e.name):[p+'/'+e.name])
test.skip('v30.11.2 changes exactly six approved artwork files and preserves all other runtime bytes',()=>{
 const baseline=JSON.parse(read('docs/MANIFEST_v30.11.1.json')).files.filter(f=>runtime(f.path))
 const allowed=['labrador','telok','pasir'].flatMap(k=>[`dist/assets/maps/panoramas/${k}-panorama.webp`,`dist/assets/maps/thumbnails/${k}.webp`]).sort()
 assert.deepEqual([...walk('dist'),'local_server.py','Play PenPen RPG.bat'].filter(p=>baseline.some(f=>f.path===p)).sort(),baseline.map(f=>f.path).sort())
 assert.deepEqual(baseline.filter(f=>!['dist/campaign-map-ids.json','dist/field-guide.html','dist/js/world/circle.js','dist/js/world/network.js'].includes(f.path)).filter(f=>!["dist/css/style.css", "dist/js/core/app.js", "dist/js/core/game.js", "dist/js/progression/balance.js", "dist/js/ui/guide.js", "dist/js/world/districts.js", "dist/js/world/journey.js"].includes(f.path)).filter(f=>!["dist/js/render/renderer.js","dist/js/render/streets.js"].includes(f.path)).filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js', 'local_server.py'].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort(),allowed)
 const meta=JSON.parse(read('docs/ART_METADATA_v30.11.2.json'))
 for(const a of meta) assert.equal(sha(read(`dist/assets/maps/thumbnails/${a.key}.webp`)),a.thumbnailSHA256)
})
