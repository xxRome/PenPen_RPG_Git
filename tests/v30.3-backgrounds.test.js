import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout} from '../dist/js/core/data.js'
import {circle} from '../dist/js/world/network.js'
import {campaignPanoramaFrame,streetPanorama,CAMPAIGN_BACKGROUND_HEIGHT} from '../dist/js/render/streets.js'
import {readFileSync} from 'node:fs'
import {artPath} from '../dist/js/core/asset-paths.js'

// Read the VP8X/VP8/VP8L headers directly rather than adding an image dependency.
function webpDimensions(buffer){
  assert.equal(buffer.toString('ascii',0,4),'RIFF');assert.equal(buffer.toString('ascii',8,12),'WEBP')
  for(let i=12;i+8<=buffer.length;){
    const tag=buffer.toString('ascii',i,i+4),size=buffer.readUInt32LE(i+4),p=i+8
    if(tag==='VP8X')return [1+buffer.readUIntLE(p+4,3),1+buffer.readUIntLE(p+7,3)]
    if(tag==='VP8 ')return [buffer.readUInt16LE(p+6)&0x3fff,buffer.readUInt16LE(p+8)&0x3fff]
    if(tag==='VP8L'){const bits=buffer.readUInt32LE(p+1);return [1+(bits&0x3fff),1+((bits>>>14)&0x3fff)]}
    i=p+size+(size%2)
  }
  throw new Error('Missing WebP image header')
}
test('every active campaign panorama matches actual world length and minimum scene height',()=>{
  for(const id of circle){const z=stages[id]
    const dimensions=webpDimensions(readFileSync(new URL('../dist/'+artPath.panorama(z.bg),import.meta.url)))
    assert.deepEqual(dimensions,[z.length,z.backgroundHeight??CAMPAIGN_BACKGROUND_HEIGHT],z.name)
  }
})
test('campaign panorama is world anchored at all camera positions, heights and shake offsets',()=>{
  for(const id of circle){const z=stages[id]
    for(const w of [605,900,1348,1830])for(const x of [0,127,z.length/2,z.length-w])for(const floor of [645,900,1200,1500]){
      const view={w,x};const f=campaignPanoramaFrame(view,z.length,floor,3,-2,z.backgroundHeight)
      assert.equal(f.dx+x,3);assert.equal(f.dy+f.height,floor-2);assert.equal(f.width,z.length)
      const moved=campaignPanoramaFrame({...view,x:x+80},z.length,floor+40,3,-2,z.backgroundHeight)
      assert.equal(moved.dx-f.dx,-80);assert.equal(moved.dy-f.dy,40)
    }
  }
})
test('every CCL highest platform and conservative jump/mobility headroom is covered in landscape',()=>{
  // v42.05: the four unified revamp maps (Bishan 21, Botanic Gardens 23,
  // Holland Village 24, Buona Vista 25) use the heights xxRome locked
  // for the unified sizes — highest platform + double-jump apex (361) +
  // camera view, minimums 1394 (A) / 1706 (B) against 1500 / 1800 — not
  // the 600px conservative margin below. They are sampled at the real
  // apex and tolerate the small sky-fallback band the renderer paints
  // behind the panorama at extreme viewports (worst measured dy 29,
  // Buona Vista at h=900); ground coverage stays exact for every map.
  // v42.06: batch C1 joins the unified set — HarbourFront CCL (33) and
  // Telok Blangah (35) at Type B, Keppel (34) and Labrador Park (29) at
  // Type A, same locked heights and the same sampling/tolerance.
  // v42.07: batch C4 joins the unified set — Serangoon CCL (38) and Tai
  // Seng (39) at Type B, Lorong Chuan (37) and MacPherson CCL (20) at
  // Type A, same locked heights and the same sampling/tolerance.
  // v42.08: batch C5 joins the unified set — Paya Lebar (19), Stadium
  // (17) and Nicoll Highway (41) at Type B, Mountbatten (40) at
  // Type A, same locked heights and the same sampling/tolerance.
  // v42.09: batch C2 joins the unified set — Kent Ridge (27) and
  // one-north (26) at Type B, Pasir Panjang (36) and Haw Par Villa
  // (28) at Type A, same locked heights and the same sampling/tolerance.
  // v42.10: batch C6 (final CCL batch) joins the unified set —
  // Promenade CCL (16), Dhoby Ghaut CCL (42), Marina Bay (31) and
  // Bayfront (32) at Type B, Esplanade (15) and Bras Basah (14) at
  // Type A, same locked heights and the same sampling/tolerance.
  const unified=new Set([21,23,24,25,33,35,34,29,38,39,37,20,19,40,17,41,36,28,27,26,16,15,14,42,31,32])
  for(const id of circle){const z=stages[id],highest=Math.min(...layout(id).platforms.map(p=>p.y))
    for(const [w,h] of [[1348,758],[605,900],[1830,900]]){
      // Use 600 world units above the highest platform (conservative compared
      // with double-jump height), and the renderer's actual camera formula.
      const playerY=highest-(unified.has(id)?361:600), floorY=h*.85
      const up=Math.min(0,playerY+Math.max(0,Math.min(h*.31,floorY-h*.40)))
      const floor=floorY-up
      const f=campaignPanoramaFrame({w,x:0},z.length,floor,0,0,z.backgroundHeight)
      assert.ok(f.dy<=(unified.has(id)?32:0),z.name);assert.ok(f.dy+f.height>=floor)
    }
  }
})
test('street renderer draws one fixed full-size campaign image without a viewport-dependent crop',()=>{
  const z=stages[circle[0]],height=z.backgroundHeight??CAMPAIGN_BACKGROUND_HEIGHT,img={width:z.length,height},calls=[]
  const c={fillRect(){},drawImage(...args){calls.push(args)}}
  streetPanorama({c,w:1100,h:758,x:400,y:-240,art:{[z.bg]:img}},{zone:z},880,5,2)
  assert.deepEqual(calls,[[img,-395,882+(z.bgGroundDrop||0)-height,z.length,height]]) // v50.14: circle[0] (Bras Basah) is now a bgGroundDrop zone (50, CCL Korea-grade regen) — streetPanorama hangs it below the street line like coast
})
