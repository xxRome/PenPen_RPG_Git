import {TIER_BOUNDS} from './tiers.js'
import {PACK_CLASSES} from '../classes/packs.js'
// One row per PenPen, in save order. Slots are first MT, boss, second MT,
// first and second buffs, area finisher. Motions select hand-drawn poses.
function attack(name,motion,note,options={}){return {name,motion,note,...options}}
function buff(name,stat,base,step){return {name,stat,base,step}}
export const techniques=[
  [
    attack('BananaRain',1,'Raise a golden cloud that rains stunning bananas over a wide field.',{rain:true,stun:1.2}),
    attack('BananaPewPewPew',4,'Hold to stream golden bananas. Targets the nearest enemy first.',{boss:1.25,channel:true}), // boss:1.25 is the budget solver's ST-pair tuning weight; the kit itself applies no boss damage bonus (pack §5) // v58.09 rider (xxRome): copy fix — the old "Prioritises bosses." was stale from before the round-28 closest-first ruling (boss priority removed; v58.08 kept closest-first)
    attack('Wash Hehe',0,'Deploy a washing machine that vacuums enemies into the drum, washes them for three ticks and throws them back out.',{}),
    buff('Kuji Help','speed',55,15),buff('Hehe Bananas','guard',32,7),
    attack('Bananana ByeBye',8,'Call a meteor shower of bananas that leaves enemies dazed.',{stun:1.8})
  ],[
    attack('Pew Heli',1,'Fire a shotgun, then press again after 400ms for a helicopter strafe. Move freely during the flyby.'),
    attack('Pew Banana',4,'Hold to fire synchronized volleys with family. Prioritizes a boss ahead.',{channel:true}),
    attack('Hehe BoomBoom',2,'Radio an airstrike over the enemies ahead. Move after the call.'),
    buff('Ah Pen Help','guard',40,8),buff('Hehe Boxes','regen',3,1), // Pen Ah A/S swapped 2026-12-22 (A = summon/damage, S = utility); both buffs are kit-driven — penah-skills/arsenal override these native entries in game and panel alike
    attack('Boom Everything',0,'Call the fleet to bombard the captured zone. Move after the salute.')
  ],[
    attack('Very Fast',1,'Dash through enemies and return to the starting point.',{pace:.8}),
    attack('ByeBye Void',2,'Four-stage execution chain against a single enemy.',{final:2}),
    attack('Hehe Big Bang',4,'Flash through nearby shadows and return to your starting point.',{blink:true}),
    buff('Kuji Double','echo',39,8),buff('Kuji Faster','speed',90,20),
    attack('Everything ByeBye',8,'Collapse an eclipse into crossing cuts. Double the last strike.',{final:2})
  ],[
    attack('Loud Loud',0,'Short-lived forward-travelling compression fronts.',{stun:1.1,status:'phones'}),
    attack('Screeeee',1,'Focused harmonic beam against one foe, prioritising bosses.',{ramp:.1}),
    attack('Loud Boom',6,'Radial bass pulses disperse incoming shots.',{clear:true}),
    buff('Double Time','speed',30,0),buff('Not Therapy','mana',5,2),
    attack('Concert ByeBYe',8,'Summon a concert venue and damage nearby enemies with bass pulses.',{clear:true,stun:1,status:'phones'})
  ],[
    attack('Many Penpen',4,'Two-stage plush parade, applying Drowsiness and pushing regular enemies.',{push:56}),
    attack('Sweet Dreams',2,'Three-stage nightmare against a boss-priority target; final stage heals 5% HP.',{leech:5}),
    attack('Bed Drop',3,'Falling furniture on both sides; final hit puts enemies to sleep.',{stun:2.1,status:'sleep'}),
    buff('Sleepy','regen',4,1),buff('Deep Sleep','guard',50,7),
    attack('Goodnight ByeBye',8,'Transform the battlefield, restoring 24% HP on the final hit and putting foes to sleep.',{heal:24,stun:2.4,status:'sleep'})
  ],[
    attack('Spin Spin',1,'Hold to channel a widening cone of petals. Each cycle costs MP.'),
    attack('Flowers Wow',7,'Weave three patterns around one foe. The final bloom consumes Seals and binds for 2.5s.'),
    attack('Tied Up Hehe',2,'Snap ribbons across nearby platforms. Applies Seals and binds for 2s.'),
    {...buff('Spin Fast','speed',30,0),note:'Gain 30% attack speed (flat at every tier) and double Flow gains.'},
    {...buff('Hehe Missed','guard',38,9),note:'Gain 38/47/56/65/74% guard and 5/8/11/14/17 percentage points of evasion (tiers III–VII).'},
    attack('Flowers ByeBye',8,'Open the garden, consume Seals and bind nearby enemies for 3s.')
  ],[
    attack('Splash Splash',4,'Send up to four successive wave attacks forward: small, medium, large, tsunami.'),
    attack('Plop Plop',1,'Lock one target for a water chain. The final strike hits twice as hard.',{final:2}),
    attack('Big Splash',6,'Leap-slam and erupt ice geysers one by one, near to far. Stuns for 1.3s, plus 0.4s when empowered.'),
    {...buff('Cold Cold','power',29,8),note:'Boost power and gain extra Momentum every third successful builder.'},
    {...buff('Hehe Cold','guard',45,8),note:'An ice shell grants guard and reduces knockback by 75%.'},
    attack('Seafood ByeBye',8,'A giant seafood dish bursts through the ice and Pengu rides it down. Stuns for 1.6s, plus 0.5s when empowered.',{slam:true})
  ],[
    attack('Many Cakes',1,'Staggered pastry barrage applies Sugarcoat.'),
    attack('Tall Cake',4,'Construct and drop a tiered cake on one boss-priority target.',{boss:1.3}),
    attack('Cakes SpinSpin',3,'Rotating luxury pastry stand applies Sugarcoat.'),
    buff('Sugar Good','sugarcraft',52.5,0),buff('Hehe Cut Leg','icing',18,0),
    attack('Cake ByeBye',8,'Penthouse cake descent consumes Sugarcoat.')
  ],[
    attack('Grab Throw',1,'Lift mobs ahead into a cluster, then throw the whole pile.',{}),
    attack('Chess',1,'Hold to trap one target while chess pieces attack in their movement patterns.',{}),
    attack('Big Chess',8,'A perspective chessboard strikes, collapses and drops a finale piece.',{}),
    buff("Big Brain",'crit',69.4,0),buff('IQ Up','speed',26,0),
    attack('Throw ByeBye',8,'Rain the street set from the sky, finished by a falling HDB block.',{})
  ],
  // v54: pack-class technique rows are DERIVED from their manifests
  // (plain entries in the attack()/buff() shapes — see packs.js).
  ...PACK_CLASSES.map(c=>c.techniques)
]
export const basics=['BananaPew','Pew PewPew','Swing Swing','Do Re Mi','Pillows','Ribbons','Slap RollRoll','Cake Pew','Throw Throw',...PACK_CLASSES.map(c=>c.basicName)]
export const buffLabels={speed:'attack speed',guard:'damage reduction',crit:'critical chance',power:'damage',regen:'max HP per second',mana:'max MP per second',reflect:'damage reflected',echo:'extra shadow damage',sugarcraft:'damage',icing:'marked finisher bonus'}
// Unlock is the first usable row. All later upgrades follow the global ladder.
export const stagesBySlot=[10,20,20,20,30,60,1].map(start=>[start,...TIER_BOUNDS.filter(level=>level>start)])
export const types=['MT1','ST','MT2','Buff','Buff','AOE','Basic',undefined,'AOE'] // v56.39: slot 7 (mobility) has no type; slot 8 = capstone F (AOE)
// v56.39: slot 8 is the Lv400 capstone (F). Its stages are the Mastery
// ladder (auto-rank by level, no SP gating of the rank itself — SP only
// raises the % per line through the house formula).
stagesBySlot[8]=[400,440,480,520,560]
export const unlock=slot=>slot===7?10:stagesBySlot[slot]?.[0]??Infinity
export function stageAt(level,slot){
  return (stagesBySlot[slot]??[]).filter(l=>l<=level).length
}
