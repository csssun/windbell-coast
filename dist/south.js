import * as T from 'three'

const {sin,cos,PI,hypot,exp,pow,max,min,abs}=Math
const tau=2*PI, sat=x=>min(1,max(0,x)), color=c=>new T.Color(c)
const pool=(x,z,w,d)=>exp(-((x/w)**2+(z/d)**2))
const lagoons=[[-40,29,21,16],[38,-27,19,23],[-28,-40,15,18],[31,49,17,12]]
export function height(x,z){
 const d=hypot(x,z),a=Math.atan2(z,x)
 const f=sin(.15*x+.07*z)+cos(.22*z)+.69*sin(.4*z-.21*x)+.21*sin(.83*x-.52*z)
 let h=6+sat((d-15)/17)*(1.05*f+1.9*cos(4*a+d*.12))
 for(const [u,v,w,b] of lagoons)h-=10.7*pool(x-u,z-v,w,b)
 return h+sat((d-51)/23)*(4.9+11*pow(.5+.5*sin(7*a+.12*d),2)+3.7*cos(15*a-.12*d)+2*f)
}
export function tint(x,z,y,slope){
 const m=.43+.18*sin(.35*x+.23*z)+.21*cos(.13*x-.21*z)+.12*sin(.74*z)
 const a=color(0x136b65).lerp(color(0x8ac950),sat(m+.14*sin(x*.085)))
 a.lerp(color(0x365060),sat((slope-.45)*1.75))
 a.lerp(color(0x295873),sat((y-13)*.08))
 a.lerp(color(0x6ad9bb),sat(1-y*.74))
 return a.lerp(color(0x127289),sat(-y*.31))
}
export function decorate({root,cpu,floor,free,block}){
 let seed=930613
 const rand=(a=0,b=1)=>a+(b-a)*((seed=seed*16807%2147483647)/2147483647)
 const V=(...v)=>new T.Vector3(...v)
 const out=(p,a,r,h=0)=>V(p.x+r*sin(a),p.y+h,p.z+r*cos(a))
 const batches=[],up=V(0,1,0)
 const batch=(name,g,lit=false)=>{
  const list=[]
  batches.push({g,list,name,lit})
  return (p,c,w,h,d,rot=0,tilt=0,roll=0)=>{
   const q=rot instanceof T.Quaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(tilt,rot,roll,'YXZ'))
   list.push([new T.Matrix4().compose(p,q,V(w,h,d)),color(c)])
  }
 }
 const cyl=(a,b,n)=>new T.CylinderGeometry(a,b,1,n,1,true)
 const band=batch('Bark',cyl(.96,1,cpu?5:9)),branch=batch('Branches',cyl(.69,1,cpu?5:9))
 const trunk=batch('Ironwood',cyl(.74,1,cpu?8:14))
 const box=batch('Timber',new T.BoxGeometry())
 const orb=batch('Emeralds',new T.OctahedronGeometry(),true)
 const gem=batch('Luminous silk',new T.IcosahedronGeometry(1,0),true)
 const stone=batch('Rocks',new T.DodecahedronGeometry())
 const canopy=batch('Canopy',new T.IcosahedronGeometry(1,cpu?0:1))
 const floorRing=batch('Terraces',new T.CylinderGeometry(1,.96,1,cpu?18:36))
 const ring=batch('Brass',new T.TorusGeometry(1,.025,cpu?3:5,cpu?10:26).rotateX(PI/2))
 const disk=batch('Pad',new T.CylinderGeometry(1,.94,1,cpu?6:11,1,false,0,5.86))
 const lathe=(p,n)=>new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),n)
 const cap=batch('Mooncaps',lathe(cpu?[[0,.05],[1,0],[.63,.61],[0,.77]]:[[0,.06],[.77,.01],[.98,.03],[1,.1],[.86,.22],[.61,.56],[.37,.73],[0,.81]],cpu?8:15))
 const roof=batch('Jade tile',lathe([[0,0],[.89,0],[1,.19],[.92,.16],[.67,.24],[.45,.44],[.28,.78],[.2,1],[0,1]],cpu?24:48))
 function petalGeo(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.81,.08,.37,0,.29,.5,.81,.08,.37,0,0,1,-.63,.06,.73,.63,.06,.73],3))
  g.setIndex([0,1,2,0,2,3,1,5,2,3,2,6,5,4,2,6,2,4]);g.computeVertexNormals()
  return g
 }
 const frond=batch('Fronds',petalGeo())
 const petal=batch('Lotus',petalGeo(),true)
 function line(a,b,r,c,stem=band){
  const v=b.clone().sub(a),l=v.length()
  if(l>.001)stem(a.clone().lerp(b,.5),c,r,l,r,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 const bronze=0xc48442,gilt=0xffd572,cedar=0x703849,pine=0x183444
 function pendant(p,h,s){
  const tip=p.clone();tip.y-=h
  line(p,tip,.027*s,bronze)
  gem(tip,0x91fff0,.34*s,.7*s,.34*s)
  if(!cpu)for(const d of [-1,1])ring(out(tip,0,0,.42*s*d),gilt,.22*s,.22*s,.22*s)
  orb(out(tip,0,0,-.83*s),0xffcc72,.1*s,.19*s,.1*s)
 }
 // A three-level conservatory girdles an ancient hollow tree.
 function shrine(x,z,y,w,h,n){
  const c=V(x,y,z),honey=0xffdf95
  floorRing(c,cedar,w,.52,w)
  floorRing(out(c,0,0,.24),bronze,w+.05,.09,w+.05)
  floorRing(out(c,0,0,h*.5),pine,w*.77,h,w*.77)
  for(let j=0;j<n;j++){
   const a=tau*j/n,b=tau*(j+1)/n,t=(a+b)*.5
   const p=out(c,a,w*.958),q=out(c,b,w*.958)
   const l=2*w*.77*sin(PI/n)
   const pil=out(c,a,w*.79)
   line(pil,out(pil,0,0,h),.171,cedar)
   box(out(c,t,w*.773,h*.49),honey,l*.76,h*.61,.08,t)
   for(const dx of [-1,0,1])box(out(out(c,t,w*.793,h*.5),t+PI/2,dx*l*.31),pine,.067,h*.66,.11,t)
   for(const dy of [.27,.7])box(out(c,t,w*.794,h*dy),pine,l,.095,.11,t)
   for(const k of [.33,1.08])line(out(p,0,0,k),out(q,0,0,k),.061,bronze)
   line(p,out(p,0,0,1.23),.087,cedar)
   orb(out(p,0,0,1.27),gilt,.096,.17,.096)
   line(out(pil,0,0,-.23),out(c,a,w*.5,-2),.114,cedar)
   const rib=[out(c,a,w*1.21,h+.76),out(c,a,w*.78,h+1),out(c,a,w*.48,h+1.81),out(c,a,w*.24,h+3.68)]
   for(let k=0;k<3;k++)line(rib[k],rib[k+1],.074,gilt)
   if(j%2===0)pendant(rib[0],1.87+sin(a*3)*.6,.68)
  }
  roof(out(c,0,0,h),0x168280,w*1.21,3.6,w*1.21)
  ring(out(c,0,0,h+.65),bronze,w*1.2,w*1.2,w*1.2)
 }
 block(0,-1,8.55,8.55,32,true)
 const base=V(0,6,-1)
 trunk(out(base,0,0,8),0x4e3041,4,18,4)
 for(let i=0;i<11;i++){
  const a=i*tau/11,foot=out(base,a,7.7,-.48),joint=out(base,a+.22,4.3,1.6)
  line(foot,joint,.71,cedar,branch)
  line(joint,out(base,a+.11,2.9,5.3),.67,cedar,branch)
  if(i%2===1)pendant(out(base,a,5.85,3.9),1.7,.84)
 }
 shrine(0,-1,10.5,6.62,4.63,18)
 shrine(0,-1,18.51,4.96,3.82,14)
 function crown(p,w,n){
  for(let i=0;i<n;i++){
   const a=i*2.4,s=w*rand(.4,.69)
   canopy(out(p,a,w*rand(.18,.65),rand(-.1,.25)*w),color(i%3?0x248372:0x238f64).lerp(color(0x9fdb71),rand(.05,.52)),s,s*.56,s*.88,a,rand(-.38,.38))
  }
 }
 for(let k=0;k<8;k++){
  const a=tau*k/8,b=out(base,a,3,21.5),end=out(base,a+.26,rand(6.3,9.5),rand(21.6,24.8))
  line(out(base,0,0,17),b,.89,cedar,branch)
  line(b,end,.63,cedar,branch)
  crown(end,4.2,cpu?3:7)
  pendant(end,rand(3,7),1.21)
 }
 crown(out(base,0,0,24),6.21,8)
 // Satellite shrines and their canted, vine-draped bridges.
 for(const sign of [-1,1]){
  const p=V(9*sign,13.2,-9)
  block(p.x,p.z,3.35,3.35,21,true)
  trunk(out(p,0,0,-3.92),cedar,1.62,8.38,1.62)
  shrine(p.x,p.z,p.y,2.96,3.2,10)
  for(let i=0;i<11;i++){
   const f=i/11,x=sign*9*f,z=-1-8*f,y=10.8+f*2.7
   box(V(x,y,z),i%2?bronze:cedar,2.13,.2,1.07,-sign*.845)
  }
 }
 function fungus(p,h){
  const a=rand(0,tau),r=h*rand(.32,.54)
  const bend=out(p,a,.082*h,.42*h),top=out(p,a,.14*h,h)
  line(out(p,0,0,-.54),bend,.105*h,0x54638e,branch)
  line(bend,top,.083*h,0xc0c6d0,branch)
  const c=rand()<.47?0x874ba5:0x2f9faa
  cap(top,c,r,r*.83,r,a)
  gem(out(top,0,0,.027*r),0x78fcef,r*.96,.134*r,r*.96,a)
  for(let j=0;j<(cpu?3:10);j++){
   const f=rand(.21,.69),ang=a+2.4*j
   orb(out(top,ang,f*r,(.83-.81*f)*r),0xb6fff9,r*.065,r*.055,r*.093,ang,.61)
  }
 }
 // A grove of bent giant figs and hanging lianas.
 function fig(p,h){
  const a=rand(0,tau),b=out(p,a,h*.11,h*.44),c=out(p,a+.81,.16*h,h*.79)
  line(out(p,0,0,-.8),b,.098*h,0x523349,trunk)
  line(b,c,.081*h,0x693d42,branch)
  for(let j=0;j<(cpu?2:4);j++){
   const d=a+j*2.4,q=out(c,d,h*rand(.18,.41),rand(.008,.37)*h)
   line(c,q,h*.045,0x603741,branch)
   crown(q,h*.235,cpu?2:4)
   const v=out(q,0,0,-h*rand(.22,.49))
   line(q,v,.043,0x296853)
   for(let k=0;k<(cpu?2:6);k++)frond(v.clone().lerp(q,k/6),0x6bb650,.24,.51,.87,k*2.4,.39)
  }
 }
 const placed=[]
 for(let i=0;i<(cpu?100:190);i++){
  const a=2.4*i,r=rand(21,83),x=r*sin(a),z=r*cos(a),y=floor(x,z)
  const big=i%3===1,h=big?rand(11,21):rand(2.7,9),radius=h*(big?.16:.14)
  if(y<.82||!free(x,z,radius)||placed.some(([u,v,k])=>hypot(u-x,v-z)<k+radius+1.3))continue
  placed.push([x,z,radius]);block(x,z,radius,radius,y+h,true)
  if(big)fig(V(x,y,z),h)
  else fungus(V(x,y,z),h)
 }
 for(let i=0;i<(cpu?245:880);i++){
  const a=i*2.4,r=rand(16,86),x=r*sin(a),z=r*cos(a),y=floor(x,z)
  if(y<.15||!free(x,z,.58))continue
  const p=V(x,y-.08,z)
  if(i%6===0)stone(p,i%12?0x416d6c:0x63878b,.63,.45,.53,a)
  else for(let j=0;j<(cpu?3:6);j++)frond(p,j%2?0x4eab72:0x298861,.24,.37,rand(.6,1.33),j*2.4+a,-rand(.25,1.1))
 }
 const sparks=[]
 for(const [u,v,w,d] of lagoons)for(let j=0;j<(cpu?28:72);j++){
  const x=u+rand(-1,1)*w,z=v+rand(-1,1)*d
  if(floor(x,z)>-.075||!free(x,z,.79))continue
  const p=V(x,.077,z),s=rand(.44,1.03)
  disk(p,0x409774,s,.059,s,rand(0,tau))
  if(j%3===0){
   const b=out(p,0,0,.22)
   line(p,b,.028,0x29965c)
   for(let k=0;k<(cpu?7:16);k++)petal(b,k%2?0xffa5d9:0xffeffc,.29*s,.35*s,s*.82,k*2.4,-.26-.66*(k%2))
   gem(out(b,0,0,.15),0xffdb72,.17,.24,.17)
   sparks.push(out(p,0,0,.73))
  }
 }
 for(const [x,z,r] of placed)if(free(x+r+1,z,.1))sparks.push(V(x+r+1,floor(x+r+1,z)+1.3,z))
 for(let i=0;i<42;i++)sparks.push(out(base,2.4*i,rand(4,9),rand(1,16)))
 for(const {g,list,name,lit} of batches){
  if(!list.length)continue
  const mat=lit?new T.MeshBasicMaterial({side:T.DoubleSide}):new T.MeshLambertMaterial({side:T.DoubleSide})
  const m=new T.InstancedMesh(g,mat,list.length)
  list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)})
  m.name='Lotus | '+name;m.castShadow=m.receiveShadow=!lit
  root.add(m)
 }
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial({color:0xffffab}),sparks.length)
 dust.name='Lotus | Fireflies';dust.frustumCulled=false
 root.add(dust)
 const m=new T.Matrix4()
 function update(t){
  sparks.forEach((p,i)=>{
   const a=i*3.2+t*.88,s=.038+.034*cos(t*3+i)
   m.makeScale(s,s,s);m.setPosition(p.x+.53*sin(a),p.y+.4*cos(a*1.7),p.z+.65*cos(a))
   dust.setMatrixAt(i,m)
  })
  dust.instanceMatrix.needsUpdate=true
 }
 update(0)
 return update
}
