import {townscape,cutGem} from './skyline.js'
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
 const [,,rock,leaf,light]=palettes[id],wood=0x653828,ivory=0xffefcd
 let seed=7821+id
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const batches=new Map(),mat=new T.MeshStandardMaterial({roughness:.78})
 const gem=id===2&&!cpu?cutGem():new T.OctahedronGeometry(),ball=new T.DodecahedronGeometry()
 const crown=id===0&&!cpu?new T.DodecahedronGeometry(1,1):ball
 const pole=new T.CylinderGeometry(.8,1,1,8)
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
    put(crown,x+s*cos(t),y+(3.6+i*.65)*s,z+s*sin(t),2*s,1.13*s,1.8*s,random()<.38?light:leaf,t)
    if(!cpu){
     put(pole,x+.59*s*cos(t),y+(3.12+i*.43)*s,z+.59*s*sin(t),.124*s,2*s,.124*s,wood,-t,-.78)
     for(const k of [-1,1])put(ball,x+2.38*s*cos(t+.22*k),y+(3.4+i*.65)*s,z+2.38*s*sin(t+.22*k),.82*s,.63*s,.83*s,k<0?light:leaf,t)
    }
   }
  }else if(id===1){
   for(let i=-1;i<=1;i++){
    const h=(4-i*i+random()*3)*s
    put(pole,x+i*s,y+h*.43,z,s,h,s,rock,a)
    put(pole,x+i*s,y+h*.93,z,.81*s,.12*s,.81*s,light,a)
    if(!cpu){
     for(const k of [-1,1])put(pole,x+i*s,y+h*(.57+k*.16),z,.92*s,.11*s,.92*s,leaf,a)
     put(pole,x+i*s,y+h*.94,z,.54*s,.14*s,.54*s,leaf,a)
    }
   }
  }else if(id===2){
   for(let i=-1;i<=1;i++)put(gem,x+i*s,y+2*s,z,s,(5-2*i*i)*s,s,i?leaf:light,a,-i*.56)
  }else if(id===3){
   for(let i=0;i<10;i++){
    const X=x+random()*3-1.5,Z=z+random()*3-1.5,Y=floor(X,Z)
    put(gem,X,Y+.34,Z,.065,.48,.065,0x638442,a,.25)
    put(ball,X-.12,Y+.74,Z,.15,.12,.15,i%3?leaf:light)
    if(!cpu){
     for(let k=0;k<5;k++){
      const t=2*PI*k/5+a
      put(gem,X-.12+.17*cos(t),Y+.78,Z+.17*sin(t),.09,.15,.08,ivory,-t,-1.31)
     }
     put(gem,X+.09,Y+.38,Z,.06,.24,.068,0x799d49,0,-.77)
    }
   }
   return
  }else{
   put(pole,x,y+s,z,.25*s,2.5*s,.25*s,leaf)
   for(let i=0;i<5;i++){
    const t=a+i*1.26,X=x+cos(t)*s,Z=z+sin(t)*s
    put(pole,X,y+1.7*s,Z,.19*s,2.4*s,.19*s,i%2?light:leaf,-t,-1)
    if(!cpu){
     put(pole,2*X-x,y+2.79*s,2*Z-z,.124*s,.87*s,.124*s,leaf,-t,.19)
     put(ball,2*X-x,y+3.25*s,2*Z-z,.17*s,.19*s,.17*s,light)
    }
    put(ball,2*X-x,y+2.38*s,2*Z-z,.31*s,.34*s,.31*s,ivory)
   }
  }
  const r=(id===1?2:id===2?1.2:.32)*s
  block(x,z,r,r,y+5*s,true)
 }
 const tick=townscape(id,{root,cpu,floor,block,free})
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
 return tick
}
