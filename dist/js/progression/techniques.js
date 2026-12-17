// One row per PenPen, in save order. Slots are first MT, boss, second MT,
// first and second buffs, area finisher. Motions select hand-drawn poses.
function attack(name,motion,note,options={}){return {name,motion,note,...options}}
function buff(name,stat,base,step){return {name,stat,base,step}}
export const techniques=[
  [
    attack('Crescent Volley',1,'Fan banana crescents through the lane ahead.',{push:34}),
    attack('Slipstream Hurricane',4,'Hold to stream golden bananas at one foe. Prioritises bosses. Costs MP per volley.',{boss:1.25,channel:true}),
    attack('Banana Rain',0,'Launch a skyward volley. Falling bananas stun nearby enemies.',{rain:true,stun:1.2}),
    buff('Golden Focus','speed',55,15),buff('Peel Guard','guard',32,7),
    attack('Banana Meteorology',8,'Call a meteor shower of bananas that leaves enemies dazed.',{stun:1.8})
  ],[
    attack('Guac Scattershot',1,'Fire a shotgun fan of avocado pellets that root enemies ahead.',{stun:.72,status:'root'}),
    attack('Longshot Pit',4,'Snipe one foe with an explosive avocado. Each detonation hits harder.',{ramp:.09}),
    attack('Orchard Salvo',2,'Launch arcing avocado rockets that burst and root enemies on nearby ledges.',{stun:1.7,status:'root'}),
    buff('Orchard Bloom','regen',3,1),buff('Jade Husk','guard',40,8),
    attack('Avocado Airlift',0,'Call a PenPen jet to carpet the field with avocado bombs. Recover 15% HP.',{heal:15})
  ],[
    attack('Void Reaver',1,'Dash through enemies and return to the starting point.',{pace:.8}),
    attack('Chaos Execution',2,'Four-stage execution chain against a single enemy.',{final:2}),
    attack('Phantom Crossing',4,'Flash through nearby shadows and return to your starting point.',{blink:true}),
    buff('Kuji Double','echo',26,8),buff('Lightning Feet','speed',90,20),
    attack('Black Sun',8,'Collapse an eclipse into crossing cuts. Double the last strike.',{final:2})
  ],[
    attack('Sonic Resonance',0,'Short-lived forward-travelling compression fronts.',{stun:1.1,status:'phones'}),
    attack('Perfect Frequency',1,'Focused harmonic beam against one foe, prioritising bosses.',{ramp:.1}),
    attack('Bass Drop',6,'Radial bass pulses disperse incoming shots.',{clear:true}),
    buff('Presto','speed',100,0),buff('Blue Refrain','mana',5,2),
    attack('Supersonic Concert',8,'Summon a concert venue and damage nearby enemies with bass pulses.',{clear:true,stun:1,status:'phones'})
  ],[
    attack('Counting PenPen',4,'Two-stage plush parade, applying Drowsiness and pushing regular enemies.',{push:56}),
    attack('Lucid Nightmare',2,'Three-stage nightmare against a boss-priority target; final stage heals 5% HP.',{leech:5}),
    attack('Dreamfall',3,'Falling furniture on both sides; final hit puts enemies to sleep.',{stun:2.1,status:'sleep'}),
    buff('Restorative Dreams','regen',4,1),buff('Dream Sanctuary','guard',50,7),
    attack('Eternal Slumber',8,'Transform the battlefield, restoring 24% HP on the final hit and putting foes to sleep.',{heal:24,stun:2.4,status:'sleep'})
  ],[
    attack('Heartstring',1,'Chain lightning between foes ahead and reel them closer.',{pull:70}),
    attack('Satin Helix',7,'Focus a fire vortex on one foe. The final hit binds and exposes it.',{bind:2.5}),
    attack('Rosette Snare',2,'Trap enemies in a toxic bloom. Bound enemies take 50% more damage.',{bind:3}),
    buff('Four-leaf Charm','crit',25,8),buff('Silk Aegis','guard',38,9),
    attack('Rose Festival',8,'Gather and bind nearby foes with poison roses, flame and lightning.',{pull:148,bind:4})
  ],[
    attack('Breaker Palm',4,'Drive two curling waves ahead to knock enemies back.',{push:85}),
    attack('Flipper Impact',1,'Hammer one target. The last hit hits twice as hard.',{final:2}),
    attack('Geyser Ring',6,'Stomp to erupt geysers across nearby platforms.',{stun:1.3,quake:true}),
    buff('Sumo Spirit','power',29,8),buff('Undertow','guard',45,8),
    attack('Leviathan Landing',8,'Leap and crash down with a colossal tuna and tidal shockwaves.',{slam:true,stun:1.6})
  ],[
    attack('Ivory Crescent',1,'Sweep forward and cut upward, briefly stunning foes.',{stun:.8}),
    attack('Silent Moon',4,'Concentrate precise draw cuts on one target. Extra damage against bosses.',{boss:1.3}),
    attack('Hundredfold Tempest',3,'Spin through nearby enemies, slicing incoming shots.',{clear:true}),
    buff('Mirror Stance','reflect',220,60),buff('Quiet Resolve','regen',3,1),
    attack('Thousand-Blade Horizon',8,'Unleash crossing sword cuts and gain 2 seconds of immunity.',{shield:2})
  ],[
    attack('Kinetic Grasp',1,'Close a psychic hand over foes ahead, confusing them.',{confuse:1.6}),
    attack('Singularity Crush',7,'Compress debris into one target. The last hit deals 2.4× damage.',{final:2.4}),
    attack('Gravity Break',2,'Collapse levitating rubble and scatter enemies in confusion.',{confuse:2.8,push:42}),
    buff('Third Eye','crit',32,7),buff('Accelerated Mind','speed',75,15),
    attack('Event Horizon',8,'Collapse a singularity and stun nearby foes.',{stun:2.2})
  ]
]
export const basics=['Banana Shot','Pit Pistol','Twin Fang Combo','Sound Check','Pillow Toss','Silk Lash','Flipper Slap','Blush Draw','Psychic Flick']
export const buffLabels={speed:'attack speed',guard:'damage reduction',crit:'critical chance',power:'damage',regen:'max HP per second',mana:'max MP per second',reflect:'damage reflected',echo:'extra shadow damage'}
export const stagesBySlot=[
  [10,20,30,40,50,60,100,150],[20,30,40,50,60,100,150],[20,30,40,50,60,100,150],
  [20,40,50],[30,40,50],[60,100,150],[1,10,20,30,40,50,60,100,150]
]
export const types=['MT1','ST','MT2','Buff','Buff','AOE','Basic']
export const unlock=slot=>slot===7?10:stagesBySlot[slot]?.[0]??Infinity
export function stageAt(level,slot){
  return (stagesBySlot[slot]??[]).filter(l=>l<=level).length
}
