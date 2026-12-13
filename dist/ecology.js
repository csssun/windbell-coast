import * as T from './three.js'
import {road} from './land.js'
import {regions} from './errands.js'
import {bridges,roadDistance} from './roads.js'
import {stations} from './provinces.js'
const {sin,cos,PI,floor,abs,hypot,max,min}=Math
const tau=2*PI,cell=16
const areas=[['风铃海岸',-22,5],...regions]
// Root, leaf, light, blossom and airborne accent in atlas order.
const palette=[
 [0x397945,0x93c441,0xffea61,0xffffe7,0xfff1a4],
 [0x58769c,0x9bc6df,0xf9ffff,0xaaedff,0xffffff],
 [0x925736,0xd79950,0xffdc81,0xe86836,0xffd087],
 [0x266054,0x55a67f,0x8aefc4,0xffb9dd,0xc5ff75],
 [0x98482b,0xd76221,0xffcf49,0xf86b23,0xff9b4d],
 [0x332536,0x54404b,0xa45b46,0xff7724,0xffad43],
 [0x58388f,0x8f67c5,0xcaa8fa,0x7eeaff,0xcdcaff],
 [0x598442,0xb3cc55,0xf3e69c,0xffffea,0xfffcee],
 [0x096e77,0x5ccdb1,0xffbf82,0xf96a77,0xa3fdff],
 [0x215933,0x579645,0xbcd85f,0xfff9bd,0xd0f07a],
 [0x92823a,0xd89e34,0xffdd77,0xffbd3f,0xffed91],
 [0x445a93,0x6ca6c4,0xe7f7ff,0x81f5fa,0x90f7ff]
].map(row=>row.map(hex=>new T.Color(hex)))
function province(x,z){
 let best=Infinity,index=0
 for(let i=0;i<areas.length;i++){
  const d=(areas[i][1]-x)**2+(areas[i][2]-z)**2
  if(d<best){best=d;index=i}
 }
 return index
}
function clear(x,z,r,spots){
 if(roadDistance(x,z)<3||spots.some(([,a,b])=>(x-a)**2+(z-b)**2<7))return false
 for(const [a,b,u,v,n] of bridges)if(abs((x-a)*v-(z-b)*u)<4&&abs((x-a)*u+(z-b)*v-n/2)<n/2+9)return false
 if(!r){
  if(abs(x+9)<20&&abs(z+16)<24||x>11&&abs(z-31)<11)return false
  return abs(x-road(z))+max(0,abs(z-17)-53)>2.7
 }
 const u=x-areas[r][1],v=z-areas[r][2],d=hypot(u,v)
 if(abs(d-51)<2.6||abs(u)<16&&abs(v)<15)return false
 if(r===1&&v>18&&abs(u)<3||r===2&&u>19&&abs(v)<3||r===3&&v<-22&&abs(u)<3)return false
 if(d>58)return true
 if(r<9)return !(v>12&&abs(u)<3||abs(v-14)<2.5||abs(v+28)<2.5||abs(abs(u-.5)-23.5)<2.5)
 if(v>12&&abs(u+2*sin(v*.14))<2.7)return false
 for(let n=0;n<4;n++){
  const [a,b]=stations[r-9][n],len=hypot(a,b)
  if(abs(u*b-v*a)<len*2.6&&u*a+v*b>len*(len-6))return false
 }
 return true
}

// Indexed coloured triangles. All stems and mineral facets share one draw
// call per cell, including the folded midribs, fluted shells and flower cups.
function patch(i,j,land,cpu,spots,mat){
 const ox=i*cell,oz=j*cell,positions=[],indices=[],colors=[]
 let seed=((i*73856093)^(j*19349663)^0xa7268)>>>0
 const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 function vertex(x,y,z,c,tone=1){
  positions.push(x-ox,y,z-oz)
  colors.push(c.r*tone,c.g*tone,c.b*tone)
  return positions.length/3-1
 }
 function strip(a,b,c,d){indices.push(a,b,c,b,d,c)}
 // Tapered, tilted faceted rods with a pinched or pointed tip.
 function bud(x,y,z,r,h,dx,dz,base,tip,n=5,waist=.72){
  const start=positions.length/3,phase=rnd()*tau
  for(let k=0;k<n;k++){
   const a=phase+tau*k/n,u=cos(a)*r,v=sin(a)*r
   vertex(x+u*.58,y,z+v*.58,base,.68)
   vertex(x+u+dx*waist,y+h*waist,z+v+dz*waist,tip,.78+.22*rnd())
  }
  const top=vertex(x+dx,y+h,z+dz,tip,1.18)
  for(let k=0;k<n;k++){
   const a=start+2*k,b=start+2*((k+1)%n)
   strip(a,a+1,b,b+1);indices.push(a+1,top,b+1)
  }
 }
 function blade(x,y,z,a,length,h,w,base,tip,curl=.04){
  const u=cos(a),v=sin(a),dx=u*length,dz=v*length
  const baseId=vertex(x,y,z,base,.65)
  const mid=vertex(x+dx*.4,y+h*.63+curl,z+dz*.4,tip,.84)
  const left=vertex(x+dx*.45+v*w,y+h*.55+curl,z+dz*.45-u*w,tip,.68)
  const right=vertex(x+dx*.45-v*w,y+h*.55+curl,z+dz*.45+u*w,tip,.94)
  const end=vertex(x+dx,y+h,z+dz,tip,1.16)
  indices.push(baseId,left,mid,baseId,mid,right,mid,left,end,mid,end,right)
 }
 function tuft(x,y,z,s,base,leaf,count){
  for(let n=0;n<count;n++)blade(x,y,z,n*2.4+rnd(),s*(.2+.6*rnd()),s*(.45+.75*rnd()),.075*s,base,leaf)
 }
 function daisy(x,y,z,s,c,petals){
  const h=s*1.12
  bud(x,y,z,s*.04,h,0,0,c[0],c[1],3,.93)
  for(let k=0;k<petals;k++)blade(x,y+h*.97,z,k*tau/petals,s*.34,s*.12,s*.12,c[2],c[3],-.012)
  bud(x,y+h*.96,z,.11*s,.16*s,0,0,c[2],c[2],5)
 }
 function shell(x,y,z,r,c){
  const n=cpu?10:20,a=rnd()*tau
  const b=vertex(x,y,z,c[1])
  for(let k=0;k<=n;k++){
   const theta=a+2.45*k/n,odd=k%2
   vertex(x+cos(theta)*r*.66,y+r*(odd?.36:.47),z+sin(theta)*r*.66,c[2],odd?.75:1)
   const t=vertex(x+cos(theta)*r,y+r*(odd?.1:.15),z+sin(theta)*r,c[3])
   if(k){indices.push(b,t-1,t-3);strip(t-3,t-1,t-2,t)}
  }
 }
 function coral(x,y,z,s,c){
  for(let k=0;k<4;k++){
   const a=k*2.4,u=cos(a)*s*.37,v=sin(a)*s*.37
   const h=s*(.57+rnd()*.26)
   bud(x,y,z,s*.1,h,u,v,c[3],c[2],5,.78)
   for(const b of [-1,1])bud(x+u*.66,y+h*.66,z+v*.66,s*.063,h*.6,b*v*.53,b*u*.53,c[3],c[2],4)
  }
 }
 function sand(x,y,z,s,c){
  for(let n=0;n<3;n++){
   const offset=z+n*.2*s
   for(let k=-5;k<=5;k++){
    const a=x+k*s*.15,b=offset+sin(k*.34+x)*.094
    const base=land.floorY(a,b),h=.032*(1-abs(k)/6)
    vertex(a,base-.02,b-.077,c[1])
    vertex(a,base+h,b,c[2])
    const top=vertex(a,base-.03,b+.073,c[1])
    if(k>-5){strip(top-5,top-4,top-2,top-1);strip(top-4,top-3,top-1,top)}
   }
  }
 }
 const count=cpu?37:113
 for(let m=0;m<count;m++){
  const x=ox+rnd()*cell,z=oz+rnd()*cell,r=province(x,z)
  const floorY=land.floorY(x,z)
  if(floorY<(r===8?-.48:.16)||!clear(x,z,r,spots)||land.blocked(x,z,floorY,.35))continue
  const slope=max(abs(land.floorY(x+.27,z)-floorY),abs(land.floorY(x,z+.27)-floorY))
  if(slope>.22)continue
  const c=palette[r],y=floorY-.045,s=.23+rnd()*.3,chance=rnd()
  const band=sin(x*.65+1.6*cos(.29*z))*.32+.52+cos(z*.44+x*.12)*.16
  if(r===8&&floorY<.82){coral(x,y,z,s*1.55,c);continue}
  if(floorY<.94||(r===8&&chance<.34)){shell(x,y,z,s*.62,c);continue}
  if(r===1||r===6||r===11){
   const arms=r===6?5:r===11?3:2
   for(let k=0;k<arms;k++){
    const a=k*2.4,h=s*(k?.74:1.1)*(r===6?1.36:.78)
    bud(x,y,z,s*.175,h,cos(a)*k*s*.14,sin(a)*k*s*.14,c[0],chance<.6?c[2]:c[3],6)
   }
  }else if(r===2){
   if(chance<.56)sand(x,y,z,s*1.8,c)
   else if(chance<.82)tuft(x,y,z,s*.74,c[0],c[1],8)
   else bud(x,y,z,s*.56,s*.51,.06,.005,c[0],c[1],7,.46)
  }else if(r===5){
   for(let k=0;k<4;k++)bud(x+.13*k,land.floorY(x+.13*k,z)-.046,z,.092,s*(.48+.56*rnd()),0,0,c[0],k===1&&chance<.3?c[3]:c[1],6,.92)
  }else if(r===4&&chance<.65){
   const a=rnd()*tau
   for(let k=-3;k<=3;k++)blade(x,y+.03,z,a+k*.48,s*(.63-.11*abs(k)),.052,.045,c[0],chance<.29?c[2]:c[3],.055)
  }else if(r===9){
   const a=sin(.04*x+z*.08)*.4
   for(let k=0;k<3;k++){
    const u=x+k*.31*cos(a),v=z+k*.31*sin(a)
    tuft(u,land.floorY(u,v)-.05,v,s*.9,c[0],k===2?c[2]:c[1],8)
   }
  }else{
   if(band<.24)continue
   tuft(x,y,z,s*.75,c[0],c[1],cpu?4:7)
   if(r===10||r===7&&chance<.54){
    for(let k=0;k<(cpu?2:4);k++){
     const a=k*2.4,u=.08*cos(a),v=.08*sin(a),h=s*(1.1+rnd()*.56)
     bud(x,y,z,.016,h,u,v,c[0],c[1],3,.99)
     bud(x+u,y+h*.92,z,.046,s*.48,u*.85,v*.85,c[1],c[2],5,.45)
    }
   }else if(r===3&&chance<.53){
    // Dotted bell caps gather in damp swales.
    bud(x,y,z,s*.11,s*.61,0,0,c[0],c[2],5,.86)
    bud(x,y+s*.54,z,s*.45,s*.47,0,0,c[3],c[2],9,.22)
   }else if(chance<band*.84)daisy(x,y,z,s,c,r===7?8:6)
  }
 }
 if(!indices.length)return null
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere()
 const o=new T.Mesh(geo,mat)
 o.position.set(ox,0,oz);o.name='Ground flora '+i+','+j
 o.receiveShadow=true;o.matrixAutoUpdate=false;o.updateMatrix()
 return o
}

// Cache only the immediate neighbourhood. Cell seeds and ground samples are
// stable when revisiting a place. Stream the outer ring over several frames.
export function ecology(scene,cpu,land,spots){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const root=new T.Group()
 root.name='Seasonal ground cover';root.userData.fixed=true
 scene.add(root)
 const cache=new Map(),radius=cpu?1:2
 const pending=[]
 function fill(a,b,key){
  const mesh=patch(a,b,land,cpu,spots,mat)
  if(mesh)root.add(mesh)
  cache.set(key,{i:a,j:b,mesh})
 }
 const count=cpu?36:105
 const pollen=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),count)
 pollen.name='Pollen and snow';pollen.frustumCulled=false
 scene.add(pollen)
 const matrix=new T.Matrix4()
 let ci=Infinity,cj=Infinity,area=-1
 return (t,p)=>{
  const i=floor(p.x/cell),j=floor(p.z/cell)
  if(ci!==i||cj!==j){
   ci=i;cj=j;pending.length=0
   for(const [key,e] of cache)if(abs(i-e.i)>radius||abs(j-e.j)>radius){
    if(e.mesh){root.remove(e.mesh);e.mesh.geometry.dispose()}
    cache.delete(key)
   }
   for(let a=i-radius;a<=i+radius;a++)for(let b=j-radius;b<=j+radius;b++){
    const key=a*1024+b
    if(cache.has(key))continue
    if(abs(a-i)<2&&abs(b-j)<2)fill(a,b,key)
    else pending.push([a,b,key])
   }
  }else for(let k=0;k<2&&pending.length;k++)fill(...pending.pop())
  const r=province(p.x,p.z)
  if(r!==area){
   area=r
   for(let k=0;k<count;k++)pollen.setColorAt(k,palette[r][4])
   pollen.instanceColor.needsUpdate=true
  }
  const snow=r===1||r===11,fall=snow||r===4,drift=r===3||r===5
  for(let k=0;k<count;k++){
   const u=k*4.71,tick=t*(snow?.134:drift?.185:.071)+k*.618
   const a=tick-floor(tick),dx=sin(u+.1*t)*(5+k%13),dz=cos(k*1.77+.07*t)*(4+k%12)
   const x=dx+32*Math.round((p.x-dx)/32),z=dz+32*Math.round((p.z-dz)/32)
   const y=land.floorY(x,z)+.23+(fall?1-a:a)*(snow?9:drift?2.7:4.4)
   const s=(snow?.026:drift?.032:.019)*sin(a*PI)*min(1,(16-max(abs(x-p.x),abs(z-p.z)))*.4)
   matrix.makeScale(s*(r===4?1.75:1),s*(snow?.72:1),s)
   matrix.setPosition(x,y,z)
   pollen.setMatrixAt(k,matrix)
  }
  pollen.instanceMatrix.needsUpdate=true
 }
}
