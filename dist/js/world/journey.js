import {legacyCircleIds,activeSector,nextSector} from './circle.js'
import {SPAWN_TIMER_MULTIPLIER} from './mob-spawns.js'
import {bossDelay,bossHP,roundHP} from '../progression/balance.js'
import {stages,orientation,home,coast,stop,neighbor,last,local,firstClear,homeDiscovered,lock,circleStarted,displayName} from './network.js'

export function blankStop(){
  return {respawns:{},killCount:0,cleared:[],found:[],opened:[],lessonDone:false,bossHP:null,bossCleared:false,bossRespawn:0}
}
function ids(values){
  return [...new Set(Array.isArray(values)?values.filter(n=>Number.isSafeInteger(n)&&n>=0):[])]
}
export function snapshot(s,id=s.stage,legacy=false){
  const {cleared,found,opened,bossHP,lessonDone}=s
  const respawns={}
  for(const [k,v] of Object.entries(s.respawns||{})){
    if(/^\d{1,4}$/.test(k)&&Number.isFinite(v)&&v>0)respawns[k]=Math.min(30*SPAWN_TIMER_MULTIPLIER,v)
  }
  const zone=stages[id]
  const hasBoss=!!zone?.boss
  const clearedBoss=hasBoss&&firstClear(s)
  const remaining=hasBoss&&clearedBoss?(legacy&&s.bossHP===0?bossDelay(zone):
    Math.max(0,Math.min(bossDelay(zone),Number(s.bossRespawn)||0))):0
  return {bossCleared:clearedBoss,bossRespawn:remaining,respawns,killCount:Math.min(zone?.target??0,Math.max(ids(cleared).length,Number.isSafeInteger(s.killCount)?s.killCount:0)),cleared:ids(cleared),found:ids(found),opened:ids(opened),
    bossHP:hasBoss&&Number.isFinite(bossHP)&&bossHP>0&&!remaining?bossHP:null,lessonDone:lessonDone===true}
}
export function newJourney(){
  return {...blankStop(),version:3,campaignVersion:1,dtlForkVersion:1,mapGeometryVersion:1,nelRevampVersion:1,nelRevampBatch2Version:1,nelRevampBatch3Version:1,cclRevampBatch1Version:1,cclRevampBatch2Version:1,cclRevampBatch3Version:1,cclUnifyVersion:10,typeBLevelsVersion:1,harbourLevelsVersion:1,platformPilotVersion:1,platformRolloutVersion:4,stage:coast,x:405,y:0,line:'NE',stops:{},nelVersion:1,orientation:0,returned:false,finished:false,contract:null}
}
// v1 supplies and station indices are first converted by supplies.migrate.
// A v2 reach index is historical evidence only, never a v3 travel permission.
function restoreStop(value,id,old,s){
  const record=snapshot(value,id,old)
  if(old&&record.bossHP>0){
    const z=stages[id],n=7*(Math.max(1,s.round||1)-1)
    const roundScale=(1+.11*n+.0016*n*n)*(1+2.4*n/(n+20))*(1+.20*n/45)
    const priorScale=roundScale*(z.circle?1+(z.level-10)*.084:1)
    const oldMax=(s.balanceVersion?3:1)*Math.round((290+z.difficulty*200)*priorScale)
    const newMax=Math.round(8*Math.round(90+22*(z.level-1)+1.2*(z.level-1)**2)*roundScale)
    if(oldMax>0)record.bossHP=Math.max(1,Math.round(newMax*Math.min(1,record.bossHP/oldMax)))
  }
  // balanceVersion 4 put saves on the current boss-HP scale; 5 (the XP
  // curve migration) keeps that scale, so only pre-4 saves rescale here.
  if(!(s.balanceVersion>=4)&&record.bossHP>0){
    const z=stages[id],n=7*(Math.max(1,s.round||1)-1)
    const oldScale=(1+.11*n+.0016*n*n)*(1+2.4*n/(n+20))*(1+.20*n/45)
    const legacyHP=8*Math.round(90+22*(z.level-1)+1.2*(z.level-1)**2)
    const prev=old?legacyHP*oldScale:(z.legacyBossHealth??legacyHP)*oldScale
    record.bossHP=Math.max(1,Math.round(z.bossHealth*roundHP(s.round)*Math.min(1,record.bossHP/prev)))
  }
  return record
}
// The legacy campaign used different levels, layouts and gates. Retain raw
// records for future migration/audit, but never treat them as new clear flags.
export function restoreCampaign(s){
  if(s.campaignVersion===1)return
  const archive={}
  for(const id of legacyCircleIds){
    if(s.stage===id){
      const fields=['respawns','cleared','found','opened','lessonDone','bossHP','bossCleared','bossRespawn','x','y','line']
      archive[id]=Object.fromEntries(fields.filter(k=>Object.hasOwn(s,k)).map(k=>[k,s[k]]))
    }else if(s.stops?.[id])archive[id]=s.stops[id]
    if(s.stops)delete s.stops[id]
  }
  if(Object.keys(archive).length)s.legacyCcl={round:s.round,records:archive,contract:legacyCircleIds.includes(s.contract?.map)?s.contract:null}
  if(legacyCircleIds.includes(s.contract?.map))s.contract=null
  if(legacyCircleIds.includes(s.stage)){
    const id=s.finished||s.stops?.[last]?last:s.stops?.[home]?home:coast
    Object.assign(s,blankStop(),s.stops?.[id]??{},{stage:id,x:405,y:0,line:'NE'})
    if(s.stops)delete s.stops[id]
  }
  s.campaignVersion=1
}
// v40.00 DTL fork migration: City Hall (43) and Raffles Place (44) were
// removed from the CCL. Their stop records archive into legacyCcl exactly
// like other retired IDs (never treated as visits or clears again); a
// player standing on a removed map relocates to Bayfront (or the nearest
// surviving stop behind it) with their current-stop state archived, so no
// save breaks or soft-locks. Downtown (45) and the east IDs kept their
// save identity — only their levels/line changed, handled by lock().
const removedForkIds=[43,44]
export function restoreDtlFork(s){
  if(s.dtlForkVersion===1)return
  const archive={}
  for(const id of removedForkIds){
    if(s.stage===id){
      const fields=['respawns','cleared','found','opened','lessonDone','bossHP','bossCleared','bossRespawn','x','y','line']
      archive[id]=Object.fromEntries(fields.filter(k=>Object.hasOwn(s,k)).map(k=>[k,s[k]]))
    }else if(s.stops?.[id])archive[id]=s.stops[id]
    if(s.stops)delete s.stops[id]
  }
  if(Object.keys(archive).length){
    const prior=s.legacyCcl?.records??{}
    s.legacyCcl={round:s.round,records:{...prior,...archive},contract:removedForkIds.includes(s.contract?.map)?null:(s.legacyCcl?.contract??null)}
  }
  if(removedForkIds.includes(s.contract?.map))s.contract=null
  if(removedForkIds.includes(s.stage)){
    const id=s.stops?.[32]?32:s.stops?.[31]?31:last
    Object.assign(s,blankStop(),s.stops?.[id]??{},{stage:id,x:405,y:0,line:'CC'})
    if(s.stops)delete s.stops[id]
  }
  s.dtlForkVersion=1
}
export function restoreJourney(s){
  restoreCampaign(s)
  restoreDtlFork(s)
  const legacy=s.version===2,old=!s.nelVersion
  const records={}
  for(const [id,value] of Object.entries(s.stops||{})){
    if(!stages[id]||!value||!Number.isInteger(+id)||+id<0||legacy&&+id>7)continue
    records[id]=restoreStop(value,+id,old,s)
  }
  if(legacy){
    records[s.stage]=restoreStop(s,s.stage,old,s)
    for(let id=0;id<Math.min(8,s.farthest||s.stage);id++){
      if(!records[id])records[id]={...blankStop(),bossCleared:!!stages[id].boss,lessonDone:true,bossRespawn:stages[id].boss?bossDelay(stages[id]):0}
    }
    if(s.won)records[7]={...blankStop(),bossCleared:true,bossRespawn:300,lessonDone:true}
    Object.assign(s,newJourney(),records[home]??blankStop(),{stage:home,x:355,stops:records,migrated:true})
    delete s.won
  }else{
    const current=restoreStop(s,s.stage,old,s)
    Object.assign(s,current,{stops:records})
  }
  // Keep existing IDs, visits, loot, boss clears. Old
  // orientation flags no longer grant travel permission. Old home saves
  // remain at home, but can take the left route to the new starting map.
  if(old){
    for(const record of [s,...Object.values(records)]){
      if(record.bossCleared)record.lessonDone=true
    }
    s.nelVersion=1
    if(s.stage===home&&s.level<7&&!records[coast]){
      records[home]=snapshot(s,home)
      Object.assign(s,blankStop(),{stage:coast,x:405,y:0,line:'NE'})
    }
  }
  s.returned=homeDiscovered(s)
  s.orientation=orientation.filter(id=>firstClear(stop(s,id))).length
  s.finished=!!s.finished
  delete s.stamps
  if(s.layoutVersion!==2){
    s.x=Math.round(s.x*.75)
    s.y=0
    s.layoutVersion=2
  }
  const current=stages[s.stage]
  if(s.mapGeometryVersion!==1){
    if(current.previousLength&&!current.revampBatch&&!current.cclRevampBatch){
      s.x=Math.max(36,Math.min(current.length-52,Math.round(s.x*current.length/current.previousLength)))
      // A revised platform may no longer support this saved location.
      // Resume safely at street level; all collectible and defeat IDs persist.
      s.y=0
    }
    s.mapGeometryVersion=1
  }
  // v42.11: the NEL revamp batch blocks below consume their markers
  // before the unify block runs, so snapshot here whether each batch
  // migration had already been applied when this save was written.
  // The unify block's batch-marker guard reads these snapshots for
  // NEL-batch maps (whose batch blocks sit above it), exactly as it
  // reads the live markers for CCL-batch maps (whose blocks sit below).
  const nelBatchApplied={1:s.nelRevampVersion===1,2:s.nelRevampBatch2Version===1,3:s.nelRevampBatch3Version===1}
  if(s.nelRevampVersion!==1){
    if(current.revampBatch===1){
      s.x=Math.max(36,Math.min(current.length-52,Math.round(s.x*current.length/current.previousLength)))
      s.y=0
    }
    s.nelRevampVersion=1
  }
  if(s.nelRevampBatch2Version!==1){
    if(current.revampBatch===2){
      s.x=Math.max(36,Math.min(current.length-52,Math.round(s.x*current.length/current.previousLength)))
      s.y=0
    }
    s.nelRevampBatch2Version=1
  }
  if(s.nelRevampBatch3Version!==1){
    if(current.revampBatch===3){
      s.x=Math.max(36,Math.min(current.length-52,Math.round(s.x*current.length/current.previousLength)))
      s.y=0
    }
    s.nelRevampBatch3Version=1
  }
  // v42.05 CCL size unification: revamped maps resolve to the unified
  // DTL sizes. A save that already took its map's batch migration sits
  // in pre-unify coordinates, so rescale once from preUnifyLength and
  // land at street level. This must run before the batch blocks below
  // set their markers: a save still missing its batch marker is scaled
  // by that block against the new length directly and must not scale
  // twice.
  // v42.06: batch C1 (HarbourFront CCL, Keppel, Telok Blangah, Labrador
  // Park) unifies as wave 2. The marker advances to 2 and each map's
  // unifyWave gates the rescale — a save rescales only when its marker
  // predates the wave that unified its map, so wave-1 maps never scale
  // twice and wave-2 maps scale exactly once, on their first v42.06
  // load. Labrador Park has no cclRevampBatch marker; its length is
  // unchanged at 4000, so its rescale is the identity and only the
  // street-level landing applies — the batch-marker condition is
  // waived for a map with no batch.
  // v42.07: batch C4 (Lorong Chuan, Serangoon CCL, Tai Seng, MacPherson
  // CCL) unifies as wave 3. The marker advances to 3 under the same rule:
  // Lorong Chuan and MacPherson CCL rescale once from their legacy
  // 3200 length, Serangoon CCL and Tai Seng keep length 4000 (identity
  // rescale, street-level landing), and wave-1/wave-2 maps never scale
  // again because their waves no longer exceed a current marker.
  // v42.08: batch C5 (Paya Lebar, Mountbatten, Stadium, Nicoll Highway)
  // unifies as wave 4. The marker advances to 4 under the same rule:
  // Mountbatten rescales once from its legacy 3200 length, Paya Lebar,
  // Stadium and Nicoll Highway keep length 4000 (identity rescale,
  // street-level landing), and earlier waves never scale again.
  // Mountbatten, Stadium and Nicoll Highway carry no cclRevampBatch
  // marker, so their batch-marker condition is waived like Labrador's.
  // v42.09: batch C2 (Pasir Panjang, Haw Par Villa, Kent Ridge,
  // one-north) unifies as wave 5. The marker advances to 5 under the
  // same rule: all four keep length 4000 (identity rescale, street-level
  // landing), and earlier waves never scale again. one-north carries no
  // cclRevampBatch marker, so its batch-marker condition is waived like
  // Labrador's.
  // v42.10: batch C6 (Promenade CCL, Esplanade, Bras Basah, Dhoby
  // Ghaut CCL, Marina Bay, Bayfront) unifies as wave 6 — the final CCL
  // batch. The marker advances to 6 under the same rule: Bras Basah
  // rescales once from its legacy 3200 length, the other five keep
  // length 4000 (identity rescale, street-level landing), and earlier
  // waves never scale again. All six are ex-sector records with no
  // cclRevampBatch marker, so their batch-marker condition is waived
  // like Labrador's.
  // v42.11: NEL revamp batch N4 unifies as wave 7 — the first NEL
  // batch to join the unification. The marker advances to 7 under the
  // same rule: HarbourFront NE widens from its legacy 2400 length, so
  // its rescale is real, and earlier waves never scale again. Its
  // batch marker is the NEL batch-3 marker rather than a CCL one:
  // the guard reads the entry snapshot taken above (nelBatchApplied),
  // because the NEL batch blocks run before this block — a save whose
  // batch-3 migration is still pending is scaled by that block against
  // the new length in this same load and must not scale twice here.
  // v42.12: NEL revamp batch N2 unifies as wave 8. The marker advances
  // to 8 under the same rule: Hougang Central and Boon Keng rescale
  // once from their legacy 3200 length, Serangoon NE and Little India
  // NE from their legacy 2400 length, and earlier waves never scale
  // again. central/serangoon carry the NEL batch-1 marker and
  // boonkeng the batch-2 marker — both read through the entry
  // snapshot (nelBatchApplied) like harbour's batch-3 marker, so a
  // save whose batch migration is still pending is scaled by that
  // block against the new length and must not scale twice here.
  // little carries no batch marker at all, so its batch-marker
  // condition is waived like Labrador's.
  // v42.13: NEL revamp batch N1 unifies as wave 9. The marker advances
  // to 9 under the same rule: Punggol Coast and Buangkok rescale once
  // from their legacy 3200 length, Punggol and Sengkang keep length
  // 4000 (identity rescale, street-level landing), and earlier waves
  // never scale again. punggol/sengkang/buangkok carry the NEL
  // batch-1 marker, read through the entry snapshot
  // (nelBatchApplied) like the other NEL waves, so a save whose
  // batch migration is still pending is scaled by that block against
  // the new length and must not scale twice here. coast carries no
  // batch marker at all, so its batch-marker condition is waived
  // like Labrador's.
  // v42.14: NEL revamp batch N3 unifies as wave 10 — the final wave.
  // The marker advances to 10 under the same rule: Dhoby Ghaut NE,
  // Clarke Quay and Outram Park rescale once from their legacy 3200
  // length, Chinatown NE from its legacy 2400 length, and earlier
  // waves never scale again. dhoby/quay/chinatown carry the NEL
  // batch-2 marker and outram the batch-3 marker, read through the
  // entry snapshot (nelBatchApplied) like the other NEL waves, so a
  // save whose batch migration is still pending is scaled by that
  // block against the new length and must not scale twice here.
  if(s.cclUnifyVersion!==10){
    const batchMarker=current.cclRevampBatch?`cclRevampBatch${current.cclRevampBatch}Version`:null
    const nelBatch=current.cclRevampBatch?0:(current.revampBatch??0)
    const wave=current.unifyWave??(current.preUnifyLength?1:0)
    if(current.preUnifyLength&&wave>(s.cclUnifyVersion||0)&&(!batchMarker||s[batchMarker]===1)&&(!nelBatch||nelBatchApplied[nelBatch])){
      s.x=Math.max(36,Math.min(current.length-52,Math.round(s.x*current.length/current.preUnifyLength)))
      s.y=0
    }
    s.cclUnifyVersion=10
  }
  // v42.19: Type B maps drop from 6 platform levels to 5 — length and
  // tier heights are unchanged, so no rescale applies; only a save
  // standing on a removed sixth tier would resume unsupported. Land
  // exactly those saves at street level, once: the marker gates the
  // check, x is untouched, and saves on surviving tiers (or anywhere
  // else) keep their position exactly. The unify waves above key off
  // preUnifyLength, which DTL maps never carried, so this level-only
  // change gets its own marker rather than a wave number.
  if(s.typeBLevelsVersion!==1){
    const spacing=current.platformSpacing??(current.town?164:156)
    if(current.mapSize==='B'&&current.platformLevels===5&&s.y<=-6*spacing)s.y=0
    s.typeBLevelsVersion=1
  }
  // v42.26: HarbourFront NE drops from 4 platform levels to 2 (xxRome)
  // — length and tier heights are unchanged, so no rescale applies;
  // only a save standing on a removed upper tier (the old third tier
  // and above, y <= -3 x spacing at the town spacing of 164) would
  // resume unsupported. Land exactly those saves at street level,
  // once: the marker gates the check, x is untouched, and saves on
  // the surviving tiers (or on any other map) keep their position
  // exactly. Scoped to this one map via its own marker, following
  // the v42.19 Type B marker pattern.
  if(s.harbourLevelsVersion!==1){
    const spacing=current.platformSpacing??(current.town?164:156)
    if(s.stage===last&&s.y<=-3*spacing)s.y=0
    s.harbourLevelsVersion=1
  }
  // v42.33: the platform-layout pilot rebuilds five maps (Buangkok,
  // Esplanade, Expo, Bayfront, Sengkang) at new tier heights (185
  // spacing, fewer tiers). A save standing on a removed pilot tier —
  // anything above the pilot map's new top tier — would resume
  // unsupported, so land exactly those saves at street level, once:
  // the marker gates the check, x is untouched, and saves on
  // surviving pilot tiers (or on any other map) keep their position
  // exactly. Scoped to the pilot maps via their layoutPilot flag,
  // following the v42.19/v42.26 marker pattern.
  if(s.platformPilotVersion!==1){
    if(current.layoutPilot&&s.y<-(current.platformLevels*(current.platformSpacing??156)))s.y=0
    s.platformPilotVersion=1
  }
  // v42.35: the platform-layout rollout converts maps in batches
  // (Batch 1: the twelve remaining NEL maps, flagged layoutRollout:1).
  // On a converted map every old tier height is removed — spacing and
  // tier counts both change — so a save standing at ANY elevated
  // position on a batch map lands at street level once. Pilot maps
  // (layoutPilot without the rollout flag) and maps not yet converted
  // are never touched, x is untouched, and the marker makes the
  // landing one-time: a save written on the new tiers afterwards
  // keeps its position exactly.
  // v42.36: the batch guards are "marker below this batch's
  // version", NOT "!== version" — with a second batch shipped, a
  // save already at marker 2 must never re-enter the Batch 1 block
  // (an !==1 guard would land Batch 1 saves a second time).
  if(!(s.platformRolloutVersion>=1)){
    if(current.layoutRollout===1&&s.y<0)s.y=0
    s.platformRolloutVersion=1
  }
  // v42.36: rollout Batch 2 (the 24 remaining CCL maps, flagged
  // layoutRollout:2) converts under the same rule — a save standing
  // at any elevated position on a Batch 2 map lands at street level
  // once. This block runs only for saves the Batch 1 block has
  // already passed (marker < 2), so Batch 1 maps are never
  // re-migrated, pilot maps carry no rollout flag and stay
  // untouched, and maps not yet converted (Batches 3-4) are never
  // touched; fresh saves are born at version 2 (blankStop).
  if(!(s.platformRolloutVersion>=2)){
    if(current.layoutRollout===2&&s.y<0)s.y=0
    s.platformRolloutVersion=2
  }
  // v42.37: rollout Batch 3 (the 15 DTL West maps, flagged
  // layoutRollout:3) converts under the same rule — a save standing
  // at any elevated position on a Batch 3 map lands at street level
  // once. The guard is again "marker below this batch's version",
  // so this block runs only for saves the earlier blocks have
  // already passed: Batch 1/2 maps are never re-migrated, pilot
  // maps carry no rollout flag, and Batch 4 maps (DTL East) are
  // never touched; fresh saves are born at version 3 (blankStop).
  if(!(s.platformRolloutVersion>=3)){
    if(current.layoutRollout===3&&s.y<0)s.y=0
    s.platformRolloutVersion=3
  }
  // v42.38: rollout Batch 4 (the 16 DTL East maps, flagged
  // layoutRollout:4) converts under the same rule — a save standing
  // at any elevated position on a Batch 4 map lands at street level
  // once. The guard is again "marker below this batch's version",
  // so this block runs only for saves the earlier blocks have
  // already passed: Batch 1/2/3 maps are never re-migrated and
  // pilot maps carry no rollout flag. Batch 4 is the FINAL batch —
  // with it every map is converted, marker 4 is the rollout's end
  // state, and fresh saves are born at version 4 (newJourney).
  if(!(s.platformRolloutVersion>=4)){
    if(current.layoutRollout===4&&s.y<0)s.y=0
    s.platformRolloutVersion=4
  }
  // Sector 1 exact-size conversions are independent of the historical pilots.
  if(s.cclRevampBatch1Version!==1){
    if(current.cclRevampBatch===1){
      s.x=Math.max(36,Math.min(current.length-52,Math.round(s.x*current.length/current.previousLength)))
      s.y=0
    }
    s.cclRevampBatch1Version=1
  }
  // Sector 2 has a separate marker; earlier migrated maps never rescale here.
  if(s.cclRevampBatch2Version!==1){
    if(current.cclRevampBatch===2){
      s.x=Math.max(36,Math.min(current.length-52,Math.round(s.x*current.length/current.previousLength)))
      s.y=0
    }
    s.cclRevampBatch2Version=1
  }
  // Sector 3 migration is independent of all earlier geometry updates.
  if(s.cclRevampBatch3Version!==1){
    if(current.cclRevampBatch===3){
      s.x=Math.max(36,Math.min(current.length-52,Math.round(s.x*current.length/current.previousLength)))
      s.y=0
    }
    s.cclRevampBatch3Version=1
  }
  if(current.dtl)s.line='DT'
  else if(current.nsl)s.line='NS'
  else if(current.ewl)s.line='EW'
  else if(current.circle)s.line='CC'
  else s.line='NE'
  delete s.farthest
  delete s.stops[s.stage]
  if(!s.contract||!stages[s.contract.map]?.boss||!['hunt','boss'].includes(s.contract.kind)){
    s.contract=null
  }else{
    s.contract={map:s.contract.map,kind:s.contract.kind,count:Math.max(0,Math.min(s.contract.kind==='boss'?1:30,Math.floor(s.contract.count)||0))}
  }
}
export function nextObjective(g){
  if(g.zone.plane25d)return g.objective
  const {s,zone:z}=g
  if(z.boss&&!g.unlocked){
    if(z.lesson&&!s.lessonDone)return z.lesson[1]
    return g.goal?'Defeat Boss: '+z.boss:'Defeat mobs at '+displayName(z)
  }
  if(s.stage===last){
    if(s.level<50)return 'Reach Lv. 50'
    if(!s.finished)return 'Complete the NEL'
    return circleStarted(s)?'Explore Circle Line':'CCL · HarbourFront combat district'
  }
  if(z.hub)return 'DTL portals · West from Lv. 120 · East at Lv. 160 with DTL West cleared'
  if(z.campaign)return z.right!=null?'Right · '+displayName(stages[z.right])+(lock(s,1)?' · '+lock(s,1):''):s.level>=z.milestone?z.branch==='west'?'DTL West complete · East fork waits at Bayfront':z.dtl?'Downtown Line complete':'Sector '+activeSector+' complete'+(nextSector?' · Sector '+nextSector.sector+' coming later':''):'Reach Lv. '+z.milestone
  if(z.circle||s.line==='CC')return 'Circle Line · Choose exit'
  const dest=stages[z.right]
  if(dest){
    const reason=lock(s,1)
    return reason?'Right · '+displayName(dest)+' · '+reason:'Right · '+displayName(dest)
  }
  return 'Explore Singapore'
}
export function directions(g){
  if(g.zone.plane25d)return g.zone.dungeon?
    'Defeat each section to open the right portal. The first room has a left portal to abandon the run.':
    'Use Up and Down to change depth. Services and portals are in the middle lane.'
  const {zone:z,s}=g
  const timer=s.bossRespawn>0?' Boss returns in '+Math.ceil(s.bossRespawn)+'s of active play.':''
  if(z.boss&&!g.unlocked){
    const lesson=z.lesson&&!s.lessonDone?z.lesson[2]+' ':''
    return lesson+'Defeat '+z.target+' locals (respawns count), then challenge '+z.boss+'. '+(z.campaign?'Meet the next station level.':'Reach Lv. '+stages[z.right].level+' to proceed.')+' You can return to visited stops.'
  }
  if(z.home)return 'Welcome home. Rest for free at Family Home; visit the workshop, training grounds, shops and Adventure Board. Take the bus right to Hougang Central NEL.'
  if(s.stage===last)return 'Reach Lv. 50 to complete the NEL and unlock the HarbourFront CCL combat district. '+(s.finished?'NEL complete.':'')
  if(z.campaign)return nextObjective(g)+'. First-clear EXP is awarded once; return to visited maps.'+timer
  if(z.circle||s.line==='CC')return 'Visit eligible Circle Line stations and defeat bosses. Return to any visited stop.'+timer
  return nextObjective(g)+'. Interact at the right gate. Return left or select a visited stop.'+timer
}
// Route advice follows quest state, independent of facing.
export function direction(g){
  const {s,zone:z,player:p}=g
  if(z.plane25d){
    if(!z.dungeon)return Math.sign(z.nodes[0].x-p.x)
    const nearest=g.enemies.filter(m=>m.hp>0).reduce((a,b)=>!a||Math.abs(b.x-p.x)<Math.abs(a.x-p.x)?b:a,null)
    return Math.sign((nearest?.x??z.exits.find(e=>e.step===3).x)-p.x)
  }
  if(g.plan!=null&&z.exits.length)return Math.sign(z.exits.reduce((a,b)=>Math.abs(a.x-p.x)<Math.abs(b.x-p.x)?a:b).x-p.x)
  if(z.boss&&!g.unlocked){
    const boss=g.enemies.find(m=>m.boss&&m.hp>0)
    if(boss)return Math.sign(boss.x-p.x)||1
    if(z.lesson?.[0]==='loot'&&!s.lessonDone){
      const chest=g.map.chests.filter((_,i)=>!s.opened.includes(i)).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]
      if(chest)return Math.sign(chest.x-p.x)
    }
    return z.outbound
  }
  if(s.stage===last&&!circleStarted(s)&&s.finished){
    const gate=z.exits.find(e=>e.code==='CC29')
    if(gate)return Math.sign(gate.x-p.x)
  }
  if(z.campaign&&z.right!=null)return 1
  if(z.circle||s.line==='CC'||s.stage===last)return 0
  return 1
}
