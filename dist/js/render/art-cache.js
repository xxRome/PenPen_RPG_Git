import {penmanArt} from '../combat/penman-adapter.js'
import {acousticArt} from '../combat/scoopen-adapter.js'
import {artPath} from '../core/asset-paths.js'
import {stages,heroes} from '../core/data.js'
import {coast,neighbor} from '../world/network.js'
import {catalogue} from '../progression/supplies.js'
import {moveArt} from './battle-art.js'
import {names,icon} from '../ui/icons.js'
import {perfSnapshot} from '../core/perf.js'

export const MAP_CACHE_LIMIT=3
export const DECODE_LIMIT=6
const enemyAssets=z=>[...new Set([...z.mobs,...(z.guardian?[z.guardian]:[])])].map(n=>[n,artPath.enemy(n)])
export function mapAssets(id){
  const z=stages[id]
  if(!z)throw new RangeError('Unknown map '+id)
  // Blank-background maps (the v40.00 DTL forks) have no panorama file at
  // all — streets.js paints the grey blank instead of loading one.
  // v43.11: a zone may declare extra prop art (T3's signs, station,
  // gate and PenPens) as [key, url] pairs in z.artAssets.
  return [...(z.blankBackground?[]:[[z.bg,artPath.panorama(z.bg)]]),...(z.artAssets??[]),...enemyAssets(z)]
}
export function sharedAssets(){
  return [
    ['cast',artPath.atlas('cast')],
    ...['cloud1', 'cloud2', 'cloud3', 'cloud4', 'disk2', 'disk3', 'disk4', 'lens2', 'lens3', 'lens4'].map(k=>[k,`assets/effects/materials/${k}.webp`]),
    // v37.7: Hehe Big Bang assets (Kujipen pack) — falling-object bodies, burst
    // sprites, the Lagoon Nebula panel photo and the shared comet-tail sprite.
    ...['stone', 'rock', 'boulder', 'asteroid'].flatMap(k=>[0, 1].map(v=>[`sf-${k}-${v}`, `assets/skills/kujipen/sfart-${k}-${v}.webp`])),
    ['sf-bg', 'assets/skills/kujipen/starfall-bg-lagoon-nebula.webp'],
    ['sf-tail', 'assets/skills/kujipen/xdeb-comettail.webp'],
    ...[['burst', 'star-burst'], ['fire', 'nebula-fireball'], ['star', 'collapse-star'], ['ring', 'shockwave-ring'], ['sing', 'singularity'], ['ember', 'ember-mote']].map(([k, f])=>[`mt2-${k}`, `assets/skills/kujipen/mt2-${f}.webp`]),
    ...['stone', 'rock', 'boulder', 'asteroid', 'comet'].flatMap(k=>[0, 1].map(v=>[`xdeb-${k}-${v}`, `assets/skills/kujipen/xdeb-${k}-${v}.webp`])),
    ['tuna',artPath.equipment('tuna')],
    // v56.02: shopfront gear icons are per equipment TYPE (the Armoury
    // shows the universal 'weapon' icon; Uniqlo shows top/bottom/hat).
    ...['top','bottom','hat','weapon'].map(k=>['gear-'+k,artPath.equipment(k)]),
    ...['hedge','tropics','chest','bench','bicycle','shelter'].map(n=>[n,artPath.scenery(n)]),
    // Storefront artwork (2026-12-21): image fronts replace the code-drawn
    // shops in portals.js, which falls back to drawing when a key is absent.
    ...[['shop-hawker','hawker'],['shop-kopi','kopi-teh'],['shop-armoury','penpen-armoury'],['shop-uniqlo','uniqlo'],['shop-home','family-home'],['shop-enhance','enhancement-workshop'],['shop-training','training-grounds'],['shop-board','adventure-board'],['shop-rest','tampines-rest-area'],['shop-dome','bayfront-dome-rest'],['shop-expo-rest','expo-rest-area']].map(([k,f])=>[k,artPath.shop(f)]),
    // v42.31: Bukit Panjang's taxi-stand portal artwork (portals.js
    // taxistand) — a shared asset like the shop fronts, not a map asset.
    ['portal-taxi',artPath.shop('bukit-panjang-taxi-stand')],
    ['portal-vortex',artPath.shop('portal-vortex')],
    // v42.32: the locked per-line MRT portal models (portals.js
    // entrance) — one shared asset per line, chosen by the
    // destination's line; the code-drawn stairwell stays as fallback.
    ...[['portal-nel','portal-nel'],['portal-ccl','portal-ccl'],['portal-dtl','portal-dtl']].map(([k,f])=>[k,artPath.shop(f)]),
    // v43.00: EWL portal artwork — the green EWL station model (joins
    // the per-line models above), the Grab ride pickup and the Changi
    // T3 facade gate (portals.js grabStand / t3Facade).
    ...[['portal-ewl','portal-ewl'],['portal-grab','portal-grab'],['portal-t3','portal-t3']].map(([k,f])=>[k,artPath.shop(f)]),
    // v44.00: NSL portal artwork — the red NSL station model joins the
    // per-line models above (portals.js entrance / transferTotem).
    ['portal-nsl',artPath.shop('portal-nsl')],
    // Platform top-surface textures (2026-12-22): generated tiles drawn
    // sheared onto the v38.12 slabs in streets.js, which falls back to
    // the flat top fill when a key is absent. No top-track tile: no map
    // uses the track theme (palette entry only).
    // v50.36: 'cement' joins the tiles — Hougang Village's per-map
    // platform override texture (zone.platformTile in streets.js).
    ...['plaza','digital','park','heritage','railway','market','harbour','street','mall','campus','water','riverside','river','garden','bazaar','walkway','kampong','cement'].map(t=>['platform-top-'+t,artPath.platform('top-'+t)]),
    // v54: body preloads run p0..p<roster-1> — derived from the roster.
    ...Array.from({length:heroes.length},(_,i)=>['p'+i,artPath.body(i)]),
    // Rehearsal uses the Punggol Coast encounter, irrespective of current map.
    ...enemyAssets(stages[coast]),
    ...[...new Set(catalogue.map(item=>item.pic))].map(k=>['item-'+k,artPath.consumable(k)]),
    ...moveArt.map(n=>[n,artPath.move(n)]),
    ...names.map(n=>[n,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon(n))])
  ]
}
export function adjacentMaps(id){
  return [...new Set(stages[id].exits.map(e=>neighbor(id,e.step)).filter(n=>n>=0&&n!==id))]
    .sort((a,b)=>Number(b===stages[id].right)-Number(a===stages[id].right))
}
async function decodeArt(name,url){
  for(let attempt=0;attempt<3;attempt++){
    const pic=new Image()
    pic.src=attempt&&!url.startsWith('data:')?url+'?retry='+attempt:url
    try{await pic.decode();return pic}
    catch(cause){
      if(attempt===2)throw new Error('Unable to load '+name,{cause})
      await new Promise(resolve=>setTimeout(resolve,200*(attempt+1)))
    }
  }
}
// One queue, deduplicated by artwork key. Foreground requests outrank queued
// preloads; already decoding images cannot safely be interrupted.
export class ArtCache{
  constructor({decode=decodeArt,limit=MAP_CACHE_LIMIT,concurrency=DECODE_LIMIT}={}){
    if(!Number.isInteger(limit)||limit<1||!Number.isInteger(concurrency)||concurrency<1)
      throw new RangeError('Invalid artwork cache limits')
    this.decode=decode;this.limit=limit;this.concurrency=concurrency
    this.art=Object.create(null);this.shared=new Set(sharedAssets().map(([key])=>key))
    this.maps=new Map();this.jobs=new Map();this.active=0;this.clock=0
    this.current=null;this.generation=0;this.preloadTask=null
  }
  request(key,url,priority){
    if(Object.hasOwn(this.art,key))return Promise.resolve(this.art[key])
    const existing=this.jobs.get(key)
    if(existing){existing.priority=Math.min(existing.priority,priority);return existing.promise}
    let resolve,reject
    const promise=new Promise((a,b)=>{resolve=a;reject=b})
    this.jobs.set(key,{key,url,priority,promise,resolve,reject,running:false})
    this.pump()
    return promise
  }
  pump(){
    while(this.active<this.concurrency){
      const job=[...this.jobs.values()].filter(j=>!j.running).sort((a,b)=>a.priority-b.priority)[0]
      if(!job)return
      job.running=true;this.active++
      Promise.resolve().then(()=>this.decode(job.key,job.url)).then(pic=>{
        this.art[job.key]=pic;job.resolve(pic)
      },err=>job.reject(err)).finally(()=>{
        this.jobs.delete(job.key);this.active--;this.trim();this.pump()
      })
    }
  }
  async loadShared(){
    await Promise.all([acousticArt.ready(),penmanArt.ready()])
    const results=await Promise.allSettled(sharedAssets().map(([key,url])=>this.request(key,url,0)))
    const failure=results.find(r=>r.status==='rejected')
    if(failure)throw failure.reason
    if(typeof document!=='undefined'&&!this.art.shade){
      const shade=document.createElement('canvas')
      shade.width=160;shade.height=Math.round(160*this.art.p2.height/this.art.p2.width)
      const c=shade.getContext('2d')
      c.drawImage(this.art.p2,0,0,shade.width,shade.height)
      c.globalCompositeOperation='source-atop';c.fillStyle='#2a0645d9'
      c.fillRect(0,0,shade.width,shade.height);this.art.shade=shade;this.shared.add('shade')
    }
    // v37.9 (parked #11, xxRome-directed): Kuji Double's clone is NOT the
    // violet shade — it is the p2 model itself with a source-atop
    // rgba(22,15,48,0.30) darkening pass, drawn at flat 0.70 opacity.
    if(typeof document!=='undefined'&&!this.art.clone&&this.art.p2){
      const clone=document.createElement('canvas')
      clone.width=160;clone.height=Math.round(160*this.art.p2.height/this.art.p2.width)
      const cc=clone.getContext('2d')
      cc.drawImage(this.art.p2,0,0,clone.width,clone.height)
      cc.globalCompositeOperation='source-atop';cc.fillStyle='rgba(22,15,48,0.30)'
      cc.fillRect(0,0,clone.width,clone.height);this.art.clone=clone;this.shared.add('clone')
    }
  }
  ready(id){return this.maps.get(id)?.ready===true}
  // Set the new current map immediately, before starting asynchronous work.
  activate(id){
    mapAssets(id)
    this.current=id;this.generation++
    const result=this.ensure(id,0)
    this.trim()
    return result
  }
  ensure(id,priority=1){
    const existing=this.maps.get(id)
    if(existing){
      existing.used=++this.clock
      if(priority===0)for(const [key] of existing.assets){
        const job=this.jobs.get(key);if(job)job.priority=0
      }
      return existing.promise
    }
    const entry={assets:mapAssets(id),used:++this.clock,ready:false}
    this.maps.set(id,entry)
    entry.promise=Promise.allSettled(entry.assets.map(([key,url])=>this.request(key,url,priority))).then(results=>{
      const failure=results.find(r=>r.status==='rejected')
      if(failure){this.maps.delete(id);this.trim();throw failure.reason}
      entry.ready=true;this.trim();return this.art
    })
    return entry.promise
  }
  trim(){
    // Pending entries may temporarily exceed the limit; never evict a map
    // mid-decode or the active map. The settled cache is strictly bounded.
    while(this.maps.size>this.limit){
      const victim=[...this.maps].filter(([id,e])=>id!==this.current&&e.ready).sort((a,b)=>a[1].used-b[1].used)[0]
      if(!victim)break
      this.maps.delete(victim[0])
    }
    const keep=new Set(this.shared)
    for(const e of this.maps.values())for(const [key] of e.assets)keep.add(key)
    for(const key of Object.keys(this.art))if(!keep.has(key)&&!this.jobs.has(key))delete this.art[key]
  }
  preloadNeighbors(){
    const generation=this.generation,id=this.current
    const previous=this.preloadTask
    const run=async()=>{
      if(previous)await previous
      if(generation!==this.generation||!this.ready(id))return
      for(const next of adjacentMaps(id).slice(0,Math.max(0,this.limit-1))){
        if(generation!==this.generation)return
        try{await this.ensure(next,1)}catch{/* Foreground travel will retry. */}
      }
    }
    // v55.07: in Performance mode the neighbour preload waits for an idle
    // slot so boot/first-input never competes with panorama decodes.
    if(perfSnapshot().idlePreload&&typeof requestIdleCallback!=='undefined'){
      this.preloadTask=new Promise(res=>{
        requestIdleCallback(()=>{run().then(res,res)},{timeout:2500})
      })
    }else this.preloadTask=run()
    return this.preloadTask
  }
}
export async function loadArt(id=coast){
  // v55.07: Performance mode runs a 2-map cache (each panorama decodes to
  // ~24-27MB); full quality keeps the long-standing limit of 3.
  const cache=new ArtCache({limit:perfSnapshot().mapLimit})
  await Promise.all([cache.loadShared(),cache.activate(id)])
  return cache
}
