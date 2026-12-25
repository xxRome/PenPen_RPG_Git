const moved={130:1000,131:2000,132:3000}
export const airportDestination=id=>Number.isInteger(id)?moved[id]??id:id
export function migrateAirports(s){
  if(!s||typeof s!=='object')return
  s.stage=airportDestination(s.stage)
  if(!s.stops||typeof s.stops!=='object')return
  for(const [old,id] of Object.entries(moved)){
    if(!Object.hasOwn(s.stops,old))continue
    s.stops[id]??=s.stops[old]
    delete s.stops[old]
  }
}
