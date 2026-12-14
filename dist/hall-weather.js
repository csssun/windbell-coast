import * as T from 'three'

// Local motion is evaluated only in the active room or within sight of a gate.
// A single draw call per site keeps the particles cheap on mobile.
const {sin,cos,PI}=Math
const pollen=[0xeafaff,0xffcd73,0xffefa2,0xe25322,0xff9e40,0xc795ff,0xfff6de,0x8ffbea,0xc4e778,0xffdd83,0xa2dcff,0xffc878]
export function hallWeather(scene,origin,type,indoor,cpu){
 const count=indoor?18:cpu?36:78
 const petal=type===3||type===6||type===8||type===9
 const g=new T.OctahedronGeometry(1)
 const batch=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:pollen[type]}),count)
 batch.name='Local air'
 batch.position.copy(origin)
 batch.frustumCulled=false
 batch.visible=false
 scene.add(batch)
 const transform=new T.Object3D()
 return (t,active)=>{
  batch.visible=active
  if(!active)return
  for(let j=0;j<count;j++){
   const seed=j*2.39996,u=(j*.754877666+t*(.062+.03*sin(seed)))%1
   const pulse=.5+.5*sin(seed*9+2.4*t)
   let x=5.4*sin(seed*5),z=4.92+3.67*cos(seed*3)
   let y=4.9*(1-u),size=.021+.012*pulse
   if(indoor){
    x=3.5*sin(seed*3)+.23*cos(t*.5+seed)
    y=.46+u*3.3;z=3.22*cos(seed)
    size=.013*pulse
   }else if(type===4){
    x=-4+.75*sin(seed)+.47*u*cos(t+seed);z=6+.53*cos(seed)
    y=.96+2.8*u;size*=1-u
   }else if(type===2||type===5||type===7||type===10){
    x+=.46*sin(t+seed);z+=.37*cos(seed+t*.8)
    y=.96+.71*sin(seed+t*.67);size*=1.5*pulse
   }else{
    x+=.72*cos(PI*u*2+seed);z+=.23*sin(t+seed)
    size*=sin(PI*u)*(petal?2.9:1)
    if(type===1)y*=.2
   }
   transform.position.set(x,y,z)
   transform.rotation.set(t+seed,seed+t*.63,t*1.81)
   transform.scale.set(size,petal?size*.16:size,petal?size*.48:size)
   transform.updateMatrix()
   batch.setMatrixAt(j,transform.matrix)
  }
  batch.instanceMatrix.needsUpdate=true
 }
}
