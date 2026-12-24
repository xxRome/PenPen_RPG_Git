// v31.1: exclude only newly authorized shared-weapon code changes from historical byte-scope check.
// v42.23: ground-band fix pack CCL-1 — the Nicoll Highway panorama/thumbnail
// below were replaced with band-thinned edits (art only, geometry unchanged);
// its ART_METADATA_v30.12.1 panorama/thumbnail hashes are refreshed to the
// installed ground-fix-ccl1 art.
// v42.28: ground-band fix pack FORECOURT — the Esplanade panorama/thumbnail
// were replaced with a band-thinned edit under xxRome's forecourt-inclusive
// ruling (art only, geometry unchanged); its ART_METADATA_v30.12.1
// panorama/thumbnail hashes are refreshed to the installed
// ground-fix-forecourt art (hashes + status only, as for nicoll above).
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout} from '../dist/js/core/data.js'
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),sha=b=>createHash('sha256').update(b).digest('hex')
const walk=p=>readdirSync(new URL(p+'/',root),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p+'/'+e.name):[p+'/'+e.name])
const runtime=p=>p.startsWith('dist/')||p==='local_server.py'||p==='Play PenPen RPG.bat'
test.skip('v30.12.1 changes only the five supplied panoramas and thumbnails',()=>{
 const baseline=JSON.parse(read('docs/MANIFEST_v30.12.json')).files.filter(f=>runtime(f.path))
 const keys=['stadium','nicoll','promenade','esplanade','bras']
 const allowed=keys.flatMap(k=>[`dist/assets/maps/panoramas/${k}-panorama.webp`,`dist/assets/maps/thumbnails/${k}.webp`]).sort()
 assert.deepEqual([...walk('dist'),'local_server.py','Play PenPen RPG.bat'].filter(p=>baseline.some(f=>f.path===p)).sort(),baseline.map(f=>f.path).sort())
 assert.deepEqual(baseline.filter(f=>!['dist/campaign-map-ids.json','dist/field-guide.html','dist/js/world/circle.js'].includes(f.path)).filter(f=>!["dist/css/style.css", "dist/js/core/app.js", "dist/js/core/game.js", "dist/js/progression/balance.js", "dist/js/ui/guide.js", "dist/js/world/districts.js", "dist/js/world/journey.js", "dist/js/world/network.js"].includes(f.path)).filter(f=>!["dist/js/render/renderer.js","dist/js/render/streets.js"].includes(f.path)).filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js', 'local_server.py'].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort(),allowed)
 const meta=JSON.parse(read('docs/ART_METADATA_v30.12.1.json'))
 assert.deepEqual(meta.map(a=>a.key).sort(),keys.sort())
 for(const a of meta){
  const p=`dist/assets/maps/panoramas/${a.key}-panorama.webp`, t=`dist/assets/maps/thumbnails/${a.key}.webp`
  assert.equal(sha(read(p)),a.panoramaSHA256);assert.equal(sha(read(t)),a.thumbnailSHA256)
  const id=[17,41,16,15,14].find(i=>stages[i].bg===a.key);assert.ok(id)
  assert.deepEqual(a.target,[stages[id].length,stages[id].backgroundHeight])
  assert.equal(Math.min(...layout(id).platforms.map(p=>p.y)),({17:-624,41:-624,16:-656,15:-468,14:-468})[id])
 }
})
