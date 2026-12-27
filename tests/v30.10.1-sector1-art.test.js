// v31.1: exclude only newly authorized shared-weapon code changes from historical byte-scope check.
// Historical scope: new Sector 4 files and authorized campaign routing are tested against v30.11.2 separately.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,layout} from '../dist/js/core/data.js'
import {artPath} from '../dist/js/core/asset-paths.js'
const read=p=>readFileSync(new URL('../'+p,import.meta.url))
const sha=b=>createHash('sha256').update(b).digest('hex')
const ids=[33,34,35,29,36]
const allowed=ids.flatMap(id=>[artPath.panorama(stages[id].bg),artPath.thumbnail(stages[id].bg)].map(p=>'dist/'+p)).sort()
test.skip('Sector 1 refresh changes exactly ten runtime art files relative to v30.10; game code, server, launcher unchanged',()=>{
 const baseline=JSON.parse(read('docs/MANIFEST_v30.10.json'))
 const actual=baseline.files.filter(f=>f.path.startsWith('dist/')||f.path==='local_server.py'||f.path==='Play PenPen RPG.bat').filter(f=>!['dist/campaign-map-ids.json','dist/field-guide.html','dist/js/world/circle.js','dist/js/world/network.js'].includes(f.path)).filter(f=>!["dist/css/style.css", "dist/js/core/app.js", "dist/js/core/game.js", "dist/js/progression/balance.js", "dist/js/ui/guide.js", "dist/js/world/districts.js", "dist/js/world/journey.js"].includes(f.path)).filter(f=>!["dist/js/render/renderer.js","dist/js/render/streets.js"].includes(f.path)).filter(f=>!['dist/js/progression/gear.js', 'dist/js/progression/loot.js', 'dist/js/ui/gear-panel.js', 'local_server.py'].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort()
 assert.deepEqual(actual,allowed)
})
test('Sector 1 retains exact geometry and source metadata matches installed art',()=>{
 const meta=JSON.parse(read('docs/ART_METADATA_v30.11.2.json'))
 // v42.06: batch C1 size unification — HarbourFront CCL (33) and Telok
 // Blangah (35) are unified Type B (4000x1800, 6 tiers, top platform
 // -936), Keppel (34) and Labrador Park (29) unified Type A (4000x1500,
 // 4 tiers, top -624); Pasir Panjang (36) is not revamped and keeps its
 // legacy geometry (1800, top -468). The ART_METADATA targets and
 // panorama hashes now describe the installed revamp-c1 art.
 // v42.09: batch C2 size unification — Pasir Panjang (36) is now
 // unified Type A (4000x1500, 4 tiers, top -624); its ART_METADATA
 // entry is refreshed to the installed revamp-c2 art the same way.
 // v42.19: Type B levels 6 -> 5 — HarbourFront CCL (33) and Telok
 // Blangah (35) keep the 1800 height but their top platform is now
 // -780 (5 tiers); the Type A entries are unchanged.
 // v42.21: ground-band fix pack CCL-2 — Labrador Park (29) and Pasir
 // Panjang (36) panoramas/thumbnails replaced with band-thinned edits
 // (art only, geometry unchanged); their ART_METADATA hashes are
 // refreshed to the installed ground-fix-ccl2 art the same way.
 // v42.23: ground-band fix pack CCL-1 — HarbourFront CCL (33) and Telok
 // Blangah (35) panoramas/thumbnails replaced with band-thinned edits
 // (art only, geometry unchanged); their ART_METADATA hashes are
 // refreshed to the installed ground-fix-ccl1 art the same way.
 // v42.36: platform-layout rollout Batch 2 — all five maps are
 // rebuilt at the rollout spec (185 campaign spacing; Type B 4
 // tiers, top -740; Type A 3 tiers, top -555); heights/lengths and
 // the installed art are unchanged, only the top-platform pins move.
 const exact={33:[1700,-740],35:[1700,-740],34:[1400,-555],29:[1400,-555],36:[1400,-555]} // v50.14: all five take the SG regen heights (Type B 1700 / Type A 1400, Korea realistic grade); top platforms unchanged; ART_METADATA targets + panorama/thumbnail hashes refreshed to the installed regen art
 // v50.42: CCL offset part 1 — Keppel (34), Labrador Park (29) and Pasir Panjang (36) panoramas/thumbnails replaced with the new-spec offset art (art only; heights, lengths, top platforms unchanged); their ART_METADATA_v30.11.2 entries (panorama/thumbnail/source hashes, source + status) refreshed to the installed offset art; HarbourFront CCL (33) and Telok Blangah (35) entries unchanged until offset part 2
 // v50.50: CCL full-180 — all five Sector 1 maps (HarbourFront CCL 33, Telok Blangah 35, Keppel 34, Labrador Park 29, Pasir Panjang 36) take the floor-180 offset art (art only; heights, lengths, top platforms unchanged) and their ART_METADATA_v30.11.2 entries (panorama/thumbnail/source hashes, source + status) are refreshed to the installed floor-180 art
 for(const id of ids){const z=stages[id],m=layout(id),a=meta.find(q=>q.key===z.bg)
  assert.equal(z.length,4000); assert.equal(z.backgroundHeight,exact[id][0])
  assert.equal(Math.min(...m.platforms.map(q=>q.y)),exact[id][1])
  assert.deepEqual(a.target,[4000,z.backgroundHeight]); assert.equal(a.panoramaSHA256,sha(read('dist/'+artPath.panorama(z.bg))))
 }
})
