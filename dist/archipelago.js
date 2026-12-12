import * as T from 'three'
import * as ice from './north.js'
import * as sand from './west.js'
import * as mire from './south.js'
const {min,max,abs,hypot,sin,cos,PI}=Math
const sat=x=>max(0,min(1,x))
const fade=(a,b,t)=>{let u=sat((t-a)/(b-a));return u*u*(3-2*u)}
export const islands=[
 [-30,-244,ice,'霜冠雪原','冰镜哨所',0xb7d2df],
 [-252,0,sand,'赤砂王庭','风蚀驿',0xefbd78],
 [-18,250,mire,'萤梦泽','月蕊渡',0x8bb586]
]
export const anchors=[...islands.map(([x,z,m,n])=>[n,x,z+32]),...islands.map(([x,z,m,n,b])=>[b,x-48,z-28])]
export const bridges=[[-30,-68,0,-1,94,3.4],[-93,0,-1,0,77,18],[-18,93,0,1,75,10.5]]
const treasure=[[-27,17],[29,38],[56,-23],[-60,-8],[4,-57],[-37,54]]
const hunt=[[32,22],[-31,-31],[24,-35],[-42,34],[43,-13]]
const sites=[[0,32],[-48,-28],[4,25],[-43,-24],[46,28],[38,-40],[-52,37],...treasure,...hunt]
// The inner plaza, the old trade ring and three approaches are graded roads.
// Keep the island summits and marsh pools outside the road embankments.
function trail(x,z,i,d){
 const spur=min(abs(x)+max(0,14-z,z-60),abs(z-14)+max(0,abs(x)-46),
   abs(x+23)+max(0,abs(z)-45),abs(x-24)+max(0,abs(z)-46),
   abs(z+28)+max(0,abs(x)-50))
 return min(spur,abs(d-51),i===0?abs(x)+max(0,21-z):i===1?abs(z)+max(0,19-x):abs(x)+max(0,z+24))
}
function sample(x,z,i){
 const d=Math.sqrt(x*x+z*z)
 if(d>111)return -10
 const edge=d+2.7*sin(x*.129+z*.114)+1.8*cos(z*.27-.11*x)+1.45*cos(z*.17+.21*x)
 const plaza=fade(0,11,max(abs(x)-15,abs(z+2)-14))
 const dist=trail(x,z,i,d)
 let a=plaza*fade(2.9,12,dist)
 for(const [u,v] of sites){
  const dx=x-u,dz=z-v
  if(abs(dx)<11&&abs(dz)<11)a=min(a,fade(18,119,dx*dx+dz*dz))
 }
 const grade=6+.44*plaza*fade(85,72,d)*fade(0,15,abs(x))*sin(.13*x)*cos(z*.081)
 const h=grade+(islands[i][2].height(x,z)-grade)*a
 const f=fade(85,106,edge)
 return h*(1-f)-10*f
}
function zone(x,z){
 if(z<-130&&abs(x+30)<114)return 0
 if(x<-138&&abs(z)<114)return 1
 if(z>136&&abs(x+18)<114)return 2
 return -1
}
export function outside(x,z){
 const i=zone(x,z)
 if(i<0)return -12
 const [a,b]=islands[i]
 return sample(x-a,z-b,i)
}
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
 return roadReserve(x,z,r)||islands.some(([a,b])=>(x-a)**2+(z-b)**2<(105+r)**2)
}
export function expansion(scene,cpu,material){
 const zones=[],tickers=[]
 const piers=[],wood=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({roughness:.83})
 const add=(x,y,z,w,h,d,c,a=0,tilt=0)=>{
  const rot=new T.Quaternion().setFromEuler(new T.Euler(0,a,tilt,'YXZ'))
  piers.push([new T.Matrix4().compose(new T.Vector3(x,y,z),rot,new T.Vector3(w,h,d)),new T.Color(c)])
 }
 for(const [index,[x,z,u,v,n,start]] of bridges.entries()){
  const yaw=Math.atan2(-v,u),edge=[0x486981,0xa4552b,0x476854][index],cap=[0xbee3ed,0xfcd475,0x6debcf][index]
  for(let j=0;j<n;j++){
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
 }
 const bridge=new T.InstancedMesh(wood,mat,piers.length)
 piers.forEach(([m,c],i)=>{bridge.setMatrixAt(i,m);bridge.setColorAt(i,c)})
 bridge.name='Trade routes';bridge.castShadow=bridge.receiveShadow=true;scene.add(bridge)
 for(const [i,[cx,cz,asset,title,post,tint]] of islands.entries()){
  const root=new T.Group();root.name=title;root.position.set(cx,0,cz);scene.add(root)
  const g=new T.PlaneGeometry(224,224,cpu?128:288,cpu?128:288)
  g.rotateX(-PI/2)
  const pos=g.attributes.position,n=g.parameters.widthSegments,stride=n+1
  const color=new Float32Array(pos.count*3),dust=new T.Color(tint),shore=new T.Color(i===0?0xdce7f2:0xe5c287)
  for(let k=0;k<pos.count;k++)pos.setY(k,sample(pos.getX(k),pos.getZ(k),i))
  g.computeVertexNormals()
  for(let k=0;k<pos.count;k++){
   const x=pos.getX(k),z=pos.getZ(k),h=pos.getY(k),normal=g.attributes.normal.getY(k)
   const slope=Math.sqrt(max(0,1-normal*normal))/max(.06,normal)
   const d=hypot(x,z),j=trail(x,z,i,d)
   let c=asset.tint(x,z,h,slope).clone()
   c.lerp(shore,fade(1.4,.1,h)*.8).lerp(dust,.85*fade(2.4,1.24,j+.23*sin(x*1.7+z*.7)))
   c.multiplyScalar(.965+.048*sin(34*x+23*z)+.034*cos(x*.44+z*.6)).toArray(color,k*3)
  }
  g.setAttribute('color',new T.BufferAttribute(color,3))
  const terrain=new T.Mesh(g,material);terrain.receiveShadow=true;terrain.name=title+' | Terrain';root.add(terrain)
  const floor=(x,z)=>{
    const a=sat((112+x)/224)*n,b=sat((112+z)/224)*n
    const r=min(n-1,Math.floor(a)),c=min(n-1,Math.floor(b)),k=c*stride+r,u=a-r,v=b-c
    return u+v<=1?pos.getY(k)*(1-u-v)+pos.getY(k+1)*u+pos.getY(k+stride)*v:
     pos.getY(k+stride+1)*(u+v-1)+pos.getY(k+1)*(1-v)+pos.getY(k+stride)*(1-u)
  }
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
      (abs(x)>15+r||abs(z+2)>14+r)&&!sites.some(([u,v])=>(x-u)**2+(z-v)**2<(r+4.2)**2)&&!collide(x,z,-50,r)
  }
  const tick=asset.decorate({root,cpu,floor,block,free})
  if(typeof tick==='function')tickers.push([root,tick])
  zones.push({root,floor,collide,cx,cz})
 }
 return {
  update(t,p){
    if(p)for(const {root,cx,cz} of zones)root.visible=hypot(cx-p.x,cz-p.z)<(cpu?308:426)
    for(const [root,tick] of tickers)if(root.visible)tick(t,p)
  },
  blocked(x,z,y,pad){
    const p=pier(x,z)
    if(p&&p[0]>=0&&p[0]<=p[2]&&p[1]>2.4-pad&&p[1]<2.8+pad&&y<level(p[0],p[2],p[3])+1.4)return true
    const q=zones[zone(x,z)]
    return !!q&&q.collide(x-q.cx,z-q.cz,y,pad)
  },
  floorY(x,z,h){
    const p=pier(x,z)
    if(p&&p[0]>=0&&p[0]<=p[2]&&p[1]<=2.7)return level(p[0],p[2],p[3])
    const q=zones[zone(x,z)]
    return q?q.floor(x-q.cx,z-q.cz):h
  }
 }
}
