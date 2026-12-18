const roman=['I','II','III','IV','V']
export const arsenalTier=lv=>lv<20?0:lv<60?1:lv<100?2:lv<150?3:4
export function rocketHop(level,role){
 const t=arsenalTier(level),ready=level>=10
 const model=['Rocket Boots','Jetpack','Twin-Thruster Jetpack','VTOL Flight Pack','Exo Thruster Wings'][t]
 return {name:'Rocket Hop'+(ready?' '+roman[t]:''),role,ready,cost:8,damage:0,targets:0,
 distance:[260,340,430,520,620][t]*120/114,cooldown:[2,1.8,1.6,1.4,1.2][t],
 baseInterval:[.55,.62,.68,.74,.82][t],note:model+' · Launch forward or in the held direction, even in midair.'+(t>=2?' Steer in flight.':'')+(t>=3?' Restores one air jump.':'')+(t===4?' Glide for 0.45s.':'')}
}
export function arsenal(h,level,stage){
 const t=arsenalTier(level),i=Math.max(0,t-1),slot=h.slot
 const name=h.name+(h.rank?' '+roman[t]:'')
 function stats(lines,targets,recovery,step=1){
 return {...h,name,lines,weights:Array(lines).fill(1),weightSum:lines,targets,step,percent:h.power/lines,baseDelay:recovery,baseInterval:recovery,recovery,cooldown:0}
 }
 if(slot===6||slot===0){
 const steps=slot===6?[
 stats([1,1,2,2,3][t],[2,3,3,4,5][t],.34),
 stats([3,4,5,6,8][t],[3,3,4,4,5][t],.46,2),
 stats([3,4,5,6][i],[3,5,6,8][i],.52,3),stats(1,'AoE',.55,4)
 ].slice(0,level<20?2:level<40?3:4):[
 stats([6,7,8,9,12][t],[1,2,2,3,3][t],.40),
 stats([8,12,16,19,28][t],[2,2,3,3,4][t],2.2,2)]
 return {...(steps[stage]||steps[0]),range:980,comboSteps:steps,combo:{steps:steps.length,range:980}}
 }
 if(slot===1)return {...stats([2,4,6,7][i],1,[1.2,1.15,.95,1.1][i]),range:1050}
 if(slot===2)return {...stats([3,10,16,10][i],'AoE',[3.3,3.3,3.5,3.8][i]),range:1050}
 if(slot===5){const k=Math.max(0,t-2);return {...stats([14,10,41][k],'AoE',[3.9,4.3,4.6][k]),range:1150,cooldown:30}}
 const duration=slot===3?[25,30,35,45][i]:[20,25,30,40][i]
 const note=slot===3?'Restore '+h.value+'% of max HP and MP per supply crate and lob a grenade every '+[8,7,6,5][i]+'s.':'Ah Pen follows and throws bananas every '+[2,1.7,1.4,1.1][i]+'s.'
 return {...h,name,duration,note:note+' Lasts '+duration+'s. Recast to refresh.',baseInterval:.4,recovery:.4,cooldown:0}
}
