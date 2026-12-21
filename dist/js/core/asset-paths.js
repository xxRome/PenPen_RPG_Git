// Public paths are relative to the runtime entry page (dist/index.html or
// field-guide.html), not to the importing module. This supports hosted subpaths
// and the local launcher without changing gameplay IDs or save formats.
const image=(category,key)=>`assets/${category}/${key}.webp`
export const artPath=Object.freeze({
  body:id=>image('characters/bodies','p'+id),
  portrait:id=>id===6?image('characters/portraits','pengu-front'):id===7?image('characters/portraits','pengy-front'):image('characters/bodies','p'+id),
  thumbnail:key=>image(key==='hougang'?'maps/splash':'maps/thumbnails',key),
  panorama:key=>image('maps/panoramas',key+'-panorama'),
  enemy:key=>image('enemies',key),
  scenery:key=>image('scenery',key),
  shop:key=>image('shops',key),
  platform:key=>image('platforms',key),
  atlas:key=>image('effects/atlases',key),
  move:key=>image('effects/moves',key),
  ability:(id,slot)=>image('icons/abilities',id+'-'+slot),
  equipment:key=>image('icons/equipment',key),
  consumable:key=>image('icons/consumables',key)
})
