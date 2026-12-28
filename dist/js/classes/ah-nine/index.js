// Ah Nine class pack entry — the manifest (all class data, leaf module)
// plus her skill controller. Adding Ah Nine to the game = this pack
// folder + one line in dist/js/classes/packs.js (engine data) + one
// defineClass(...) line in dist/js/classes/registry.js. Nothing else:
// every shared table derives her rows from the manifest.
import {AH_NINE_MANIFEST} from './manifest.js'
import {ahNineController} from './skills.js'

export const AH_NINE_CLASS = {...AH_NINE_MANIFEST, controller: ahNineController}
