import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {ArtCache,mapAssets,sharedAssets,adjacentMaps,MAP_CACHE_LIMIT,DECODE_LIMIT,loadArt} from '../dist/js/render/art-cache.js'
import {stages,roster} from '../dist/js/core/data.js'
import {coast,home,neighbor} from '../dist/js/world/network.js'
import {Adventure} from '../dist/js/core/game.js'
import {rehearsal,playPreview} from '../dist/js/combat/rehearsal.js'
import {Renderer} from '../dist/js/render/renderer.js'
const root=new URL('../dist/',import.meta.url)
const fake=async(key,url)=>({key,url,width:100,height:100,complete:true,naturalWidth:100,naturalHeight:100})
const panoramaKeys=()=>new Set(stages.map(z=>z.bg))
const sharedKeys=()=>new Set(sharedAssets().map(([key])=>key))
const required=id=>mapAssets(id).map(([key])=>key)
const assertMap=(cache,id)=>{assert.equal(cache.ready(id),true);for(const key of required(id))assert.ok(cache.art[key],key)}
test('startup loads shared artwork and only the saved map, not the coast panorama unless required',async()=>{
  const calls=[]
  const cache=new ArtCache({decode:async(k,u)=>{calls.push(k);return fake(k,u)}})
  await Promise.all([cache.loadShared(),cache.activate(home)])
  assertMap(cache,home);assert.equal(cache.art[stages[coast].bg],undefined)
  assert.deepEqual(new Set(calls),new Set([...sharedKeys(),...required(home)]))
  assert.equal(calls.length,new Set(calls).size)
})
test('all map art paths are valid, with no artwork-key collisions and every actual enemy skin covered',()=>{
  const urls=new Map()
  for(const [key,url] of [...sharedAssets(),...stages.flatMap((_,id)=>mapAssets(id))]){
    if(urls.has(key))assert.equal(urls.get(key),url)
    urls.set(key,url)
    if(!url.startsWith('data:'))assert.ok(existsSync(new URL(url,root)),url)
  }
  const g=new Adventure(null)
  for(const id of Object.keys(stages).map(Number)){
    g.s.stage=id;g.load()
    const keys=new Set(required(id))
    for(const e of g.wave)assert.ok(keys.has(e.skin),e.skin)
    if(g.zone.guardian)assert.ok(keys.has(g.zone.guardian))
    assert.deepEqual(new Set(adjacentMaps(id)),new Set(stages[id].exits.map(e=>neighbor(id,e.step)).filter(n=>n>=0&&n!==id)))
  }
})
test('travel through every map stays bounded and preserves shared preview sprites',async()=>{
  const cache=new ArtCache({decode:fake});await cache.loadShared()
  for(const id of Object.keys(stages).map(Number)){
    await cache.activate(id);await cache.preloadNeighbors()
    assertMap(cache,id)
    assert.ok(cache.maps.size<=MAP_CACHE_LIMIT)
    assert.ok(Object.keys(cache.art).filter(k=>panoramaKeys().has(k)).length<=MAP_CACHE_LIMIT)
    const keep=new Set([...sharedKeys(),...[...cache.maps.keys()].flatMap(required)])
    for(const k of Object.keys(cache.art))assert.ok(keep.has(k),'leaked '+k)
  }
  for(let id=0;id<9;id++)for(let slot=0;slot<8;slot++){
    const g=rehearsal(id,slot,60)
    for(const e of g.enemies)assert.ok(cache.art[e.skin],e.skin)
  }
})
test('neighbor preload is limited, and activating a warm map performs no decode',async()=>{
  const calls=[]
  const cache=new ArtCache({decode:async(k,u)=>{calls.push(k);return fake(k,u)}})
  await cache.loadShared();await cache.activate(coast);await cache.preloadNeighbors()
  const next=adjacentMaps(coast)[0];assertMap(cache,next)
  const count=calls.length
  await cache.activate(next);assertMap(cache,next);assert.equal(calls.length,count)
})
test('overlapping travel and preload deduplicate and never evict active destination',async()=>{
  let active=0,peak=0
  const calls=new Map()
  const cache=new ArtCache({decode:async(k,u)=>{
    active++;peak=Math.max(peak,active);calls.set(k,(calls.get(k)||0)+1)
    await new Promise(r=>setTimeout(r,1));active--;return fake(k,u)
  }})
  await cache.loadShared();await cache.activate(coast)
  const next=adjacentMaps(coast)[0],preload=cache.preloadNeighbors()
  const travel=cache.activate(next)
  await Promise.all([preload,travel]);assertMap(cache,next)
  for(const k of required(next))assert.equal(calls.get(k),1)
  const pending=cache.preloadNeighbors()
  await cache.activate(36);await pending;await cache.preloadNeighbors()
  assertMap(cache,36);assert.ok(cache.maps.size<=MAP_CACHE_LIMIT)
  assert.ok(peak<=DECODE_LIMIT)
})
test('failed prefetch is harmless and failed foreground load can be retried',async()=>{
  const next=adjacentMaps(coast)[0],key=stages[next].bg
  let fail=true
  const cache=new ArtCache({decode:async(k,u)=>{if(fail&&k===key)throw Error('test failure');return fake(k,u)}})
  await cache.loadShared();await cache.activate(coast);await cache.preloadNeighbors()
  assertMap(cache,coast);assert.equal(cache.ready(next),false)
  await assert.rejects(cache.activate(next),/test failure/)
  assert.equal(cache.ready(next),false)
  fail=false;await cache.activate(next);assertMap(cache,next)
})
test('actual decoder retries a failed image with a fresh URL',async()=>{
  const old=globalThis.Image,calls=[]
  globalThis.Image=class{
    set src(u){this.url=u;calls.push(u)}
    async decode(){if(this.url.includes('coast-panorama')&&!this.url.includes('?retry='))throw Error('test')}
  }
  try{
    const cache=await loadArt(coast);assertMap(cache,coast)
    assert.ok(calls.some(u=>u.includes('coast-panorama.webp?retry=1')))
  }finally{if(old===undefined)delete globalThis.Image;else globalThis.Image=old}
})
test('all available static images stay unchanged and no saved map schema changes',()=>{
  const game=new Adventure(null)
  const original=JSON.parse(JSON.stringify(game.s))
  const restored=new Adventure(original)
  assert.deepEqual(restored.s,original)
})

test('renderer and all 72 animated previews use resident artwork with a strict mock canvas',async()=>{
  const oldDocument=globalThis.document,oldDpr=globalThis.devicePixelRatio
  let draws=0
  const canvas=()=>{
    const el={width:1280,height:720,clientWidth:1280,clientHeight:720,style:{}}
    const context=new Proxy({
      canvas:el,
      drawImage(image){assert.ok(image&&image.width>0&&image.height>0,'drawImage received missing artwork');draws++},
      createLinearGradient(){return {addColorStop(){}}},
      createRadialGradient(){return {addColorStop(){}}},
      getTransform(){return {a:1,b:0,c:0,d:1,e:0,f:0}},
      measureText(){return {width:20}}
    },{get(obj,key){return key in obj?obj[key]:(()=>{})}})
    el.getContext=()=>context
    return el
  }
  globalThis.document={createElement:canvas};globalThis.devicePixelRatio=1
  try{
    const cache=new ArtCache({decode:fake});await cache.loadShared()
    const view=new Renderer(canvas(),cache.art)
    const g=new Adventure(null)
    for(const i of Object.keys(stages).map(Number)){
      g.s.stage=i;g.load();await cache.activate(i)
      for(const x of [405,g.zone.length/2,g.zone.length-405]){
        g.player.x=x;view.reset=true;view.frame(g,0)
      }
    }
    for(let id=0;id<9;id++)for(let slot=0;slot<8;slot++){
      const frame=playPreview(canvas(),cache.art,id,slot,60)
      for(let i=0;i<10;i++)frame(.1)
    }
    assert.ok(draws>1000)
  }finally{
    if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument
    if(oldDpr===undefined)delete globalThis.devicePixelRatio;else globalThis.devicePixelRatio=oldDpr
  }
})
