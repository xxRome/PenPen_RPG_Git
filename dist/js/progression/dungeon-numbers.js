// v46.00. Economy and rank cutoffs provisional pending playtesting.
// World pixels. The 1.875x vertical art scale cannot also scale the jump.
// 124 + 176*z gives 124/212/300 vs a ~234 single and ~431 double.
export const PLANE={depth:176,speed:190,rise:124,face:27,lane:.14,run:355,
  gravity:1730,jump:900,double:825,drop:60,width:4000,height:1500}
export const SHOP_CAP=300
export const DUNGEON_HP=3
export const RULES={
  normal:{hp:1,damage:1,elite:[2],chests:1,pien:1,weights:[30,30,22,12,5,1]},
  hard:{hp:1.5,damage:1.5,elite:[2,3],chests:2,pien:2,weights:[10,20,30,23,13,4]},
  chaos:{hp:2.5,damage:2,elite:[1,2,3,4],chests:3,pien:3,weights:[2,8,20,30,28,12]}
}
export const RANK={S:[180,.25],A:[360,.75]}
export const FIRST_XP=.1
export const tunaReward=(level,rules)=>level*100*rules.chests
export const BOSS={cast:1.15,delay:2.4,fast:.7,enrage:90,enrageDamage:1.6,
  damage:38,radius:180,phase:.5,activate:1100}
// Exchange unlocked by a complete Normal tour. Separate from T3 stock.
export const countryBags=[
  {country:1000,level:399,name:'Batik Weekender',attack:20,hp:1500,moveSpeed:15,jump:8,dropRate:16,tunaGain:18,cost:15},
  {country:3000,level:449,name:'Bojagi Pack',attack:25,hp:2000,moveSpeed:16,jump:8,dropRate:18,tunaGain:20,cost:20},
  {country:2000,level:499,name:'Nishiki Carryall',attack:30,hp:2500,moveSpeed:17,jump:8,dropRate:20,tunaGain:22,cost:25}
].map(b=>({...b,price:1,icon:'bag-luggage'}))
export const ENCOUNTER={tier:3,patrol:220,back:.16,front:.84,middle:.5,eliteX:2250,
  platforms:[650,1720,2840],width:510,upperOffset:230,frontOffset:485}
