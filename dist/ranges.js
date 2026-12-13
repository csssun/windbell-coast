import * as T from './three.js'

const {PI,sin,cos,hypot,abs,min,max,floor,exp}=Math
const tau=PI*2,clamp=x=>min(1,max(0,x))
const smooth=x=>(x=clamp(x),x*x*(3-2*x))
const terraced=(x,n)=>{
 const v=x/n
 return n*(floor(v)+smooth((v-floor(v)-.26)/.48))
}
const teaPeaks=[[-61,-39,21,39],[30,-63,17,36],[54,-40,13,29],[-49,49,22,21],[76,24,17,23],[-14,-74,19,30]]
function karst(x,z){
 const u=x+2*sin(.25*z)+sin(.17*z+.29*x),v=z+2*cos(.21*x)
 let summit=0
 for(const [a,b,r,h] of teaPeaks){
  const d=((u-a)**2+(v-b)**2)/(r*r)
  summit=max(summit,h*exp(-d*d))
 }
 const hill=9+3.6*sin(z*.074+cos(.056*x))+2.8*cos(.083*x)
 return terraced(hill,1.65)+summit*(.91+.07*sin(.45*x+.14*z))
}
function valley(x,z){
 const river=z+17*sin(.05*x)+.25*x
 const y=5+7*smooth((abs(river)-8)/42)+3.7*cos(.068*x-.054*z)+2.2*sin(x*.11)
 return 2.3+smooth((abs(river)-2)/19)*(terraced(y,2.1)-2.3)+.23*sin(.23*x+.16*z)
}
function glacier(x,z){
 const fold=sin(.115*x-.063*z+.8*cos(.13*z))+.34*sin(.24*x+.19*z)
 const snow=6+1.46*cos(.085*x)*sin(.065*z)+.3*sin(.28*x-.13*z)
 return snow+smooth((hypot(x,z)-29)/41)*max(0,fold+.45)**2*9
}
const palettes=[
 [0x457b52,0xb7ce5d,0x536969,0x95a994],
 [0xb78744,0xf7d577,0xab6344,0xe3ae73],
 [0x83aeca,0xe8ffff,0x354e78,0x61cddd]
].map(row=>row.map(n=>new T.Color(n)))
export function rangeArt(id){
 const [low,high,bare,seam]=palettes[id]
 return {
  height:[karst,valley,glacier][id],
  tint(x,z,y,slope){
   const noise=.16*sin(.13*x+.12*z)+.12*cos(.09*x-.27*z)+.07*sin(.58*x+.32*z)
   const top=low.clone().lerp(high,clamp(.53+noise+(id===2?.16:0)))
   const cliff=bare.clone().lerp(seam,clamp(.43+noise+.2*sin(y*(id===1?3:1.5))))
   return top.lerp(cliff,smooth((slope-.35+noise*.3)/.78))
  },
  decorate:ctx=>decorate(id,ctx)
 }
}

function decorate(id,{root,cpu,floor,block,free}){
 const V=(...p)=>new T.Vector3(...p),up=V(0,1,0)
 const rot=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
 let seed=9182+id*4831
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const tone=(c,s)=>new T.Color(c).multiplyScalar(s)
 const geometry={
  box:new T.BoxGeometry(),lamp:new T.BoxGeometry(),pole:new T.CylinderGeometry(1,1,1,8),
  stalk:new T.CylinderGeometry(.67,1,1,6),gem:new T.OctahedronGeometry(),leaf:new T.DodecahedronGeometry(),
  cone:new T.ConeGeometry(1,1,8),ring:new T.TorusGeometry(1,.038,5,cpu?30:56)
 }
 const batches=new Map(),animations=[]
 function part(kind,x,y,z,w,h,d,color,q=rot(),parent=root){
  if(!batches.has(parent))batches.set(parent,{})
  const bin=batches.get(parent)
  ;(bin[kind]??=[]).push([new T.Matrix4().compose(V(x,y,z),q,V(w,h,d)),new T.Color(color)])
 }
 const box=(...args)=>part('box',...args)
 const glow=(...args)=>part('lamp',...args)
 const post=(x,y,z,r,h,color)=>part('pole',x,y,z,r,h,r,color)
 function beam(a,b,w,c,d=w,parent=root){
  const v=V(...b).sub(V(...a)),p=V(...a).addScaledVector(v,.5)
  box(p.x,p.y,p.z,w,v.length()+.01,d,c,new T.Quaternion().setFromUnitVectors(up,v.normalize()),parent)
 }
 // The software renderer caches the stationary landscape separately.
 const motion=new T.Group()
 motion.userData.animatedLandscape=true
 if(cpu&&root.parent){motion.position.copy(root.position);root.parent.add(motion)}
 else root.add(motion)
 const Y=floor(0,0)
 const ink=0x293e4a,gold=0xdca552,amber=0xffc150,wood=0x6a3830,cream=0xffe3af
 // The central court is reserved for buildings. Every wing outside it is
 // placed using the same road, activity and collision checks as vegetation.
 const jade=0x256263,tile=0x214452,cinnabar=0xb03921
 function teaHall(x,y,z,s,floors){
  const width=4.5*s,depth=3.65*s
  box(x,y+.07*s,z,2*width+.4*s,1.12*s,2*depth+.4*s,0x726e62)
  block(x,z,width+.26*s,depth+.26*s,y+s*(floors*4.2+2.5))
  for(let level=0;level<floors;level++){
   const k=s*(1-level*.135),base=y+s*(.6+level*4.2),top=base+3.65*s
   const w=4.5*k,d=3.65*k
   box(x,base+1.8*s,z,w*1.91,3.63*s,d*1.9,cream)
   for(const side of [-1,1]){
    for(let j=-2;j<=2;j++){
     const u=x+j*w*.485,v=z+side*d
     post(u,base+1.81*s,v,.19*k,3.84*s,cinnabar)
     post(u,base+.22*s,v,.25*k,.47*s,ink)
     post(u,top-.32*s,v,.23*k,.15*s,gold)
     box(u,top-.17*s,v,.66*k,.31*s,.63*k,wood)
     if(j===2)continue
     const X=u+w*.2425
     box(X,base+1.56*s,v,w*.4,2.9*s,.11*s,wood)
     glow(X,base+2.03*s,v+side*s*.069,w*.337,1.45*s,.068*s,level?0xffdea0:amber)
     for(const offset of [-1,0,1]){
      box(X+offset*.37*k,base+2.03*s,v+side*.124*s,.074*s,1.48*s,.069*s,wood)
      box(X,base+(2.03+.46*offset)*s,v+side*.12*s,w*.34,.089*s,.069*s,wood)
     }
    }
    box(x+side*w,base+1.89*s,z,.19*s,3.58*s,d*2,jade)
    for(let j=-1;j<=1;j++){
     glow(x+side*(w+.11*s),base+2*s,z+j*d*.62,.1*s,1.39*s,1.42*k,amber)
     box(x+side*(w+.21*s),base+2*s,z+j*d*.62,.12*s,1.49*s,.085*s,ink)
    }
    const lx=x+side*w*.94,lz=z+d+.54*k
    beam([lx,top,lz],[lx,top-1.57*s,lz],.057*s,gold)
    part('leaf',lx,top-.95*s,lz,.43*s,.58*s,.43*s,cinnabar)
    for(const h of [.51,1.39])post(lx,top-h*s,lz,.255*s,.09*s,gold)
   }
   box(x,top-.18*s,z,w*2.31,.36*s,d*2.32,wood)
   box(x,top+.03*s,z,w*2.43,.14*s,d*2.44,gold)
   // A curved hip roof has a long ridge, a hollow pitch and four lifted tips.
   const roof=new T.BufferGeometry(),points=[],indices=[]
   const N=cpu?8:16,M=cpu?3:6
   function corner(a,b,t){
    const lift=(abs(a*b)**3)*.97
    return [x+a*k*(5.96-3.85*t),top+s*(.17+2.18*t*t+lift*(1-t)**3),z+b*k*5.02*(1-t)]
   }
   for(let j=0;j<4;j++){
    const start=points.length/3
    for(let m=0;m<=M;m++)for(let n=0;n<=N;n++){
     const f=n*2/N-1
     const p=corner([f,1,-f,-1][j],[1,-f,-1,f][j],m/M)
     points.push(...p)
     if(n&&m){
      const i=start+m*(N+1)+n
      indices.push(i-N-2,i-1,i,i-N-2,i,i-N-1)
     }
     if(m===0&&n){
      const q=points.slice(-6,-3)
      beam(q,p,.185*s,j%2?jade:tile)
      beam([q[0],q[1]-.113*s,q[2]],[p[0],p[1]-.113*s,p[2]],.061*s,gold)
     }
     if(m&&n===0)beam(corner([ -1,1,1,-1][j],[1,1,-1,-1][j],(m-1)/M),p,.16*s,jade)
    }
   }
   roof.setAttribute('position',new T.Float32BufferAttribute(points,3));roof.setIndex(indices);roof.computeVertexNormals()
   const surface=new T.Mesh(roof,new T.MeshStandardMaterial({color:level%2?tile:jade,side:T.DoubleSide,flatShading:true}))
   surface.castShadow=surface.receiveShadow=true;surface.userData.cpuShadow=true;root.add(surface)
   box(x,top+2.38*s,z,4.61*k,.27*s,.29*s,tile)
   for(const side of [-1,1])part('gem',x+side*2.33*k,top+2.5*s,z,.16*s,.49*s,.16*s,gold,rot(0,0,-side*.47))
  }
 }
 function millHouse(x,y,z,s){
  const wall=0xffe4c0,brick=0xc4522c,blue=0x29808a
  box(x,y+1.64*s,z,5.6*s,4.8*s,5*s,wall)
  box(x,y+.35*s,z,5.85*s,.98*s,5.16*s,0xaf8766)
  for(const k of [-1,1]){
   box(x+1.53*s*k,y+4.91*s,z,3.78*s,.41*s,6*s,brick,rot(0,0,-k*.54))
   for(let j=-5;j<=5;j++){
    const v=z+j*.54*s
    beam([x,y+6.05*s,v],[x+3.17*s*k,y+4.13*s,v],.17*s,0xeb7943)
   }
   for(let j=-1;j<=1;j++){
    const u=x+1.77*s*j,v=z+k*2.53*s
    box(u,y+2.21*s,v,1.25*s,1.88*s,.11*s,blue)
    glow(u,y+2.21*s,v+.08*s*k,.78*s,1.44*s,.12*s,amber)
    box(u,y+2.19*s,v+.16*s*k,.11*s,1.49*s,.078*s,wood)
    box(u,y+1.28*s,v,1.6*s,.18*s,.56*s,wall)
    box(u,y+2.23*s,v+.17*s*k,.94*s,.13*s,.08*s,wood)
   }
  }
  for(let i=0;i<12;i++)box(x,y+s*(4+i*.15),z,5.53*s*(1-i/12),.17*s,4.99*s,wall)
  box(x+1.6*s,y+5.46*s,z-1.42*s,.85*s,2.86*s,.94*s,brick)
  box(x+1.6*s,y+6.77*s,z-1.42*s,1.06*s,.33*s,1.11*s,wall)
  block(x,z,2.95*s,2.73*s,y+6.1*s)
 }
 function waterworks(){
  millHouse(-3.1,Y,-2.4,1.58)
  const wheel=new T.Group()
  wheel.position.set(-3,Y+4.68,3.21);motion.add(wheel)
  const R=4.25
  for(const side of [-1,1]){
   const z=side*.94
   for(const r of [R,R*.81,1.04])part('ring',0,0,z,r,r,r,r===R?wood:gold,rot(),wheel)
   for(let j=0;j<16;j++){
    const a=j*tau/16,u=sin(a),v=cos(a)
    beam([0,0,z],[u*R,v*R,z],.19,wood,.22,wheel)
    part('box',u*(R-.25),v*(R-.25),z+.135*side,.28,.28,.14,gold,rot(0,0,-a),wheel)
    if(side===1)part('box',u*R,v*R,0,.16,.68,2.25,0xa55833,rot(0,0,-a+.21),wheel)
   }
  }
  part('pole',-3,Y+4.68,3.35,.49,5.36,.49,wood,rot(PI/2))
  part('pole',-3,Y+4.68,6.12,.58,.28,.58,gold,rot(PI/2))
  // Timber trestle carries the axle beyond the lip of the channel.
  for(const k of [-1,1]){
   beam([-3+k*1.85,Y+.06,5.46],[-3,Y+4.74,5.46],.34,wood)
   box(-3+k*1.85,Y+.25,5.46,.76,.87,.82,cream)
  }
  box(-3,Y+3.68,5.46,1.74,.28,.31,gold)
  block(-3,3.6,4.68,2.27,Y+9.6)
  animations.push(t=>wheel.rotation.z=t*.31)
  // The leat runs above three visible stone arches.
  for(let i=0;i<3;i++){
   const x=i*3.25+.64
   box(x,Y+3.18,-.3,.95,7.97,2.12,0xc39366)
   for(const y of [0,5.13,6.95])box(x,Y+y,-.3,1.27,.36,2.48,cream)
   if(!i)continue
   for(let j=0;j<11;j++){
    const a=(j+.5)*PI/11
    box(x-1.625+cos(a)*1.44,Y+5.12+1.44*sin(a),-.3,.84,.44,2.36,j%2?cream:0xe5b383,rot(0,0,a))
   }
  }
  for(const side of [-1,1])box(3.41,Y+7.48,-.3+side*1.1,9.32,1.12,.37,cream)
  box(3.35,Y+7.51,-.3,9,.24,1.92,0x43c0c5)
  for(let j=0;j<3;j++)block(j*3.25+.64,-.3,.65,1.25,Y+8.11)
  for(const k of [-1,1]){
   box(.73+k*.6,Y+7.46,1.41,.19,.61,3.52,cream)
   box(.73+k*.22,Y+6.94,3.07,.33,1.05,.19,0x65d7db)
  }
  box(.73,Y+7.49,1.41,1.04,.15,3.48,0x65d7db)
  for(const side of [-1,1]){
   const x=-3+side*1.22
   box(x,Y+.23,4.05,.42,.91,5,0xc69b70)
  }
  box(-3,Y+.37,4.07,2.26,.26,4.76,0x48bfcc)
  block(-3,5.68,1.48,.94,Y+.9)
 }
 function observatory(){
  const slate=0x394866,copper=0x965338,patina=0x329799,silver=0xdfebec
  for(let i=0;i<4;i++)post(0,Y+i*.43,0,6.9-i*.38,.52,i%2?slate:silver)
  block(0,0,6.92,6.92,Y+16,true)
  for(let i=0;i<12;i++){
   const a=i*tau/12,x=8.45*cos(a),z=8.45*sin(a)
   if(z>4.5)continue
   const h=i%4===0?2.51:6+2.55*cos(7*a)
   for(const [r,b,d,c] of [[1.3,.24,.95,slate],[1.12,.83,.39,copper],[.79,h*.5+1,h,silver],[.93,h+1,.3,patina],[1.1,h+1.3,.34,slate]]){
    post(x,Y+b,z,r,d,c)
   }
   part('gem',x,Y+h+2,z,.37,.79,.37,gold)
   block(x,z,1.23,1.23,Y+h+2,true)
  }
  const h=Y+11.44
  for(const side of [-1,1]){
   post(side*6.1,Y+5.54,0,.65,10,copper)
   for(let i=1;i<=5;i++)post(side*6.1,Y+2*i,0,.84,.3,patina)
   beam([0,h-8,0],[side*6.1,h,0],.63,copper)
   part('gem',side*6.1,h,0,.92,1.57,.92,gold)
  }
  for(let j=0;j<3;j++){
   const mount=new T.Group(),r=6.03-j*1.32
   motion.add(mount);mount.position.y=h
   part('ring',0,0,0,r,r,r,j===1?patina:gold,rot(),mount)
   for(let i=0;i<24;i++){
    const a=i*tau/24
    part('box',cos(a)*r,sin(a)*r,0,i%6===0?1.21:.46,.158,.48,i%6===0?silver:copper,rot(0,0,a),mount)
   }
   animations.push(t=>mount.rotation.set(.7*sin(.28*t+j),t*(.17+j*.08)+j*1.1,j*.43+t*.14))
  }
  part('gem',0,h,0,1.63,2.64,1.63,0x5decea)
  glow(0,h,0,2.09,2.09,2.09,0xb5ffff,rot(.73,0,.76))
 }
 if(id===0){
  teaHall(0,Y,-1,1.22,3)
  for(const side of [-1,1])teaHall(8.85*side,Y,1.3,.47,2)
 }else if(id===1)waterworks()
 else observatory()

 function smoothPlot(x,z,r){
  if(!free(x,z,r))return false
  const y=floor(x,z)
  for(let i=0;i<8;i++)if(abs(floor(x+r*cos(i*PI/4),z+r*sin(i*PI/4))-y)>.65)return false
  return true
 }
 function brokenSpire(x,y,z,s){
  const h=3.7*s
  post(x,y,z,1.55,1.23,ink)
  post(x,y+.58,z,1.23,.37,gold)
  post(x,y+h*.5+.62,z,.86,h,0x8b9fae)
  post(x,y+h+.68,z,1.05,.31,0x3b858e)
  part('gem',x,y+h+1.12,z,.42,.97,.42,0x8aeceb)
  block(x,z,1.34,1.34,y+h+1,true)
 }
 // Place a small outpost on a natural shelf in each sector.
 for(let i=0;i<6;i++)for(let j=0;j<65;j++){
  const a=(i+rand())*PI/3,r=25+rand()*48,x=r*cos(a),z=r*sin(a)
  if(!smoothPlot(x,z,id===2?2.2:3.2))continue
  const y=floor(x,z)
  if(id===0)teaHall(x,y,z,.5,1)
  else if(id===1)millHouse(x,y,z,.87)
  else brokenSpire(x,y,z,1+rand())
  break
 }
 function bamboo(x,y,z,h){
  const green=rand()<.5?0x367147:0x729331
  post(x,y+h*.46,z,.118,h*1.11,green)
  for(let j=1;j<=5;j++){
   const a=j*2.4+x,H=y+h*(.22+j*.151)
   post(x,H,z,.137,.084,0xadbf67)
   if(j<3)continue
   const X=x+sin(a)*1.05,Z=z+cos(a)*1.05
   beam([x,H,z],[X,H+.54,Z],.055,green)
   part('leaf',X,H+.54,Z,.63,.29,1.27,j===5?0x99c448:0x509344,rot(-.31,a))
   if(!cpu)for(const k of [-1,1])part('gem',X+.67*sin(a+k),H+.38,Z+.67*cos(a+k),.21,.18,.86,0x70b14e,rot(.35,a+k))
  }
  block(x,z,.14,.14,y+h,true)
 }
 function rows(x,z){
  const angle=.5*sin(z*.16),c=cos(angle),s=sin(angle)
  for(let j=-1;j<=1;j++)for(let k=-3;k<=3;k++){
   const X=x+k*c-j*1.9*s,Z=z+k*s+j*1.9*c
   const y=floor(X,Z)
   if(y<.8||!free(X,Z,.62))continue
   if(id===0){
    part('leaf',X,y+.52,Z,.95,.65,.73,tone(0x4b903d,.78+rand()*.48),rot(0,-angle))
    part('leaf',X,y+.94,Z,.77,.35,.58,tone(0x94c94a,.7+rand()*.5),rot(0,-angle))
   }else{
    const col=j===0?0xefaa32:0xf4c451
    part('leaf',X,y+.36,Z,.94,.52,.57,tone(col,.81+.23*rand()),rot(0,-angle))
    for(let n=0;n<(cpu?1:4);n++){
     const A=X+rand()-.5,B=Z+rand()-.5
     part('gem',A,y+.71,B,.075,.51,.075,0xffdc75,rot(.11,.1,.26))
    }
   }
  }
 }
 if(id<2)for(let j=0;j<68;j++){
  const x=rand()*145-72,z=rand()*145-72
  if(smoothPlot(x,z,1.64))rows(x,z)
 }
 for(let i=0;i<390;i++){
  const x=rand()*165-82,z=rand()*165-82,y=floor(x,z)
  const r=.67+rand()*1.71
  if(!free(x,z,r))continue
  // Avoid perching vegetation on nearly vertical karst or glacier walls.
  if(abs(floor(x+.52,z)-floor(x-.52,z))+abs(floor(x,z+.52)-floor(x,z-.52))>1.62)continue
  if(id===0&&i%3!==0){
   bamboo(x,y,z,5+5*rand())
   if(free(x+.86,z+.6,.36))bamboo(x+.86,floor(x+.86,z+.6),z+.6,4+4*rand())
  }else if(id===1&&i%3!==0){
   post(x,y+1.21,z,.23,3.31,wood)
   if(i%2){
    part('leaf',x,y+3.91,z,.96,3.33,.96,0x28594a)
    part('leaf',x,y+5.12,z,.79,2.44,.79,0x437049)
   }else for(let j=0;j<4;j++){
    const a=j*2.52
    part('leaf',x+cos(a),y+2.72+j*.56,z+sin(a),1.76,1.14,1.38,tone(0x739340,.78+.17*j),rot(0,a))
   }
   block(x,z,.32,.32,y+5.7,true)
  }else if(id===2&&i%2===0){
   post(x,y+1.5,z,.23,4,ink)
   for(let j=0;j<3;j++){
    const w=(1.14-j*.2)*r
    part('cone',x,y+(1.58+j)*r,z,w,2.75*r,w,0x315668)
    part('cone',x,y+(1.88+j)*r,z,w*.88,2.42*r,w*.88,0xe7faff)
   }
   block(x,z,.28,.28,y+5*r,true)
  }else{
   part('leaf',x,y-.14,z,r,r*.97,r*.83,[0x7c8b7b,0xbd8458,0x65829d][id],rot(0,x,.23))
   if(id===2)part('leaf',x,y+r*.46,z,r*.93,r*.61,r*.83,0xdaf9ff,rot(0,x,.23))
   block(x,z,r*.93,r*.93,y+r,true)
  }
 }
 if(id===2){
  // Three pleated curtains sample a common arc. Vertex colours tint the folds.
  for(let j=0;j<3;j++){
   const ribbon=new T.BufferGeometry(),points=[],colors=[],indices=[]
   for(let i=0;i<=112;i++){
    const f=i/112,x=174*f-87,z=-51-j*11+11*cos(f*12+j*1.4)
    const y=19+j*5+4*sin(f*10+j)+2*sin(f*21)
    const hue=new T.Color(0x34ffd8).lerp(new T.Color(0xae75ff),.5+.5*sin(f*12-j))
    for(let n=0;n<=1;n++){
     points.push(x+n*8,y+n*(12+3.5*sin(i*.25+j)+1.21*cos(i*.73))*sin(PI*f),z-n*4)
     const c=hue.clone().lerp(new T.Color(0xd5f7ff),n*.9).multiplyScalar(.92+.08*cos(i*3))
     colors.push(c.r,c.g,c.b)
    }
    if(i)indices.push(i*2-2,i*2,i*2+1,i*2-2,i*2+1,i*2-1)
   }
   ribbon.setAttribute('position',new T.Float32BufferAttribute(points,3))
   ribbon.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   ribbon.setIndex(indices);ribbon.computeVertexNormals()
   const veil=new T.Mesh(ribbon,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide}))
   motion.add(veil)
   animations.push(t=>{veil.position.x=4.2*sin(t*.24+j);veil.position.y=1.8*cos(t*.31+j)})
  }
 }

 const matte=new T.MeshStandardMaterial({roughness:.84,flatShading:true})
 const light=new T.MeshBasicMaterial()
 for(const [parent,bin] of batches)for(const [kind,items] of Object.entries(bin)){
  const lit=kind==='lamp'
  const mesh=new T.InstancedMesh(geometry[kind],lit?light:matte,items.length)
  mesh.name=root.name+' | '+kind
  mesh.castShadow=mesh.receiveShadow=!lit
  mesh.userData.cpuShadow=!lit&&parent===root
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  parent.add(mesh)
 }
 return (t,p)=>{
  motion.visible=!p||hypot(p.x-root.position.x,p.z-root.position.z)<(cpu?155:263)
  if(motion.visible)for(const fn of animations)fn(t)
 }
}
