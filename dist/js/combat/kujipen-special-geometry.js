import {clamp} from '../core/data.js';
import {obstructed} from './projectiles.js';
export const PLAYER_H=64;
export const center=m=>m.y-m.w*.46;
export function safeDash(g,x,y,dir,distance){
 const end=clamp(x+dir*distance,36,g.zone.length-52);
 if(!obstructed(g.map,x,y-32,end-x,0))return end;
 let lo=0,hi=Math.abs(end-x);
 for(let i=0;i<18;i++){const mid=(lo+hi)/2;if(obstructed(g.map,x,y-32,dir*mid,0))hi=mid;else lo=mid;}
 return x+dir*Math.max(0,lo-1);
}
export function afterimage(c,art,x,y){const img=art?.p2;if(!img)return;const w=68,h=w*img.height/img.width;c.drawImage(img,x-w/2,y-h/2,w,h);}
