import {nameOf as dreamName,tierOf as dreamTier} from '../combat/penman-config.js'
import {VOIDSTEP_TIERS,voidTier} from '../combat/kujipen-special-config.js'
// Ordered by the stable hero IDs used by saves, artwork and controls.
export const tiers=[1,10,30,60,100,150]
const paths=[
  ['Ranged','Banana Bow','Recoil Leap','Bananarcher|Banana Archer|Banana Ranger|Banana Sharpshooter|Banana Bowmaster|Banana Grandmaster'],
  ['Ranged','Avocado Launcher','Avocado Blast Jump','Avocaneer|Avocado Gunner|Avocado Grenadier|Avocado Bombardier|Avocado Demolitionist|Avocado Siege Master'],
  ['Thief','Banana Dagger','Voidstep','Kuji Rogue|Kuji Bandit|Kuji Shadow Bandit|Kuji Banana Blade|Kuji Phantom Blade|Kuji Blade Sovereign'],
  ['Special','Headphones','Bass Boost','Student DJ|Scoopen Sound Cadet|Scoopen Beat Scholar|Scoopen Bass Professor|Scoopen Audio Maestro|Scoopen Supreme Chancellor'],
  ['Mage','Bedding','Dream Warp','Napcaster|Pillow Cleric|Pillow Priest|Pillow Bishop|Pillow Saint|Grand Pillow Saint'],
  ['Mage','Ribbon Wand','Ribbon Warp','Ribbonmancer|Ribbon Witch|Ribbon Sorceress|Ribbon Archmage|Ribbon Tempest|Eternal Ribbon Empress'],
  ['Warrior','Sumo Gauntlets','Sumo Rush','Pengu Fighter|Pengu Wrestler|Pengu Sumo|Pengu Rikishi|Pengu Yokozuna|Grand Pengu Yokozuna'],
  ['Warrior','Katana','Flash Step','Pengy Swordswoman|Pengy Samurai|Pengy Blade Adept|Pengy Swordmaster|Pengy Grand Samurai|Pengy Supreme Swordmaster'],
  ['Psychic','ESP Core','Psychic Drift','Pinky Psychic|Pinky Telekinetic|Pinky Mind Adept|Pinky Gravity Master|Pinky ESP Grandmaster|Pinky Singularity Master']
]
export const classes=paths.map(([role,weapon,mobility,names])=>({role,weapon,mobility,names:names.split('|')}))
export const magic=classes.map(c=>['Mage','Special','Psychic'].includes(c.role))
export const tier=level=>tiers.filter(l=>l<=level).length-1
export const title=(s,id=s.id)=>classes[id].names[tier(s.level)]
export const milestones=['Basic attack','First MT, mobility, basic II and +4% attack speed','Second buff, stronger MT and +5 pp critical rate','Ultimate, +6% speed and +8 pp critical damage','Continued combat training','Advanced combat training']
export const motionNotes=[
  'Leap back and loose a piercing banana arrow.','Blast back and up, hitting nearby enemies.',
  'Blink horizontally twice within two seconds.','Blast a subwoofer downward to launch up and forward.',
  'Warp to a ledge with Up or Down, or blink horizontally.','Warp to a ledge with Up or Down, or blink horizontally.',
  'Rush forward and push regular enemies.','Dash from the ground, cutting through foes. Push regular enemies and gain 0.6s immunity.',
  'Drift forward in mid-air, leaving psychic afterimages.'
]
export function mobility(s){
  const t=tier(s.level),role=classes[s.id].role
  if(s.id===2){const i=Math.max(0,voidTier(s.level)),t=VOIDSTEP_TIERS[i],factor=[.45,.60,.75][i];return {name:'Voidstep '+['I','II','III'][i],note:'Two instant horizontal blinks; second press within 2s. 0.5s cooldown after the second blink or expiry. Works on ground and in mid-air.',cost:8,distance:t[1],secondDistance:t[2],cooldown:.5,ready:s.level>=10,role,baseInterval:0,damage:factor,targets:[4,6,8][i],comboSteps:[factor,factor*1.15]}}
  if(s.id===4)return {name:dreamName(s.level,7),note:motionNotes[4],cost:8,distance:[245,300,355,410][Math.max(0,dreamTier(s.level,7))],cooldown:1,ready:s.level>=10,role,baseInterval:0,damage:0,targets:0}
  return {name:classes[s.id].mobility,note:motionNotes[s.id],cost:8,
    distance:role==='Special'?222+[0,0,22,40,62,88][t]:({Mage:245,Warrior:252,Ranged:176,Thief:360,Psychic:360})[role]+14*Math.max(0,t-1),
    ...(role==='Special'?{rise:825+[0,0,24,44,70,96][t]}:{}),
    cooldown:1,ready:t>0,role,
    // Shared with motion.js; null target limit means all enemies in reach.
    baseInterval:role==='Mage'?0:role==='Warrior'?.31:.35,
    damage:[38,54,0,0,0,0,65,45,0][s.id],targets:s.id===0?3:[1,6,7].includes(s.id)?null:0}
}
