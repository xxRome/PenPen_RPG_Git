import {rocketHop} from './penah.js'
import {SKILLS as AHPEN_MODULES} from '../skill-numbers/ahpen.js'
import {title as pengyTitle,slideDistance,slideDuration} from '../combat/pengy-config.js'
import {nameOf as dreamName,tierOf as dreamTier,DREAM_WARP_DIST} from '../combat/penman-config.js'
import {tierOf, tierRoman} from './tiers.js'
import {C_DIST, C_CD} from '../combat/pinkypen-config.js'
import {VOIDSTEP_TIERS,voidTier} from '../combat/kujipen-special-config.js'
import {skillModule as numbersModule} from '../skill-numbers/index.js'
import {PACK_CLASSES,packClass} from '../classes/packs.js'
// Ordered by the stable hero IDs used by saves, artwork and controls.
export const tiers=[1,10,30,60,100,150]
const paths=[
  ['Ranged','Banana Bow','Gale Recoil','Banana Loaf I|Banana Loaf II|Banana Loaf III|Banana Loaf IV|Banana Loaf V|Banana Loaf VI|Banana Loaf VII'],
  ['Ranged','Avocado Launcher','Rocket Hop','Avocado Loaf I|Avocado Loaf II|Avocado Loaf III|Avocado Loaf IV|Avocado Loaf V|Avocado Loaf VI|Avocado Loaf VII'],
  ['Thief','Banana Dagger','Voidstep',"Ah Pen & Pen Ah's Son I|Ah Pen & Pen Ah's Son II|Ah Pen & Pen Ah's Son III|Ah Pen & Pen Ah's Son IV|Ah Pen & Pen Ah's Son V|Ah Pen & Pen Ah's Son VI|Ah Pen & Pen Ah's Son VII"],
  ['Special','Headphones','Bass Boost','Headphone Penpen I|Headphone Penpen II|Headphone Penpen III|Headphone Penpen IV|Headphone Penpen V|Headphone Penpen VI|Headphone Penpen VII'],
  ['Mage','Bedding','Dream Warp','Sleepy Penpen I|Sleepy Penpen II|Sleepy Penpen III|Sleepy Penpen IV|Sleepy Penpen V|Sleepy Penpen VI|Sleepy Penpen VII'],
  ['Mage','Ribbon Wand','Petal Glide','Ribbon Penpen I|Ribbon Penpen II|Ribbon Penpen III|Ribbon Penpen IV|Ribbon Penpen V|Ribbon Penpen VI|Ribbon Penpen VII'],
  ['Warrior','Ice Gauntlets','Pengu Slide','Big blue Penpen I|Big blue Penpen II|Big blue Penpen III|Big blue Penpen IV|Big blue Penpen V|Big blue Penpen VI|Big blue Penpen VII'],
  ['Warrior','Pastry Utensils','Chantilly Glide','Big pink Penpen I|Big pink Penpen II|Big pink Penpen III|Big pink Penpen IV|Big pink Penpen V|Big pink Penpen VI|Big pink Penpen VII'],
  ['Psychic','ESP Core','Castling Drift','Mini Penpen, Pink Suit I|Mini Penpen, Pink Suit II|Mini Penpen, Pink Suit III|Mini Penpen, Pink Suit IV|Mini Penpen, Pink Suit V|Mini Penpen, Pink Suit VI|Mini Penpen, Pink Suit VII'],
  // v54: pack-class path rows are DERIVED from their manifests.
  ...PACK_CLASSES.map(c=>[c.role,c.weapon,c.mobilityName,c.titles])
]
export const classes=paths.map(([role,weapon,mobility,names])=>({role,weapon,mobility,names:names.split('|')}))
export const magic=classes.map(c=>['Mage','Special','Psychic'].includes(c.role))
export const tier=level=>tiers.filter(l=>l<=level).length-1
export const title=(s,id=s.id)=>classes[id].names[tierOf(s.level)-1] // v56.26: ladder = class title + skill-tier numeral (I..VII)
export const milestones=['Basic attack','First MT, mobility, basic II and +4% attack speed','Second buff and +5 pp critical rate','Ultimate, +6% speed and +8 pp critical damage','Continued combat training','Advanced combat training']
export const motionNotes=[
  'Leap in the chosen direction or backward and shoot opposite the leap.','Blast back and up, hitting nearby enemies.',
  'Blink horizontally twice within two seconds.','Blast a subwoofer downward to launch up and forward.',
  'Warp to a ledge with Up or Down, or blink horizontally.','Rise, glide, then descend. Recast within 0.45s of each step.',
  'Hold to surf up to 5s. Steer left or right. Hits each enemy once.','Accelerate and brake along a long frosting trail; no damage.',
  'Levitate-dash in the facing direction on a trail of chess squares. Works on the ground and in mid-air.',
  // v54: pack-class motion notes are DERIVED from their manifests.
  ...PACK_CLASSES.map(c=>c.motionNote)
]
export function mobility(s){
  const t=tier(s.level),role=classes[s.id].role
  if(s.id===1)return rocketHop(s.level,role)
  if(s.id===0){const k=tierOf(s.level)-1;return {name:'Gale Recoil',note:motionNotes[0],cost:8,distance:AHPEN_MODULES['7'].galeRecoilDistance[k],cooldown:.8,ready:k>0,role,baseInterval:.43+k*.025,damage:66,targets:3}}
  if(s.id===2){const i=Math.max(0,voidTier(s.level)),t=VOIDSTEP_TIERS[i],factor=[.236,.267,.314,.353,.393,.435][i];return {name:'Voidstep '+tierRoman(tierOf(s.level)),note:'A chain of instant blinks — up to five steps at the top tiers, every step travelling purely horizontally. Press again within 1.2s (or hold C) to advance the chain. 0.3s cooldown when the chain ends — a deliberate exception to the 0.8s mobility standard: Voidstep is the quick, zoomy Kujipen identity. Works on ground and in mid-air.',cost:8,distance:t[1],secondDistance:t[2],cooldown:.3,ready:s.level>=10,role,baseInterval:0,damage:factor,targets:[4,5,6,7,8,9][i],comboSteps:[1,1.15,1.15,1.3,1.5].map(k=>factor*k).slice(0,Math.min(5,1+i))}}
  if(s.id===5)return {name:classes[5].mobility,note:motionNotes[5],cost:8,distance:Math.round((245+14*Math.max(0,tierOf(s.level)-2))*1.75),cooldown:.8,ready:s.level>=10,role,baseInterval:.25,damage:0,targets:0}
  if(s.id===7)return {name:pengyTitle(7,s.level),note:"Glide over whipped cream on the ground or in midair. Deals no damage.",cost:8,distance:slideDistance(s.level),cooldown:.8,ready:s.level>=10,role,baseInterval:slideDuration(s.level),damage:0,targets:0}
  if(s.id===4)return {name:dreamName(s.level,7),note:motionNotes[4],cost:8,distance:DREAM_WARP_DIST[Math.max(0,dreamTier(s.level,7))],cooldown:.8,ready:s.level>=10,role,baseInterval:0,damage:0,targets:0}
  if(s.id===8){const tr=tierOf(s.level);return {name:'Castling Drift '+tierRoman(tr),note:motionNotes[8],cost:8,distance:C_DIST[tr-1],cooldown:C_CD[tr-1],ready:s.level>=10,role,baseInterval:.3,damage:0,targets:0}}
  const pack=packClass(s.id)
  if(pack){const tr=tierOf(s.level),row=numbersModule(s.id,7)?.stages?.[tr-1];return {name:pack.mobilityName+' '+tierRoman(tr),note:motionNotes[s.id],cost:8,distance:row?.distance??360,cooldown:.8,ready:s.level>=10,role,baseInterval:0,damage:0,targets:0}}
  return {name:classes[s.id].mobility,note:motionNotes[s.id],cost:8,
    distance:role==='Special'?222+[0,0,22,40,62,88,110][tierOf(s.level)-1]:({Mage:245,Warrior:252,Ranged:176,Thief:360,Psychic:360})[role]+14*Math.max(0,tierOf(s.level)-2),
    ...(role==='Special'?{rise:825+[0,0,24,44,70,96,122][tierOf(s.level)-1]}:{}),
    cooldown:.8,ready:s.level>=10,role, // v52.03: mobility cooldown is 0.8s for every class (the standard C cooldown)
    // Shared with motion.js; null target limit means all enemies in reach.
    baseInterval:role==='Mage'?0:role==='Warrior'?.31:.35,
    damage:[38,54,0,0,0,0,95,45,0][s.id],targets:s.id===0?3:[1,6,7].includes(s.id)?null:0}
}
