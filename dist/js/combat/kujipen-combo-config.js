import {tierOf} from '../progression/tiers.js';
export const BASIC_COMBO_CONFIGS=Object.freeze({
 1:{duration:260,gap:65,reach:.72,linePower:.35,lines:1,impact:.34},
 2:{duration:320,gap:75,reach:.84,linePower:.50,lines:2,impact:.43},
 3:{duration:410,gap:85,reach:.94,linePower:.65,lines:4,impact:.44},
 4:{duration:470,gap:100,reach:1,linePower:.80,lines:5,impact:.48}
});
export const BASIC_EVOLUTIONS=Object.freeze([
 {level:1,steps:2,targets:2,range:180,height:82,style:'Twin Fang'},
 {level:10,steps:3,targets:3,range:220,height:94,style:'Crimson Fang'},
 {level:20,steps:4,targets:4,range:260,height:106,style:'Phantom Fang'},
 {level:50,steps:4,targets:4,range:305,height:118,style:'Shadow Echo'},
 {level:80,steps:4,targets:5,range:350,height:130,style:'Abyssal Fang'},
 {level:100,steps:4,targets:5,range:395,height:144,style:'Void Crescent'},
 {level:150,steps:4,targets:6,range:440,height:158,style:'Eclipse Fang'}
]);
export const basicEvolution=level=>BASIC_EVOLUTIONS[tierOf(level)-1];

// Same clamped haste and fixed breathing gaps as the approved preview.
export function comboTiming(step,baseRecovery){
 const cfg=BASIC_COMBO_CONFIGS[step],duration=cfg.duration/1000*Math.max(.76,Math.min(1.20,baseRecovery/.48));
 return {duration,recovery:duration+cfg.gap/1000,delay:duration*cfg.impact};
}
