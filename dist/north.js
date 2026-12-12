import * as T from 'three'

// Frostcrown. Elevations and props are local to the northern island.
const {PI,abs,max,min,sin,cos,hypot,exp}=Math
const tau=2*PI,clamp=x=>max(0,min(1,x))
function rise(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const ridges=[[-62,-39,25,18],[-38,-65,23,19],[-9,-74,31,20],[19,-63,27,16],[48,-49,32,17],[72,-18,23,22],[64,32,15,22],[-74,15,26,16],[-56,49,15,19]]
export function height(x,z){
 const r=hypot(x,z),a=x+.97*sin(.24*z)+2.1*sin(.12*z+.17*x),b=z+2.1*sin(.16*x)
 const striae=.58*sin(.45*x+.071*z)+.74*sin(.19*z+.31*x)+.39*sin(.77*z+.26*x)+1.2*sin(.16*a-.11*b)
 let summit=0
 for(const [X,Z,h,w] of ridges){
  const d=((X-a)**2+((Z-b)*.84)**2)/(w*w)
  summit=max(summit,h*exp(-d))
 }
 const valley=.62*sin(.135*x)+.81*cos(.12*z)+.38*sin(.16*(x+z))+.13*striae
 const rock=summit*(1+.073*striae)+rise(44,68,r)*(2.4+.96*striae)
 return max(4,min(40,6+rise(20,37,r)*(rock+valley)))
}
const frost=new T.Color(0xf1fcff),ice=new T.Color(0xa4cae6),slate=new T.Color(0x536789),blue=new T.Color(0x354867)
export function tint(x,z,y,slope){
 const wave=.23*sin(.32*x-.48*z)+.22*sin(.72*z+.12*x)+.3*cos(.23*x+.17*z)
 const cold=ice.clone().lerp(frost,clamp(.65+.29*wave+.2*sin(.1*z)))
 const bare=slate.clone().lerp(blue,.45-.44*wave)
 return cold.lerp(bare,rise(.52,1.21,slope+wave*.23)*.95).lerp(ice,.5*rise(3,0,y))
}

export function decorate({root,cpu,floor,block,free}){
 const V=(...p)=>new T.Vector3(...p),up=V(0,1,0)
 let seed=40212
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const hue=(c,s)=>new T.Color(c).multiplyScalar(s)
 const snow=0xe8f6ff,cedar=0x583942,roof=0x22546d,midnight=0x1b324e,gold=0xd39c53
 const amber=0xffbe5c,limestone=0xc0cee1,granite=0x75839f,silver=0xd3dce3,pearl=0xffe4a2
 const bin={},shapes={
  stone:new T.BoxGeometry(),lit:new T.BoxGeometry(),
  tile:new T.CylinderGeometry(1,1,1,8),spire:new T.ConeGeometry(1,1,8),
  fir:new T.ConeGeometry(1,1,cpu?6:9,1,true),boulder:new T.DodecahedronGeometry(1,0),
  frost:new T.OctahedronGeometry(1)
 }
 const quat=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
 function add(kind,x,y,z,w,h,d,color,q=quat()){
  ;(bin[kind]??=[]).push([new T.Matrix4().compose(V(x,y,z),q,V(w,h,d)),new T.Color(color)])
 }
 const box=(x,y,z,w,h,d,c,q)=>add('stone',x,y,z,w,h,d,c,q)
 const lit=(x,y,z,w,h,d,c,q)=>add('lit',x,y,z,w,h,d,c,q)
 const link=(a,b,w,c)=>{
  const v=V(...b).sub(V(...a)),p=V(...a).addScaledVector(v,.5)
  box(p.x,p.y,p.z,w,v.length()+.012,w,c,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function lancet(x,y,z,w,h){
  const u=w*.5
  box(x,y+h*.5,z,w+.18,h+.22,.19,midnight)
  lit(x,y+h*.5,z+.103,w,h,.048,amber)
  lit(x,y+h,z+.102,w*.704,w*.704,.04,pearl,quat(0,0,PI/4))
  for(let k of [-1,1]){
   link([x+u*k,y+h,z+.16],[x,y+h+u+.04,z+.16],.112,gold)
   if(!cpu)box(x+u*k,y+h*.5,z+.165,.11,h,.11,silver)
  }
  if(!cpu){
   box(x,y+h*.57,z+.15,.068,h+u,.07,cedar)
   for(let n of [.32,.79])box(x,y+h*n,z+.143,w,.062,.087,cedar)
  }
 }
 function gable(x,y,z,w,h,d,c,trim){
  // Filled triangular wall section with a pitched roof and projecting bargeboards.
  const span=hypot(w,h),a=Math.atan2(h,w),rows=cpu?4:11
  for(let n=0;n<rows;n++)box(x,y+h*(n+.5)/rows,z,2*w*(1-n/rows),h/rows+.012,d,c)
  for(let k of [-1,1]){
   const q=quat(0,0,-k*a),px=x+k*w*.5
   box(px,y+h*.5,z,span+.74,.33,d+.83,trim,q)
   box(px+k*.13,y+h*.5+.185,z,span+.67,.17,d+.71,snow,q)
   for(let side of [-1,1])box(px,y+h*.5,z+side*(d/2+.434),span+.84,.173,.087,gold,q)
   if(!cpu)for(let j=-d*.48;j<d*.5;j+=1.07)
    box(px+k*.19,y+h*.5+.249,z+j,span+.81,.09,.069,trim,q)
  }
  box(x,y+h+.19,z,.26,.3,d+1.04,trim)
 }
 function turret(x,z,r,h){
  const y=6+h
  box(x,6+h*.5,z,2*r,h,2*r,limestone)
  for(let k of [-1,1])for(let t of [-1,1]){
   box(x+k*r,6+h*.48,z+t*r,.4,h,.39,granite)
   if(!cpu)box(x+k*r,6+h*.2,z+t*r,.7,h*.4,.7,granite)
  }
  for(let f of [.035,.23,.71,.97]){
   box(x,6+h*f,z,r*2+.59,.28,r*2+.59,midnight)
   box(x,6+h*f+.16,z,r*2+.68,.072,r*2+.68,gold)
  }
  for(let k of [-1,1]){
   lancet(x+k*r*.426,y-h*.25,z+r,.46*r,h*.122)
   if(!cpu)lancet(x+k*r*.426,6+h*.31,z+r,.54*r,h*.264)
   for(let e of [-1,1])lit(x+k*(r+.017),y-h*.169,z+e*r*.39,.074,h*.14,r*.38,amber)
  }
  add('tile',x,y+.25,z,1.56*r,.68,1.56*r,midnight)
  add('tile',x,y+.64,z,1.6*r,.15,1.6*r,snow)
  const high=r*4.27
  add('spire',x,y+.69+high*.5,z,1.5*r,high,1.5*r,roof)
  for(let i=0;i<8;i++){
   const a=tau*i/8
   link([x+1.5*r*sin(a),y+.67,z+1.5*r*cos(a)],[x,y+.74+high,z],.125,i%2?gold:snow)
  }
  for(let t of [.08,.63])add('tile',x,y+.69+high*t,z,r*1.59*(1-t),.14,r*1.59*(1-t),gold)
  box(x,y+high+1.21,z,.137,2.91,.137,gold)
  add('frost',x,y+high+1.69,z,.47,.86,.47,pearl)
  block(x,z,r+.24,r+.24,y+high+.6)
 }
 // The observatory's warm rose window faces south down the main track.
 box(0,10.47,-1.3,11.7,9,15.2,limestone)
 block(0,-1.3,6,7.69,22.8)
 gable(0,14.91,-1.3,6,7,15.2,granite,roof)
 turret(0,-8.9,2.96,19)
 for(let k of [-1,1]){
  turret(7.58*k,3.91,1.88,13.72)
  turret(6.31*k,-7.2,1.42,9.11)
  for(let j=0;j<3;j++){
   const z=-5.09+2.66*j
   box(5.94*k,9.52,z,.7,7.16,.62,granite)
   link([k*6.05,13.65,z],[k*7.66,6.21,z],.52,silver)
   block(6.76*k,z,1.05,.39,14)
   if(!cpu)for(let col of [-.55,.55])lit(k*5.867,11.49,z+1.3+col,.067,4.11,.71,amber)
  }
  lancet(k*4.06,7.29,6.35,1.16,6.38)
  box(k*5.34,10.5,6.41,.49,9,.58,silver)
  box(k*2.77,8.96,6.69,.5,5.94,.76,granite)
  box(k*2.77,8.99,6.99,.27,5.77,.28,gold)
  box(k*1.15,8.46,6.44,2.27,4.93,.3,cedar)
  for(let j of [6.55,9.5,10.67])box(k*1.16,j,6.65,2.2,.126,.102,gold)
  add('frost',k*.28,8.44,6.71,.148,.28,.16,pearl)
  link([k*2.9,11.8,6.85],[0,13.7,6.85],.32,midnight)
  link([k*2.92,11.95,6.85],[0,13.87,6.85],.17,gold)
  for(let j=0;j<(cpu?3:12);j++){
   const a=(j+.7)/(cpu?3:12)
   add('spire',k*(6.1-5.8*a),14.5+7*a,6.73,.077,.45+.38*sin(27*a),.077,snow,quat(PI))
  }
 }
 block(0,6.66,3.1,.6,14)
 for(let i=0;i<3;i++)add('tile',0,16.34,6.39+i*.11,2.42-.231*i,.17,2.42-.231*i,[midnight,gold,0x4cc7d5][i],quat(PI/2))
 for(let i=0;i<12;i++){
  const a=tau*i/12
  link([0,16.34,6.76],[sin(a)*2.04,16.34+cos(a)*2.04,6.76],.086,gold)
  add('frost',sin(a)*1.39,16.34+cos(a)*1.39,6.79,.212,.46,.076,i%2?amber:pearl,quat(0,0,-a))
 }
 add('frost',0,16.34,6.91,.63,.85,.26,pearl)
 const occupied=[]
 const okay=(x,z,r)=>hypot(x,z)+r<86&&(abs(x)>13+r||z>10+r||z< -14-r)&&free(x,z,r)&&occupied.every(([u,v,s])=>hypot(x-u,z-v)>r+s)
 function lodge(x,z,y){
  const tone=hue(0x995942,.62+.59*rand())
  box(x,y-.7,z,6.21,1.98,5.8,granite)
  box(x,y+1.81,z,6,3.37,5.58,tone)
  gable(x,y+3.46,z,3.15,2.65,5.59,tone,cedar)
  for(const s of [-1,1]){
   const xx=x+s*1.87
   box(xx,y+2.03,z+2.82,1.22,1.45,.11,cedar)
   lit(xx,y+2.03,z+2.9,1.08,1.31,.065,amber)
   box(xx,y+2.03,z+2.95,1.11,.09,.06,midnight)
   box(xx,y+2.03,z+2.95,.08,1.28,.06,midnight)
   for(const e of [-1,1]){
    box(x+s*2.92,y+1.82,z+e*2.76,.27,3.5,.26,cedar)
    if(!cpu)lit(x+s*3.014,y+2.26,z+e*1.31,.068,1.02,1.2,amber)
   }
  }
  box(x,y+1.44,z+2.88,1.51,2.67,.16,cedar)
  lit(x,y+4.39,z+2.833,.84,.84,.08,pearl,quat(0,0,PI/4))
  box(x+1.9,y+5.27,z-1.46,.72,2.67,.75,granite)
  box(x+1.9,y+6.66,z-1.46,.96,.28,.89,snow)
  if(!cpu)for(let i=0;i<8;i++)for(let e of [-1,1])box(x,y+.56+i*.39,z+e*2.797,6,.041,.044,cedar)
  block(x,z,3.18,3.04,y+6.6)
 }
 for(let i=0;i<240&&occupied.length<(cpu?5:10);i++){
  const x=(i%2?1:-1)*(13+rand()*29),z=-27+rand()*67,y=floor(x,z)
  if(!okay(x,z,4.9)||y<3)continue
  const a=[floor(x-3,z-3),floor(x+3,z+3),floor(x-3,z+3),floor(x+3,z-3)]
  if(max(...a)-min(...a)>1.7)continue
  lodge(x,z,max(y,...a)-.14)
  occupied.push([x,z,5])
 }
 function fir(x,y,z,h){
  const r=.168*h
  box(x,y+h*.28-.41,z,h*.06,h*.6+1,h*.06,cedar)
  const layers=cpu?4:6,tone=rand()
  for(let j=0;j<layers;j++){
   const t=j/layers,w=r*(1-.72*t),a=2.4*j+tone*5
   const cy=y+h*(.28+t*.69),q=quat(0,a)
   const c=hue(0x17535e,.51+.48*tone+t*.4)
   add('fir',x,cy,z,w,h*.322,w,c,q)
   add('fir',x,cy+h*.036,z,w*.876,h*.276,w*.876,hue(snow,.71+t*.33),q)
   if(!cpu&&h>5)for(let e=0;e<5;e++){
    const b=a+e*tau/5
    add('frost',x+w*sin(b)*.68,cy-h*.084,z+w*cos(b)*.68,w*.27,h*.038,w*.58,hue(snow,.77+t*.33),quat(.35,b))
   }
  }
  block(x,z,h*.036,h*.036,y+h,true)
 }
 // Keep tree density higher along the foot of the ridge.
 let planted=0
 for(let j=0;j<1050&&planted<(cpu?138:276);j++){
  const a=rand()*tau,d=17+65*Math.sqrt(rand()),x=d*sin(a),z=d*cos(a)
  const y=floor(x,z),h=2.9+5.9*rand()
  if(y<1.6||y>23||!okay(x,z,h*.174)||d<41&&abs(x)<9&&z>0)continue
  fir(x,y,z,h)
  occupied.push([x,z,h*.118]);planted++
 }
 for(let j=0;j<(cpu?102:219);j++){
  const a=rand()*tau,d=19+64*Math.sqrt(rand()),x=d*sin(a),z=d*cos(a)
  const y=floor(x,z),r=.59+1.4*rand()
  if(y<1||!okay(x,z,r*1.53)||abs(x)<7&&z>0&&z<35)continue
  if(j%4===0){
   for(let k=0;k<(cpu?3:6);k++){
    const b=k*2.4,w=r*(k?.31:.58),h=r*(k?1.15+rand():3.73)
    const q=quat(k?.35:0,b)
    const dx=x+(k?.56*r*sin(b):0),dz=z+(k?.56*r*cos(b):0)
    add('frost',dx,y+.39*h,dz,w,h*.97,w,hue(0x42bfd7,.66+.78*rand()),q)
    add('frost',dx,y+.57*h,dz,w*.74,h*.86,w*.76,0x9aecf6,q)
   }
   block(x,z,r*1.19,r*1.19,y+r*5,true)
  }else{
   add('boulder',x,y-.2,z,r,r*.88,r*.83,granite)
   add('boulder',x,y+.25*r,z,r*.94,r*.61,r*.82,snow)
   block(x,z,r*.92,r*.92,y+r,true)
  }
 }
 const material=new T.MeshStandardMaterial({roughness:.79,flatShading:true,side:T.DoubleSide})
 for(const [kind,items] of Object.entries(bin)){
  const mesh=new T.InstancedMesh(shapes[kind],kind==='lit'?new T.MeshBasicMaterial():material,items.length)
  mesh.name='Frostcrown | '+kind
  mesh.castShadow=mesh.receiveShadow=kind!=='lit'
  mesh.userData.cpuShadow=mesh.castShadow
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  root.add(mesh)
 }
 const flakes=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xf3fdff}),cpu?225:1460)
 flakes.name='Frostcrown | snowfall'
 const particles=Array.from({length:flakes.count},()=>[rand()*130-65,rand()*35,rand()*122-58,.021+.061*rand(),.73+rand()*1.46])
 root.add(flakes)
 const matrix=new T.Matrix4()
 function drift(t){
  for(let i=0;i<particles.length;i++){
   const [x,y,z,r,s]=particles[i]
   matrix.makeScale(r,.86*r,.74*r)
   matrix.setPosition(x+2.23*sin(s*t*.54+y),35-((s*t+y)%35),z+1.42*cos(t*.66+z))
   flakes.setMatrixAt(i,matrix)
  }
  flakes.instanceMatrix.needsUpdate=true
 }
 drift(0)
 return drift
}
