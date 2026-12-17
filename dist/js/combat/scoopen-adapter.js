import {createScoopenSkills} from './scoopen-skills.js'
import {spell} from '../progression/progression.js'
import {contact} from './skill-effects.js'
import {obstructed} from './projectiles.js'
import {clamp} from '../core/data.js'
const TEXTURE_DATA=Object.fromEntries(['aurora','ice','rose'].map(key=>[key,new URL('../../assets/skills/scoopen/'+key+'.png',import.meta.url).href]))
export const acousticArt=createScoopenSkills({spell,contact,obstructed,clamp,worldWidth:4000,TEXTURE_DATA})
export const scoopenController=g=>acousticArt.acousticController(g)
