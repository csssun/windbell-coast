// Run from repository root with node scripts/cast.mjs. Blender reads the rest meshes.
import fs from 'node:fs'
import {makeHero} from '../dist/hero.js'
fs.mkdirSync('cast',{recursive:true})
for(let slot=0;slot<16;slot++){
 const hero=makeHero(slot,true)
 hero.updateMatrixWorld()
 const objects=[]
 hero.traverse(o=>{
  const info={name:o.name,parent:o.parent?objects.findIndex(k=>k.uuid===o.parent.uuid):-1,uuid:o.uuid,matrix:o.matrix.toArray()}
  if(o.isMesh){
   const g=o.geometry,p=g.attributes.position.array,c=g.attributes.color.array,idx=new Uint32Array(g.index.array)
   if(!p.every(Number.isFinite)||!c.every(Number.isFinite)||idx.some(i=>i>=p.length/3))throw Error(slot+' '+o.name)
   info.count=p.length
   info.path='cast/'+slot+'-'+objects.length+'.bin'
   fs.writeFileSync(info.path,Buffer.concat([p,c,idx].map(x=>Buffer.from(x.buffer))))
  }
  objects.push(info)
 })
 fs.writeFileSync('cast/'+slot+'.json',JSON.stringify(objects))
 console.log(slot,objects.filter(x=>x.path).length)
}
