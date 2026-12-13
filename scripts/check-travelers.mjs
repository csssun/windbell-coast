// Node 22.15+ • Run after copying the patch into the game root.
import {registerHooks} from 'node:module'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
registerHooks({
 resolve(specifier,ctx,next){
  if(specifier==='three')return {shortCircuit:true,url:new URL('../dist/three.js',import.meta.url).href}
  return next(specifier,ctx)
 }
})
const T=await import('three')
const {makeHero}=await import('../dist/hero.js')
const {software}=await import('../dist/cpu.js')
globalThis.ProgressEvent??=class {}
globalThis.self=globalThis
const fetchBlob=globalThis.fetch
globalThis.fetch=async (req,init)=>{
 const url=new URL(req.url??req)
 return url.protocol==='blob:' ? fetchBlob(req,init) : new Response(await readFile(url))
}
// Geometry and CPU smoke tests need the dimensions of embedded PNGs only.
// Actual texture decoding and color checks belong in a browser.
globalThis.createImageBitmap=async blob=>{
 const header=new DataView(await blob.slice(0,24).arrayBuffer())
 assert.equal(header.getUint32(0),0x89504e47)
 assert.equal(header.getUint32(12),0x49484452)
 const width=header.getUint32(16),height=header.getUint32(20)
 assert(width>0 && height>0)
 return {width,height,close(){}}
}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,2/3,.04,120)
scene.userData.indoor=true
let frame
const canvas={style:{},getContext(){return {createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:image=>frame=image.data}}}
const renderer=software(canvas)
renderer.setSize(400,600)
for(const slot of Array.from({length:16},(_,i)=>i)){
 const hero=makeHero(slot),u=hero.userData
 scene.add(hero)
 hero.rotation.y=Math.PI
 await u.ready
 const hair=hero.getObjectByName('Hair')
 assert(hair)
 u.showHair(false)
 assert(!hair.visible)
 u.showHair(true)
 const expression=hero.getObjectByName('Expression')
 assert.deepEqual(expression.morphTargetDictionary,{Blink:0,Talk:1,Joy:2,Focus:3})
 assert.deepEqual(expression.morphTargetInfluences.slice(2),[0,0])
 for(const [joy,focus] of [[1,0],[0,1]]){
   u.setExpression(joy,focus)
   u.animate(.12,0,0,false,{gesture:1})
   assert.deepEqual(expression.morphTargetInfluences,[0,0,joy,focus])
 }
 u.setExpression()
 u.animate(1.3-slot*.719+(3.56+.17*(slot%5))*5,0,0,false,{gesture:1})
 assert(expression.morphTargetInfluences[0]>.99)
 assert(expression.morphTargetInfluences[1]>0)
 const joints=u.skeleton.bones
 assert.equal(joints.length,32)
 const bone=k=>joints.find(b=>b.name.replace(/[_.]/g,'')===k)
 const secondary=['hairMidL','hairTipR','tailMidR','tailTipL','hemL','templeR'].map(bone)
 const rest=secondary.map(b=>b.quaternion.clone())
 hero.traverse(mesh=>{
   if(!mesh.isSkinnedMesh)return
   const {skinIndex,skinWeight}=mesh.geometry.attributes
   assert.equal(skinWeight.itemSize,4)
   for(let i=0;i<skinWeight.count;i++){
     let sum=0
     for(let j=0;j<4;j++){
       sum+=skinWeight.getComponent(i,j)
       assert(skinIndex.getComponent(i,j)<joints.length)
     }
     assert(Math.abs(sum-1)<.0001)
   }
 })
 for(let i=0;i<96;i++){
  const run=i>0&&i<42?1:0
  const cast=Math.max(0,Math.min(1,(i-48)/32))
  u.animate(i/30,run,cast,i>27&&i<38,{speed:9*run,vy:i>32?-5:5,slot:2})
  if(i===18)for(const [j,b] of secondary.entries())assert(b.quaternion.angleTo(rest[j])>.001,b.name+' has no dynamic response')
  scene.updateMatrixWorld(true)
  for(const b of joints)assert(b.matrixWorld.elements.every(Number.isFinite))
  if([0,16,36,61].includes(i)){
   cam.position.set(i===16?2.7:0,.958,i===16?1.6:3.35)
   cam.lookAt(0,.94,0)
   renderer.render(scene,cam)
   assert(renderer.info.render.triangles>10000)
   assert(frame.some((v,i)=>!(i%4)&&v!==frame[0]))
  }
 }
 console.log(slot,renderer.info.render.triangles,u.focus.getWorldPosition(new T.Vector3()).toArray())
 scene.remove(hero)
}
