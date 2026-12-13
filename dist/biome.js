import * as T from 'three'
const {sin,cos,abs,max,PI}=Math
const palettes=[
 [0x829743,0xe9ac45,0x953d2b,0xf95822,0xffbe32],
 [0x443945,0x9b5143,0x312c3b,0xe64419,0xffb22b],
 [0x62619e,0xb49adb,0x504884,0x9356e7,0x83e8ff],
 [0x5caa50,0xdbe674,0x91816a,0xf4f0d4,0xfabc47],
 [0xf0b77b,0xffe4ae,0x427987,0xff6863,0xffabc1]
]
const heights=[
 (x,z)=>7+3*sin(.11*x)+6*cos(.075*z+.7*sin(.13*x)),
 (x,z)=>5+16*max(0,cos(.125*x+.6*sin(.18*z))*sin(.12*z))**.55,
 (x,z)=>4+19*max(0,cos(.14*x+.9*sin(z*.09)))**3,
 (x,z)=>6+2.5*sin(.08*x+.09*z)+2*cos(.14*z),
 (x,z)=>2.3+3.7*cos(.12*x+.15*z)+1.8*sin(.21*z)
]
export function biome(id){
 const [low,high,rock,leaf,light]=palettes[id]
 const base=new T.Color(low),sun=new T.Color(high),cliff=new T.Color(rock)
 return {height:heights[id],tint(x,z,y,slope){
  const c=base.clone().lerp(sun,.51+.24*sin(x*.19+cos(z*.3))+.18*cos(z*.26))
  if(id===1&&y<5.1)c.lerp(new T.Color(leaf),max(0,.8-abs(sin(x*.21+sin(z*.36)))*5))
  if(id===2&&y>14)c.lerp(new T.Color(0xeffcff),(y-14)/10)
  return c.lerp(cliff,Math.min(.88,max(0,slope-.55)))
 },decorate:ctx=>decorate(id,ctx)}
}

function decorate(id,{root,cpu,floor,block,free}){
 const [,,rock,leaf,light]=palettes[id],wood=0x653828,gold=0xf6bd50,ivory=0xffefcd
 let seed=7821+id
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const batches=new Map(),mat=new T.MeshStandardMaterial({roughness:.78})
 const box=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),ball=new T.DodecahedronGeometry()
 const pole=new T.CylinderGeometry(.8,1,1,8),roof=new T.ConeGeometry(1,1,8)
 function put(shape,x,y,z,w,h,d,color,angle=0,tilt=0){
  if(!batches.has(shape))batches.set(shape,[])
  const q=new T.Quaternion().setFromEuler(new T.Euler(0,angle,tilt,'YXZ'))
  batches.get(shape).push([new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d)),color])
 }
 function grove(x,z,s){
  const y=floor(x,z),a=random()*PI*2
  if(id===0){
   put(pole,x,y+2.3*s,z,.29*s,5*s,.29*s,wood,a,.08)
   for(let i=0;i<4;i++){
    const t=a+i*2
    put(ball,x+s*cos(t),y+(3.6+i*.65)*s,z+s*sin(t),2*s,1.13*s,1.8*s,random()<.38?light:leaf,t)
   }
  }else if(id===1){
   for(let i=-1;i<=1;i++){
    const h=(4-i*i+random()*3)*s
    put(pole,x+i*s,y+h*.43,z,s,h,s,rock,a)
    put(pole,x+i*s,y+h*.93,z,.81*s,.12*s,.81*s,light,a)
   }
  }else if(id===2){
   for(let i=-1;i<=1;i++)put(gem,x+i*s,y+2*s,z,s,(5-2*i*i)*s,s,i?leaf:light,a,-i*.56)
  }else if(id===3){
   for(let i=0;i<10;i++){
    const X=x+random()*3-1.5,Z=z+random()*3-1.5,Y=floor(X,Z)
    put(gem,X,Y+.34,Z,.065,.48,.065,0x638442,a,.25)
    put(ball,X-.12,Y+.74,Z,.15,.12,.15,i%3?leaf:light)
   }
   return
  }else{
   put(pole,x,y+s,z,.25*s,2.5*s,.25*s,leaf)
   for(let i=0;i<5;i++){
    const t=a+i*1.26,X=x+cos(t)*s,Z=z+sin(t)*s
    put(pole,X,y+1.7*s,Z,.19*s,2.4*s,.19*s,i%2?light:leaf,-t,-1)
    put(ball,2*X-x,y+2.38*s,2*Z-z,.31*s,.34*s,.31*s,ivory)
   }
  }
  const r=(id===1?2:id===2?1.2:.32)*s
  block(x,z,r,r,y+5*s,true)
 }
 function mill(x,z,h){
  const y=floor(x,z)
  put(pole,x,y+h*.48,z,h*.21,h,h*.21,ivory)
  put(roof,x,y+h*1.1,z,h*.23,h*.26,h*.23,0x328278)
  block(x,z,h*.21,h*.21,y+h,true)
  const wheel=new T.Group()
  wheel.position.set(x,y+h*.84,z+h*.22);root.add(wheel)
  for(let i=0;i<4;i++){
   const a=i*PI/2,b=new T.Mesh(box,new T.MeshLambertMaterial({color:i%2?gold:leaf}))
   b.position.set(-sin(a)*h*.28,cos(a)*h*.28,0);b.rotation.z=a
   b.scale.set(.11*h,.55*h,.16);b.castShadow=true;wheel.add(b)
  }
  wheels.push(wheel)
 }
 // Small roadside structures link the arrival plaza to the ring trail.
 function lantern(x,z){
  const y=floor(x,z)
  put(pole,x,y+1.6,z,.13,3.2,.13,wood)
  put(box,x,y+3.1,z,.87,.14,.87,gold)
  put(ball,x,y+3.55,z,.43,.55,.43,light)
  put(roof,x,y+4.14,z,.81,.64,.81,rock)
  block(x,z,.16,.16,y+3.4,true)
 }
 for(const side of [-1,1]){
  for(const z of [12,21,38,46])lantern(side*6.8,z)
  for(const z of [2,23,38]){
   const x=side*(z===2?12:14),y=floor(x,z)
   const wall=[0xede0aa,0x945043,0xa894d7,0xf0c583,0x88cebc][id]
   put(box,x,y+1.3,z,5,3.8,4.3,wall)
   put(box,x,y+.24,z,5.4,.71,4.6,rock)
   put(box,x,y+1.35,z+2.18,1.2,2.5,.16,wood)
   for(const k of [-1,1]){
    put(box,x+k*1.55,y+1.9,z+2.17,1,.9,.1,ivory)
    put(box,x+k*1.55,y+1.9,z+2.24,.1,1,.1,wood)
    put(box,x+k*2.38,y+1.65,z+2.17,.24,3.4,.24,wood)
   }
   put(roof,x,y+4.15,z,4.35,2.3,3.9,rock,PI/8)
   put(roof,x,y+4.49,z,3.8,2.5,3.4,leaf,PI/8)
   put(gem,x,y+5.85,z,.26,.66,.26,gold)
   block(x,z,2.6,2.34,y+5.5)
  }
 }
 const wheels=[]
 // Each skyline is visible from the southern arrival plaza.
 if(id===0){
  for(let j=0;j<4;j++){
   const y=6+4*j,w=8-j
   put(pole,0,y+2,0,w*.64,4,w*.64,0xa53620)
   put(pole,0,y+.6,0,w*.68,.24,w*.68,gold)
   put(roof,0,y+4,0,w,3,w,0x354553)
   for(let k=0;k<8;k++)put(ball,cos(k*PI/4)*w,y+2.2,sin(k*PI/4)*w,.31,.56,.31,leaf)
  }
  put(gem,0,23,0,.6,2,.6,gold)
 }else if(id===1){
  for(let j=0;j<6;j++){
   const r=8-j*.82
   put(pole,0,7.6+3*j,0,r,3.25,r,rock)
   put(pole,0,9+3*j,0,r,.36,r,j%2?leaf:light)
  }
  for(let k=-1;k<=1;k++)put(gem,2*k,24,0,1.4,4-k*k,1.4,light,0,-k*.46)
 }else if(id===2){
  for(let k=0;k<10;k++){
   const a=k*PI/5
   put(gem,5*cos(a),11,5*sin(a),2.1,9+3*cos(a*3),2.1,leaf,-a,-.42)
  }
  put(gem,0,20,0,3.2,8,3.2,light)
  for(let j=0;j<2;j++)put(new T.TorusGeometry(7+j,.17,6,40),0,20,0,1,1,1,gold,j*PI/2)
 }else if(id===3){
  mill(0,0,16)
  for(const x of [-35,35])if(free(x,-10,3))mill(x,-10,10)
 }else{
  for(let j=0;j<13;j++){
   const a=PI*j/12
   put(ball,9*cos(a),6+14*sin(a),0,2.4,3,2.3,j%2?leaf:light)
  }
  put(ball,0,15,0,2.6,2.6,2.6,ivory)
  for(const x of [-9,9])block(x,0,3.3,2.4,16)
 }
 if(id<3)block(0,0,[5.5,8,7][id],8,26,true)
 for(let i=0;i<(cpu?320:670);i++){
  const x=random()*174-87,z=random()*174-87,s=.58+random()*1.22
  if(!free(x,z,2*s))continue
  if(i%5===0){
   put(ball,x,floor(x,z),z,1.7*s,.81*s,s,rock,x)
   block(x,z,1.5*s,1.5*s,floor(x,z)+.8*s,true)
  }
  else grove(x,z,s)
 }
 for(const [shape,parts] of batches){
  const mesh=new T.InstancedMesh(shape,mat,parts.length)
  parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
 }
 if(wheels.length)return t=>wheels.forEach((w,i)=>w.rotation.z=t*.55+i)
}
