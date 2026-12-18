// Approved v9 factors; native progression remains the source of base budgets.
export const slots=[6,0,1,2,3,4,5,7];
export const names=['Pastry Atelier','Pâtisserie Parade','Royal Entremet','Grand Dessert Carousel','Sugarcraft','Royal Icing','Palace of Sweetness','Frosting Slide'];
export const notes=['Whisk, macaron, sponge and royal cake combo. Builds recipes; final stage marks and grants an extra stack. Resets 0.95s after recovery.','Staggered pastry barrage. Builds recipes and applies Sugarcoat.','Boss-first single target: assemble, glaze, decorate, drop and rupture a cake. Spends recipes and consumes Sugarcoat.','Luxury rotating dessert stand and pastry volleys. Builds recipes and applies Sugarcoat.','Successful builder casts grant one extra Recipe Stack while active.','Recipe duration 15s; new Sugarcoat marks last 9s. Extends existing recipe retention.','Penthouse dessert palace, cake descent and pastry rain. Spends recipes and consumes Sugarcoat.','Long accelerating and braking slide, grounded or airborne; no damage.'];
export const tierOf=l=>[10,20,30,60,100,150].filter(n=>l>=n).length;
export const scaleOf=l=>[.70,.90,1.15,1.45,1.90,2.45,3.05][tierOf(l)];
export const stageCount=l=>l<10?2:l<20?3:4;
export const cadence=(i,stage=0)=>i===0?[1.65,1.75,1.95,2.10][stage]:[1,1.9,2.4,2.8,1.6,1.6,3.5,1][i];
export const powerFactor=(i,stage=0)=>i<=2?cadence(i,stage):i===3?1.6:i===6?1.75:1;
export const hitWindow=(i,lines)=>i===2?(lines===1?[.78,.78]:[.78,.92]):lines===1?[.72,.72]:[[.46,.92],[.40,.92],[.52,.92],[.40,.92],[0,0],[0,0],[.40,.92]][i];
export const tailDuration=i=>[.78,.85,1.2,1.45,1.1,1.1,3.5][i]||0;
export const slideDistance=l=>[0,520,620,720,830,940,1060][tierOf(l)];
export const slideDuration=l=>[.56,.56,.59,.62,.65,.68,.72][tierOf(l)];
export function slideProgress(u){u=Math.max(0,Math.min(1,u));const a=.14,b=.23,n=1-(a+b)/2;if(u<a)return u*u/(2*a*n);if(u>1-b)return 1-(1-u)**2/(2*b*n);return (u-a/2)/n}
export function pengySkill(h,level,stage=0){const i=slots.indexOf(h.slot),k=cadence(i,stage),factor=powerFactor(i,stage),recovery=h.recovery*k*(i===2?1.5:1),baseInterval=h.baseInterval*k*(i===2?1.5:1);const [first,last]=hitWindow(i,h.lines);return {...h,name:names[i],note:notes[i]+(i===4||i===5?' Duration: '+h.duration+'s.':''),power:h.power*factor,percent:h.power*factor/h.lines,recovery,baseInterval,cooldown:i===0?h.cooldown*k:h.cooldown,delay:recovery*first,tick:recovery*(last-first)/Math.max(1,h.lines-1)}}
