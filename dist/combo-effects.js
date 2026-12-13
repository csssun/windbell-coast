import * as T from './three.js'

// Reuse meshes across reactions. Long casts can hit a crowd on the same frame.
const wave=new T.RingGeometry(.94,1,44).rotateX(-Math.PI/2)
const beam=new T.CylinderGeometry(.045,.045,1,5)
const upright=new T.Vector3(0,1,0)
export function comboEffects(scene){
 const pool=[]
 function acquire(shape,color){
  let effect=pool.find(item=>!item.mesh.visible&&item.mesh.geometry===shape)
  if(!effect){
   if(pool.filter(item=>item.mesh.geometry===shape).length>=24)return
   const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false})
   const mesh=new T.Mesh(shape,mat)
   mesh.renderOrder=12
   effect={mesh}
   pool.push(effect)
   scene.add(mesh)
  }
  effect.age=0
  effect.mesh.material.color.set(color)
  effect.mesh.material.opacity=.9
  effect.mesh.visible=true
  return effect
 }
 function show(p,color,type,links){
  const pulse=acquire(wave,color)
  if(pulse){
   pulse.radius=type==='引爆'?6:type==='扩散'?8:1.85
   pulse.mesh.position.copy(p)
   pulse.mesh.position.y+=.35
   pulse.mesh.scale.setScalar(.25)
  }
  for(const [start,end] of links){
   let previous=start.clone()
   previous.y+=1
   for(let j=1;j<=5;j++){
    const piece=acquire(beam,'#b8ecff')
    if(!piece)break
    const next=start.clone().lerp(end,j/5)
    next.y+=1+(j===5?0:(j%2?.42:-.24))
    const delta=next.clone().sub(previous)
    piece.mesh.position.lerpVectors(previous,next,.5)
    piece.mesh.scale.y=delta.length()
    piece.mesh.quaternion.setFromUnitVectors(upright,delta.normalize())
    previous=next
   }
  }
 }
 function update(dt){
  for(const item of pool){
   const m=item.mesh
   if(!m.visible)continue
   item.age+=dt
   const u=item.age/(m.geometry===wave?.45:.28)
   if(u>=1){m.visible=false;continue}
   m.material.opacity=1-u*u
   if(m.geometry===wave)m.scale.setScalar(.25+(item.radius-.25)*(1-(1-u)**2))
  }
 }
 return {show,update}
}
