// Display only. Never round values used for damage, saves, costs or comparisons.
const units=['K','M','B','T']
const decimal=new Intl.NumberFormat('en-US',{useGrouping:false,maximumFractionDigits:2})
export function compact(value,places){
  const n=Math.abs(value)
  if(n<100000)return places===undefined?String(value):value.toFixed(places)
  let index=n<1e6?0:n<1e9?1:n<1e12?2:3
  let scaled=n/1000**(index+1)
  if(index<3&&scaled>=999.995){scaled/=1000;index++}
  return (value<0?'-':'')+decimal.format(scaled)+units[index]
}
