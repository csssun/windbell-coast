import * as T from 'three'

// Small shapes are shared across buildings. Keep moving parts outside the
// software renderer's static landscape cache, including when the camera stops.
const {PI,sin,cos,abs,hypot}=Math,tau=PI*2
const V=(...p)=>new T.Vector3(...p),up=V(0,1,0)
const rot=(yaw=0,roll=0,pitch=0)=>new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'))
const brass=0xe6a338,gold=0xffd781,timber=0x63362a,ink=0x233852,cream=0xffedc3,
 slate=0x3b495c,brick=0xb53d24,turquoise=0x178888,lit=0xffd585

// Stepped, cut corners keep the highlights sharp around the crystal's girdle.
export function cutGem(){
 const pts=[],rings=[[.001,-1],[.69,-.59],[.97,-.41],[1,-.34],[1,.39],[.95,.46],[.51,.77],[.001,1]]
 const at=(i,j)=>{
  const [r,y]=rings[i],a=tau*j/8
  return [r*sin(a),y,r*cos(a)]
 }
 for(let i=1;i<rings.length;i++)for(let j=0;j<8;j++){
  const a=at(i-1,j),b=at(i-1,j+1),c=at(i,j+1),d=at(i,j)
  pts.push(...a,...b,...c,...a,...c,...d)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geometry.computeVertexNormals()
 return geometry
}

export function townscape(id,{root,cpu,floor,free,block}){
 const motion=new T.Group(),animations=[]
 if(cpu&&root.parent){
  motion.userData.animatedLandscape=true
  motion.position.copy(root.position);root.parent.add(motion)
 }else root.add(motion)
 const shapes={
  box:new T.BoxGeometry(),light:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,cpu?8:12),
  hex:new T.CylinderGeometry(1,1,1,6),spire:new T.ConeGeometry(1,1,6),roof:new T.ConeGeometry(1,1,cpu?12:24),
  orb:new T.SphereGeometry(1,cpu?10:20,cpu?7:14),gem:new T.OctahedronGeometry(),spark:new T.OctahedronGeometry(),
  hoop:new T.TorusGeometry(1,.028,cpu?5:8,cpu?36:80),
  drum:new T.CylinderGeometry(1,1,1,cpu?24:48),taper:new T.CylinderGeometry(.68,1,1,cpu?24:48),
  pebble:new T.DodecahedronGeometry(1,cpu?0:1)
 }
 if(id===2)shapes.gem=cutGem()
 const bins=new Map()
 function place(kind,x,y,z,w,h,d,color,q=rot(),parent=root){
  if(!bins.has(parent))bins.set(parent,{})
  const bin=bins.get(parent)
  ;(bin[kind]??=[]).push([new T.Matrix4().compose(V(x,y,z),q,V(w,h,d)),new T.Color(color)])
 }
 const box=(...args)=>place('box',...args),lamp=(...args)=>place('light',...args)
 const post=(x,y,z,r,h,c,kind='rod')=>place(kind,x,y,z,r,h,r,c)
 const disk=(x,y,z,r,h,c)=>post(x,y,z,r,h,c,'drum')
 function span(a,b,w,c,kind='box',parent=root){
  const v=V(...b).sub(V(...a)),p=V(...a).addScaledVector(v,.5)
  place(kind,p.x,p.y,p.z,w,v.length()+.016,w,c,new T.Quaternion().setFromUnitVectors(up,v.normalize()),parent)
 }
 function rim(x,y,z,r,c,q=rot(),parent=root){
  place('hoop',x,y,z,r,r,r,c,q,parent)
 }
 function moving(x,y,z,animate){
  const group=new T.Group()
  group.position.set(x,y,z);motion.add(group);animations.push(t=>animate(group,t))
  return group
 }
 // Swept tile courses. The ridges rise independently of the shallow lip.
 const tilePositions=[],tileIndices=[]
 function eave(x,y,z,r,h,sides,top){
  const color=0x245066,N=cpu?6:12,M=cpu?4:8
  for(let j=0;j<sides;j++){
   const yaw=tau*j/sides,w=Math.tan(PI/sides)*r
   function point(u,t){
    const a=u*w*(1-.89*t),b=r*(1-.89*t)
    return [x+a*cos(yaw)+b*sin(yaw),y+h*(t*t+.32*abs(u)**3*(1-t)**3),z+b*cos(yaw)-a*sin(yaw)]
   }
   const p=[],indices=[]
   for(let m=0;m<=M;m++)for(let n=0;n<=N;n++){
    p.push(...point(2*n/N-1,m/M))
    if(m&&n){
     const i=m*(N+1)+n
     indices.push(i-N-2,i-N-1,i,i-N-2,i,i-1)
    }
   }
   const base=tilePositions.length/3
   tilePositions.push(...p)
   for(const i of indices)tileIndices.push(base+i)
   for(let n=0;n<N;n++){
    const u=2*n/N-1,v=2*(n+1)/N-1
    span(point(u,0),point(v,0),top?.15:.11,brass)
    if(cpu&&n%2)continue
    for(let m=0;m<M;m++)span(point(u,m/M),point(u,(m+1)/M),n===0?.11:.06,n===0?gold:color)
   }
   const [a,b,c]=point(-1,0)
   if(top){
    place('orb',a,b-.48,c,.3,.46,.3,0xef4923)
    for(const t of [-.92,-.05])post(a,b+t,c,.18,.105,brass)
    post(a,b-1.16,c,.042,.44,brick)
   }
  }
  post(x,y+h,z,.18*r,.08,ink,'hex')
 }
 function pagoda(y){
  for(let i=0;i<3;i++)post(0,y+.19*i,0,5.45-.18*i,.24,0x615557,'hex')
  for(let j=0;j<4;j++){
   const Y=y+.49+j*3.97,r=4.75-.77*j,w=r*.92,d=r*cos(PI/6)
   place('hex',0,Y+1.6,0,r,3.2,r,brick,rot(PI/6))
   for(let side=0;side<6;side++){
    const a=tau*side/6
    const wall=(u,h,v,W,H,D,c,bright=false)=>(bright?lamp:box)(
      u*cos(a)+v*sin(a),Y+h,v*cos(a)-u*sin(a),W,H,D,c,rot(a))
    wall(0,.17,d,w+.3,.26,.45,ink)
    wall(0,.38,d+.23,w+.26,.12,.24,gold)
    wall(0,1.83,d+.04,w*.79,2.15,.14,timber)
    wall(0,1.86,d+.13,w*.69,1.86,.08,j?lit:0xfca73e,true)
    for(let k=-2;k<=2;k++)wall(k*w*.12,1.87,d+.19,.062,1.94,.066,timber)
    for(const h of [1.22,2.45])wall(0,h,d+.19,w*.75,.07,.073,timber)
    for(const s of [-1,1]){
     wall(s*w*.43,1.54,d+.14,.21,2.95,.3,brick)
     wall(s*w*.43,2.79,d+.24,.38,.2,.45,brass)
     wall(s*w*.43,2.96,d+.33,.62,.17,.68,ink)
    }
    wall(0,3.12,d+.32,w*1.24,.29,.85,brick)
    if(j>0){
     wall(0,.92,d+.55,w*1.32,.11,.13,brick)
     wall(0,.51,d+.55,w*1.32,.11,.13,brass)
     for(let k=-2;k<=2;k++)wall(k*w*.25,.62,d+.55,.095,.81,.095,brick)
    }
   }
   eave(0,Y+3.27,0,d+1.64,j===3?2.4:1.68,6,true)
  }
  // Recessed, studded double doors under a carved lintel.
  for(const s of [-1,1]){
   box(.6*s,y+1.99,4.47,1.18,2.37,.16,timber)
   box(1.27*s,y+2,4.52,.15,2.44,.24,brick)
   for(let i=0;i<3;i++)for(let j=0;j<4;j++)place('orb',s*(.18+i*.41),y+1.13+.57*j,4.56,.065,.065,.07,brass)
   rim(.24*s,y+1.86,4.61,.14,gold)
  }
  box(0,y+3.29,4.55,2.94,.29,.3,brass)
  box(0,y+3.3,4.71,2.73,.19,.03,ink)
  post(0,y+18.7,0,.12,2.3,brass)
  for(let i=0;i<5;i++)disk(0,y+18.2+i*.29,0,.74-i*.11,.12,gold)
  place('gem',0,y+20.1,0,.36,.92,.36,gold)
 }
 function kiln(y){
  const iron=0x363546,clay=0xa34e31,copper=0xc3753e,ember=0xff742a
  disk(0,y+.22,0,7.81,.75,iron)
  disk(0,y+2.73,0,6.6,5,clay)
  post(0,y+7.7,0,6.74,5.12,iron,'taper')
  post(0,y+12.4,0,4.61,4.66,clay,'taper')
  for(const [h,r] of [[.61,7.25],[4.84,6.89],[5.4,6.81],[8.4,5.68],[10.19,4.89],[14.67,3.64]]){
   disk(0,y+h,0,r,.39,iron)
   disk(0,y+h+.17,0,r+.04,.09,copper)
  }
  for(let j=0;j<16;j++){
   const a=tau*j/16,X=sin(a),Z=cos(a)
   span([X*6.82,y+5.4,Z*6.82],[X*4.71,y+10.27,Z*4.71],.26,copper)
   if(j%2){
    post(X*6.69,y+2.6,Z*6.69,.46,5.25,iron)
    for(let i=0;i<4;i++)post(X*6.69,y+1.3+i,Z*6.69,.51,.16,copper)
   }else{
    box(X*6.54,y+2.6,Z*6.54,3.48,3.42,.45,iron,rot(a))
    lamp(X*6.78,y+2.26,Z*6.78,2.7,2.48,.16,ember,rot(a))
    for(let k=-2;k<=2;k++)box(X*6.9+k*.52*Z,y+2.27,Z*6.9-k*.52*X,.136,2.63,.15,iron,rot(a))
    for(let k=0;k<10;k++){
     const theta=(k+.5)*PI/10,w=1.53*cos(theta)
     box(X*6.81+w*Z,y+2.61+1.51*sin(theta),Z*6.81-w*X,.53,.51,.39,k===4||k===5?gold:copper,rot(a,theta-PI/2))
    }
   }
   const r=2.87+.33*sin(j*13)
   place('spark',r*X,y+15.3+sin(j*5)*.53,r*Z,.53,1.43+.29*cos(j),.53,j%2?ember:gold,rot(a,.18))
  }
  for(const s of [-1,1]){
   const x=5.67*s,z=-2.63,h=s<0?16:19
   post(x,y+h*.5,z,1.24,h,iron,'taper')
   for(const k of [6,10,h-3,h-1.1,h])disk(x,y+k,z,1.3-k*.017,.39,copper)
   for(const k of [h-1.37,h-.82])disk(x,y+k,z,.99,.16,ember)
   span([x,y+h-3,z],[s*2.7,y+h-5,z],.56,copper,'rod')
  }
  const ash=moving(0,y+16,0,(g,t)=>{g.rotation.y=.31*t;g.position.y=y+16+sin(t*1.7)*.36})
  for(let i=0;i<27;i++){
   const t=i*2.4,r=.8+2.61*abs(sin(i*8.4))
   place('spark',r*cos(t),5.5*(i/27)**2,r*sin(t),.063,.14,.063,i%2?ember:gold,rot(t,t),ash)
  }
 }
 function prism(y){
  const amethyst=0x7749c5,moon=0xa2fcff,blue=0x253672
  for(let i=0;i<4;i++)disk(0,y+.35*i,0,6.97-i*.52,.43,i===2?gold:blue)
  for(let i=0;i<12;i++){
   const a=tau*i/12,h=5.72+2.72*cos(a*3)+sin(a*5)
   const x=5.49*sin(a),z=5.49*cos(a)
   post(x,y+1.75,z,.82,1.35,blue,'hex')
   post(x,y+2.29,z,.88,.14,brass,'hex')
   place('hex',x,y+2.25+h*.36,z,.63,h*.72,.63,amethyst,rot(a))
   place('spire',x,y+2.25+h*.86,z,.63,h*.28,.63,moon,rot(a))
   span([x,y+2.35,z],[x*.39,y+7,z*.39],.21,gold)
  }
  const heart=moving(0,y+10.32,0,(g,t)=>{g.rotation.y=t*.26;g.position.y=y+10.32+.38*cos(t*1.4)})
  place('gem',0,0,0,2.4,7,2.4,amethyst,rot(),heart)
  for(let i=0;i<6;i++){
   const a=tau*i/6
   place('gem',sin(a)*2.97,.57,cos(a)*2.97,.59,4.25,.59,0xa571ea,rot(a),heart)
   place('spark',sin(a)*3.55,.57,cos(a)*3.55,.16,1.74,.16,moon,rot(a),heart)
  }
  for(let j=0;j<2;j++){
   const r=j?7.32:6.71
   const orbit=moving(0,y+10.7,0,(g,t)=>{g.rotation.z=t*(j?-.17:.23);g.rotation.y=(j?1:-1)*.64})
   rim(0,0,0,r,gold,rot(),orbit)
   rim(0,0,0,r-.42,blue,rot(),orbit)
   for(let i=0;i<18;i++){
    const a=tau*i/18
    place(i%3?'gem':'spark',sin(a)*r,cos(a)*r,0,.28,i%3?.48:.76,.28,i%3?gold:moon,rot(0,-a),orbit)
   }
  }
 }
 function mill(x,z,h){
  const y=floor(x,z),r=h*.21
  block(x,z,r,r,y+h,true)
  post(x,y+.48*h,z,r,h,cream,'taper')
  disk(x,y+.42,z,r*1.04,.94,slate)
  disk(x,y+.96*h,z,r*.84,.51,timber)
  post(x,y+h*1.096,z,r, h*.26,turquoise,'roof')
  disk(x,y+h*.971,z,r*1.03,.12,brass)
  disk(x,y+.49*h,z,r*1.27,.32,timber)
  rim(x,y+.49*h+1.08,z,r*1.22,timber,rot(0,0,PI/2))
  for(let i=0;i<16;i++){
   const a=i*PI/8,S=sin(a),C=cos(a)
   post(x+r*S*1.22,y+.49*h+.53,z+r*C*1.22,.062,1.16,timber)
   span([x+r*S*.79,y+.36*h,z+r*C*.79],[x+r*S*1.21,y+.49*h,z+r*C*1.21],.16,timber)
   if(i%2)continue
   for(const f of [.24,.68]){
    const d=r*(.994-.32*f),Y=y+h*f
    box(x+S*d,Y,z+C*d,r*.36,r*.52,.21,turquoise,rot(a))
    lamp(x+S*(d+.105),Y,z+C*(d+.105),r*.28,r*.42,.08,lit,rot(a))
    box(x+S*(d+.17),Y,z+C*(d+.17),.069,r*.42,.075,timber,rot(a))
    box(x+S*(d+.17),Y,z+C*(d+.17),r*.28,.069,.075,timber,rot(a))
   }
  }
  const H=y+.84*h,Z=z+r*1.32
  span([x,H,z],[x,H,Z],.32,timber,'rod')
  const rotor=moving(x,H,Z,(g,t)=>g.rotation.z=.47*t+x+.3)
  for(let i=0;i<4;i++){
   const a=i*PI/2,S=sin(a),C=cos(a)
   function panel(u,v,W,L,D,c,b=0){
    place('box',(u*C-v*S)*h,(v*C+u*S)*h,b,W*h,L*h,D,c,rot(0,a),rotor)
   }
   panel(0,.287,.019,.574,.16,timber)
   panel(.107,.344,.009,.443,.096,timber)
   for(let k=0;k<9;k++){
    const v=.129+k*.049
    panel(.054,v,.115,.006,.09,timber)
    panel(.054,v+.024,.1,.046,.054,k===1||k===7?turquoise:k===2?gold:cream,-.025)
   }
  }
  for(const [r,c,d] of [[.065,timber,.04],[.049,brass,.33],[.032,turquoise,.55]])
   place('orb',0,0,d,h*r,h*r,.35,c,rot(),rotor)
 }
 function shellGate(y){
  const rose=0xd6586a,blush=0xffab86,pearl=0xfffbe9,sea=0x177c87
  for(const side of [-1,1]){
   const x=side*9
   block(x,0,3.3,2.4,16)
   for(let i=0;i<4;i++)place('drum',x,y+.37*i,0,3.19-.28*i,.45,2.32-.16*i,i===2?gold:sea)
   for(let j=0;j<8;j++){
    const a=tau*j/8,p=[x+2*cos(a),y+.76,1.6*sin(a)]
    for(let k=1;k<=5;k++){
     const r=2+.91*k+.44*sin(j*9+k)
     const q=[x+side*r*.7+cos(a),y+1.1*k+.52*j,1.6*sin(a)+.45*cos(k*5)]
     span(p,q,.53-k*.062,k%2?rose:blush,'rod')
     place('orb',...q,.47-k*.05,.53-k*.06,.47-k*.05,k===5?pearl:rose)
     if(k%2===0){
      const t=[q[0]+cos(j+1)*.87,q[1]+.98,q[2]+sin(a)*.56]
      span(q,t,.21,rose,'rod');place('orb',...t,.24,.27,.24,pearl)
     }
     p.splice(0,3,...q)
    }
   }
  }
  for(let j=0;j<=32;j++){
   const a=PI*j/32,S=sin(a),C=cos(a),x=9*C,Y=y+13.64*S
   place('pebble',x,Y,0,2.12,2.04,1.52,j%3?blush:rose,rot(0,a))
   for(const s of [-1,1]){
    place('orb',x,Y,s*1.41,.77,.41,.36,cream,rot(0,a))
    place('orb',x*.84,y+12.16*S,s*.95,.41,.41,.41,sea)
   }
   if(j%2===0)place('gem',x*1.24,y+15.83*S,0,1.29+.48*cos(a*8),.82,1.2,j%4?rose:blush,rot(0,a))
  }
  const pearlRoot=moving(0,y+8.81,0,(g,t)=>{g.position.y=y+8.81+sin(t*1.17)*.33;g.rotation.y=t*.41})
  place('orb',0,0,0,1.83,1.83,1.83,pearl,rot(),pearlRoot)
  rim(0,0,0,2.25,gold,rot(.3,0,1.09),pearlRoot)
  for(let i=0;i<9;i++){
   const a=tau*i/9
   place('spark',2.44*cos(a),.35*sin(a*3),2.44*sin(a),.115,.33,.115,0x8cfeff,rot(),pearlRoot)
  }
  for(let i=-5;i<=5;i++){
   const a=i*.229
   place('orb',2.34*sin(a),y+14.3+2.34*cos(a),1.39,.65,2.82,.62,i%2?cream:blush,rot(0,-a))
  }
 }
 function shop(x,z){
  const y=floor(x,z)
  const walls=[0xf2d39a,0x99523b,0xcebbf7,0xffefcf,0x93dacc],caps=[brick,0x303341,0x6c51ae,0x258f89,0xe9616b]
  const accent=caps[id],frame=id===2?ink:id===4?turquoise:timber
  box(x,y+1.3,z,5,3.8,4.3,walls[id])
  box(x,y+.24,z,5.4,.71,4.6,slate)
  box(x,y+1.51,z+2.18,1.17,2.45,.16,frame)
  box(x,y+2.83,z+2.22,1.51,.16,.23,brass)
  place('orb',x+.34,y+1.49,z+2.32,.078,.078,.078,gold)
  for(const k of [-1,1]){
   const X=x+k*1.54
   for(const side of [-1,1]){
    const Z=z+side*2.17
    box(X,y+1.89,Z,1.18,1.37,.14,frame)
    lamp(X,y+1.89,Z+side*.08,.94,1.12,.12,lit)
    for(const j of [-1,1])box(X+j*.19,y+1.89,Z+side*.15,.064,1.21,.07,frame)
    box(X,y+1.88,Z+side*.15,1.15,.074,.11,frame)
    box(X,y+1.23,Z+side*.16,1.36,.15,.36,accent)
    box(x+k*2.38,y+1.65,Z,.24,3.4,.24,frame)
   }
   box(x+k*2.54,y+1.7,z,.11,1.59,1.81,frame)
   lamp(x+k*2.61,y+1.7,z,.09,1.31,1.53,lit)
   box(x+k*2.69,y+1.7,z,.09,1.39,.13,frame)
   box(x+k*2.69,y+1.7,z,.09,.11,1.58,frame)
  }
  box(x,y+3.13,z,5.64,.33,4.94,frame)
  // The main street alternates textile stalls, hanging signs and latticed bays.
  if(z===23){
   for(let j=-4;j<=4;j++){
    const X=x+j*.54
    box(X,y+2.96,z+2.72,.54,.14,1.24,j%2?cream:accent,rot(0,0,.28))
    box(X,y+2.66,z+3.29,.54,.26,.1,j%2?cream:accent)
   }
   for(const k of [-1,1])span([x+k*2.3,y+2.11,z+2.18],[x+k*2.3,y+2.75,z+3.24],.1,frame)
  }else if(z===2){
   const X=x-Math.sign(x)*2.25
   box(X,y+3.1,z+2.95,.14,.13,1.6,frame)
   post(X,y+2.86,z+3.46,.041,.48,brass)
   box(X,y+2.34,z+3.46,.77,.92,.13,frame)
   box(X,y+2.34,z+3.46,.63,.78,.15,accent)
   place('spark',X,y+2.34,z+3.46,.24,.34,.23,gold)
  }else{
   for(const k of [-1,1])for(const s of [-1,1])
    box(x+1.54*k,y+1.89,z+2.36,.076,1.36,.06,frame,rot(0,s*.65))
  }
  if(id===0)eave(x,y+3.37,z,3.08,1.94,4,false)
  if(id===1){
   for(let j=0;j<3;j++)box(x,y+3.36+j*.31,z,5.54-.45*j,.43,4.66-.35*j,j===1?brass:accent)
   for(const s of [-1,1]){
    const X=x+s*1.44
    post(X,y+4.64,z,.74,2.34,accent,'taper')
    for(const h of [5.14,5.66])disk(X,y+h,z,.68,.17,brass)
    disk(X,y+5.44,z,.59,.27,0xff582b)
   }
  }
  if(id===2){
   post(x,y+4.16,z,3.73,2.2,accent,'spire')
   for(let i=-2;i<=2;i++)place('gem',x+i*.95,y+4.35-.46*abs(i),z,.79,2.78-.65*abs(i),.84,i%2?0xbd8dff:0x84eaff,rot(0,-i*.29))
  }
  if(id===3){
   for(const s of [-1,1]){
    box(x+1.53*s,y+4.09,z,3.81,.28,5.37,accent,rot(0,-s*.59))
    span([x,y+5.12,z+2.63],[x+s*3.14,y+3.04,z+2.63],.2,cream)
    span([x,y+5.12,z+2.39],[x+s*1.5,y+3.22,z+2.39],.14,timber)
   }
   box(x,y+4.04,z,2.84,1.76,4.39,cream)
   box(x,y+5.12,z,.33,.27,5.64,timber)
   box(x,y+4.06,z+2.29,.18,2,.32,timber)
  }
  if(id===4){
   place('orb',x,y+3.24,z,3.41,1.36,2.86,accent)
   for(let j=-4;j<=4;j++){
    const a=j*.33
    place('orb',x+1.54*sin(a),y+3.4+1.34*cos(a),z+1.57,.4,1.43,.48,j%2?0xffbb8a:cream,rot(0,-a))
   }
   place('orb',x,y+3.53,z+2,.59,.59,.59,0xf7faff)
  }
  block(x,z,2.6,2.34,y+5.5)
 }
 function lantern(x,z){
  const y=floor(x,z),accent=[brick,0xa9442e,0x7a58be,turquoise,0xe86c80][id]
  post(x,y+1.58,z,.13,3.2,ink)
  for(const [h,r,c] of [[.16,.31,slate],[.44,.23,brass],[2.83,.22,brass],[3.1,.43,accent]])post(x,y+h,z,r,.24,c)
  place('orb',x,y+3.6,z,.39,.54,.39,id===2?0x9cffff:lit)
  for(let i=0;i<4;i++)post(x+.35*sin(i*PI/2),y+3.6,z+.35*cos(i*PI/2),.044,.96,ink)
  post(x,y+4.16,z,.68,.56,accent,'spire')
  place('spark',x,y+4.5,z,.098,.26,.098,gold)
  block(x,z,.16,.16,y+3.4,true)
 }
 for(const side of [-1,1]){
  for(const z of [12,21,38,46])lantern(side*6.8,z)
  for(const z of [2,23,38])shop(side*(z===2?12:14),z)
 }
 const y=floor(0,0)
 if(id===0)pagoda(y)
 if(id===1)kiln(y)
 if(id===2)prism(y)
 if(id===3){
  mill(0,0,16)
  for(const x of [-35,35])if(free(x,-10,3))mill(x,-10,10)
 }
 if(id===4)shellGate(y)
 if(id<3)block(0,0,[5.5,8,7][id],8,26,true)
 if(tilePositions.length){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(tilePositions,3));g.setIndex(tileIndices);g.computeVertexNormals()
  const face=new T.Mesh(g,new T.MeshStandardMaterial({color:0x193d50,side:T.DoubleSide,roughness:.61}))
  face.castShadow=face.receiveShadow=true;face.userData.cpuShadow=true;root.add(face)
 }
 const solid=new T.MeshStandardMaterial({roughness:.72}),glow=new T.MeshBasicMaterial()
 for(const [parent,bin] of bins)for(const [kind,items] of Object.entries(bin)){
  const bright=kind==='spark'||kind==='light'
  const mesh=new T.InstancedMesh(shapes[kind],bright?glow:solid,items.length)
  mesh.name=root.name+' | '+kind;mesh.castShadow=mesh.receiveShadow=!bright
  mesh.userData.cpuShadow=parent===root&&!bright
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  parent.add(mesh)
 }
 return (t,p)=>{
  motion.visible=!p||hypot(p.x-root.position.x,p.z-root.position.z)<(cpu?170:260)
  if(motion.visible)for(const update of animations)update(t)
 }
}
