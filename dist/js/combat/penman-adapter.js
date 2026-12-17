import {createPenmanSkills} from './penman-skills.js'
import {spell} from '../progression/progression.js'
import {contact} from './skill-effects.js'
import {obstructed} from './projectiles.js'
export const penmanArt=createPenmanSkills({spell,contact,obstructed,assetUrl:path=>new URL('../../assets/skills/penman/'+path,import.meta.url).href})
export const penmanController=g=>penmanArt.dreamController(g)
