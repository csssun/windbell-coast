import {wayside} from './wayside.js'
import {terrain,floorAt} from './continent.js'
import {bridges,roadDistance} from './roads.js'
import {provinces,stations,fieldCaches,patrols} from './provinces.js'
import {rangeArt} from './ranges.js'
export {bridges}
import * as T from 'three'
import {frontier,caches as treasure,camps as hunt} from './ring.js'
import {biome} from './biome.js'
import * as ice from './north.js'
import * as sand from './west.js'
import * as mire from './south.js'
const {min,max,abs,hypot,sin,cos,PI}=Math
const sat=x=>max(0,min(1,x))
const fade=(a,b,t)=>{let u=sat((t-a)/(b-a));return u*u*(3-2*u)}
export const islands=[
 [-30,-244,ice,'霜冠雪原','冰镜哨所',0xb7d2df],
 [-252,0,sand,'赤砂王庭','风蚀驿',0xefbd78],
 [-18,250,mire,'萤梦泽','月蕊渡',0x8bb586],
 ...frontier.map(([name,x,z,post,tint],i)=>[x,z,biome(i),name,post,tint]),
 ...provinces.map(([name,x,z,post],i)=>[x,z,rangeArt(i),name,post,[0xd5bf78,0xf8d280,0x9dd8eb][i]])
]
export const anchors=[...islands.slice(0,3).map(([x,z,m,n])=>[n,x,z+32]),...islands.slice(0,3).map(([x,z,m,n,b])=>[b,x-48,z-28])]
for(const [name,x,z,post] of frontier)anchors.push([name,x,z+32],[post,x-48,z-28])
provinces.forEach(([name,x,z,post],i)=>{
 const [[a,b],[u,v]]=stations[i]
 anchors.push([name,x+a,z+b],[post,x+u,z+v])
})
const provinceSites=stations.map((row,i)=>[...row,...fieldCaches[i],...patrols[i]])
const sites=[[0,32],[-48,-28],[4,25],[-43,-24],[46,28],[38,-40],[-52,37],...treasure,...hunt]
// The inner plaza, the old trade ring and three approaches are graded roads.
// Keep the island summits and marsh pools outside the road embankments.
function trail(x,z,i,d,road=roadDistance(x+islands[i][0],z+islands[i][1])){
 if(i>=8){
  let path=min(road,abs(d-51),abs(x+2*sin(z*.14))+max(0,14-z,z-49))
  for(const [a,b] of stations[i-8].slice(0,4)){
   const r=hypot(a,b)
   path=min(path,abs(x*b-z*a)/r+max(0,r-4-(x*a+z*b)/r))
  }
  return path
 }
 const spur=min(abs(x)+max(0,14-z,z-60),abs(z-14)+max(0,abs(x)-46),
   abs(x+23)+max(0,abs(z)-45),abs(x-24)+max(0,abs(z)-46),
   abs(z+28)+max(0,abs(x)-50))
 let path=min(road,spur,abs(d-51))
 if(i===0)return min(path,abs(x)+max(0,21-z))
 if(i===1)return min(path,abs(z)+max(0,19-x))
 if(i===2)return min(path,abs(x)+max(0,z+24))
 return path
}
function sample(x,z,i,d,road){
 const plaza=fade(0,11,max(abs(x)-15,abs(z+2)-14))
 const dist=trail(x,z,i,d,road)
 let a=plaza*fade(2.9,12,dist)
 if(i>=3&&i<8)a*=fade(3.8,8,min(hypot(abs(x)-12,z-2),hypot(abs(x)-14,z-23),hypot(abs(x)-14,z-38)))
 for(const [u,v] of i>=8?provinceSites[i-8]:sites){
  const dx=x-u,dz=z-v
  if(abs(dx)<11&&abs(dz)<11)a=min(a,fade(18,119,dx*dx+dz*dz))
 }
 const grade=6+.44*plaza*fade(85,72,d)*fade(0,15,abs(x))*sin(.13*x)*cos(z*.081)
 const h=grade+(islands[i][2].height(x,z)-grade)*a
 return [h,dist]
}
export function outside(x,z){return floorAt(x,z)}
function pier(x,z){
 for(const [a,b,u,v,n,h] of bridges){
  let t=(x-a)*u+(z-b)*v,s=abs((x-a)*v-(z-b)*u)
  if(t>=-6&&t<=n+6&&s<7)return [t,s,n,h]
 }
}
const level=(t,n,h)=>h+(6-h)*sat(t/n)+1.8*sin(PI*sat(t/n))
export function approach(x,z,y){
 const p=pier(x,z)
 if(!p)return y
 const [t,s,n,h]=p,cap=level(t,n,h)
 const f=fade(6,2.6,s)*fade(-6,-1,t)
 return y+(cap-.075-y)*f*fade(14,2,t)-max(0,y-cap+.14)*f*fade(2,14,t)
}
export function roadReserve(x,z,pad=0){
 return bridges.some(([a,b,u,v,n])=>abs((x-a)*v-(z-b)*u)<4.1+pad&&abs((x-a)*u+(z-b)*v-n*.5)<n*.5+7+pad)
}
export function horizon(x,z,r){
 return floorAt(x,z)>-5||roadDistance(x,z)<r+6||roadReserve(x,z,r)||islands.some(([a,b])=>(x-a)**2+(z-b)**2<(105+r)**2)
}
export function expansion(scene,cpu,material){
 const zones=[],tickers=[]
 const piers=[],spans=[],wood=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({roughness:.83})
 const add=(x,y,z,w,h,d,c,a=0,tilt=0)=>{
  const rot=new T.Quaternion().setFromEuler(new T.Euler(0,a,tilt,'YXZ'))
  piers.push([new T.Matrix4().compose(new T.Vector3(x,y,z),rot,new T.Vector3(w,h,d)),new T.Color(c)])
 }
 for(const [index,[x,z,u,v,n,start]] of bridges.entries()){
  piers.length=0
  const yaw=Math.atan2(-v,u)
  for(let j=0;j<n;j++){
   const cap=[0xbee3ed,0xfcd475,0x6debcf][index]
   const edge=[0x486981,0xa4552b,0x476854][index]
   const h0=level(j,n,start),h1=level(j+1,n,start),ang=Math.atan(h1-h0)
   const X=x+u*(j+.5),Z=z+v*(j+.5),Y=(h0+h1)*.5
   const len=hypot(1,h1-h0)
   add(X,Y-.137,Z,len+.008,.274,5.4,j%3===0?0xb18362:0x9c6f4e,yaw,ang)
   for(let k of [-1,1]){
    const A=X+2.49*k*v,B=Z-2.49*k*u
    add(A,Y-.3,B,len+.02,.52,.34,edge,yaw,ang)
    for(let y of [.41,.95])add(A,Y+y,B,len+.015,.1,.12,y===.95?edge:0xa68856,yaw,ang)
    if(j%3===0){
      add(A,Y+.49,B,.21,1.18,.21,edge)
      add(A,Y+1.12,B,.29,.105,.29,cap)
      if(j%9===0){
       add(A,Y+1.4,B,.22,.5,.22,0xffd887)
       add(A,Y+1.73,B,.41,.155,.41,edge)
       add(A,(Y-2)/2,B,.72,Y+1.64,.72,0x686168)
       add(A,.35,B,1.15,.8,1.15,edge)
      }
    }
   }
  }
  const bridge=new T.InstancedMesh(wood,mat,piers.length)
  piers.forEach(([m,c],i)=>{bridge.setMatrixAt(i,m);bridge.setColorAt(i,c)})
  bridge.name='Trade routes';bridge.castShadow=bridge.receiveShadow=true;scene.add(bridge)
  spans.push([bridge,x+u*n/2,z+v*n/2])
 }
 terrain(scene,cpu,material,islands,sample)
 const passes=wayside(scene,cpu,islands)
 for(const [i,[cx,cz,asset,title,post,tint]] of islands.entries()){
  const root=new T.Group();root.name=title;root.position.set(cx,0,cz);scene.add(root)
  const floor=(x,z)=>floorAt(cx+x,cz+z)
  const reserved=i>=8?provinceSites[i-8]:sites
  const walls=[]
  const block=(x,z,w,d,y,round=false)=>walls.push([x,z,w,d,y,round])
  function collide(x,z,y,pad){
   for(let j=0;j<walls.length;j++){
    const [a,b,w,d,h,c]=walls[j]
    if(abs(x-a)>w+pad||abs(z-b)>d+pad||y>h+.2)continue
    if(!c||(x-a)**2+(z-b)**2<(w+pad)**2)return true
   }
   return false
  }
  function free(x,z,r=1){
    const d=hypot(x,z)
    return d+r<91&&floor(x,z)>.48&&trail(x,z,i,d)>3.3+r&&
      (abs(x)>15+r||abs(z+2)>14+r)&&!reserved.some(([u,v])=>(x-u)**2+(z-v)**2<(r+4.2)**2)&&!collide(x,z,-50,r)
  }
  const tick=asset.decorate({root,cpu,floor,block,free})
  if(typeof tick==='function')tickers.push([root,tick])
  zones.push({root,floor,collide,cx,cz})
 }
 return {
  update(t,p){
    if(p)passes.update(p)
    if(p)for(const [span,x,z] of spans)span.visible=hypot(x-p.x,z-p.z)<(cpu?206:345)
    if(p)for(const {root,cx,cz} of zones)root.visible=hypot(cx-p.x,cz-p.z)<(cpu?308:426)
    for(const [root,tick] of tickers)if(root.visible)tick(t,p)
  },
  blocked(x,z,y,pad){
    if(passes.blocked(x,z,y,pad))return true
    const p=pier(x,z)
    if(p&&p[0]>=0&&p[0]<=p[2]&&p[1]>2.4-pad&&p[1]<2.8+pad&&y<level(p[0],p[2],p[3])+1.4)return true
    return zones.some(q=>abs(x-q.cx)<111&&abs(z-q.cz)<111&&q.collide(x-q.cx,z-q.cz,y,pad))
  },
  floorY(x,z,h){
    const p=pier(x,z)
    if(p&&p[0]>=0&&p[0]<=p[2]&&p[1]<=2.7)return level(p[0],p[2],p[3])
    return x>92||x*x+z*z>130*130?floorAt(x,z):h
  }
 }
}
