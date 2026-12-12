import * as T from './three.js'
const {hypot,cos,sin,PI,min,max}=Math
const crystal=new T.OctahedronGeometry(1),ember=new T.IcosahedronGeometry(1,1),dummy=new T.Object3D()
export const habits=[
 '扑击前会收紧双翼，向后退开即可。','火爪蓄力时，留意脚下的红圈。','星核释放环形冲击，拉开距离再反击。','双钳交错合拢。绕到圈外等它收钳。','菌盖抖动时会震落孢子，避开脚下的范围。','速度很快，短暂蓄势后直扑身前。','振翅时会贴近目标，保持移动。','触须放电范围很大，留意预警。','抬臂后会猛砸地面。它转身缓慢。',
 '沿锁定的直线突进，横移让开它的甲角。','从空中投下灯火，离开被标记的位置即可。','前蹄刨地后直冲，别站在它的冲锋线上。','潮水只在外环爆发，靠近中心也能躲避。','星盘向你的落脚点投射脉冲。等标记出现再移开。','四座冰冠同时升起，斜向离开交叠的霜圈。','翼龙吐出扇形烈焰，半血后会追加两道火流。绕到背后。'
]
export function warning(scene,floor,e){
 const root=new T.Group(),k=e.kind,charge=k===9||k===11,range=k===10||k===13
 const color=[0x54ffd9,0xff823d,0xb195ff,0xff964b,0xfad48c,0x97dfff,0xe198ff,0x73ffee,0xe7a557,0x6bffab,0xff8445,0xffedd2,0x3dcfff,0xffdb82,0x8dfbff,0xff5820][k]
 const mat=new T.MeshBasicMaterial({color:0xff492f,transparent:true,side:T.DoubleSide,depthWrite:false})
 mat.forceSinglePass=true
 const field=new T.Mesh(new T.BufferGeometry(),mat)
 root.add(field)
 const fragments=new T.InstancedMesh(k===15||range?ember:crystal,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false}),80)
 fragments.frustumCulled=false;root.add(fragments)
 let zones=[],from,dir,phase,step=0
 function begin(pos){
  from=e.p.clone()
  dir=pos.clone().sub(from).setY(0).normalize()
  if(!dir.lengthSq())dir.z=1
  const right=new T.Vector3(-dir.z,0,dir.x)
  zones=[];step=0;phase=e.hp<=e.maxHP*.5
  const add=(o,r,hole=0)=>zones.push({o:o.clone().setY(floor(o.x,o.z)),r,hole})
  if(charge)for(let j=0;j<=6;j++)add(from.clone().addScaledVector(dir,j*.96),1.02)
  else if(range)add(pos,k===13?2.3:1.72)
  else if(k===12)add(from,5.3,1.75)
  else if(k===14){
   add(pos,1.6)
   for(let i=0;i<3;i++)add(pos.clone().addScaledVector(dir,2.85*cos(i*2*PI/3)).addScaledVector(right,2.85*sin(i*2*PI/3)),phase?1.84:1.38)
  }else if(k===15){
   for(let i=0;i<5;i++){
    const o=from.clone().addScaledVector(dir,1.2+i*1.48)
    add(o,1.28+i*.41)
    if(phase&&i>=3)for(const side of [-1,1])add(o.clone().addScaledVector(right,side*i*.89),1.54)
   }
  }else add(from,e.reach+.42)
  const p=[],idx=[]
  for(const {o,r,hole} of zones)for(const radius of hole?[hole,r]:[r]){
   // Split at exact circle intersections, then draw only exposed arcs.
   // The two rims of an annular attack both border the dangerous band.
   const tau=2*PI, angles=[0,tau]
   for(const other of zones){
    if(other.o===o)continue
    const dx=other.o.x-o.x,dz=other.o.z-o.z,d=hypot(dx,dz)
    if(d>=radius+other.r||d<=Math.abs(radius-other.r))continue
    const a=Math.atan2(dz,dx),half=Math.acos(T.MathUtils.clamp((radius**2+d*d-other.r**2)/(2*radius*d),-1,1))
    angles.push((a+half+tau)%tau,(a-half+tau)%tau)
   }
   angles.sort((a,b)=>a-b)
   for(let j=1;j<angles.length;j++){
    const start=angles[j-1],span=angles[j]-start,mid=start+span*.5
    if(span<1e-6||zones.some(s=>s.o!==o&&hypot(o.x+radius*cos(mid)-s.o.x,o.z+radius*sin(mid)-s.o.z)<s.r))continue
    const base=p.length/3,count=Math.ceil(span*15)
    for(let i=0;i<=count;i++){
     const a=start+span*i/count+(angles.length>2?(i===0?-.044:i===count?.044:0)/radius:0)
     for(const w of [radius,radius+(radius===hole ? .105 : -.105)]){
      const x=o.x+cos(a)*w,z=o.z+sin(a)*w;p.push(x,floor(x,z)+.085,z)
     }
     const n=base+i*2
     if(i<count)idx.push(n,n+1,n+2,n+2,n+1,n+3)
    }
   }
  }
  field.geometry.dispose()
  field.geometry=new T.BufferGeometry()
  field.geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));field.geometry.setIndex(idx);field.geometry.computeVertexNormals()
  root.visible=true
 }
 function update(walk){
  const q=min(1,(e.windup-e.attack)/(e.windup-.21)),end=max(0,1-e.attack/.21)
  if(charge){
   const advance=max(0,(q-.67)/.33)*5.76
   walk(e.p,dir.x*(advance-step),dir.z*(advance-step),true);step=advance
  }
  mat.opacity=.36+.47*q+.12*sin(27*q);field.visible=!end
  const n=fragments.count=min(80,zones.length*10+12)
  fragments.material.opacity=(.33+.67*q)*(1-end)
  for(let j=0;j<n;j++){
   const {o,r,hole}=zones[j%zones.length],a=j*2.4+q*.61
   const span=(r-hole)*(.76+.23*sin(j*23)) + hole
   const x=o.x+cos(a)*span,z=o.z+sin(a)*span
   let scale=(.035+.045*q+.14*sin(PI*end))*(.8+.24*cos(j))
   dummy.position.set(x,floor(x,z)+.08+end*.82,z)
   dummy.scale.set(scale,scale*(k===14?3+q*4:1.9),scale)
   dummy.rotation.set(.21*cos(a),a,.24*sin(a))
   if(range||k===15){
    const u=max(0,min(1,(q-.16*(j%3))/.68))
    dummy.position.lerpVectors(from,new T.Vector3(x,dummy.position.y,z),u)
    dummy.position.y+=1.37*(1-u)+sin(PI*u)*(range?2.35:.55)
    dummy.scale.multiplyScalar(1.7)
   }
   dummy.updateMatrix();fragments.setMatrixAt(j,dummy.matrix)
  }
  fragments.instanceMatrix.needsUpdate=true
  root.visible=e.attack>0
 }
 function hits(pos){
  return zones.some(({o,r,hole})=>{
   let d=hypot(o.x-pos.x,o.z-pos.z)
   if(charge&&o.distanceTo(from)>e.p.distanceTo(from)+.96)return false
   return d>=hole&&d<=r&&Math.abs(floor(pos.x,pos.z)-pos.y)<1.2
  })
 }
 root.visible=false;scene.add(root)
 function dispose(){
  scene.remove(root)
  field.geometry.dispose();mat.dispose()
  fragments.dispose();fragments.material.dispose()
 }
 return {root,begin,update,hits,dispose}
}
