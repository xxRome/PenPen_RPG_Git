import {tierOf} from '../progression/tiers.js';
import {SKILLS as KUJIPEN_MODULES} from '../skill-numbers/kujipen.js';
// v50.38 (xxRome, via Skills Edit chat): the combo tables' single home
// is the Z module in skill-numbers/kujipen.js.
export const BASIC_COMBO_CONFIGS=KUJIPEN_MODULES['6'].BASIC_COMBO_CONFIGS;
export const BASIC_EVOLUTIONS=KUJIPEN_MODULES['6'].BASIC_EVOLUTIONS;
export const basicEvolution=level=>BASIC_EVOLUTIONS[tierOf(level)-1];

// Same clamped haste and fixed breathing gaps as the approved preview.
// v52.03: the haste reference is the standard Z clock .45 (was .48, his
// old basic clock); the step durations in the numbers file are the
// standard 450ms (final step 562.5ms).
export function comboTiming(step,baseRecovery){
 const cfg=BASIC_COMBO_CONFIGS[step],duration=cfg.duration/1000*Math.max(.76,Math.min(1.20,baseRecovery/.45));
 return {duration,recovery:duration+cfg.gap/1000,delay:duration*cfg.impact};
}
