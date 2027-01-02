import {passportPanel,travelPanel,resultsPanel,dungeonPanel,createReturnCountdown} from '../ui/dungeons.js'
import {AIRPORT_SOUVENIR_ATTACK,airportSouvenir} from '../progression/dungeon-numbers.js'
import {openBackup,backupTransaction} from '../save/browser-backup.js'
import {skillTitle} from '../progression/tiers.js'
import {activeSector} from '../world/circle.js'
import {artPath} from './asset-paths.js'
import {trainingSettings,trainingPanel,boardPanel} from '../world/home.js'
import {openDiskSave} from '../save/disk-save.js'
import {SaveActions} from '../save/save-actions.js'
import {MAX_SAVE_BYTES,portableSave,parsePortableSave,downloadPortableSave} from '../save/portable-save.js'
import {playCast,SKILL_VOLUME} from '../audio/cast-audio.js'
import {createLowHpAlert,playLowHpChime} from '../audio/hp-alert.js'
import {playBossSound} from '../audio/boss-sounds.js'
import {createPenPenFm,resolveFmContext} from '../audio/penpen-fm.js'
import {createEventSfx,playHarpNote,playFlourish} from '../audio/event-sfx.js'
import {createAudioBuses} from '../audio/buses.js'
import {compact} from './numbers.js'
import {gearPanel,gearStore,gearInput,gearState,inventoryPanel} from '../ui/gear-panel.js'
import {title,mobility} from '../progression/classes.js'
import {home,route,circle,dtlWest,dtlEast,stop,homeDiscovered,displayName,hudTrack} from '../world/network.js'
import {T3_DRINKS,T3_LOUNGE} from '../world/t3.js'
import {ROUTES,routeOwned,FLIGHT_DESTINATIONS} from '../world/airports.js'
import {routePanel,routeTabForStage} from '../ui/guide.js'
import '../ui/tutorial-ui.js' // v50.00: registers globalThis.__tutorialUI (app.js uses the bridge — the import-stripped test harness cannot see module bindings)
import {positionHint} from '../render/portals.js'
import {nearestStorefront,storefrontPhrase,positionShopHint} from '../ui/storefront-hint.js'
import {zoneHpLine} from '../ui/zone-hp.js'
import {buildBar,Hotbar} from '../ui/hotbar.js'
import {updateCastLabel,positionCastLabel} from '../ui/cast-label.js'
import {HudRefresh} from '../ui/hud-refresh.js'
import {statsPanel,skillsPanel,inventory,pathPanel} from '../ui/panels.js'
import {defaults,readKeys,display,normalise,changeKey,bindingsPanel,readQuick,writeQuick,shortcutSlot,aliases} from '../ui/controls.js'
import {playPreview} from '../combat/rehearsal.js'
import {direction} from '../world/journey.js'
import {ap,sp,profile,allocatedAP,saveVersion,spell,unlock} from '../progression/progression.js'
import {heroes,stages} from './data.js'
import {items,recoveryLabel,supplySellPrice,sellAllQuote} from '../progression/supplies.js'
import {Adventure} from './game.js'
import {devMode,toggleDevMode,attachDevMode} from './devmode.js'
import {initEditor,applyBootOverrides,configureEditor} from './editor.js'
import {layout} from './data.js'
import {mobMaxFor,MAP_MOB_MAX,respawnWait} from '../world/mob-spawns.js'
import {icon,skillArt} from '../ui/icons.js'
import {Renderer} from '../render/renderer.js'
import {loadArt} from '../render/art-cache.js'
import {perfMode,setPerfMode,perfFrame,perfSnapshot,perfOnActive} from './perf.js'

const GAME_VERSION='v58.04' // shown in the pause menu; bump together with the changelog rename on every version commit
const portrait=artPath.portrait
const $=id=>document.getElementById(id)
const modal=$('modal'),sheet=$('sheet'),storageKey='penpen.starfall.v1'
const set=(id,value)=>{const el=$(id);if(el.textContent!==String(value))el.textContent=value}
const keys=new Map(),pointers=new Map(),autoKeys=new Map(),held={},skillHolds=new Map() // v37.3: key/pointer id -> held combo slot (0/1/2) for hold-to-cast; v41.19/v56.23: autoKeys is the Auto toggle's virtual input source
let preview=null,bookOffset=0
let talkNode=null // v50.36: the home-map resident whose talk panel is open (set by the 'talk' event)
let mapTab=null,mapStop=null,mapAirport=null // route map redesign (2026-12-26): active heading tab (null = derive from current stage on open) + selected station / airport card
let workshop=gearState(),training=trainingSettings(),trainingResultShown=null,buyItem=null,sellItem=null,sellFrom=null
let buttons,hotbar,quick=readQuick(null,heroes)
let g,view,chosen,menu,toastTimer,canSave=true,dirty=false,prevTime,uiId,uiZone,uiLine,sound=true,ctx
const hudRefresh=new HudRefresh()
let artCache,mapLoading=false,mapRequest=0,pendingMenu=null
let map={...defaults},waiting=null,bindings={}
const controlKey=storageKey+'.keys',quickKey=storageKey+'.quick'
let diskSave=null,saveRequest=0,saveRetryAfter=0 // fork: autosave backoff after a failed disk write (see persistSave)
let browserDB=null,protectedStorage=false,recovered=false
async function requestPersistence(){
  if(diskSave||protectedStorage)return
  try{
    const storage=navigator.storage
    if(storage?.persist)protectedStorage=await storage.persisted?.()||await storage.persist()
  }catch{} // Browsers may deny the request or disable it in private mode.
}
async function readSave(){
  diskSave=await openDiskSave()
  if(diskSave)return readPrimary()
  let primary,error
  try{primary=readPrimary()}catch(cause){error=cause}
  try{
    if(globalThis.indexedDB)browserDB=await openBackup(indexedDB,storageKey)
    protectedStorage=!!(await navigator.storage?.persisted?.().catch(()=>false))
  }catch(cause){
    console.warn('Browser backup unavailable',cause)
    if(!primary&&localStorage.getItem(storageKey+'.mirrored'))throw new Error('Backup unavailable. Retry before starting a new game.')
  }
  if(primary)return primary
  if(browserDB){
    const backup=await backupTransaction(browserDB)
    if(backup){
      if(!backup.game||!backup.preferences)throw new Error('Invalid recovery copy. Existing data preserved.')
      map=readKeys(JSON.stringify(backup.preferences.keys))
      quick=readQuick(JSON.stringify(backup.preferences.quick),heroes)
      sound=backup.preferences.sound
      recovered=true
      return backup.game
    }
  }
  if(error)throw error
  return null
}
function readPrimary(){
  if(diskSave?.stored){
    const {game,preferences}=diskSave.stored
    map=readKeys(JSON.stringify(preferences.keys))
    quick=readQuick(JSON.stringify(preferences.quick),heroes)
    sound=preferences.sound
    return game
  }
  // First local launch: import browser progress from this same origin.
  // Keep the original browser data untouched as a migration backup.
  try{
    map=readKeys(localStorage.getItem(controlKey))
    quick=readQuick(localStorage.getItem(quickKey),heroes)
  }catch{}
  try{
    sound=localStorage.getItem(storageKey+'.sound')!=='off'
    const raw=localStorage.getItem(storageKey)
    if(raw===null)return null
    const stored=JSON.parse(raw)
    if(!stored||typeof stored!=='object')throw new Error('Invalid game data')
    if(stored&&!stored.campaignVersion){
      try{if(!localStorage.getItem(storageKey+'.backup-v29.1'))localStorage.setItem(storageKey+'.backup-v29.1',raw)}catch{}
    }
    if(!diskSave&&stored&&(stored.version<saveVersion||!stored.psychicVersion||!stored.nelVersion||!stored.sharedBuildVersion)){
      try{localStorage.setItem(storageKey+(!stored.nelVersion?'.backup-v27.1':!stored.sharedBuildVersion?'.backup-v27.2':'.backup-v'+stored.version),raw)}catch{}
    }
    if(stored&&!stored.unifiedAttackVersion){
      try{if(!localStorage.getItem(storageKey+'.backup-v28.4'))localStorage.setItem(storageKey+'.backup-v28.4',raw)}catch{}
    }
    if(stored&&!stored.enhancementVersion){
      try{if(!localStorage.getItem(storageKey+'.backup-v29'))localStorage.setItem(storageKey+'.backup-v29',raw)}catch{}
    }
    if(stored&&!stored.sharedWeaponVersion){
      try{if(!localStorage.getItem(storageKey+'.backup-v31.0'))localStorage.setItem(storageKey+'.backup-v31.0',raw)}catch{}
    }
    if(stored&&stored.skillCapVersion!==1){
      try{if(!localStorage.getItem(storageKey+'.backup-v32.2'))localStorage.setItem(storageKey+'.backup-v32.2',raw)}catch{}
    }
    if(stored&&stored.gearBalanceVersion!==1){
      try{if(!localStorage.getItem(storageKey+'.backup-v32.3'))localStorage.setItem(storageKey+'.backup-v32.3',raw)}catch{}
    }
    if(stored&&stored.earlyXPVersion!==1){
      try{if(!localStorage.getItem(storageKey+'.backup-v34.4'))localStorage.setItem(storageKey+'.backup-v34.4',raw)}catch{}
    }
    return stored
  }catch(cause){
    throw new Error('Browser save could not be read. Existing data preserved.',{cause})
  }
}
const saveActions=new SaveActions(persistSave)
function save(){return saveActions.auto()}
async function persistSave(confirm=false,imported=null){
  if(!g)return false
  const snapshot=imported??{format:1,game:g.s,preferences:{keys:map,quick:JSON.parse(writeQuick(quick)),sound}}
  if(!['x','hp','level','xp','seed','total','round'].every(k=>Number.isFinite(snapshot.game[k]))){
    dirty=true
    if(canSave)cue('Invalid game state · Previous save preserved')
    canSave=false
    return false
  }
  if(diskSave){
    const request=++saveRequest
    dirty=false
    try{
      await diskSave.write(snapshot,confirm,!!imported)
      if(request===saveRequest){canSave=true;saveRetryAfter=0}
      return true
    }catch(err){
      if(request===saveRequest){
        console.error('Local save failed:',err)
        if(canSave)cue('Disk save failed · Check local server console')
        canSave=false;dirty=true
        // Back the autosave interval off for 15s: a save the server keeps
        // rejecting must retry on a sane cadence, not ~once a second
        // forever. Manual saves bypass the interval and still try at once.
        saveRetryAfter=performance.now()+15000
      }
      return false
    }
  }
  try{
    if(confirm||recovered){
      if(imported)localStorage.setItem(storageKey+'.backup-import',JSON.stringify(portableSave(g.s,map,quick,sound)))
      localStorage.setItem(controlKey,JSON.stringify(snapshot.preferences.keys))
      localStorage.setItem(quickKey,JSON.stringify(snapshot.preferences.quick))
      localStorage.setItem(storageKey+'.sound',snapshot.preferences.sound?'on':'off')
    }
    localStorage.setItem(storageKey,JSON.stringify(snapshot.game))
    dirty=false;canSave=true
    if(browserDB){
      const backup=backupTransaction(browserDB,snapshot).then(()=>{
        try{localStorage.setItem(storageKey+'.mirrored','1')}catch{}
      }).catch(err=>console.warn('Browser recovery copy failed',err))
      if(confirm)await backup
    }
    return true
  }catch{
    if(imported){
      // The game key is written last. Restore original preferences if an import failed.
      try{localStorage.setItem(controlKey,JSON.stringify(map));localStorage.setItem(quickKey,writeQuick(quick));localStorage.setItem(storageKey+'.sound',sound?'on':'off')}catch{}
    }
    canSave=false;dirty=true;return false
  }
}

// v56.03: the shared bus chain (audio/buses.js) — MUSIC 0.65 /
// SFX 0.60 -> master 0.9 -> the ONE leveller -> destination,
// built once on the shared context. Every SFX below and in the
// audio modules routes through the SFX bus; PenPen FM routes
// through the MUSIC bus (international region variants share the
// FM module, so they inherit the MUSIC bus by construction). The
// handle is read-only observation for live checks, the
// __penpenFm precedent.
let audioBuses=null
function audioBus(){
  if(!ctx)return null
  if(!audioBuses){audioBuses=createAudioBuses(ctx);globalThis.__penpenBuses=audioBuses}
  return audioBuses
}
const sfx={
  lowNote:[523],midNote:[659],highNote:[784,1047],beat:[392,784],
  coin:[988,1318],swap:[660,880],heal:[523,659,784],
  jump:[392,588],hit:[216],hurt:[190,127],
  slap:[131,78],rain:[740,1108,1479],blink:[1244,1568],slam:[196,98,65],level:[523,659,784,1047,1319],won:[523,784,1047,1175,1319,1568],down:[392,330,262],ui:[740]
}
// v56.03: measured normalisation trims for the sfx table above
// (trim = min(0.14 / loudest-100ms RMS, 0.85 / peak) of the raw
// recipe; tests/volume-v56.03), applied at the source in play().
const SFX_TRIMS={
  lowNote:5.428,midNote:5.428,highNote:4.454,beat:4.455,coin:4.455,swap:4.441,
  heal:4.398,jump:4.445,hit:20.846,hurt:5.485,slap:4.403,rain:4.43,
  blink:4.456,slam:4.393,level:4.397,won:4.406,down:4.392,ui:20.603,
}
function audioOn(){
  if(!sound||!window.AudioContext)return
  if(!ctx)ctx=new AudioContext()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  startFm()
}
// v55.18: PenPen FM (audio/penpen-fm.js) — the continuous lofi
// soundtrack. Starts on the first audio gesture (audioOn above is
// the game's gesture hook: keydown + pointerdown) and never stops
// or restarts; the engine owns only session state (never the save).
// tick() feeds it resolved context facts every frame, muted through
// the same `sound` switch as every other game sound. The state
// handle is read-only observation for live checks, the __devMode
// precedent.
let fm=null
function startFm(){
  if(fm||!ctx)return
  fm=createPenPenFm()
  const f=fmFacts()
  fm.start(ctx,f?resolveFmContext(f):undefined,audioBus()?.music)
  globalThis.__penpenFm=fm
}
function fmFacts(){
  if(!g)return null
  const z=g.zone
  return {
    menu:modal.open?menu:null,
    home:z?.home===true,hub:!!z?.hub&&!z?.dungeon,safeHub:!!z?.safeHub, // v56.04: intl dungeon rooms carry their parent hub id — without the dungeon exclusion they resolved to the hub's relaxed home music instead of grind/boss
    bossAlive:g.enemies.some(m=>m.boss&&m.hp>0),
    stage:g.s.stage,line:z?.line??null,
  }
}
// v56.30: the play() types that are PLAYER SKILL sounds — the shared
// hit every player damage line lands with, Pengu's basic slap, slam /
// quake skill landings, the rain-phase skill, mobility blink casts
// and Scoopen's per-line note cadence. These scale by SKILL_VOLUME
// (audio/cast-audio.js, the same constant the cast sounds use) for
// xxRome's skill cast/hit −40%. Every other type — jump, hurt, heal,
// coin, swap, ui, the level/won/down jingles — is NOT a skill sound
// and keeps its measured v56.03 trim untouched.
const SKILL_SFX=new Set(['hit','slap','slam','rain','blink','lowNote','midNote','highNote','beat'])
function play(type){
  if(!ctx||!sound||!sfx[type])return
  const short=['hit','ui'].includes(type)
  const trim=ctx.createGain();trim.gain.value=(SFX_TRIMS[type]??1)*(SKILL_SFX.has(type)?SKILL_VOLUME:1);trim.connect(audioBus().sfx)
  sfx[type].forEach((f,i)=>{
    const at=ctx.currentTime+i*(short?.035:.085),o=ctx.createOscillator(),amp=ctx.createGain()
    o.type=short||type==='hurt'?'triangle':'sine'
    o.frequency.value=f
    if(type==='jump')o.frequency.exponentialRampToValueAtTime(f*1.6,at+.08)
    amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(short?.042:.076,at+.01)
    amp.gain.exponentialRampToValueAtTime(.0001,at+(short?.095:.31))
    o.connect(amp);amp.connect(trim);o.start(at);o.stop(at+.34)
  })
}
// v55.10: low-HP alert (HP <= 30%) — Am9 chime scheduler + visual
// state, driven ONLY from the live gameplay path in tick(), so it
// inherits the game's normal pause / tab-hidden behaviour with no
// separate rule: no chimes while a menu modal is open or the tab is
// hidden, exactly like every other game sound. The emit follows
// play()'s own gating (a context must exist and sound must be on);
// a still-suspended context skips that beat rather than stacking
// chords up behind the browser autoplay gate. While muted the
// cadence keeps time silently, and unmuting rejoins on the next
// scheduled chime. Death (hp 0) leaves the low state, so the death
// flow takes over and the visuals clear on the same frame.
let hpAlert=null,hpAlertShown=false // created lazily on first use: the import-stripped test harness evals this file without module bindings
function updateHpAlert(now){
  if(!hpAlert)hpAlert=createLowHpAlert()
  const low=hpAlert.update(g.s.hp,g.maxHP,now/1000,()=>{if(ctx&&sound&&ctx.state==='running')playLowHpChime(ctx,ctx.currentTime,audioBus().sfx)})
  // v55.19: the same state change also toggles #hud.lowhp, which
  // lights the yellow glow on the Shift / E supply buttons marked in
  // hotbar.js (data-lowhp) — same state, same hook, no second rule.
  if(low!==hpAlertShown){hpAlertShown=low;$('hpMeter').classList.toggle('lowhp',low);$('lowHpVignette').classList.toggle('on',low);$('hud').classList.toggle('lowhp',low)}
}
// v55.20: event SFX (audio/event-sfx.js) — the Cmaj13 harp ladder
// on every kill / EXP+Tuna gain, and the Clean Electric guitar
// flourish on level-up. The ladder state lives in the module's
// factory closure (session state only, never the save) and advances
// on EVERY kill event, muted or not — the sound switch gates only
// the audible note, mirroring the hp-alert scheduler. A note the
// throttle queued into the future is scheduled on the context clock
// by the same offset it was queued at. The state handle is
// read-only observation for live checks, the __penpenFm precedent.
let eventSfx=null
function onKillEvent(){
  if(!eventSfx){eventSfx=createEventSfx();globalThis.__eventSfx=eventSfx}
  const t=ctx?ctx.currentTime:performance.now()/1000
  const n=eventSfx.kill(t)
  if(n&&ctx&&sound&&ctx.state==='running')playHarpNote(ctx,n.midi,ctx.currentTime+Math.max(0,n.at-t),n.peak,Math.random,audioBus().sfx)
}
function cue(msg,ms=1750){
  set('toast',msg);$('toast').classList.add('show')
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),ms)
}
function onEvent(kind,v){
  if(kind==='cue')cue(v)
  if(kind==='save')dirty=true
  if(kind==='load'&&view){view.reset=true;uiZone=null;prepareMap(v)}
  if(kind==='market')openMenu('market')
  if(kind==='facility')openMenu(v)
  if(kind==='talk'){talkNode=v;openMenu('talk')} // v50.36: home-map resident dialogue
  if(kind==='down'){
    if(mapLoading)pendingMenu='down';else openMenu('down')
  }
  if(kind==='boss'){
    // v55.12: standard boss attack sounds (audio/boss-sounds.js). The
    // running-state gate follows the hp-alert emit: a still-suspended
    // context skips the cue rather than stacking one-shot sounds up
    // behind the browser autoplay gate.
    // v55.13: warning cues also carry the warning's own duration (the
    // pattern engine locks m.warn before it emits), so the spanning
    // recipes fit the line's warning — 1.0 s NEL, 0.9 s CCL.
    if(ctx&&sound&&ctx.state==='running')playBossSound(ctx,v,v.endsWith('warn')?g.enemies.find(m=>m.boss&&m.warn)?.warn?.dur:undefined,audioBus().sfx)
    return
  }
  if(kind==='kill'){onKillEvent();return}
  if(kind==='levelup'){
    // v55.20: a real level-up (game.js xp()) — the guitar flourish.
    // The running-state gate follows the boss-sound emit.
    if(ctx&&sound&&ctx.state==='running')playFlourish(ctx,ctx.currentTime,Math.random,audioBus().sfx)
    return
  }
  if(kind==='skill'||kind==='attack'){
    if(ctx&&sound)playCast(ctx,g.s.id,kind==='attack'?6:v,audioBus().sfx)
  }else play(kind)
}
// The simulation has already moved to the destination. Keep its first frame
// and all controls blocked until every required image is decoded.
function prepareMap(id){
  const request=++mapRequest
  const ready=artCache.ready(id)
  const task=artCache.activate(id)
  if(ready&&!mapLoading){
    artCache.preloadNeighbors()
    return
  }
  mapLoading=true
  clearInputs()
  $('hud').inert=true
  if(modal.open)modal.close()
  preview=null;menu=null;waiting=null
  const overlay=$('mapLoading')
  overlay.hidden=false
  set('mapLoadingText','Loading '+displayName(stages[id])+'…')
  $('retryMap').hidden=true
  task.then(()=>{
    if(request!==mapRequest)return
    view.reset=true
    view.frame(g,0);ui()
    mapLoading=false;$('hud').inert=false;overlay.hidden=true
    prevTime=performance.now()
    if(pendingMenu){const next=pendingMenu;pendingMenu=null;openMenu(next)}
    else if(g.status!=='play')openMenu(g.status)
    artCache.preloadNeighbors()
  }).catch(err=>{
    if(request!==mapRequest)return
    console.error('Map artwork:',err)
    set('mapLoadingText','Could not load '+displayName(stages[id])+'. Your progress is preserved.')
    $('retryMap').hidden=false;$('retryMap').focus()
  })
}
function syncKeys(){
  bindings=Object.fromEntries(Object.entries(map).map(([id,key])=>[key,id]))
  for(const b of buttons){
    const id=b.dataset.action
    const hint=b.querySelector('kbd')
    hint.textContent=display(map[id])
    hint.hidden=b.classList.contains('move')&&!b.id&&map[id]===defaults[id]
    b.title=b.getAttribute('aria-label')+' ('+display(map[id])+')'
  }
  // v49.26: the shortcuts-bar keycaps were removed from index.html at
  // xxRome's direction, so the label write is null-safe (no-op now).
  for(const id of ['stats','skills','guide','bag']){const k=$(id).querySelector('kbd');if(k)k.textContent=display(map[id])}
  $('entryHint').querySelector('kbd').textContent=display(map.interact)
  $('shopHint').querySelector('kbd').textContent=display(map.interact)
  $('identity').title='Change PenPen — Open Family ('+display(map.classes)+')'
  $('location').title='Route map ('+display(map.map)+')'
  hotbar.sync(g,map,quick[g.s.id])
  uiId=null
}
function updateGateHint(){
  const gate=g.entryGate,hint=$('entryHint')
  if(gate&&hint.hidden)hint.hidden=false
  if(!gate&&!hint.hidden)hint.hidden=true
  if(gate&&view)positionHint(hint,view,gate,g.player)
}
// v42.30: the liquid-glass storefront popup (#shopHint) follows the
// camera at full frame rate like the gate hint. DOM writes happen only
// on a state change (show/hide/text) — while visible, left/top are
// refreshed per frame exactly as positionHint does for #entryHint.
// While the popup is up for a node, ui() suppresses the objective
// line's "<key> · <name>" prompt for that same node (see the questText
// line below), so the player sees ONE clean prompt: the glass popup.
// The interact key itself is untouched.
let shopHintNode=null,shopHintSig=''
function syncShopHint(){
  const el=$('shopHint');if(!el||!g)return
  const node=g.status==='play'&&view?nearestStorefront(g.zone,g.player):null
  shopHintNode=node
  if(!node){
    if(shopHintSig){shopHintSig='';el.classList.remove('on')}
    return
  }
  const sig=node.name+'|'+storefrontPhrase(node)
  if(sig!==shopHintSig){
    shopHintSig=sig
    $('shopHintText').textContent=storefrontPhrase(node)
    el.classList.add('on')
  }
  positionShopHint(el,view,node)
}
function ui(force=true,now=performance.now()){
  // Spatial hints follow the camera at full frame rate, independently of
  // the slower text, meter and cooldown update cadence.
  syncAuto() // v41.19/v56.23: full frame rate like the gate hint below — re-registers the virtual hold the moment play resumes
  syncShopHint() // v42.30: full frame rate like the gate hint — the popup tracks the camera while the player stands at a storefront
  updateGateHint()
  positionCastLabel($('castLabel'),view) // v55.08: full frame rate — the cast label tracks the player like the hints above
  const s=g.s
  if(!hudRefresh.due(now,s,force))return
  updateCastLabel($('castLabel'),g)
  positionCastLabel($('castLabel'),view) // v55.08: position on the same frame the label is (un)hidden, not one frame later
  // v38.02/38.03: the training-dummy session line (countdown + "Dummy
  // up" timer/damage) lives on its OWN HUD element, separate from the
  // shared notification toast; only the
  // final result uses the toast.
  const td=g.trainingDummy,th=$('trainingHud')
  if(td){
    const msg=td.phase==='countdown'?'Training dummy in '+Math.ceil(td.t)+'…':'Dummy up! '+Math.ceil(td.t)+'s left · Damage: '+compact(td.damage)
    if(th.hidden||th.textContent!==msg){th.textContent=msg;th.hidden=false}
  }else{
    if(!th.hidden)th.hidden=true
    if(g.trainingResult&&g.trainingResult!==trainingResultShown){
      trainingResultShown=g.trainingResult
      cue('Training complete — Damage dealt: '+compact(g.trainingResult.damage)+' ('+compact(Math.round(g.trainingResult.dps))+' DPS)',6000)
    }
  }
  const h=g.hero
  const returning=g.homeTimer>0
  set('homeLabel',returning?'Home '+Math.ceil(g.homeTimer)+'s':g.zone.home?'Rest at home':homeDiscovered(s)?'Go home':'Home locked')
  $('goHome').disabled=!homeDiscovered(s)
  $('goHome').classList.toggle('returning',returning)
  if(uiId!==s.id){
    uiId=s.id
    $('portrait').src=portrait(s.id)
    set('hero',h.name)
    $('attack').title=spell(g.s,6).name+' ('+display(map.attack)+') · '+h.basic
    $('hotbar').querySelector('.basic').title=$('attack').title
  }
  if(uiZone!==s.stage||uiLine!==s.line){
    $('credit').hidden=s.stage!==home
    uiZone=s.stage;uiLine=s.line;set('locationName',displayName(g.zone))
    // v43.02: the identity panel's bottom line (mob/boss HP or "Safe
    // area") refreshes here, on map change through the HUD gate — the
    // live zone values, never per frame.
    set('zoneHp',zoneHpLine(g.zone))
    const track=hudTrack(s.stage,s.line,g.zone.branch)
    $('track').classList.toggle('circleTrack',track!==route)
    $('track').classList.toggle('downtownTrack',track===dtlWest||track===dtlEast)
    $('track').innerHTML=track.map(id=>'<i class="'+(id===s.stage?'activeStop':'')+'"></i>').join('')
    ;[...$('track').children].forEach((el,i)=>el.classList.toggle('on',!!stop(s,track[i])))
  }
  set('lv','Lv. '+compact(s.level));set('hp',compact(s.hp)+' / '+compact(g.maxHP));set('xp',Math.floor(100*s.xp/Math.max(1,g.threshold))+'% '+compact(s.xp)+' / '+compact(g.threshold))
  set('mp',compact(Math.floor(s.mp))+' / '+compact(g.maxMP))
  const energy=(s.mp/g.maxMP*100).toFixed(1)+'%'
  if($('mpBar').style.width!==energy)$('mpBar').style.width=energy
  const leftAP=ap(s),leftSP=sp(s)
  set('ap',leftAP?compact(leftAP):'');set('sp',leftSP?compact(leftSP):'');hotbar.update(g,map,quick[s.id])
  const health=s.hp/g.maxHP*100+'%'
  if($('hpBar').style.width!==health)$('hpBar').style.width=health
  const progress=s.xp/g.threshold*100+'%'
  if($('xpBar').style.width!==progress)$('xpBar').style.width=progress
  set('job',h.role) // v56.15: the identity panel's title line reads heroes[].role (the class title), not the level-tier title ladder
  set('tuna',compact(s.tuna))
  const prompt=g.prompt
  const way=direction(g)
  $('way').classList.toggle('west',way<0)
  $('way').style.display=way?'':'none'
  // v42.30: while the glass storefront popup is showing for the node the
  // player stands at, the objective line falls back to the plain
  // objective instead of repeating a "<key> · <name>" prompt — one
  // clean prompt (the popup), never two.
  set('questText',g.zone.tutorial?g.objective:g.plan!=null?'Ride · '+displayName(stages[g.plan]):g.node&&prompt&&g.node!==shopHintNode?display(map.interact)+' · '+prompt:g.objective)
  $('interact').classList.toggle('near',!!prompt)
  set('progress',g.progress)
  globalThis.__tutorialUI?.applyTutHighlights(g,menu) // v50.00: guided tutorial highlights
}
// v41.19 Auto MT1 -> v56.23 Auto: a HUD toggle that spam-casts one chosen
// attack by holding a VIRTUAL input for it. The button cycles in hotbar
// display order — OFF -> Basic (Z, slot 6) -> MT1 (X, slot 0) -> ST (V,
// slot 1) -> OFF — skipping any stop the PenPen has not unlocked yet, and
// exactly ONE virtual hold is live at a time. Registration mirrors the
// physical key for the target exactly: MT1/ST go through the pressSkill
// path a real key uses, with autoKeys as the input source (the v41.19
// path), while Basic registers the same 'attack' value a real Z keydown
// puts in the key map — pressSkill cannot cast slot 6 (combat's special()
// only serves slots 0-5; a held Z works through held.attack). So each
// class keeps its own hold behaviour (barrage / chaos / acoustic / held
// combo slot / Ah Nine's held Z chain via held.attack), cooldown, MP
// cost, recovery cycle and attack-speed scaling — there is no separate
// cast loop. Session-only state: never written to the save, OFF on load.
// clearInputs() drops the virtual entries (menus, map loads); syncAuto
// re-registers on return to play, after a PenPen switch (the hold flavour
// is per-class) and whenever the target changes, and the game never steps
// while a modal is open, so nothing casts while paused or in a dialog.
const AUTO_KEY='auto'
const AUTO_CYCLE=[6,0,1] // hotbar display order: Basic -> MT1 -> ST (internal slot indices)
const AUTO_NAMES={6:'Basic',0:'MT1',1:'ST'}
let autoSlot=null,autoHero=-1,autoLive=false,autoLiveSlot=null,autoSig=''
function dropAuto(){
  autoKeys.delete(AUTO_KEY);skillHolds.delete(AUTO_KEY);autoLive=false;autoLiveSlot=null
}
function syncAuto(){
  const btn=$('autoMT1');if(!btn||!g)return
  const slot=autoSlot
  const locked=slot!=null&&g.s.level<unlock(slot) // defensive: the cycle skips locked stops, so a selected target is never locked
  const starved=slot!=null&&!locked&&(()=>{const h=spell(g.s,slot);return!!h.rank&&g.s.mp<h.mp})()
  const anyOpen=AUTO_CYCLE.some(s=>g.s.level>=unlock(s))
  const sig=[slot,locked,starved,!anyOpen,g.s.id].join('|')
  if(sig!==autoSig){
    autoSig=sig
    btn.disabled=!anyOpen
    btn.classList.toggle('on',slot!=null)
    btn.classList.toggle('starved',starved)
    btn.setAttribute('aria-pressed',String(slot!=null))
    btn.title=!anyOpen?'Auto — Basic unlocks at Lv. '+unlock(6)+'.'
      :slot==null?'Auto — tap to auto-cast. Cycles Basic → MT1 → ST, skipping locked skills.'
      :'Auto · '+AUTO_NAMES[slot]+' — auto-casting '+AUTO_NAMES[slot]+'. Tap to switch target.'
    set('autoMT1State',slot==null?'○ OFF':'● '+AUTO_NAMES[slot].toUpperCase())
  }
  if(slot==null||locked){if(autoLive){dropAuto();refresh()}return}
  if(modal.open||mapLoading||g.status!=='play')return
  if(autoLive&&autoHero===g.s.id&&autoLiveSlot===slot)return
  dropAuto()
  autoHero=g.s.id;autoLive=true;autoLiveSlot=slot // set before registering: pressSkill/refresh re-enter via events
  if(slot===6){autoKeys.set(AUTO_KEY,'attack');refresh()}
  else pressSkill(slot,autoKeys,AUTO_KEY)
}
// v57.01: one cycle step, shared by the Auto button's click and its
// keybind (the 'auto' action, default T) so the key does exactly what
// pressing the on-screen button does.
function cycleAuto(){
  const order=[null,...AUTO_CYCLE]
  let i=order.indexOf(autoSlot)
  do{i=(i+1)%order.length}while(order[i]!=null&&g.s.level<unlock(order[i]))
  autoSlot=order[i];autoSig=''
  if(autoSlot==null){dropAuto();refresh()}
  syncAuto();ui()
}
// A held input can drive a channel or repeat a discrete cast.
function heldAction(id,slot){
  if(slot===1&&[0,1,8].includes(id))return null
  if(slot===1&&id===2)return 'chaos'
  if((slot===0||slot===1)&&id!==2&&id!==8)return 'acoustic'
  return null
}
function pressSkill(slot,source,key){
  if(mapLoading)return
  if(slot==='empty')return
  if(typeof slot==='string'){g.use(slot);return}
  if([0,1,8].includes(g.s.id)&&slot===1&&g.s.level>=20)source?.set(key,'barrage')
  const action=heldAction(g.s.id,slot)
  if(action&&g.s.level>=unlock(slot)){
    source?.set(key,action==='acoustic'?(slot===0?'acousticMT1':'acousticST'):action)
    const active=new Set([...keys.values(),...pointers.values(),...autoKeys.values()])
    if(active.has('left'))g.player.dir=-1
    else if(active.has('right'))g.player.dir=1
  }
  if(slot>=0&&slot<=2&&source)skillHolds.set(key,slot) // held combo slots auto-cast through their chain (game.js move)
  g.special(slot)
  refresh()
}
function clearInputs(){
  g?.kit?.release?.()
  held.barrage=false;held.chaos=false;held.acousticMT1=false;held.acousticST=false;held.heldSlot=null;held.mobilityHeld=false
  keys.clear();pointers.clear();skillHolds.clear();autoKeys.clear();autoLive=false;autoLiveSlot=null // v41.19/v56.23: the virtual hold is dropped too; syncAuto re-registers it on return to play
  for(const b of buttons){held[b.dataset.action]=false;b.classList.remove('held')}
}
function refresh(){
  if(mapLoading||saveActions.blocked)return
  const active=new Set([...keys.values(),...pointers.values(),...autoKeys.values()])
  held.barrage=active.has('barrage');held.chaos=active.has('chaos');held.acousticMT1=active.has('acousticMT1');held.acousticST=active.has('acousticST')
  held.heldSlot=null;for(const v of skillHolds.values())held.heldSlot=v // most recently pressed held combo slot wins
  held.mobilityHeld=active.has('mobility') // v37.6: game.js move() reads this to advance Kujipen's Voidstep chain while C is held
  if([0,1].includes(g.s.id)&&!held.barrage||g.s.id===8&&!held.barrage||g.s.id===5&&!held.acousticMT1||g.s.id===6&&!active.has('mobility'))g.kit?.release?.()
  if(active.has('left')||active.has('right')||active.has('down'))g.cancelHome()
  if(active.has('interact')&&!held.interact){
    if(g.interact()){save();ui()}
    if(modal.open||mapLoading)return
  }
  if(active.has('mobility')&&!held.mobility)g.mobility({left:active.has('left'),right:active.has('right'),up:active.has('up'),down:active.has('down')})
  if(active.has('jump')&&!held.jump)active.has('down')?g.drop(true):g.jump()
  if(!g.zone.plane25d&&active.has('up')&&!held.up)g.jump()
  if(active.has('attack')&&!held.attack)g.attack()
  for(const b of buttons){
    const id=b.dataset.action
    held[id]=active.has(id)
    b.classList.toggle('held',held[id])
  }
}
function closeMenu(){
  if(saveActions.blocked)return
  cancelReturnCountdown()
  preview=null;waiting=null;menu=null;buyItem=null;sellItem=null;modal.close();clearInputs()
  prevTime=performance.now();ui()
}
// v52.17 (xxRome, Dungeon SignBoard chat): the dungeon RESULTS
// panel's Return to hub counts down 3s on the button before the run
// leaves — only that panel uses 'leaveRunDelayed'. The failed-run
// panel and the portal exits keep the instant 'leaveRun' above.
// Closing or replacing the sheet cancels a pending return (see
// closeMenu/show), so there is never a surprise teleport.
let returnCountdown=null
function cancelReturnCountdown(){returnCountdown?.cancel();returnCountdown=null}
function startReturnCountdown(btn){
  if(!btn||returnCountdown?.active)return
  btn.disabled=true
  const bar=document.createElement('div');bar.className='retBar';bar.innerHTML='<i></i>'
  btn.after(bar)
  const fill=bar.firstElementChild,t0=performance.now()
  returnCountdown=createReturnCountdown(()=>{returnCountdown=null;if(g.leaveRun())closeMenu()},{
    onTick:n=>{btn.textContent='Returning to hub in '+n+'…';fill.style.width=Math.min(100,(performance.now()-t0)/30)+'%'}
  })
  returnCountdown.start()
}
function action(id,label,primary=false){return '<button data-do="'+id+'" class="'+(primary?'primary':'')+'">'+label+'</button>'}
// v55.07: pause-menu Fullscreen + Performance rows (Settings & progress,
// after Controls / Sound / Dev Mode, before the Save rows — approved
// mockup pattern: same row recipe as the stack, state pill on the right).
const FS_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="#F0F0F0" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
const PERF_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="#F0F0F0" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4.5-5.5"/></svg>'
const PERF_LABEL={auto:'Adaptive',on:'Max Performance',off:'Full Quality'}
const PERF_HINTS={
  auto:'Starts near full quality and steps resolution down only if FPS stays low. Best for most devices.',
  on:'Lowest resolution, fewer particles, no HUD blur, lighter physics. Best FPS — pick this if the game feels laggy.',
  off:'Native resolution, all particles and blur, nothing steps down. Best looks, needs a stronger device.'}
function fsSupported(){return typeof document!=='undefined'&&'fullscreenEnabled' in document?document.fullscreenEnabled:false}
function fullscreenRow(){
  const supported=fsSupported(),on=!!document.fullscreenElement
  const state=!supported?'Use Add to Home Screen':(on?'On':'Off')
  return '<button data-do="fullscreen" class="wideRow'+(supported?'':' unavail')+'">'+FS_ICON+'Fullscreen<span class="fsstate">'+state+'</span></button>'+
    (supported?'':'<p class="fine fsHint">Fullscreen is unavailable in this browser (e.g. iPhone Safari) — use “Add to Home Screen” to play fullscreen.</p>')
}
function performanceRow(){
  // typeof guard: stripped-source test harnesses remove the perf import.
  const m=typeof perfMode==='function'?perfMode():'auto'
  return '<button data-do="performance" class="wideRow">'+PERF_ICON+'Performance Mode<span class="fsstate">'+PERF_LABEL[m]+'</span></button>'+
    '<p class="fine perfHint">'+PERF_HINTS[m]+'</p>'
}
function toggleFullscreen(){
  if(!fsSupported())return
  if(document.fullscreenElement){document.exitFullscreen?.();return}
  const el=document.documentElement,req=el.requestFullscreen||el.webkitRequestFullscreen
  if(!req)return
  try{
    const p=req.call(el)
    // Android Chrome: lock landscape inside the fullscreen promise chain.
    if(p&&typeof p.then==='function')p.then(()=>{
      try{const l=screen.orientation?.lock('landscape');if(l&&typeof l.catch==='function')l.catch(()=>{})}catch{}
    }).catch(()=>{})
  }catch{}
}
function cyclePerformance(){
  if(typeof setPerfMode!=='function'||typeof perfMode!=='function')return
  const order=['auto','on','off']
  setPerfMode(order[(order.indexOf(perfMode())+1)%order.length])
  if(artCache&&typeof perfSnapshot==='function'){artCache.limit=perfSnapshot().mapLimit;artCache.trim?.()}
  openMenu('pause')
}
function show(title,body,locked=false){
  cancelReturnCountdown() // v52.17: a re-rendered sheet kills any pending delayed return
  const y=sheet.dataset.mode===menu?modal.scrollTop:0
  const expanded=sheet.dataset.mode===menu&&['skills','stats'].includes(menu)
    ?Array.from(sheet.querySelectorAll?.('details')??[],el=>el.open):[]
  const filtersOpen=sheet.querySelector?.('.bagTools')?.open
  const scrolls=['.gearBrowse','.inventoryDetails'].map(selector=>{
    const el=sheet.dataset.mode===menu?sheet.querySelector?.(selector):null
    const key=el?.dataset.grid??el?.dataset.detail
    if(el?.getClientRects?.().length&&key)workshop.scrollPositions.set(selector+':'+key,el.scrollTop)
    return selector
  })
  const active=sheet.contains?.(document.activeElement)?document.activeElement:null
  const focusKey=active?.dataset.gear??active?.dataset.do
  const focusField=active?.dataset.gear?'gear':'do'
  sheet.dataset.mode=menu
  sheet.innerHTML='<header><h2 id="modalTitle">'+title+'</h2>'+(locked?'':'<button class="round" data-do="resume" aria-label="Close">'+icon('close')+'</button>')+'</header>'+body
  globalThis.__tutorialUI?.applyTutHighlights?.(g,menu)
  if(expanded.length)sheet.querySelectorAll('details').forEach((el,i)=>el.open=!!expanded[i])
  const filters=sheet.querySelector?.('.bagTools')
  if(filters)filters.open=filtersOpen??(innerWidth>900&&innerHeight>540)
  // v55.07: stamp the open time — modal.onclick ignores a backdrop click
  // that belongs to the same tap which opened the dialog (INTERACT_BUG.md).
  if(!modal.open){modal.showModal();modalOpenStamp=performance.now()}
  modal.scrollTop=y
  for(const selector of scrolls){
    const el=sheet.querySelector?.(selector)
    if(el)el.scrollTop=workshop.scrollPositions.get(selector+':'+(el.dataset.grid??el.dataset.detail))??0
  }
  if(focusKey&&sheet.querySelector?.('.manageGear')){
    const target=[...sheet.querySelectorAll('[data-'+focusField+']')].find(el=>el.dataset[focusField]===focusKey&&el.getClientRects().length&&!el.disabled)
    if(target)target.focus({preventScroll:true})
    else if(sheet.querySelector('.manageGear').dataset.view==='detail')sheet.querySelector('.detailBack button')?.focus({preventScroll:true})
    else sheet.querySelector('.gearBrowse [aria-pressed=true]')?.focus({preventScroll:true})
  }
}
function openMenu(kind,{autosave=true,notice=''}={}){
  if(!g||mapLoading||saveActions.blocked)return
  if(kind==='map'&&menu!=='map'){mapTab=routeTabForStage(g.s);mapStop=null;mapAirport=null}
  if(kind==='market'&&!g.vendor)return
  if(['home','training','board'].includes(kind)&&!g.zone.home)return
  // Preserve a just-purchased selection when viewing gear from the store.
  if((kind==='market'&&menu!=='market')||(['gear','bag'].includes(kind)&&!['gear','bag','market'].includes(menu)))workshop=gearState()
  if(kind==='classes'&&menu!=='classes')chosen=g.s.id
  if(kind!=='guide')waiting=null
  if(kind!==menu){workshop.confirm=false;workshop.quickPreview=null;workshop.quickOpen=false;workshop.view='list';workshop.message=''}
  preview=null;menu=kind;clearInputs();if(autosave)save()
  globalThis.__tutorialUI?.tutOnMenu(g,kind) // v50.00: tutorial read flags (e.g. Gear page seen)
  const s=g.s
  const closing='<div class="menu">'+action('resume','Resume',true)+'</div>'
  const saveButtons='<div class="menu">'+action('saveGame','Save Game')+action('saveQuit','Save &amp; Quit')+'</div>'+
    (notice?'<p role="status" class="fine">'+notice+'</p>':'')
  if((kind.startsWith('tut-')||kind==='guidebook')&&globalThis.__tutorialUI){const T=globalThis.__tutorialUI;T.tutInteractOpen(g,kind);const p=T.tutPanel(g,kind,map);show(p.title,p.body+closing)}
  else if(kind==='talk'&&talkNode)show(talkNode.name,'<p>'+talkNode.line+'</p>'+closing) // v50.36: resident dialogue — name + their line, nothing else
  else if(kind==='dungeons')show('Solo dungeons',dungeonPanel(g)+closing)
  else if(kind==='travel')show('Travel PenPen',travelPanel(g)+closing)
  else if(kind==='passport')show('Passport',passportPanel(s)+closing)
  else if(kind==='results')show('Dungeon clear',resultsPanel(g),true)
  else if(kind==='failed')show('Run ended',(g.runDifficulty==='grind'?'<p>Grind run ended. EXP and Tuna earned on kills are kept — only the clear package is lost.</p>':'<p>No rewards. The entry fee is spent. No further currency was lost.</p>')+globalThis.__tutorialUI.healingTip(s,map)+action('leaveRun','Return to hub',true),true)
  else if(kind==='home'){
    show('Hougang Village NEL · Family home','<p>Rest, prepare your equipment and choose an optional contract.</p><div class="menu">'+
      action('restHome','Recover HP / MP',true)+action('gear','Enhancement workshop')+action('training','Training grounds')+action('board','Adventure board')+
      action('classes','Family')+action('stats','Ability Points')+action('map','Travel')+'</div>')
  }else if(kind==='training'){
    show('Training grounds',trainingPanel(g,training,g.trainingDummy,g.trainingResult))
  }else if(kind==='board'){
    show('Adventure board',boardPanel(g))
  }else if(kind==='gear'){
    show('Equipment',gearPanel(g,workshop))
  }else if(kind==='pause'){
    const nav=(id,label,art,detail)=>'<button data-do="'+id+'" class="pauseNav">'+icon(art)+'<span><strong>'+label+'</strong><small>'+detail+'</small></span></button>'
    show('Paused','<div class="pauseSummary"><div class="pauseInfo"><strong>'+g.hero.name+' · Lv. '+compact(s.level)+'</strong><span>'+displayName(g.zone)+' · Round '+compact(s.round)+'</span></div><b class="pauseVersion">'+GAME_VERSION+'</b></div>'+
      '<div class="menu pauseResume">'+action('resume','Resume game',true)+'</div><h3 class="pauseHeading">Adventure</h3><div class="pauseGrid">'+
      nav('classes','Family','people','Switch PenPen')+nav('skills','Skills','bolt','Spend Skill Points (SP)')+nav('stats','Ability Points','chart','Allocate AP')+nav('bag','Inventory','bag','Items & supplies')+nav('gear','Equipment','jacket','Equip & enhance')+nav('map','Route map','map','Explore & travel')+
      (globalThis.__tutorialUI?.guideUnlocked?.(s)?nav('guidebook','Guide Book','note','Re-read the tutorial lessons'):'')+
      (g.zone.home?nav('home','Home services','heart','Rest & train'):'')+'</div>'+ 
      '<h3 class="pauseHeading">Settings &amp; progress</h3><div class="menu pauseSecondary">'+action('guide','Controls')+action('sound','Sound: '+(sound?'On':'Off'))+action('devmode','Dev Mode: '+((globalThis.__devMode?.on)?'On':'Off'))+fullscreenRow()+performanceRow()+'</div>'+
      '<div class="menu pauseSave">'+action('saveGame','Save Game')+action('saveQuit','Save &amp; Quit')+'</div><div class="menu pausePortable">'+action('exportSave','Export JSON')+action('importSave','Import JSON')+'<input id="saveFileInput" type="file" accept=".json,application/json" hidden></div>'+
      (notice?'<p role="status" class="fine">'+notice+'</p>':'')+
      '<p class="fine">'+(diskSave?(canSave?'Auto-save: savefile/penpen-save.json':'Disk save unavailable. Check the local server.'):canSave?(protectedStorage?'Auto-save · Persistent storage granted':'Auto-save · Browser-managed storage'):'Browser storage unavailable.')+'. Clearing site data or ending a private session can erase saves. Export JSON for a separate backup.</p>'+
      '<div class="pauseFooter"><a href="field-guide.html" target="_blank" rel="noopener">Field guide ↗</a><button data-do="reset" class="pauseNew">New game</button></div>')
  }else if(kind==='guide'){
    show('Controls',bindingsPanel(s,map,waiting,heroes,quick[s.id]))
  }else if(kind==='stats'){
    show('Ability Points (AP)',statsPanel(g))
  }else if(kind==='skills'){
    show('Skills · Lv. '+compact(s.level),skillsPanel(g,map))
  }else if(kind==='classes'){
    const h=heroes[chosen],first=spell({...s,id:chosen},0)
    const roster=heroes.map((q,i)=>'<button class="entry '+(i===chosen?'selected':'')+'" data-do="choose'+i+'" aria-pressed="'+(i===chosen)+'"><img src="'+portrait(i)+'" alt="">'+q.name+'<small>'+q.role+'</small></button>').join('')
    const confirm=action('equip',chosen===s.id?'Continue as '+h.name:'Play as '+h.name,true)
    show('Choose a PenPen','<div class="roster">'+roster+'</div>'+
      '<div class="menu">'+confirm+'</div>'+
      '<div id="detail">'+skillArt(chosen,0)+'<div><span class="basic">'+h.basic+'</span><b>'+first.name+' · Lv. 10</b>'+first.note+'</div></div>'+pathPanel(s,chosen))
  }else if(kind==='t3-tickets'){
    // v45.00 (pack §1): the flight menu — each route is a one-time
    // ticket purchase that permanently unlocks the route
    // (s.routes); owned routes get a Fly button.
    // v56.18 (xxRome): the same menu opens at EVERY airport's
    // boarding gate as well as Koo Jii's desk, lists all four
    // airports with their recommended level ranges (the range
    // field on ROUTES / FLIGHT_DESTINATIONS in airports.js), and
    // any unowned route can be bought at any gate. Singapore is
    // home base — no ticket, flights there are always free.
    const rows=FLIGHT_DESTINATIONS.map(d=>{
      const r=ROUTES.find(v=>v.code===d.code),owned=!r||routeOwned(s,d.code),here=s.stage===d.id
      const btn=here?'<span class="hereTag">You are here</span>'
        :owned?'<button class="buy" data-do="fly:'+d.code+'" aria-label="Fly to '+d.city+'">Fly ✈</button>'
        :'<button class="buy" data-do="buyroute:'+d.code+'" '+(s.tuna<r.price?'disabled':'')+' aria-label="Buy '+d.city+' route ticket"><img class="tunaIcon" src="'+artPath.equipment('tuna')+'" alt="Tuna">'+compact(r.price)+'</button>'
      return '<div class="row supplyRow"><div><h3>'+d.city+' · '+d.code+'</h3><small>'+d.country+' · Lv. '+d.range[0]+'–'+d.range[1]+(r?(owned?' · Route unlocked':' · One-time route ticket'):' · Home base')+'</small></div>'+btn+'</div>'}).join('')
    show('Flight Tickets','<div class="summary"><b>'+compact(s.tuna)+' Tuna</b></div><p class="fine">Route tickets never expire — buy once at Koo Jii or any boarding gate, then fly between any two airports. Flights to Singapore are always free.</p>'+rows+closing)
  }else if(kind==='t3-kopi'){
    // v43.11 (pack §4): Kopi PenPen sells exactly two drinks.
    const rows=T3_DRINKS.map(d=>{const active=s.airportBuffs[d.key]>0
      return '<div class="row supplyRow"><div><h3>'+d.name+(active?' · <small>'+Math.ceil(s.airportBuffs[d.key])+'s left</small>':'')+'</h3><small>'+d.note+'</small></div>'+
      '<button class="buy" data-do="t3drink:'+d.key+'" '+(s.tuna<d.price?'disabled':'')+' aria-label="Buy '+d.name+'">'+'<img class="tunaIcon" src="'+artPath.equipment('tuna')+'" alt="Tuna">'+compact(d.price)+'</button></div>'}).join('')
    show('Kopi PenPen · Drinks','<div class="summary"><b>'+compact(s.tuna)+' Tuna</b></div>'+rows+closing)
  }else if(kind==='t3-lounge'){
    // v43.11 (pack §4): Lounge PenPen's paid rest.
    const active=s.airportBuffs.well>0
    show('Lounge PenPen · Airport Lounge','<p>Rest in the lounge: full HP and MP restored, plus the Well Rested buff — +'+T3_LOUNGE.attack+'% attack and +'+T3_LOUNGE.regen+' HP/s for '+(T3_LOUNGE.seconds/60)+' minutes.'+(active?' <b>Well Rested active: '+Math.ceil(s.airportBuffs.well)+'s left.</b>':'')+'</p>'+
      '<div class="menu"><button data-do="t3rest" class="primary" '+(s.tuna<T3_LOUNGE.fee?'disabled':'')+'>Rest · '+compact(T3_LOUNGE.fee)+' Tuna</button>'+action('resume','Leave')+'</div>')
  }else if(kind==='airport-souvenir'){
    // v56.27 (xxRome, airport shop cleanup): the Souvenir PenPen's
    // one item — this airport's souvenir, a one-time purchase whose
    // Attack joins the Souvenir total (Passport / Ability window).
    const def=airportSouvenir(s.stage),owned=def&&s.airportSouvenirs?.[def.key]
    show('Souvenir PenPen',def?'<div class="summary"><b>'+compact(s.tuna)+' Tuna</b></div>'+
      '<div class="row supplyRow"><img src="'+artPath.consumable(def.pic)+'" alt=""><div><h3>'+def.name+'</h3><small>+'+AIRPORT_SOUVENIR_ATTACK+' Attack · Souvenir bonus · one-time purchase</small></div>'+
      (owned?'<span class="hereTag">Collected</span>':'<button class="buy" data-do="buysouvenir" '+(s.tuna<def.price?'disabled':'')+' aria-label="Buy '+def.name+'"><img class="tunaIcon" src="'+artPath.equipment('tuna')+'" alt="Tuna">'+compact(def.price)+'</button>')+'</div>'+
      '<p class="fine">A permanent souvenir of this airport. Its Attack counts with your dungeon Souvenirs; it is not part of the dungeon Souvenir count.</p>'+closing:'<p>No souvenir here.</p>'+closing)
  }else if(kind==='bag'||kind==='market'){
    const market=kind==='market'
    const stock=market&&gearStore(g,workshop.message)
    show(market?g.node.name+' · '+compact(s.tuna)+' Tuna':'Inventory',market?(stock||inventory(g,map,true)):inventoryPanel(g,map,workshop))
  }else if(kind==='map'){
    show('Route map','<p class="routeHelp">Pick a tab, then tap <b>Travel</b> to fast-travel to any station you have visited. New stations unlock by travelling the line. Portals still work as before: stand at one and press <kbd>'+display(map.interact)+'</kbd>.</p>'+routePanel(g,mapTab??routeTabForStage(g.s),mapStop,mapAirport)+closing)
  }else if(kind==='down'){
    show('Time for a breather','<p>'+g.hero.name+' fainted. Revive nearby with full HP and MP. You keep your progress and Tuna.</p>'+globalThis.__tutorialUI.healingTip(s,map)+'<div class="menu">'+action('revive','Revive the family',true)+'</div>'+saveButtons,true)
  }else if(kind==='reset'){
    resetPage(0)

  }
}
// Food/drink purchase flow: tapping a price opens this popup, the player
// types a quantity, then Confirm buy completes the purchase at qty × price.
function openBuyQty(id,initial=1){
  const item=items[id]
  if(!item||!g.vendor)return
  buyItem=id;preview=null;menu='buyQty';clearInputs()
  const price=g.price(id),max=Math.floor(g.s.tuna/price)
  const start=Number.isSafeInteger(initial)&&initial>0?Math.min(initial,Math.max(1,max)):1
  const body='<div class="summary"><span>'+item.name+'<small>+'+recoveryLabel(item)+' · You have × '+compact(g.s.stock[id])+'</small></span><b>'+compact(g.s.tuna)+' Tuna</b></div>'+
    (max<1?'<p class="fine">You need '+compact(price)+' Tuna for one serving.</p><div class="menu"><button data-do="market">Back to shop</button></div>':
    '<form data-buy-qty><label class="buyQtyLabel" for="buyQtyInput">How many?</label>'+
    '<div class="buyQty"><input id="buyQtyInput" name="qty" type="number" inputmode="numeric" min="1" max="'+max+'" step="1" value="'+start+'" required>'+
    '<span class="buyQtyTotal" id="buyQtyTotal">Total: '+compact(price*start)+' Tuna</span></div>'+
    '<p class="fine">'+compact(price)+' Tuna each · You can afford up to '+compact(max)+'.</p>'+
    '<div class="menu"><button type="submit" class="primary" id="buyQtyConfirm">Confirm buy</button><button type="button" data-do="market">Cancel</button></div></form>')
  show('Buy · '+item.name,body)
  const input=$('buyQtyInput')
  if(input){input.focus();input.select()}
}
// v56.24 (xxRome): the mirror of the buy flow for selling supplies
// back — tap Sell, type a quantity (capped at what you own), then
// Confirm sale credits qty × 35% of the catalogue price. Selling is
// a panel action, not shop-gated: it opens from the shop panel and
// the bag's Potions tab alike, and sellFrom remembers which panel
// to return to.
function openSellQty(id,initial){
  const item=items[id]
  if(!item||!(g.s.stock[id]>0))return
  if(menu==='market'||menu==='bag')sellFrom=menu
  sellItem=id;preview=null;menu='sellQty';clearInputs()
  const unit=supplySellPrice(item),count=g.s.stock[id]
  const start=Number.isSafeInteger(initial)&&initial>0?Math.min(initial,count):1
  const body='<div class="summary"><span>'+item.name+'<small>+'+recoveryLabel(item)+' · You have × '+compact(count)+'</small></span><b>'+compact(g.s.tuna)+' Tuna</b></div>'+
    '<form data-sell-qty><label class="buyQtyLabel" for="sellQtyInput">How many?</label>'+
    '<div class="buyQty"><input id="sellQtyInput" name="qty" type="number" inputmode="numeric" min="1" max="'+count+'" step="1" value="'+start+'" required>'+
    '<span class="buyQtyTotal" id="sellQtyTotal">Total: '+compact(unit*start)+' Tuna</span></div>'+
    '<p class="fine">'+compact(unit)+' Tuna each · 35% of the '+compact(item.price)+' Tuna catalogue price · You own '+compact(count)+'.</p>'+
    '<div class="menu"><button type="submit" class="primary" id="sellQtyConfirm">Confirm sale</button><button type="button" data-do="sellCancel">Cancel</button></div></form>'
  show('Sell · '+item.name,body)
  const input=$('sellQtyInput')
  if(input){input.focus();input.select()}
}
// v56.24: Sell All — quote first (the gear quick-sell shape), then
// an explicit confirm; nothing is sold from the quote alone. The
// quote is recomputed at confirm time, and supplies assigned to a
// supply slot are kept whole.
function openSellAll(){
  const q=sellAllQuote(g.s)
  if(!q.units)return
  if(menu==='market'||menu==='bag')sellFrom=menu
  preview=null;menu='sellAll';clearInputs()
  show('Sell all supplies','<p>Sell <b>'+compact(q.units)+'</b> unassigned food and drinks for <b>'+compact(q.total)+' Tuna</b> (35% of catalogue price each)?</p>'+
    '<p class="fine">Anything assigned to a supply slot is kept — sell those one by one with the Sell button if you really want them gone.</p>'+
    '<div class="menu"><button data-do="sellAllConfirm" class="primary">Confirm sale</button><button data-do="sellCancel">Cancel</button></div>')
}
const resetChecks=[
  ['New game · 1 of 3','Starting over erases this adventure entirely — there is no harder-round restart anymore.','Review progress'],
  ['New game · 2 of 3','This erases the shared AP/SP build, your equipment, supplies, Tuna and Pien.','I understand'],
  ['New game · 3 of 3','You will return to level 1 in Punggol Coast NEL. All map progress will be lost.','Review final warning'],
  ['Final warning','Your current adventure will be permanently replaced. This cannot be undone.','Erase save and start over']
]
let resetStep=0
function resetPage(step){
  resetStep=step
  const [title,message,label]=resetChecks[step]
  const last=step===resetChecks.length-1
  show(title,'<h3>Round '+compact(g.s.round)+' · Lv. '+compact(g.s.level)+' · '+g.visited+' maps visited</h3><p>'+message+'</p><div class="menu">'+
    action('cancel','Keep playing',true)+action(last?'fresh':'confirmReset',label)+'</div>')
  const next=sheet.querySelector('[data-do="'+(last?'fresh':'confirmReset')+'"]')
  next.disabled=true
  setTimeout(()=>{next.disabled=false},last?1250:400)
}
sheet.onchange=e=>{
  if(mapLoading||saveActions.blocked)return
  if(e.target.id==='saveFileInput'){const file=e.target.files?.[0];if(file)void importSaveFile(file);return}
  const trainingKey=e.target.dataset.training
  if(trainingKey&&Object.hasOwn(training,trainingKey)){
    training[trainingKey]=trainingKey==='duration'?Number(e.target.value):e.target.value
    if(trainingKey==='duration')training.duration=Math.max(5,Math.min(60,Math.floor(training.duration)||30))
    openMenu('training');return
  }
  const field=e.target.dataset.gear
  if(field&&Object.hasOwn(workshop,field)){
    workshop[field]=['strength','grade'].includes(field)?Number(e.target.value):e.target.value
    workshop.message='';workshop.confirm=false;workshop.quickPreview=null
    if(['filter','sort','rarityFilter','ownership'].includes(field))workshop.view='list'
    openMenu(menu==='bag'?'bag':'gear');return
  }
  const select=e.target.closest('select[data-quick]')
  if(!select)return
  quick[g.s.id][+select.dataset.quick]=select.value==='empty'||Object.hasOwn(items,select.value)?select.value:Number(select.value)
  saveKeys()
}
sheet.onsubmit=e=>{
  if(e.target.matches('[data-sell-qty]')){
    e.preventDefault()
    if(mapLoading||saveActions.blocked||menu!=='sellQty'||!sellItem)return
    const qty=Math.floor(Number(new FormData(e.target).get('qty'))),item=items[sellItem],id=sellItem,back=sellFrom||'market'
    if(g.sell(id,qty)){const msg='Sold '+compact(qty)+' × '+item.name+' for '+compact(supplySellPrice(item)*qty)+' Tuna';cue(msg);sellItem=null;ui();if(back==='bag'){workshop.message=msg;menu='bag'}openMenu(back)}
    else{cue(!Number.isSafeInteger(qty)||qty<1?'Enter a quantity of at least 1':'You only have '+compact(g.s.stock[id])+' to sell');openSellQty(id,qty)}
    return
  }
  if(e.target.matches('[data-buy-qty]')){
    e.preventDefault()
    if(mapLoading||saveActions.blocked||menu!=='buyQty'||!buyItem)return
    const qty=Math.floor(Number(new FormData(e.target).get('qty'))),item=items[buyItem],id=buyItem
    if(g.buy(id,qty)){cue('Bought '+compact(qty)+' × '+item.name);buyItem=null;ui();openMenu('market')}
    else{cue(!Number.isSafeInteger(qty)||qty<1?'Enter a quantity of at least 1':'Not enough Tuna for that many');openBuyQty(id,qty)}
    return
  }
  if(!e.target.matches('[data-bag-search]'))return
  e.preventDefault()
  if(mapLoading||saveActions.blocked||menu!=='bag')return
  workshop.query=String(new FormData(e.target).get('query')??'').trim().slice(0,80)
  workshop.view='list';workshop.confirm=false;workshop.quickPreview=null;workshop.message=''
  openMenu('bag',{autosave:false})
}
sheet.oninput=e=>{
  if(e.target.id==='sellQtyInput'&&sellItem){
    const qty=Math.floor(Number(e.target.value)),unit=supplySellPrice(items[sellItem]),total=$('sellQtyTotal'),confirm=$('sellQtyConfirm')
    const valid=Number.isSafeInteger(qty)&&qty>=1&&qty<=g.s.stock[sellItem]
    if(total)total.textContent=valid?'Total: '+compact(unit*qty)+' Tuna':'Total: —'
    if(confirm)confirm.disabled=!valid
    return
  }
  if(e.target.id!=='buyQtyInput'||!buyItem)return
  const qty=Math.floor(Number(e.target.value)),price=g.price(buyItem),total=$('buyQtyTotal'),confirm=$('buyQtyConfirm')
  const valid=Number.isSafeInteger(qty)&&qty>=1
  if(total)total.textContent=valid?'Total: '+compact(price*qty)+' Tuna':'Total: —'
  if(confirm)confirm.disabled=!valid||price*qty>g.s.tuna
}
function previewSkill(slot,level,id=g.s.id,dir=1){
  if(menu==='skills')bookOffset=modal.scrollTop
  menu='preview'
  level=Math.max(level,unlock(slot))
  const sample={...g.s,id,level}
  const name=i=>skillTitle(i===7?mobility(sample).name:spell(sample,i).name,level,level>=unlock(i))
  const key=i=>display(map[i===6?'attack':i===7?'mobility':'skill'+i])
  const action=(i,l,who=id,d=dir)=>'data-do="preview:'+i+':'+l+':'+who+':'+d+'"'
  const choices=[6,0,2,1,3,4,5,7].map(i=>
    '<button aria-pressed="'+(i===slot)+'" aria-label="Preview '+name(i)+'" '+action(i,level)+'>'+skillArt(id,i)+'<kbd>'+key(i)+'</kbd></button>')
  const steps=[...new Set([1,10,20,30,40,50,60,70,80,100,150,level])].sort((a,b)=>a-b)
  const levels=steps.map(l=>'<button aria-label="Level '+l+'" aria-pressed="'+(level===l)+'" '+action(slot,l)+' '+(l<unlock(slot)?'disabled':'')+'>'+compact(l)+'</button>')
  const prev=action(slot,level,(id+8)%9),next=action(slot,level,(id+1)%9)
  show(name(slot)+' · Lv. '+compact(level),
    '<div class="rehearsal"><canvas aria-label="Skill animation" id="demo" width="920" height="400"></canvas>'+
    '<div class="rankSelect">'+levels.join('')+'</div><div class="skillSelect">'+choices.join('')+'</div>'+
    '<div class="previewFoot"><button class="cast" data-do="backToSkills">Skills</button>'+
    '<button aria-label="Previous PenPen" '+prev+'>Prev</button><strong>'+heroes[id].name+'</strong><button aria-label="Next PenPen" '+next+'>Next</button>'+
    '<button aria-label="Reverse direction" '+action(slot,level,id,-dir)+'>Face '+(dir===1?'left':'right')+'</button></div></div>')
  preview=playPreview($('demo'),view.art,id,slot,level,dir)
}
async function importSaveFile(file){
  if(saveActions.blocked||menu!=='pause')return
  clearInputs();saveActions.busy=true
  let notice='',loaded=false
  try{
    if(file.size>MAX_SAVE_BYTES)throw Error('Save file is too large.')
    const imported=parsePortableSave(await file.text(),portableSave(g.s,map,quick,sound).preferences)
    const next=imported.candidate.s
    if(!window.confirm('Import '+heroes[next.id].name+' · Lv. '+next.level+'? This will replace your current adventure. Your current save will be backed up.')){
      notice='Import cancelled.';return
    }
    // Confirm the current save first, then persist the candidate before swapping the live game.
    if(!await persistSave(true))throw Error('Could not back up current progress. Import cancelled.')
    const snapshot=portableSave(next,imported.keys,imported.quick,imported.sound)
    if(!await persistSave(true,snapshot))throw Error('Could not save imported progress. Current adventure retained.')
    g=imported.candidate;g.emit=onEvent
    map=imported.keys;quick=imported.quick;sound=imported.sound
    workshop=gearState();training=trainingSettings()
    preview=null;waiting=null;uiId=null;uiZone=null;uiLine=null;pendingMenu=null
    syncKeys();view.reset=true;loaded=true;notice='Save imported successfully.'
  }catch(err){
    // Only authored messages are shown; never insert arbitrary file content as HTML.
    console.error('Import failed:',err)
    notice='Import failed. '+(['Save file is too large.','Invalid JSON save file.','Invalid PenPen RPG save.','Unsupported save format.','Invalid or unsupported game save. Expected a version 5 save.','Invalid save preferences.','This save could not be restored.','Could not back up current progress. Import cancelled.','Could not save imported progress. Current adventure retained.'].includes(err.message)?err.message:'Could not read the save file.')
  }finally{
    saveActions.busy=false
    if(loaded){
      pendingMenu=g.status==='play'?'pause':g.status
      prepareMap(g.s.stage)
      if(!mapLoading){const next=pendingMenu;pendingMenu=null;view.frame(g,0);ui();openMenu(next,{autosave:false,notice})}
      else cue('Save imported successfully.')
    }else openMenu('pause',{autosave:false,notice})
  }
}
async function manualSave(quit){
  if(saveActions.blocked)return
  const previous=menu
  clearInputs()
  const task=saveActions.manual(quit)
  show('Saving game…','<p role="status">Waiting for save confirmation. Keep this page open.</p>',true)
  const ok=await task
  if(ok&&quit){
    menu='quit';preview=null;waiting=null
    $('hud').inert=true
    show('Game saved','<p role="status">'+(diskSave?
      'Progress saved to savefile/penpen-save.json. You can safely close this tab if it stays open. The local server remains running.':
      'Progress saved in this browser. Closing all private browsing windows may erase browser saves. If the browser blocks automatic closing, close this tab manually.')+
      '</p><div class="menu">'+action('playAgain','Play again',true)+action('closeTab','Close tab')+'</div>',true)
    // Ordinary browser tabs may refuse script-initiated closing; the locked
    // confirmation screen is the fallback, with simulation and saves stopped.
    window.close()
    return
  }
  const notice=ok?(diskSave?'Game saved successfully to disk.':'Game saved successfully in this browser.'):
    (diskSave?'Save not confirmed. Keep this page open and check the local server console, then try again.':
      'Save failed. Browser storage may be unavailable. Keep this page open and try again.')
  openMenu(previous,{autosave:false,notice})
}
sheet.onclick=e=>{
  if(mapLoading||saveActions.busy)return
  const act=e.target.closest('button')?.dataset.do
  if(!act)return
  if(saveActions.quit){
    if(act==='playAgain')location.reload()
    else if(act==='closeTab')window.close()
    return
  }
  play('ui')
  if(act==='saveGame'||act==='saveQuit'){void manualSave(act==='saveQuit');return}
  if(act==='exportSave'){try{downloadPortableSave(portableSave(g.s,map,quick,sound));cue('JSON save exported')}catch{openMenu('pause',{autosave:false,notice:'Export failed. Try again.'})}return}
  if(act==='importSave'){const input=$('saveFileInput');input.value='';input.click();return}
  if(act==='leaveRun'){if(g.leaveRun())closeMenu();return}
  if(act==='leaveRunDelayed'){startReturnCountdown(e.target.closest('button'));return}
  if(act.startsWith('dsel:')){g.dungeonSel={dungeon:+act.slice(5),mode:g.dungeonSel?.mode??'normal'};openMenu('dungeons');return}
  if(act.startsWith('msel:')){g.dungeonSel={dungeon:g.dungeonSel?.dungeon,mode:act.slice(5)};openMenu('dungeons');return}
  if(act==='resume'||act==='cancel'){closeMenu()}
  else if(act==='restHome'){g.restHome();ui();openMenu('home')}
  else if(act==='trainingSpawn'&&g.zone.home){if(g.startTrainingDummy({duration:training.duration,boss:training.type==='boss',placement:training.placement}))closeMenu()}
  else if(act==='contractClaim'){g.claimContract();openMenu('board')}
  else if(act==='contractCancel'){g.cancelContract();openMenu('board')}
  else if(act==='backToSkills'){openMenu('skills');modal.scrollTop=bookOffset}
  else if(act==='sound'){
    sound=!sound
    if(sound){audioOn();play('ui')}
    if(!diskSave){try{localStorage.setItem(storageKey+'.sound',sound?'on':'off')}catch{}}
    openMenu('pause')
  }else if(act==='devmode'){toggleDevMode();openMenu('pause')}
  else if(act==='fullscreen'){toggleFullscreen()}
  else if(act==='performance'){cyclePerformance()}
  else if(act.startsWith('choose')){chosen=Number(act.slice(6));openMenu('classes')}
  else if(act==='equip'){g.select(chosen);closeMenu()}
  else if(act.startsWith('bind-')){waiting=act.slice(5);openMenu('guide')}
  else if(act==='defaults'){map={...defaults};quick=readQuick(null,heroes);saveKeys()}
  else if(act==='resetAP'){allocatedAP(g.s).forEach((n,i)=>g.allocate(i,-n));openMenu('stats')}
  else if(act==='resetSP'){profile(g.s).learned={};openMenu('skills')}
  else if(act==='t3rest'){if(g.t3Rest()){ui();openMenu('t3-lounge')}return}
  else if(act==='buysouvenir'){if(g.buyAirportSouvenir()){ui();openMenu('airport-souvenir')}return}
  else if(act.includes(':')){
    const [kind,i,n]=act.split(':')
    if(kind==='tut'){const T=globalThis.__tutorialUI;if(T){const r=T.tutAction(g,i,n);if(r==='close')closeMenu();else if(r==='skipgo'){closeMenu();g.interact()}else if(r)openMenu(r)}return}
    if(kind==='enter'){if(g.enterDungeon(+i,n))closeMenu();return}
    if(kind==='travel'){if(g.travelHub(+i))closeMenu();return}
    if(kind==='t3drink'){if(g.t3Drink(i)){ui();openMenu('t3-kopi')}return}
    if(kind==='buyroute'){if(g.buyRoute(i)){ui();openMenu('t3-tickets')}return}
    if(kind==='fly'){const d=FLIGHT_DESTINATIONS.find(v=>v.code===i);if(d&&g.flyTo(d.id)){ui();closeMenu()}return}
    if(kind==='contract'){g.startContract(+i,n);openMenu('board');return}
    if(kind==='preview'){previewSkill(...act.split(':').slice(1).map(Number));return}
    if(kind==='gear'){
      gearInput(g,workshop,i,n);save();ui();openMenu(i==='buy'?'market':['browse','slot','inventory'].includes(i)||menu==='bag'?'bag':'gear')
      if(['pick','buy','tab','sell'].includes(i))modal.scrollTop=0
      return
    }
    // Route map redesign (2026-12-26): heading tabs NEL/CCL/DTL/EWL/
    // NSL/Airports switch the visible tab. (History: the v45.01 fix
    // cured the dead-EWL click — the old 'line' allowlist was
    // ['NE','CC','DT'] — 'EW' fell through and did nothing.)
    if(kind==='tab'&&['NE','CC','DT','EW','NS','AP'].includes(i)){
      mapTab=i;mapStop=null;if(i!=='AP')mapAirport=null;openMenu('map')
      return
    }
    if(kind==='stop'){mapStop=+i;openMenu('map');return}
    if(kind==='airport'){mapAirport=i;openMenu('map');return}
    // Direct fast travel (visited stations only — Adventure.fastTravel
    // enforces it). NOT kind 'travel': that is travelHub for dungeons.
    if(kind==='fast'&&g.fastTravel(+i)){ui();closeMenu();return}
    if(kind==='plan'&&g.planRide(+i)){
      closeMenu()
      cue(g.plan==null?'Local travel restored':'Interact at a portal for '+displayName(stages[g.plan]))
      return
    }
    if(kind==='stat'){g.allocate(+i,+n);openMenu('stats')}
    if(kind==='skill'){g.train(+i,+n);openMenu('skills')}
    if(kind==='use'&&g.use(i)){
      if(menu==='bag'){workshop.message='Used '+items[i].name;ui();openMenu('bag')}else{closeMenu();save()}
    }
    if(kind==='put'){g.assign(+n,i);ui();openMenu(menu)}
    if(kind==='buy'){openBuyQty(i)}
    if(kind==='sell'){openSellQty(i)}
  }

  else if(act==='sellAll'){openSellAll()}
  else if(act==='sellCancel'){
    // v56.24: returning to the bag pre-sets menu so openMenu keeps
    // the bag's tab/selection and any receipt (its kind!==menu path
    // would otherwise reset the workshop state).
    const back=sellFrom||'market';sellItem=null;if(back==='bag')menu='bag';openMenu(back)
  }
  else if(act==='sellAllConfirm'){
    const q=g.sellAllSupplies(),back=sellFrom||'market';sellItem=null
    if(q){const msg='Sold '+compact(q.units)+' supplies for '+compact(q.total)+' Tuna';cue(msg);if(back==='bag'){workshop.message=msg;menu='bag'}}
    ui();openMenu(back)
  }
  else if(act==='revive'){g[act]();closeMenu();save()}
  else if(act==='confirmReset'&&menu==='reset'&&resetStep<3)resetPage(resetStep+1)
  else if(act==='fresh'&&menu==='reset'&&resetStep===3){uiZone=null;g=new Adventure(null,onEvent);globalThis.__tutorial?.begin?.(g);closeMenu();save();cue(displayName(g.zone))}
  else openMenu(act)
}
// v55.07: stamped by show() at every dialog open. A tap on Interact fires
// on pointerdown and opens the dialog mid-gesture; the same tap's click is
// then hit-tested against the modal backdrop and would dismiss the dialog
// it just opened. Backdrop clicks within 500ms of opening are that gesture,
// not a deliberate dismiss (INTERACT_BUG.md) — later taps still close.
let modalOpenStamp=0
modal.oncancel=e=>{
  e.preventDefault()
  if(!saveActions.blocked&&g.status==='play')closeMenu()

}
modal.onclick=e=>{
  if(!saveActions.blocked&&e.target===modal&&g.status==='play'&&performance.now()-modalOpenStamp>500){
    const box=modal.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)closeMenu()
  }
}
// v55.07: keep the pause menu's Fullscreen row in sync with the real state.
const syncFullscreenRow=()=>{if(modal.open&&menu==='pause')openMenu('pause',{autosave:false})}
document.addEventListener?.('fullscreenchange',syncFullscreenRow)
document.addEventListener?.('webkitfullscreenchange',syncFullscreenRow)
function saveKeys(){
  waiting=null;syncKeys()
  try{
    if(!diskSave){
      localStorage.setItem(controlKey,JSON.stringify(map))
      localStorage.setItem(quickKey,writeQuick(quick))
    }
  }catch{canSave=false}
  openMenu('guide')
}
function onKey(e){
  if(saveActions.blocked)return
  // v49.10: backslash toggles dev mode (not while typing in a field)
  if(e.key==='\\'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches?.('input,textarea,select')){toggleDevMode();e.preventDefault();return}
  if(mapLoading){
    if(e.target===$('retryMap')&&['Enter','Space'].includes(e.code))return
    if(e.code!=='Tab'&&!e.metaKey&&!e.ctrlKey&&!e.altKey)e.preventDefault()
    return
  }
  if(e.metaKey||e.altKey)return
  const key=normalise(e.code),action=bindings[key]
  if(waiting){
    e.preventDefault()
    if(e.repeat)return
    if(key==='Escape'){waiting=null;openMenu('guide')}
    else if(changeKey(map,waiting,key))saveKeys()
    else sheet.querySelector('.waiting kbd').textContent='Try another key'
    return
  }
  if(e.ctrlKey&&key!=='Control'&&(!keys.has('Control')||!action||modal.open))return
  if(e.target.matches?.('input[type=search],input[type=text],textarea'))return
  if(e.target.tagName==='SELECT'&&['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Enter','Space'].includes(key))return
  if(key==='Escape'){
    if(!modal.open){e.preventDefault();openMenu('pause')}
    return
  }
  if(!action)return
  const screen=['guide','bag','map','stats','skills','classes','gear','passport'].includes(action) // v58.04: 'passport' joins the menu-screen actions (P opens/closes the Passport like other menus)
  if(modal.open&&(!screen||g.status!=='play'||menu==='reset'))return
  e.preventDefault()
  if(e.repeat)return
  audioOn()
  if(screen){if(menu===action)closeMenu();else openMenu(action);return}
  if(aliases.includes(action))pressSkill(shortcutSlot(g.s,quick[g.s.id],aliases.indexOf(action)+2),keys,key)
  else if(action==='capstone')pressSkill(8,keys,key)
  else if(action==='auto')cycleAuto()
  else if(action.startsWith('skill'))pressSkill(+action.at(-1),keys,key)
  else if(action.startsWith('potion')){
    if(key==='Control')keys.set(key,action)
    g.tonic(+action.at(-1))
  }
  else if(action.startsWith('swap'))g.select(+action.at(-1))
  else{
    keys.set(key,action)
    refresh()
  }
}
function bind(){
  $('retryMap').onclick=()=>prepareMap(g.s.stage)
  for(const el of document.querySelectorAll('[data-icon]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon))
  $('hotbar').innerHTML=buildBar()
  hotbar=new Hotbar($('hud'),()=>g)
  for(const b of hotbar.skills){
    b.onpointerdown=e=>{
      if(modal.open||e.button!==0||b.disabled)return
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      pressSkill(b.dataset.supply??+b.dataset.skill,pointers,e.pointerId)
    }
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{pointers.delete(e.pointerId);skillHolds.delete(e.pointerId);refresh()}
    b.onclick=e=>{if(e.detail===0&&!e.pointerType&&!modal.open&&!b.disabled)pressSkill(b.dataset.supply??+b.dataset.skill)}
  }
  buttons=[...document.querySelectorAll('[data-action]')]
  syncKeys()
  const panels={stats:'stats',skills:'skills',guide:'guide',bag:'bag',routeMap:'map',pause:'pause',identity:'classes',money:'bag',location:'map',objective:'map'}
  for(const [id,panel] of Object.entries(panels))$(id).onclick=()=>{play('ui');openMenu(panel)}
  $('goHome').onclick=()=>{g.goHome();ui()}
  $('autoMT1').onclick=()=>cycleAuto() // v41.19 -> v56.23 -> v57.01: session-only cycle OFF -> Basic -> MT1 -> ST -> OFF, skipping locked stops; body lives in cycleAuto() so the T keybind shares it
  $('objective').onclick=()=>{
    openMenu(g.vendor?'market':g.zone.home?'home':'map')
  }
  if(!diskSave){
    const protect=()=>{
      document.removeEventListener('pointerdown',protect,true)
      document.removeEventListener('keydown',protect,true)
      void requestPersistence()
    }
    document.addEventListener('pointerdown',protect,true)
    document.addEventListener('keydown',protect,true)
  }
  document.addEventListener('pointerdown',audioOn,{passive:true})
  $('screen').oncontextmenu=e=>e.preventDefault()
  // v38.07: kill the long-press context menu document-wide (tablet/mobile
  // press-and-hold "right-click"), not just on #screen — menus, splash and
  // overlays included. Text selection is already off via the global
  // user-select rule; -webkit-touch-callout:none covers iOS's callout.
  document.addEventListener('contextmenu',e=>e.preventDefault())
  // Stop page gestures even on the splash, uncovered edges and modal backdrop.
  // Let a scrollable menu consume a drag only while it has room to move.
  const touches=new Map()
  document.addEventListener('touchstart',e=>{
    for(const t of e.changedTouches)touches.set(t.identifier,t)
  },{capture:true,passive:true})
  const forgetTouches=e=>{
    for(const t of e.changedTouches)touches.delete(t.identifier)
  }
  for(const type of ['touchend','touchcancel'])document.addEventListener(type,forgetTouches,{capture:true,passive:true})
  document.addEventListener('touchmove',e=>{
    if(!e.cancelable)return
    for(const t of e.changedTouches){
      const prev=touches.get(t.identifier)
      touches.set(t.identifier,t)
      const boundary=t.target.closest?.('dialog')
      if(!boundary||!prev){e.preventDefault();return}
      const dy=prev.clientY-t.clientY,dx=prev.clientX-t.clientX
      if(Math.abs(dx)>Math.abs(dy))continue
      let scrollable=false
      for(let el=t.target;el;el=el.parentElement){
        const limit=el.scrollHeight-el.clientHeight
        if(limit>0&&/auto|scroll/.test(getComputedStyle(el).overflowY)){
          scrollable=dy<0?el.scrollTop>0:el.scrollTop<limit-0.5
          break
        }
        if(el===boundary)break
      }
      if(!scrollable){e.preventDefault();return}
    }
  },{capture:true,passive:false})
  const arrows=[...$('movement').querySelectorAll('button[data-icon="left"]')]
  for(const b of buttons){
    if(arrows.includes(b))b.onpointermove=e=>{
      if(!pointers.has(e.pointerId)||modal.open)return
      // Capture stays with the original button. Hit-test the live pad, including gaps.
      const pad=$('movement').getBoundingClientRect()
      const x=e.clientX-pad.left,y=e.clientY-pad.top
      const outside=x < -16||y < -16||x>pad.width+16||y>pad.height+16
      const next=outside?'':y<pad.height/2?'up':x<pad.width/3?'left':x<pad.width*2/3?'down':'right'
      if(next===pointers.get(e.pointerId))return
      pointers.set(e.pointerId,next)
      if(next==='down')g.drop()
      refresh()
    }
    b.onpointerdown=e=>{
      if(modal.open||e.button!==0)return
      e.preventDefault();b.setPointerCapture(e.pointerId)
      if(b.dataset.action==='down')g.drop()
      pointers.set(e.pointerId,b.dataset.action)
      refresh()
    }
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{pointers.delete(e.pointerId);skillHolds.delete(e.pointerId);refresh()}
    b.onclick=e=>{
      if(e.detail===0&&!e.pointerType&&!modal.open){
        if(b.dataset.action==='down')g.drop()
        pointers.set(-1,b.dataset.action);refresh();pointers.delete(-1);refresh()
      }
    }
  }
  window.addEventListener('keydown',onKey)
  window.addEventListener('keyup',e=>{keys.delete(normalise(e.code));skillHolds.delete(normalise(e.code));refresh()})
  window.addEventListener('blur',()=>{clearInputs();save()})
  window.addEventListener('pagehide',save)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      clearInputs();save()
      if(g.started&&!modal.open&&g.status==='play')openMenu('pause')
    }
    prevTime=performance.now()
  })
  window.addEventListener('resize',()=>{if(saveActions.quit)return;view.resize();if(!mapLoading){view.frame(g,0);updateGateHint()}})
  let lastX=g.s.x
  setInterval(()=>{if(!saveActions.blocked&&performance.now()>=saveRetryAfter&&(dirty||g.s.x!==lastX)){lastX=g.s.x;save()}},900)
}
function tick(now){
  if(saveActions.quit)return
  const dt=Math.min(.20,Math.max(0,(now-prevTime)/1000));prevTime=now
  if(modal.open&&preview)preview(dt)
  if(!modal.open&&!mapLoading&&!saveActions.blocked){
    // v50.40: hit-stop removed game-wide (xxRome) — the v37.10 x0.07
    // slowdown branch is deleted; game time always runs at full speed.
    // realTime/realDt still advance: locomotion, Ah Pen combo grace,
    // Penman combo expiry and the run timer read the real clock.
    g.realTime=(g.realTime||0)+dt
    // v56.35 (PERF.md Lever 8, xxRome ruling): Performance Mode = Max
    // Performance on a touch device steps the simulation ONCE per
    // frame at the frame's real dt instead of 120 Hz substeps. Auto /
    // Off / desktop keep the exact pre-pack substep count. (typeof
    // guard: stripped-source test harnesses remove the perf import.)
    const sdt=dt,frames=(typeof perfOnActive==='function'&&perfOnActive())?1:Math.ceil(sdt*120)
    g.realDt=dt/Math.max(1,frames) // Ah Pen pack §1 round 24: per-substep REAL dt — player locomotion integrates on this; the world steps on sdt
    for(let i=0;i<frames&&!mapLoading&&!modal.open;i++)g.step(sdt/frames,held)
    if(!mapLoading){if(typeof perfFrame==='function')perfFrame(dt*1000);view.frame(g,dt);ui(false,now);updateHpAlert(now)}
  }
  // v55.18: PenPen FM context feed — outside the modal gate above
  // on purpose: opening a menu (pause included) is itself a music
  // context, so the facts must flow while modals are open too. The
  // engine applies changes only at 8-bar phrase boundaries.
  if(fm){const f=fmFacts();if(f)fm.update(resolveFmContext(f),!sound)}
  requestAnimationFrame(tick)
}
async function boot(){
  const stored=await readSave()
  // v49.11: map-editor local override (this browser only; no-op when
  // no ops are stored) + editor hooks for the mob panel.
  applyBootOverrides(stages);initEditor(GAME_VERSION);configureEditor({layout,mobMaxFor,MAP_MOB_MAX,respawnWait})
  g=new Adventure(stored,onEvent)
  if(g.rejectedSave||(diskSave?.stored&&stored==null))
    throw new Error('Save was rejected by the game. Existing data preserved.')
  // v50.00: a brand-new game (no stored save) begins on the Tutorial
  // Promenade — via the bridge, like the reset flow above.
  if(!stored)globalThis.__tutorial?.begin?.(g)
  set('loading','Loading '+displayName(g.zone)+'…')
  ;[artCache]=await Promise.all([loadArt(g.s.stage),document.fonts.load('700 16px Nunito')])
  bind()
  attachDevMode($('world')) // v49.10: dev-mode mouse handling (inert while off)
  $('hud').hidden=false;$('splash').hidden=true
  ui()
  view=new Renderer($('world'),artCache.art,$('dock'))
  view.frame(g,0)
  if(g.status!=='play')openMenu(g.status)
  save()
  if(recovered){recovered=false;cue('Recovered browser save')}
  if(g.s.migrated){
    cue('Progress kept · Start the new route on the left')
    delete g.s.migrated
    save()
  }
  prevTime=performance.now()
  requestAnimationFrame(tick)
  artCache.preloadNeighbors()
}
boot().catch(err=>{
  console.error(err)
  $('hud').hidden=true;$('splash').hidden=false
  $('loading').innerHTML='<button onclick="location.reload()">Couldn’t load the game. Tap to retry.</button>'
  const message=document.createElement('p')
  message.textContent=err.message||String(err)
  $('loading').append(message)
})
