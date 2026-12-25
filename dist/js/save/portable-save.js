import {airportDestination} from './airport-migration.js'
// Portable saves use the same format as the local server, without session tokens.
import {Adventure} from '../core/game.js'
import {heroes,stages} from '../core/data.js'
import {saveVersion} from '../progression/progression.js'
import {readKeys,readQuick,writeQuick} from '../ui/controls.js'
export const MAX_SAVE_BYTES=16*1024*1024
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
export function portableSave(game,keys,quick,sound){
  return {format:1,game,preferences:{keys,quick:JSON.parse(writeQuick(quick)),sound}}
}
export function parsePortableSave(text,currentPreferences){
  if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_SAVE_BYTES)throw Error('Save file is too large.')
  let raw
  try{raw=JSON.parse(text,(key,value)=>{
    if(['__proto__','constructor','prototype'].includes(key))throw Error('Unsafe key')
    return value
  })}catch{throw Error('Invalid JSON save file.')}
  if(!object(raw))throw Error('Invalid PenPen RPG save.')
  const wrapped=Object.hasOwn(raw,'format')
  if(wrapped&&raw.format!==1)throw Error('Unsupported save format.')
  const game=wrapped?raw.game:raw
  const prefs=wrapped?raw.preferences:currentPreferences
  if(!object(game)||game.version!==saveVersion||!Number.isSafeInteger(game.stage)||!stages[airportDestination(game.stage)]||
     !Number.isSafeInteger(game.id)||!heroes[game.id]||
     !['level','round'].every(k=>Number.isSafeInteger(game[k])&&game[k]>=1)||
     !['hp','xp','x','seed','total'].every(k=>Number.isFinite(game[k]))||
     !['cleared','found','opened'].every(k=>Array.isArray(game[k])))throw Error('Invalid or unsupported game save. Expected a version 5 save.')
  if(!object(prefs)||!object(prefs.keys)||!object(prefs.quick)||typeof prefs.sound!=='boolean')throw Error('Invalid save preferences.')
  // Construct a detached candidate; never let a malformed file replace the live game.
  let candidate
  try{candidate=new Adventure(game)}catch{throw Error('This save could not be restored.')}
  if(candidate.s!==game||!Number.isFinite(candidate.maxHP)||!Number.isFinite(candidate.maxMP))throw Error('This save could not be restored.')
  const keys=readKeys(JSON.stringify(prefs.keys)),quick=readQuick(JSON.stringify(prefs.quick),heroes)
  return {candidate,keys,quick,sound:prefs.sound}
}
export function downloadPortableSave(snapshot){
  const blob=new Blob([JSON.stringify(snapshot,null,2)+'\n'],{type:'application/json'})
  const url=URL.createObjectURL(blob),link=document.createElement('a')
  link.href=url;link.download=`PenPen_RPG_Lv${snapshot.game.level}_${new Date().toISOString().slice(0,10)}.json`
  document.body.append(link)
  try{link.click()}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
}
