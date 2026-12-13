import assert from 'node:assert/strict'
import {makeHero} from './dist/hero.js'
for(let i=0;i<16;i++){
 const model=makeHero(i)
 let triangles=0,meshes=0
 model.traverse(o=>{
  if(!o.isMesh)return
  meshes++
  const g=o.geometry
  triangles+=g.index.count/3
  assert(g.index.array.every(x=>x<g.attributes.position.count))
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),i+' '+o.name)
 })
 assert.equal(meshes,26)
 for(let frame=1;frame<=90;frame++){
   model.userData.animate(frame/30,frame<35?1:0,frame>45?(90-frame)/45:0,frame>=35&&frame<46,{slot:i%3,vy:frame<40?2:-2})
   model.updateMatrixWorld()
   model.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite))
    if(o.isMesh&&frame%15===0)assert(o.geometry.attributes.position.array.every(Number.isFinite))
   })
 }
 console.log(i,meshes,triangles)
}
