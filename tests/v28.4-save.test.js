import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {SaveActions} from '../dist/js/save/save-actions.js'
import {openDiskSave} from '../dist/js/save/disk-save.js'
import {Adventure} from '../dist/js/core/game.js'
import {heroes,stages} from '../dist/js/core/data.js'
import {activeSector} from "../dist/js/world/circle.js"
import {displayName} from "../dist/js/world/network.js"

const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}}

test('manual save is exclusive, waits for completion, and allows later autosaves',async()=>{
  const pending=deferred(),writes=[]
  const flow=new SaveActions(confirm=>{writes.push(confirm);return confirm?pending.promise:Promise.resolve(true)})
  const job=flow.manual()
  assert.ok(flow.busy)
  assert.equal(await flow.auto(),false)
  assert.equal(await flow.manual(true),false)
  assert.deepEqual(writes,[true])
  pending.resolve(true)
  assert.equal(await job,true)
  assert.equal(flow.blocked,false)
  assert.equal(await flow.auto(),true)
  assert.deepEqual(writes,[true,false])
})
test('failed or rejected Save & Quit keeps the game open; success blocks further writes',async()=>{
  let calls=0
  const flow=new SaveActions(async()=>{calls++;if(calls===1)return false;if(calls===2)throw Error('offline');return true})
  assert.equal(await flow.manual(true),false)
  assert.equal(flow.blocked,false)
  assert.equal(await flow.manual(true),false)
  assert.equal(flow.blocked,false)
  assert.equal(await flow.manual(true),true)
  assert.ok(flow.quit)
  assert.equal(await flow.auto(),false)
  assert.equal(await flow.manual(),false)
  assert.equal(calls,3)
})
test('disk adapter requires positive server acknowledgement and rejects stale manual snapshots',async()=>{
  const oldFetch=globalThis.fetch,oldLocation=globalThis.location
  const replies=[
    [200,{ok:true},true],[200,{ok:true,ignored:true},true],
    [200,{ok:true,ignored:true},true],[409,{error:'Another tab owns the save'},true],
    [200,{},true],[200,{ok:true},false]
  ]
  const requests=[]
  globalThis.location={protocol:'http:',hostname:'localhost'}
  globalThis.fetch=async(url,opts)=>{
    if(!opts.method)return new Response(JSON.stringify({session:'abc',save:null}),{headers:{'X-PenPen-Save':'1'}})
    requests.push(JSON.parse(opts.body))
    const [status,body,marker]=replies.shift()
    return new Response(JSON.stringify(body),{status,headers:marker?{'X-PenPen-Save':'1'}:{}})
  }
  try{
    const disk=await openDiskSave()
    await disk.write({test:1},true)
    await disk.write({test:2}) // superseded autosave is harmless
    await assert.rejects(disk.write({test:3},true),/superseded/)
    await assert.rejects(disk.write({test:4},true),/Another tab/)
    await assert.rejects(disk.write({test:5},true),/not confirmed/)
    await assert.rejects(disk.write({test:6},true),/not confirmed/)
    assert.deepEqual(requests.map(x=>x.sequence),[1,2,3,4,5,6])
    assert.ok(requests.every(x=>x.session==='abc'))
  }finally{
    globalThis.fetch=oldFetch
    if(oldLocation===undefined)delete globalThis.location
    else globalThis.location=oldLocation
  }
})

// Evaluate the actual application menu and save functions without booting the
// renderer. The DOM, storage and browser window are explicit test doubles.
function harness({disk=null,failStorage=false}={}){
  const els=new Map(),writes=new Map(),game=new Adventure(null)
  game.ensureLevel(8)
  const element=id=>{
    if(!els.has(id))els.set(id,{dataset:{},innerHTML:'',textContent:'',open:false,
      classList:{add(){},remove(){}},showModal(){this.open=true},close(){this.open=false}})
    return els.get(id)
  }
  let closed=0,reloaded=0,frames=0
  const app=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
    .replace(/^import .*$/gm,'').split('\nboot().catch(')[0]
  const ctx={
    document:{getElementById:element},window:{close(){closed++}},
    location:{reload(){reloaded++}},requestAnimationFrame(){frames++},
    localStorage:{setItem(k,v){if(failStorage)throw Error('quota');writes.set(k,v)}},
    setTimeout(){return 1},clearTimeout(){},console:{error(){}},performance:{now:()=>0},
    SaveActions,artPath:{portrait:()=>''},gearState:()=>({}),trainingSettings:()=>({}),
    readQuick:()=>({}),writeQuick:()=>JSON.stringify({}),heroes,stages,activeSector,
    // v42.17: app.js renders the pause summary via displayName (network.js).
    displayName,
    HudRefresh:class{},defaults:{interact:'KeyW'},display:()=> 'W',icon:()=>'',compact:String,
    fixture:game,fixtureDisk:disk
  }
  const api=runInNewContext(app+`
    g=fixture;diskSave=fixtureDisk;buttons=[];
    ({openMenu,manualSave,save,saveActions,tick,onKey,modal,sheet,getMenu:()=>menu})
  `,ctx)
  return {api,element,writes,game,closed:()=>closed,reloaded:()=>reloaded,frames:()=>frames}
}
test('actual pause menu saves level 8 and shows successful confirmation without quitting',async()=>{
  const calls=[]
  const h=harness({disk:{async write(snapshot,confirm){calls.push({snapshot:structuredClone(snapshot),confirm})}}})
  h.api.openMenu('pause',{autosave:false})
  assert.match(h.api.sheet.innerHTML,/Save Game/)
  assert.match(h.api.sheet.innerHTML,/Save &amp; Quit/)
  await h.api.manualSave(false)
  assert.equal(calls.length,1)
  assert.equal(calls[0].snapshot.game.level,8)
  assert.equal(calls[0].confirm,true)
  assert.match(h.api.sheet.innerHTML,/saved successfully to disk/)
  assert.equal(h.closed(),0)
  assert.equal(h.api.getMenu(),'pause')
})
test('actual quit flow waits for server, rejects failure and stops simulation and writes only after success',async()=>{
  const pending=deferred()
  let attempts=0
  const h=harness({disk:{async write(){attempts++;if(attempts===1){await pending.promise;throw Error('disk failure')}}}})
  h.api.openMenu('pause',{autosave:false})
  const job=h.api.manualSave(true)
  assert.match(h.api.sheet.innerHTML,/Waiting for save confirmation/)
  assert.equal(h.closed(),0)
  assert.equal(await h.api.save(),false)
  h.api.modal.oncancel({preventDefault(){}})
  assert.ok(h.api.modal.open)
  pending.resolve()
  await job
  assert.equal(h.closed(),0)
  assert.equal(h.api.getMenu(),'pause')
  assert.match(h.api.sheet.innerHTML,/Save not confirmed/)
  await h.api.manualSave(true)
  assert.equal(h.closed(),1)
  assert.equal(h.api.getMenu(),'quit')
  assert.match(h.api.sheet.innerHTML,/safely close this tab/)
  assert.ok(h.element('hud').inert)
  assert.equal(await h.api.save(),false)
  h.api.tick(10)
  assert.equal(h.frames(),0)
  assert.equal(attempts,2)
  h.api.sheet.onclick({target:{closest:()=>({dataset:{do:'playAgain'}})}})
  assert.equal(h.reloaded(),1)
})
test('browser-only manual saves persist preferences and warn about private windows; failures never quit',async()=>{
  const h=harness()
  h.api.openMenu('pause',{autosave:false})
  await h.api.manualSave(true)
  assert.equal(JSON.parse(h.writes.get('penpen.starfall.v1')).level,8)
  for(const suffix of ['.keys','.quick','.sound'])assert.ok(h.writes.has('penpen.starfall.v1'+suffix))
  assert.match(h.api.sheet.innerHTML,/private browsing/)
  const failed=harness({failStorage:true})
  failed.api.openMenu('pause',{autosave:false})
  await failed.api.manualSave(true)
  assert.equal(failed.closed(),0)
  assert.match(failed.api.sheet.innerHTML,/Save failed/)
})
