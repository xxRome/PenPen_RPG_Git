// v43.01 Expo EWL rest-house sign fix (xxRome): the Expo EWL hub's
// rest node used the shared rest-house asset, whose baked sign reads
// 'TAMPINES REST AREA'. It now wears a bespoke Expo rest-house asset
// (sign 'EXPO REST AREA') via node.expoRest — the Bayfront dome
// (v42.29) precedent. The shared asset and every other rest node are
// untouched.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {stages} from '../dist/js/core/data.js'
import {activeMapIds} from '../dist/js/world/network.js'
import {sharedAssets} from '../dist/js/render/art-cache.js'

test('v43.01: Expo EWL rest node carries the expoRest flag, name and position unchanged',()=>{
  const z=stages[77]
  const rest=z.nodes.find(n=>n.service==='rest')
  assert.deepEqual(rest,{service:'rest',name:'Expo Rest Area',x:1250,y:0,expoRest:true})
  assert.equal(z.restName,'Expo Rest Area')
  assert.equal(z.restArea,true)
})

test('v43.01: the Expo rest-house asset is registered and on disk',()=>{
  const entry=sharedAssets().find(([k])=>k==='shop-expo-rest')
  assert.ok(entry,'shop-expo-rest registered in sharedAssets')
  assert.ok(entry[1].endsWith('assets/shops/expo-rest-area.webp'),entry[1])
  assert.ok(existsSync(new URL('../dist/assets/shops/expo-rest-area.webp',import.meta.url)))
})

test('v43.01: no other rest node carries expoRest; Bayfront dome and Tampines rest are untouched',()=>{
  for(const id of activeMapIds){
    if(id===77)continue
    for(const n of stages[id].nodes||[])if(n.service==='rest')assert.ok(!n.expoRest,`${stages[id].name} rest node must not carry expoRest`)
  }
  const bayfront=stages[32].nodes.find(n=>n.service==='rest')
  assert.deepEqual(bayfront,{service:'rest',name:'Gardens by the Bay Conservatories',x:1250,y:0,dome:true})
  const tampines=stages[59].nodes.find(n=>n.service==='rest')
  assert.deepEqual(tampines,{service:'rest',name:'Tampines Rest Area',x:700,y:0})
  // The shared rest-house registration still points at the Tampines asset.
  const shared=sharedAssets().find(([k])=>k==='shop-rest')
  assert.ok(shared[1].endsWith('assets/shops/tampines-rest-area.webp'),shared[1])
})
