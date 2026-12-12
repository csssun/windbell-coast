import * as T from 'three'

// The leeward dunes carry long, low ripples. Harder iron-rich seams are
// exposed where the sand runs up against the rim of the caldera.
const {sin,cos,PI,abs,hypot,min,max}=Math,tau=2*PI
const clamp=t=>min(1,max(0,t))
const smooth=t=>(t=clamp(t),t*t*(3-2*t))
export function height(x,z){
 const r=hypot(x,z),a=Math.atan2(z,x)
 const wave=.135*x+.089*z+.84*sin(.087*z)+.3*sin(.18*x+.21*z)
 const dune=(.5+.5*cos(wave))**1.5*(4.2+2.5*cos(z*.084))+.5*sin(.34*z+.24*x)
 const wall=smooth((r+6*sin(5*a)+3*cos(11*a)-55)/20)
 const terrace=(.5+.5*sin(a*7+.38*sin(a*15)))*.63+.37*(.5+.5*cos(x*.182+sin(z*.25)))
 return max(4,6+smooth((r-17)/34)*(dune-1.23)+wall*(2+terrace*18)+.15*sin(.45*x+.6*z))
}
const sun=new T.Color(0xffdb8b),sand=new T.Color(0xd98a48),clay=new T.Color(0xb65138),ochre=new T.Color(0xe69960)
export function tint(x,z,y,slope){
 const ripple=sin(.54*x+.39*z+sin(z*.19)*1.7)
 const grain=sin(7*x+2.89*z)*cos(x*.83+13*z)
 const shade=.54+.25*sin(x*.16+z*.1+cos(.21*z))+.08*ripple+.05*grain
 const layer=.39+.24*sin(y*2.33+.4*sin(x*.45))+.19*sin(x*.15+z*.26)
 return sand.clone().lerp(sun,shade).lerp(clay.clone().lerp(ochre,layer),smooth((slope-.32)*1.6+(y-12)*.11))
}

export function decorate({root,cpu,floor,block,free}){
 let seed=4397
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const between=(a,b)=>a+(b-a)*rnd()
 const V=(...p)=>new T.Vector3(...p),up=V(0,1,0)
 const gold=0xf1ad30,brass=0xbd661f,cream=0xffebac,mosaic=0x148889,blue=0x115b78,ink=0x2e2338,
   red=0xa1343f,plaster=0xf6cd89,pillar=0xffe3a4,cedar=0x8a4325,rock=0xd0824d,rose=0xab4832
 // Batch by material and neighbourhood so that only nearby districts cast shadows.
 const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide})
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.38,side:T.DoubleSide})
 const cloth=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const cube=new T.BoxGeometry(1,1,1)
 const column=new T.CylinderGeometry(1,1,1,cpu?6:10)
 const oct=new T.OctahedronGeometry(1)
 const lump=new T.DodecahedronGeometry(1,0)
 const batches=new Map()
 function batch(material){
  let b=batches.get(material)
  if(!b){b={p:[],n:[],c:[],i:[]};batches.set(material,b)}
  return b
 }
 function put(g,x,y,z,w,h,d,color,ry=0,rz=0,material=stone){
  const {position:p,normal:n}=g.attributes
  const bucket=batch(material),o=bucket.p.length/3
  const q=ry?.isQuaternion?ry:new T.Quaternion().setFromEuler(new T.Euler(0,ry,rz,'YXZ'))
  const a=V(),b=V(),c=new T.Color(color)
  for(let j=0;j<p.count;j++){
   a.set(p.getX(j)*w,p.getY(j)*h,p.getZ(j)*d).applyQuaternion(q)
   b.set(n.getX(j)/w,n.getY(j)/h,n.getZ(j)/d).normalize().applyQuaternion(q)
   const light=.935+.09*b.y+.054*p.getY(j)
   bucket.p.push(x+a.x,y+a.y,z+a.z);bucket.n.push(b.x,b.y,b.z);bucket.c.push(c.r*light,c.g*light,c.b*light)
  }
  if(g.index)for(const i of g.index.array)bucket.i.push(o+i)
  else for(let j=0;j<p.count;j++)bucket.i.push(o+j)
 }
 function flush(label){
  for(const [material,b] of batches){
   if(!b.i.length)continue
   const g=new T.BufferGeometry()
   for(const [key,a] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(key,new T.Float32BufferAttribute(a,3))
   g.setIndex(b.i)
   const o=new T.Mesh(g,material)
   o.userData.fixed=true;o.castShadow=o.receiveShadow=true
   o.name='Saffron court | '+label
   root.add(o)
  }
  batches.clear()
 }
 const box=(...p)=>put(cube,...p)
 const drum=(x,y,z,r,h,c,m=stone)=>put(column,x,y,z,r,h,r,c,0,0,m)
 const link=(a,b,r,c,mat=stone,g=cube)=>{
  let d=b.clone().sub(a),l=d.length(),q=new T.Quaternion().setFromUnitVectors(up,d.normalize())
  put(g,...a.clone().lerp(b,.5).toArray(),r,l+.012,r,c,q,0,mat)
 }
 // A ribbed inverted ogee follows the lathe from the eave to the gilded finial.
 const profile=[[.74,0],[.85,.076],[.968,.26],[1,.43],[.98,.6],[.915,.765],[.8,.904],[.62,1.045],[.42,1.18],[.23,1.35],[.09,1.52],[.025,1.675]]
 function dome(x,y,z,r,c,major=false){
  const rings=major?profile:profile.filter((_,i)=>[0,2,3,5,7,9,11].includes(i))
  let n=major?(cpu?24:72):(cpu?12:32)
  const b=batch(metal)
  for(let j=0;j<rings.length;j++){
   const [w,v]=rings[j],start=b.p.length/3
   const p=rings[max(0,j-1)],q=rings[min(j+1,rings.length-1)]
   for(let i=0;i<n;i++){
    const a=tau*i/n,k=cos((major?12:8)*a)
    const hue=new T.Color(c).lerp(new T.Color(cream),.12+.19*v+.14*k).multiplyScalar(.91+.09*k)
    const normal=V((q[1]-p[1])*sin(a),p[0]-q[0],(q[1]-p[1])*cos(a)).normalize()
    b.p.push(x+w*sin(a)*r*(1+.018*k),y+v*r,z+w*cos(a)*r*(1+.018*k))
    b.n.push(...normal.toArray());b.c.push(hue.r,hue.g,hue.b)
    if(j){const i0=start+i,i1=start+(i+1)%n;b.i.push(i0-n,i1-n,i0,i0,i1-n,i1)}
   }
  }
  drum(x,y,z,.804*r,.12*r,blue)
  drum(x,y+.077*r,z,.88*r,.071*r,gold,metal)
  drum(x,y+1.77*r,z,.029*r,.32*r,brass,metal)
  put(oct,x,y+1.88*r,z,.109*r,.15*r,.109*r,gold,0,0,metal)
  if(major){
   for(let j=0;j<12;j++){
    const a=j*tau/12
    const rib=([w,v])=>V(x+r*w*1.022*sin(a),y+v*r,z+r*w*1.022*cos(a))
    for(let i=1;i<rings.length;i++)link(rib(rings[i-1]),rib(rings[i]),.073,cream,metal)
   }
   put(new T.TorusGeometry(.71,.094,6,32,PI*1.55),x,y+2.097*r,z,1,1,1,gold,0,2.23,metal)
  }
 }
 function tower(x,z,h,r){
  const base=6+h
  drum(x,5.71+h*.5,z,r,h+.58,plaster)
  for(const t of [.08,.48,.76,.96])drum(x,6+h*t,z,(t>.7?1.28:1.1)*r,t>.7?.37:.24,t===.48?mosaic:brass)
  drum(x,base-.08,z,1.14*r,.57,blue)
  drum(x,base+.29,z,1.24*r,.15,cream)
  for(let j=0;j<(cpu?4:8);j++){
   const a=j*PI/(cpu?2:4)
   box(x+sin(a)*r*.98,base-h*.158,z+cos(a)*r*.98,.34,1.25,.08,ink,a)
   if(!cpu)box(x+sin(a)*r,base-1.27,z+cos(a)*r,.22,.22,.09,gold,a,PI/4,metal)
  }
  dome(x,base+.37,z,1.13*r,gold)
 }
 // Twin pointed arches cut into the shade of the gallery. The span is open.
 function arch(x,y,z,w,h,color){
  const r=w/2,step=cpu?4:8
  for(const s of [-1,1]){
   const dx=x+s*r
   drum(dx,y+h/2,z,.11*r,h+.2,pillar)
   for(const k of [0,h-.06])drum(dx,y+k,z,.2*r,.29,brass)
   const arc=t=>V(x+s*r*(1-t*t),y+h+r*(1.28*t-.18*t*t),z)
   for(let j=0;j<step;j++){
    const p=arc(j/step),q=arc((j+1)/step)
    link(p,q,.18*r,j%2===0?color:pillar)
    if(!cpu)link(p.add(V(0,.17,.021)),q.add(V(0,.17,.021)),.103,brass,metal)
   }
  }
  put(oct,x,y+h+r*1.02,z,.117*r,.26*r,.17*r,gold,0,0,metal)
 }
 // Stepped sun palace and two arcade walks. Recessed central double doors.
 block(0,-3.2,10.25,10.72,22)
 box(0,9.18,-3.2,20.5,6.98,21.44,plaster)
 for(const [y,w,d,h,c] of [[6.29,20.8,21.6,.61,rock],[11.86,20.73,21.66,.6,blue],[12.36,21,21.83,.26,cream],[12.64,21.4,22,.22,gold]]){
  box(0,y,-3.1,w,h,d,c)
 }
 box(0,11.46,.25,8.65,11.1,15.57,pillar)
 box(0,11.4,8.06,7.53,10.35,.11,blue)
 box(0,10.71,8.15,6.16,8.84,.12,ink)
 block(0,7.91,4.4,.47,17.2)
 for(const s of [-1,1]){
  box(s*1.24,9.5,8.245,2.43,7,.12,cedar)
  for(let j=0;j<5;j++){
   const a=6.8+j*1.32
   box(s*1.25,a,8.34,2.43,.105,.11,brass)
   box(s*1.25,a+.38,8.36,.48,.48,.15,gold,0,PI/4,metal)
  }
  tower(s*11,-11.5,13,1.38)
  tower(s*11,7.8,15.2,1.32)
  for(const z of [-11.5,7.8])block(s*11,z,1.33,1.33,25,true)
  for(const z of [-6.3,2.65])dome(s*7.31,12.79,z,2.49,mosaic)
  for(const x of [5.8,8.55]){
   arch(s*x,6,8.43,2.69,4.22,red)
   for(const offset of [-1,1])block(s*x+offset*1.345,8.43,.19,.19,10.38,true)
   box(s*x,8.91,7.58,1.69,3.26,.2,ink)
   if(!cpu)for(let j=-2;j<=2;j++)box(s*x+j*.29,8.92,7.71,.05,3.24,.07,brass)
  }
  // East and west pierced windows, with contrasting turquoise lintels.
  for(let j=0;j<6;j++){
   let z=-11.47+j*3.31
   box(s*10.27,9.1,z,.09,3.63,1.83,mosaic)
   box(s*10.35,9.02,z,.11,3.3,1.46,ink)
   box(s*10.43,11,z,.19,.54,.54,gold,PI/2,PI/4)
   if(!cpu)for(let k=-1;k<=1;k++)box(s*10.48,9.06,z+k*.38,.05,3.2,.066,brass)
  }
  box(s*7.02,12.16,8.37,6.34,.54,1.83,mosaic)
 }
 arch(0,6,8.64,6.33,6.36,gold)
 for(const s of [-1,1])block(s*3.165,8.64,.38,.38,12.42,true)
 for(let j=0;j<13;j++){
  const x=(j-6)*.63
  box(x,16.7,8.15,.32,.32,.24,j%2?gold:mosaic,0,PI/4,metal)
 }
 box(0,17.11,.23,9.04,.38,16.06,mosaic)
 box(0,17.32,.23,9.56,.16,16.31,brass)
 drum(0,17.82,-.74,5,1,blue)
 for(let j=0;j<18;j++)box(4.78*sin(j*tau/18),17.86,-.74+4.78*cos(j*tau/18),.48,.48,.31,cream,j*tau/18,PI/4)
 dome(0,18.28,-.74,5.78,gold,true)
 // Cobalt and honey tile friezes continue around the rear elevation.
 for(let i=-4;i<=4;i++){
  const x=i*2.15
  box(x,9.03,-13.955,1.29,3.18,.106,blue)
  box(x,9.04,-14.019,1.04,2.92,.07,ink)
  box(x,10.81,-14.02,.58,.58,.16,gold,0,PI/4,metal)
  if(!cpu)for(const s of [-1,1])box(x+s*.24,9,-14.071,.07,3.03,.07,brass)
 }
 for(let j=0;j<42;j++){
  let x=(j-20.5)*.483
  for(const s of [-1,1]){
   box(s*10.383,11.89,x-3.12,.287,.287,.091,j%2?cream:gold,PI/2,PI/4,metal)
   if(!cpu&&s===1)box(x,11.89,-13.96,.27,.27,.088,j%2?mosaic:cream,0,PI/4)
  }
 }
 for(const s of [-1,1]){
  const x=s*3.165
  for(let j=0;j<8;j++){
   const a=tau*j/8
   drum(x+.331*cos(a),9.29,8.64+.331*sin(a),.052,5.89,cream)
  }
  for(const y of [6.36,6.65,11.98,12.26])drum(x,y,8.64,.459,.121,gold,metal)
  for(let j=0;j<14;j++){
   const y=6.65+.69*j
   box(s*4.052,y,8.065,.39,.39,.18,j%2?blue:mosaic,0,PI/4)
  }
  // The silk standards carry a nested star motif.
  for(const dz of [-7,2]){
   box(s*10.55,10.1,dz,.09,3.7,1.56,red,0,0,cloth)
   for(const size of [1.02,.81,.52]){
    box(s*(10.61-size*.034),10.33,dz,size,size,.035,size===.81?blue:gold,PI/2,PI/4,cloth)
   }
   box(s*10.64,8.45,dz,.058,.13,1.59,cream)
   if(!cpu)for(let k=-5;k<=5;k++)box(s*10.55,8.14,dz+.146*k,.073,.31,.071,gold)
  }
 }
 if(!cpu)for(let i=0;i<50;i++){
  const x=(i-24.5)*.41
  if(abs(x)<4.48)continue
  box(x,12.93,7.52,.23,.52,.32,pillar)
  box(x,13.24,7.52,.182,.182,.24,gold,0,PI/4,metal)
 }
 flush('Palace of the daystar')
 // All clusters share the same exclusion test, including ground cover.
 const taken=[]
 function open(x,z,r){
  return hypot(x,z)+r<87&&(abs(x)>13+r||z< -14-r||z>10+r)&&free(x,z,r)&&taken.every(([a,b,d])=>hypot(x-a,z-b)>r+d)
 }
 function range(x,z,w,d=w){
  let lo=floor(x,z),hi=lo
  for(const a of [-1,1])for(const b of [-1,1]){
   const y=floor(x+a*w,z+b*d)
   lo=min(lo,y);hi=max(hi,y)
  }
  return [lo,hi]
 }
 let stalls=0
 function bazaar(x,z){
  if(!open(x,z,3.05))return
  const [lo,y]=range(x,z,2.25,1.63)
  if(y-lo>1.65||lo<1)return
  taken.push([x,z,3.05])
  const hue=[red,mosaic,blue,0xbc4924][stalls++%4]
  box(x,(y+lo)/2+.31,z,4.52,y-lo+.92,3.18,rock)
  block(x,z,2.26,1.59,y+3.5)
  box(x,y+.84,z,4.69,.17,3.38,cedar)
  for(const side of [-1,1])for(const a of [-1,1]){
   const dx=x+side*2.16,dz=z+1.48*a,h=a===1?2.21:2.98
   box(dx,y+.74+h*.5,dz,.137,h,.137,cedar)
   put(oct,dx,y+.78+h,dz,.16,.29,.16,gold,0,0,metal)
  }
  for(let i=0;i<9;i++){
   const dx=x+(i-4)*.537,tone=i%2?cream:hue
   const roof=t=>V(dx,y+3.63-t*.78-.28*sin(PI*t),z+(t-.5)*3.47)
   let n=cpu?1:4
   for(let j=0;j<n;j++){
    const a=roof(j/n),b=roof((j+1)/n),v=b.clone().sub(a)
    put(cube,...a.lerp(b,.5).toArray(),.54,.065,v.length()+.011,tone,new T.Quaternion().setFromUnitVectors(V(0,0,1),v.normalize()),0,cloth)
   }
   box(dx,y+2.66,z+1.72,.537,.38,.07,tone,0,0,cloth)
   if(!cpu)put(oct,dx,y+2.46,z+1.72,.27,.24,.047,tone,0,0,cloth)
  }
  for(let j=-1;j<=1;j++){
   const dx=x+j*1.24
   box(dx,y+1.06,z+.8,1.13,.31,1.15,brass)
   const tone=[0xcb4337,0xffbb24,0x86bf47][j+1]
   put(cpu?oct:lump,dx,y+1.2,z+.8,.55,.26,.55,tone)
   if(!cpu)for(let k=0;k<7;k++)put(oct,dx+.38*cos(k),y+1.375,z+.8+.38*sin(k),.16,.18,.17,tone)
  }
 }
 for(const s of [-1,1])for(const x of [9,18,27,36])for(const z of [16.5,24.2,32.2,40.4]){
  if(stalls<10)bazaar(s*x,z)
 }
 // Adobe courtyard houses on plinths with deep window embrasures.
 let houses=0
 for(let j=0;j<125&&houses<13;j++){
  const a=j*2.4,r=between(25,61),x=sin(a)*r,z=cos(a)*r
  if(!open(x,z,4.98))continue
  const [lo,y]=range(x,z,3.45,3.22)
  if(y-lo>3.5||lo<1)continue
  taken.push([x,z,4.98])
  const h=between(3.38,6.13),top=y+h
  block(x,z,3.45,3.22,top+.69)
  box(x,(top+lo)/2-.12,z,6.9,top-lo+.24,6.44,j%3?plaster:rock)
  box(x,top,z,7.15,.31,6.76,cedar)
  box(x,top+.36,z,6.95,.51,6.43,pillar)
  const sign=z>0?-1:1
  box(x,(y+lo)/2+1.21,z+sign*3.25,1.73,2.81+y-lo,.14,ink)
  for(let s of [-1,1]){
   box(x+s*2.22,y+1.85,z+sign*3.25,1.08,1.43,.16,blue)
   box(x+s*2.22,y+2.65,z+sign*3.35,1.46,.14,.42,brass)
   if(!cpu)for(let t=0;t<4;t++){
    box(x+s*3.15,top+.7,z-2.7+1.8*t,.47,.45,.53,plaster)
    box(x+s*3.48,y+2.08,z-2.55+t*1.7,.08,1.22,.92,ink)
   }
  }
  if(houses++%(cpu?5:3)===0)dome(x,top+.61,z,2.2,j%2?blue:mosaic)
  else{
   box(x+.4,top+1.43,z-1,3.8,1.7,2.97,rock)
   box(x+.4,top+2.27,z-1,4.08,.24,3.23,cream)
  }
 }
 flush('Saffron bazaar')
 // Coping stones divide each mesa into sloping red strata.
 for(let sector=0;sector<6;sector++){
  for(let i=0;i<(cpu?5:9);i++){
   const a=tau*(sector+rnd())/6,r=between(58,79),x=r*sin(a),z=r*cos(a)
   const w=between(2.03,5.99)
   if(!open(x,z,w*1.16))continue
   taken.push([x,z,w*.9])
   const y=floor(x,z),bottom=range(x,z,w*.85)[0]-1.65,h=between(3.2,13.8)+y-bottom
   block(x,z,w*.87,w*.87,bottom+h,true)
   let prev=0
   for(const t of [ .51,.72,.8,.96,1]){
    const dy=(t-prev)*h,d=w*(1.03-.31*t+(t===.8?.06:0))
    const tint=t===1?ochre:t===.8?rock:t===.72?rose:clay
    put(column,x+.09*w*t,bottom+prev*h+dy*.5,z,d,dy+.045,.88*d,tint,a)
    prev=t
   }
   for(let b=0;b<(cpu?2:6);b++){
    const dx=x+cos(b*2.4)*w*.7,dz=z+sin(b*2.4)*w*.7
    put(cpu?oct:lump,dx,floor(dx,dz)-.05,dz,w*.36,w*between(.13,.39),w*.38,rock,b,.41)
   }
  }
  flush('Vermilion escarpment')
 }
 // Date palms. Fronds are curved, folded blades with independent leaflet fans.
 function palm(x,z,s){
  const y=floor(x,z),az=between(0,tau)
  const trunk=t=>V(x+.79*s*t*t*sin(az),y-.46+6.34*s*t,z+.79*s*t*t*cos(az))
  let n=cpu?3:7
  for(let j=0;j<n;j++)link(trunk(j/n),trunk((j+1)/n),s*(.254-.096*j/n),j%2?cedar:0x855028,stone,column)
  const top=trunk(1)
  put(oct,...top.toArray(),.43*s,.68*s,.43*s,0x715723)
  if(!cpu)for(let i=0;i<5;i++)put(lump,top.x+cos(i*2.4)*s*.34,top.y-.37*s,top.z+sin(i*2.4)*s*.34,.19*s,.38*s,.19*s,0xcb4d19)
  const b=batch(cloth)
  for(let i=0;i<(cpu?8:13);i++){
   const a=az+i*2.39996,l=s*between(2.22,3.54),across=V(cos(a),0,-sin(a)),d=V(sin(a),0,cos(a))
   const curve=t=>top.clone().addScaledVector(d,t*l).addScaledVector(up,(.78*sin(PI*t)+(1-i*.155)*t)*s)
   const green=new T.Color(i%3?0x42864e:0x296c43),tips=new T.Color(0xbcce62)
   const v=(p,c)=>{b.p.push(...p.toArray());b.n.push(0,1,0);b.c.push(c.r,c.g,c.b)}
   const steps=cpu?4:8,base=b.p.length/3
   for(let j=0;j<=steps;j++){
    const t=j/steps,p=curve(t),tint=green.clone().lerp(tips,.14+.5*t)
    const w=s*(.034+.41*sin(PI*t)**.72),k=b.p.length/3
    for(let q=-1;q<=1;q++)v(p.clone().addScaledVector(across,q*w).addScaledVector(up,-abs(q)*w*.4),tint.clone().multiplyScalar(1-q*.15))
    if(j)b.i.push(k-3,k-2,k,k-2,k+1,k,k-2,k-1,k+1,k-1,k+2,k+1)
   }
   if(!cpu)for(let j=1;j<steps;j++)for(let side of [-1,1]){
    const t=j/steps,p=curve(t),w=.53*s*sin(PI*t)**.72
    const tip=p.addScaledVector(across,w*side).addScaledVector(d,w*.76).addScaledVector(up,-w*.63)
    const edge=base+j*3+1+side
    b.i.push(edge,edge+3,b.p.length/3)
    v(tip,green.clone().lerp(tips,.29+t*.51))
   }
  }
 }
 let palms=0
 for(let j=0;j<190&&palms<(cpu?17:39);j++){
  const r=between(18,73),a=j*2.39996,x=r*sin(a),z=r*cos(a)
  if(!open(x,z,1.31)||floor(x,z)<1.2)continue
  const size=between(.69,1.31)
  block(x,z,.47,.47,floor(x,z)+5.9*size,true)
  taken.push([x,z,2.18]);palm(x,z,size);palms++
 }
 flush('Date gardens')
 for(let j=0;j<(cpu?97:363);j++){
  const a=j*2.4,r=between(14,85),x=r*sin(a),z=r*cos(a)
  if(!open(x,z,.52))continue
  const y=floor(x,z)
  if(y<.32)continue
  if(j%3===0)put(cpu?oct:lump,x,y-.06,z,.51,.34,.44,j%2?rock:rose,a,.41)
  else for(let i=0;i<5;i++){
   const s=between(.16,.48)
   put(oct,x+.24*cos(i*2.4),y+.12,z+.24*sin(i*2.4),.11,s,.12,i%2?0x919a46:0xc9a646,i*2.4,.51)
  }
 }
 flush('Wild sage')
 for(const g of [cube,column,lump,oct])g.dispose()
 // Local sand gusts move along the prevailing trade wind.
 const n=cpu?42:175,wind=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffebaf}),n)
 wind.name='Saffron court | Sand drift';wind.frustumCulled=false
 const m=new T.Matrix4(),grains=Array.from({length:n},()=>[rnd(),between(-64,64),between(.37,3.9),between(.55,1.18)])
 root.add(wind)
 function move(t){
  for(let i=0;i<n;i++){
   const [u,b,h,s]=grains[i],v=(u+t*.051*s)%1,x=v*141-70.5,z=b+sin(7*v+s)*2.2
   const a=.034*sin(PI*v)*s
   wind.setMatrixAt(i,m.makeScale(a*4,a,a).setPosition(x,floor(x,z)+h+.3*sin(i+t),z))
  }
  wind.instanceMatrix.needsUpdate=true
 }
 move(0)
 return move
}
