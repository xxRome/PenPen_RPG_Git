import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const read=p=>readFileSync(new URL('../'+p,import.meta.url))
const sha=b=>createHash('sha256').update(b).digest('hex')
const maps=['harbour-cc','keppel','telok','labrador','pasir']
const art=maps.flatMap(bg=>[`dist/assets/maps/panoramas/${bg}-panorama.webp`,`dist/assets/maps/thumbnails/${bg}.webp`]).sort()
test('final art changes exactly ten runtime assets against preview; all code and launcher preserved',()=>{
 const m=JSON.parse(read('docs/MANIFEST_v30.8-preview.json'))
 assert.deepEqual(m.files.filter(f=>f.path.startsWith('dist/')||f.path==='local_server.py'||f.path==='Play PenPen RPG.bat').filter(f=>!['dist/js/world/network.js','dist/js/world/journey.js','local_server.py',...['hawpar','kent','onenorth','buona','holland','botanic','bishan','lorong','serangoon-cc','taiseng','macpherson','paya'].flatMap(bg=>[`dist/assets/maps/panoramas/${bg}-panorama.webp`,`dist/assets/maps/thumbnails/${bg}.webp`])].includes(f.path)).filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort(),art)
})
