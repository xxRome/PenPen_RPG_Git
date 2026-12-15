// Ordered by the stable hero IDs used by saves, artwork and controls.
export const tiers=[1,10,30,60,100,150]
const paths=[
  ['Ranged','Banana Bow','Recoil Leap','Bananarcher|Banana Archer|Banana Ranger|Banana Sharpshooter|Banana Bowmaster|Banana Grandmaster'],
  ['Ranged','Avocado Launcher','Avocado Blast Jump','Avocaneer|Avocado Gunner|Avocado Grenadier|Avocado Bombardier|Avocado Demolitionist|Avocado Siege Master'],
  ['Thief','Banana Dagger','Kuji Flash Jump','Kuji Rogue|Kuji Bandit|Kuji Shadow Bandit|Kuji Banana Blade|Kuji Phantom Blade|Kuji Blade Sovereign'],
  ['Special','Headphones','Bass Boost','Student DJ|Scoopen Sound Cadet|Scoopen Beat Scholar|Scoopen Bass Professor|Scoopen Audio Maestro|Scoopen Supreme Chancellor'],
  ['Mage','Bedding','Pillow Portal','Napcaster|Pillow Cleric|Pillow Priest|Pillow Bishop|Pillow Saint|Grand Pillow Saint'],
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
  'Leap forward in mid-air.','Ride a bass wave up and forward.',
  'Warp to a ledge with Up or Down, or blink horizontally.','Warp to a ledge with Up or Down, or blink horizontally.',
  'Rush forward and push regular enemies.','Dash from the ground, cutting through foes. Push regular enemies and gain 0.6s immunity.',
  'Drift forward in mid-air, leaving psychic afterimages.'
]
export function mobility(s){
  const t=tier(s.level),role=classes[s.id].role
  return {name:classes[s.id].mobility,note:motionNotes[s.id],cost:8,
    distance:({Mage:245,Warrior:252,Ranged:176,Thief:360,Psychic:360,Special:222})[role]+14*Math.max(0,t-1),
    cooldown:1,ready:t>0,role}
}
