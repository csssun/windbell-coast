import {districts} from './districts.js'
import {halls} from './halls.js'
import {anchors,expansion,approach,outside,roadReserve,horizon} from './archipelago.js'
import {causeway,deck} from './causeway.js'
import {pavilion} from './pavilion.js'
import {grove} from './grove.js'
import {landmarks} from './landmarks.js'
import {market} from './market.js'
import {boats} from './boats.js'
import {finish} from './surface.js'
import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
import {flora} from './nature.js'
const {PI,sin,cos,min,max,abs,exp,hypot}=Math
export const clamp=(x,a=0,b=1)=>min(b,max(a,x))
function smooth(a,b,v){const f=clamp((v-a)/(b-a));return f*f*(3-2*f)}
let seed=7433
const r=()=> (seed=seed*16807%2147483647)/2147483647
export const spots=[['风铃坡',0,36],['云栖镇',-6,-14],['观潮岬',15,13],['琥珀林',-49,12],['眠星遗迹',-59,-50],['白帆湾',-21,74],['栖霞阁',15.7,31],...anchors]
export const road=z=> -6+smooth(-4,33,z)*6+2.8*sin((z-36)*.175)*smooth(-4,16,z)
const gauss=(x,z,w,d=w)=>exp(-((x/w)**2+(z/d)**2))
export function ground(x,z){
 if(x>92||x*x+z*z>130*130)return outside(x,z)
 return mainland(x,z)
}
function mainland(x,z){
 let b=sin(.123*x+.07*z)*1.1+sin(.12*z)*1.3+.53*sin(.34*x+.14*z)*cos(z*.24)
 let shore=7+6*sin(z*.12)+10*sin(z*.05)+8*gauss(0,z-37,5,17)
 let y=4.1+9*gauss(x+5,z-38,27,24)+5*gauss(x+29,z+33,23)+b+18*gauss(x+77,z-2,28,80)+12*gauss(x+33,z-86,34,22)
 y=y*(1-smooth(0,1,clamp((x-shore+8)/17)))-6*smooth(shore-2,shore+14,x)
 y-=16*smooth(72,110,-z+.23*x)+21*smooth(100,144,hypot(x,z))
 let town=smooth(31,17,hypot((x+13)*.95,z+18))
 y+=(5.3+.027*(-z-18)-y)*town
 y+=(8.9-y)*smooth(15,5,hypot(x-16,z-7))
 y+=(9-y)*smooth(17,8,hypot(x+58,z+54))
 y+=smooth(28,14,hypot(x,z-36))*(12.2+2.3*sin((z-32)*.117)+.5*sin(x*.42)*sin(z*.28)-y)
 const apron=smooth(11.5,14.15,x)*smooth(22,16,x)*smooth(4.8,2.45,abs(z-31))
 y+=(12.15-.72*max(0,x-15.36)-y)*apron
 return (z<-59||z>86||x<-84)?approach(x,z,y):y
}
function trail(x,z){return min(abs(x-road(z))+max(0,abs(z-17)-53),abs(z+18)+max(0,abs(x+13)-14),hypot(x+6,z+17)*.35)}
export async function world(scene,cpu){
 seed=7433
 const file=await new GLTFLoader().loadAsync(cpu?'town-lite.glb':'town.glb')
 finish(file.scene,cpu)
 // Reuse the structure, indices, normals and surface coordinates while
 // assigning a local paint palette to each district's clay and shutters.
 const painted=new Map()
 function tintHouse(original,style){
  if(!style)return original
  if(painted.has(style))return painted.get(style)
  const g=new T.BufferGeometry()
  for(const [name,a] of Object.entries(original.attributes))g.setAttribute(name,name==='color'?a.clone():a)
  g.setIndex(original.index)
  const {color:c,position:p}=g.attributes
  const [red,green,blue]=style===1?[.31,.55,.63]:[.14,.54,.52]
  for(let i=0;i<c.count;i++){
   const r=c.getX(i),v=c.getY(i),b=c.getZ(i),y=p.getY(i)
   const roof=y>5.29&&r>.34&&v<r*.255&&b<r*.15
   const stripe=y>2.13&&y<2.98&&p.getZ(i)>3.29&&r>.26&&v<r*.21&&b<r*.155
   if(roof||stripe){
    c.setXYZ(i,r*red**2,r*green**2,r*blue**2)
   }else if(y>3.18&&y<5.57&&b>.207&&v>.155&&r<.048){
    c.setXYZ(i,b*1.13,b*.38,b*.107)
   }
  }
  painted.set(style,g)
  return g
 }
 const obstacles=[],mills=[],trees=[],rocks=[],grass=[],huts=[]
 const add=(name,x,z,angle=0,s=1)=>{
  let o=file.scene.getObjectByName(name).clone()
  if(name==='House'){
   const sign=x===-4&&z===-29?'InnSign':x===-14&&z===-9?'WorkshopSign':x===1&&z===-10?'ArchiveSign':null
   const style=(sign==='WorkshopSign'||z===-31)?2:(sign==='ArchiveSign'||z===-23||z===60)?1:0
   o.geometry=tintHouse(o.geometry,style)
   if(sign)o.add(file.scene.getObjectByName(sign).clone())
  }
  o.position.set(x,ground(x,z)-.04,z);o.scale.setScalar(s);o.rotation.y=angle;o.userData.cpuShadow=true;scene.add(o)
  o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material.roughness=.83;m.material.metalness=0}})
  if(name==='Windmill')mills.push(o.getObjectByName('Blades'))
  if(name==='House'||name==='Tower'||name==='Windmill')huts.push([x,z])
  let dims={House:[3.54,3.08,9.6],Windmill:[3.1,3.1,14.5],Tower:[4,4,29],Lantern:[.26,.26,3.5],Fence:[1.52,.14,1.18]}
  if(dims[name])obstacles.push([x,z,...dims[name].map(a=>a*s),angle])
  if(name==='Gate')for(let i of [1,-1])obstacles.push([x+4.25*i*s,z,1.85*s,1.91*s,10*s,0])
  return o
 }
 add('Tower',-15,-30,.24,1.1);add('Tower',-24,-34,.12,.8)
 add('Gate',-6,-2,0,.87)
 add('Windmill',14,6,-.35,1.01);add('Windmill',-55,23,.36,1.13)
 for(let args of [[-14,-9,.22,1],[-23,-10,.6,1.09],[1,-10,-.44,.91],[-26,-23,1.46],[-16,-23,1.56,.8],[-4,-29,0,1.15],[3,-21,-1.4,.85],[-33,-18,.65,.87],[-32,-31,.62,1],[-36,60,1.4],[-26,69,0,.9]])add('House',...args)
 for(let i of [-1,1])for(let z of [-6,-13,-23])add('Lantern',-6+2.9*i,z)
 add('Lantern',-4.5,29,.45);add('Lantern',4.5,17,.8)
 for(let i=0;i<4;i++)add('Fence',-5-i*1.48,30-i*2.5,-1.03)
 for(let i=0;i<5;i++)add('Fence',5+i*1.15,34-i*2.76,1.17)
 add('Gate',-58,-54);add('Tower',-65,-60,.35,.73)
 const wave=market(scene,ground,obstacles,cpu)
 let atlas
 function blocked(x,z,y=-50,pad=.38,cam=false){
   for(const [, ,a,b] of halls){
    const u=x-a,v=z-b
    if(abs(u)>7||abs(v)>9)continue
    if(abs(u)<3.04+pad&&abs(v-.29)<2.72+pad)return true
    if(abs(v-6)<.79+pad&&(abs(u+3.7)<1.16+pad||abs(abs(u+3.7)-2.11)<.13+pad))return true
    if(abs(u-3.8)<.44+pad&&abs(v-5.12)<2.24+pad||
       abs(u-2.35)<.44+pad&&abs(v-6.65)<1.12+pad||
       abs(u+4)<.44+pad&&abs(v-1)<2.12+pad||
       abs(u-3.98)<.44+pad&&abs(v+.8)<1.12+pad)return true
   }
   for(const [,,a,b] of districts){
    const u=x-a,v=z-b
    if(abs(u)>7||abs(v)>11)continue
    if(abs(u)<3.96+pad&&abs(v)<3.13+pad)return true
    if(hypot(u+4,v-6)<1.21+pad||hypot(u-4,v-6)<1.13+pad)return true
    if(abs(abs(u)-5)<.46+pad&&abs(v)<2.9+pad)return true
    if(abs(abs(u)-2.02)<.18+pad&&abs(v-7.86)<.21+pad)return true
   }
   if(atlas&&atlas.blocked(x,z,y,pad))return true
   if(x*x+z*z>130*130)return false
   // Gate soffits have to admit a walking character but stop a rising camera.
   for(let [a,b,s] of [[-6,-2,.87],[-58,-54,1]]){
     if(abs(x-a)<2.6*s+pad&&abs(z-b)<1.75*s+pad&&y+(cam?.2:1.84)>ground(a,b)+(4.85-.26*abs(x-a))*s)return true
   }

   for(const [a,b,w,d,h,angle,round] of obstacles){
    let dx=x-a,dz=z-b
    if(abs(dx)>w+d+pad||abs(dz)>w+d+pad)continue
    if(round?dx*dx+dz*dz<(w+pad)**2:abs(dx*cos(angle)-dz*sin(angle))<w+pad&&abs(dx*sin(angle)+dz*cos(angle))<d+pad){
      if(y<ground(a,b)+h+.22||!cam&&h<1.6&&y>ground(a,b))return true
    }
   }
   return false
 }
 // Keep the procedural tree layout stable when the terrain resolution changes.
 const terrainSeed=seed
 let n=cpu?288:896,g=new T.PlaneGeometry(320,320,n,n);g.rotateX(-PI/2)
 let a=g.attributes.position,col=new Float32Array(a.count*3)
 let green=new T.Color(0x83bb43),lime=new T.Color(0xc8d756),teal=new T.Color(0x419559),sand=new T.Color(0xf8de9b),path=new T.Color(0xe7bd7e),rock=new T.Color(0x879998),stone=new T.Color(0xd4c1a4),c=new T.Color
 for(let i=0;i<a.count;i++){
   let x=a.getX(i),z=a.getZ(i),y=mainland(x,z),j=trail(x,z),m=.52*sin(x*.71+z*.35)+.45*sin(x*.21-z*.59)+.4*sin(x*.18+z*.13)
   let slope=hypot(mainland(x+.4,z)-y,mainland(x,z+.4)-y)*2.5
   c.copy(green).lerp(m>0?lime:teal,clamp(abs(m)*.64)).lerp(rock,smooth(.61,1.15,slope))
   c.lerp(sand,smooth(2,.42,y)).lerp(z<-1?stone:path,smooth(2.3,1.25,j+.27*sin(.9*z)+r()*.45))
   c.multiplyScalar(.88+.2*r());a.setY(i,y);c.toArray(col,i*3)
 }
 seed=terrainSeed
 for(let i=0;i<2*(cpu?225:641)**2;i++)r()
 g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals()
 let mat=new T.MeshLambertMaterial({vertexColors:true})
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;')
 s.fragmentShader='varying vec3 wp;\nfloat hash(vec2 p){return fract(sin(dot(p,vec2(34.245,91.17)))*4395.53);}float noise2(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+vec2(1)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 uvw=wp.xz;diffuseColor.rgb*=.79+.24*noise2(uvw*2.)+.12*noise2(uvw*12.)+.09*noise2(uvw*60.);')
 }
 // The coast has 1.6M triangles. Share its smooth normals and vertex buffers
 // across independently culled patches, including identical seam vertices.
 function surface(geometry){
  const mesh=new T.Mesh(geometry,mat)
  mesh.receiveShadow=true;mesh.name='Terrain';scene.add(mesh)
 }
 if(cpu)surface(g)
 else{
  const size=n/8
  for(let z=0;z<n;z+=size)for(let x=0;x<n;x+=size){
   const patch=new T.BufferGeometry(),indices=new Uint32Array(size*size*6)
   for(const key of ['position','normal','color'])patch.setAttribute(key,g.attributes[key])
   let low=Infinity,high=-Infinity
   for(let row=0;row<=size;row++){
    const start=((z+row)*n+x)*6
    if(row<size)indices.set(g.index.array.subarray(start,start+size*6),row*size*6)
    for(let col=0;col<=size;col++){
     const h=a.getY((z+row)*(n+1)+x+col)
     low=Math.min(low,h);high=Math.max(high,h)
    }
   }
   patch.setIndex(new T.BufferAttribute(indices,1))
   patch.boundingBox=new T.Box3(new T.Vector3(x*320/n-160,low,z*320/n-160),new T.Vector3((x+size)*320/n-160,high,(z+size)*320/n-160))
   patch.boundingSphere=patch.boundingBox.getBoundingSphere(new T.Sphere())
   surface(patch)
  }
 }
 function plant(x,z,s,k){trees.push([x,z,s,k]);obstacles.push([x,z,.36*s,.36*s,4*s,0,true])}
 for(let p of [[-7.4,34,1.31,0],[9.8,25.5,.88,1],[-11,25,1.35,1],[5.2,13,.83,0],[-9,6,1,3],[-18,2,1.28,0],[0,-3,1.07,2],[-12,-17,.95,3],[-23,-16,1,2],[-1,-25,1,2]])plant(...p)
 for(let i=0;i<(cpu?300:570);i++){
   let x=-100+r()*134,z=-77+r()*173,s=.65+r()*.95
   if(ground(x,z)<2||trail(x,z)<4||blocked(x,z,-50,2.5)||hypot(x,z-36)<13||hypot(x+10,z+18)<23||x>-17&&z>0&&z<34)continue
   plant(x,z,s,x<-36&&z>0&&z<30?1:r()<.5?2:r()<.2?3:0)
 }
 for(let i=0;i<300;i++){
  let x=r()*117-94,z=r()*177-84,s=.43+r()**2*3,y=ground(x,z)
  if(y<-2||trail(x,z)<3+s||blocked(x,z,-50,s)||hypot(x,z-36)<10||hypot(x+10,z+18)<22)continue
  rocks.push([x,z,s]);obstacles.push([x,z,s*.95,s*.95,s,0,true])
 }
 for(let [x,z,s] of [[-3.2,33,.48],[3.4,34,.55],[-3.85,32.8,.48],[6,29,1.5]]){
   rocks.push([x,z,s]);obstacles.push([x,z,.91*s,.91*s,s,0,true])
 }
 for(let [name,a,b] of spots){
   for(let i=rocks.length-1;i>=0;i--){
    let [x,z,s]=rocks[i]
    if(hypot(a-x,b-z)<s+1.35||abs(x-a)<s+.6&&z>b&&z<b+5.8){
     rocks.splice(i,1);let idx=obstacles.findIndex(o=>o[0]===x&&o[1]===z);if(idx>=0)obstacles.splice(idx,1)
    }
   }
 }

 for(let i=0;i<(cpu?5200:16500);i++){
  let near=i<(cpu?1510:2800),x=near?r()*28-14:r()*106-78,z=near?r()*23+19:r()*140-64
  if(z>38&&abs(x)<2.4||ground(x,z)<1.15||trail(x,z)<1.55+r()*.82||hypot(x+10,z+18)<18)continue
  grass.push([x,z,.48+r()*.94])
 }
 const reserved=[[-58,-53,2.6],[-56,-51,1.2],[17,11,1.25],[-48,10,1.4],[-56,-48,1.65],[-46.87,11.88,1.5],[-43,12,1.6],[-19,72,1.65],[-49,12,1.4],[-1.9,32.2,.75]]
 for(let list of [trees,rocks,grass])for(let i=list.length-1;i>=0;i--){
   let [x,z,scale]=list[i],radius=(list===trees?.48:list===rocks?.98:0)*scale
   if(roadReserve(x,z,radius)||x>12-radius&&x<36+radius&&abs(z-31)<3.26+radius||reserved.some(([a,b,r])=>hypot(x-a,z-b)<radius+r)){
     if(list!==grass){let j=obstacles.findIndex(o=>o[0]===x&&o[1]===z);if(j>=0)obstacles.splice(j,1)}
     list.splice(i,1)
   }
 }
 for(let [x,z,w,h] of [[-56,-51,.49,2.4],[17,11,.61,2.55],[-48,10,.75,3.3]])obstacles.push([x,z,w,w,h,0,true])
 causeway(scene,cpu,ground,obstacles);pavilion(scene,cpu)
 atlas=expansion(scene,cpu,mat)
 const wind=flora(scene,ground,trees,rocks,grass)
 // Use the same triangle and barycentric coordinates as the rendered ground.
 function floorY(x,z){
    const X=clamp((x+160)*n/320,0,n-.0001),Z=clamp((z+160)*n/320,0,n-.0001)
    const i=Math.floor(X),j=Math.floor(Z),u=X-i,v=Z-j,k=j*(n+1)+i
    let a=g.attributes.position
    const landY=u+v<=1?a.getY(k)*(1-u-v)+a.getY(k+1)*u+a.getY(k+n+1)*v:a.getY(k+n+2)*(u+v-1)+a.getY(k+1)*(1-v)+a.getY(k+n+1)*(1-u)
    return atlas.floorY(x,z,max(landY,deck(x,z)))
 }

 // Eroded limestone peaks form a ring beyond the traversable coast.
 {
  let sd=72167
  const rand=()=> (sd=sd*16807%2147483647)/2147483647
  const slate=new T.Color(0x324867),shale=new T.Color(0x8287a2),chalk=new T.Color(0xc8bba5),grassTint=new T.Color(0x79ae54),pine=new T.Color(0x145452),ice=new T.Color(0xfffbef)
  const cliffs=new T.MeshLambertMaterial({vertexColors:true})
  function outcrop(x,z,w,h,angle,kind){
   if(horizon(x,z,w*1.24)){
    const k=744/hypot(x,z);x*=k;z*=k
   }
   const crag=kind===0,coast=kind===2
   const m=new T.BufferGeometry(),ps=[],cs=[],ids=[]
   const n=cpu?24:45,levels=cpu?13:22,phi=rand()*6,lean=rand()*.42-.21
   for(let j=0;j<=levels;j++)for(let i=0;i<n;i++){
    const t=j/levels,u=i*PI*2/n,fold=.44*sin(3*u+phi)+.32*sin(7*u+phi+.62*t)+.18*sin(13*u+phi+1.1*t)+.16*cos(21*u-phi)
    const cap=coast?.57:crag?.095+.08*sin(phi):.26
    const width=(1-(1-cap)*t**.64)*(1-.12*smooth(.19,.39,t)+.05*smooth(.45,.77,t))*(1-smooth(crag?.9:.74,1,t)**2)
    const radius=width*(1+.64*fold+.045*sin(phi+14*t+2*u)+.041*sin(35*t+3*u))
    const dx=(cos(u)*radius+lean*t)*w,dz=(sin(u)*radius*.77+.09*sin(phi+3*t))*w
    const y=(t-.078)*h+width*t*h*(.13*cos(u*3-phi+t*2)+.14*fold)+1.3*width*sin(2*u+phi)+width*t*h*.19*cos(u+phi)
    ps.push(dx*cos(angle)-dz*sin(angle),y,dz*cos(angle)+dx*sin(angle))
    let stone=slate.clone().lerp(shale,.3+.3*fold+.28*t).lerp(chalk,coast?.26:.095)
    const growth=.5+.14*sin(4*u+2*t)+.09*cos(9*u+phi)
    const cover=crag?.67*smooth(.43,.22,t):max(smooth(growth,growth-.14,t),smooth(.79,.93,t+.065*fold))
    stone.lerp(pine.clone().lerp(grassTint,.37+.26*fold+.35*t),cover*.95)
    if(crag)stone.lerp(ice,smooth(45,52,y+19*fold+5*sin(u*3+phi)))
    stone.multiplyScalar((.83+.34*fold+.18*sin(t*31+phi)+.11+.12*sin(12*u+phi+17*t))*(.6+.45*smooth(-2,12,y)))
    cs.push(stone.r,stone.g,stone.b)
    if(j>0){
     const k=j*n+i,l=j*n+(i+1)%n
     ids.push(k-n,k,l-n,k,l,l-n)
    }
   }
   // Groves follow ledges. Tree roots are sunk into the cliff surface.
   if(!crag){
    for(let tree=0;tree<(coast?17:26);tree++){
     let band=levels-1-tree%2,k=3*(band*n+Math.floor(n*(.5+.499*sin(phi+tree*2.43))))
     let size=1.25+1.1*(1+sin(phi*.5+tree*3.69)),radius=size*.28,id=ps.length/3
     let px=ps[k],py=ps[k+1]-.26*size,pz=ps[k+2]
     ps.push(px,py+size,pz);cs.push(.16,.32,.11)
     for(let j=0;j<5;j++){
      let a=2*PI*j/5
      ps.push(px+cos(a)*radius,py,pz+sin(a)*radius)
      cs.push(.012,.066,.05)
      ids.push(id,id+1+(j+1)%5,id+1+j)
     }
    }
   }
   m.setAttribute('position',new T.Float32BufferAttribute(ps,3));m.setAttribute('color',new T.Float32BufferAttribute(cs,3));m.setIndex(ids);m.computeVertexNormals()
   const faceted=m.toNonIndexed(), normals=faceted.attributes.normal.array.slice()
   faceted.computeVertexNormals()
   const flat=faceted.attributes.normal.array
   for(let k=0;k<flat.length;k++)flat[k]=flat[k]*.58+normals[k]*.42
   const peak=new T.Mesh(faceted,cliffs);peak.position.set(x,0,z+27*smooth(85,111,z)-22*smooth(-75,-115,z)*smooth(5,-35,x));scene.add(peak)
  }
  for(let i=0;i<19;i++){
   const u=(i+.3*rand())*PI*2/19,R=161+35*rand(),x=R*cos(u),z=R*sin(u),w=31+20*rand(),h=34+rand()*48
   if(i===1||i===16)continue
   outcrop(x,z,w,h,u+1.57,0)
   outcrop(x+w*.59*sin(u),z-w*.59*cos(u),w*.66,h*(.5+.33*rand()),u+.8,0)
  }
  for(let i=0;i<12;i++){
   const u=(i+.29*rand())*PI/6,R=103+rand()*39+44*max(0,-cos(u)),x=R*cos(u),z=R*sin(u)
   if(i===1||i===9||i===10)continue
   const w=19+rand()*15,h=19+rand()*22
   outcrop(x,z,w,h,u+1.57,1)
   outcrop(x+w*.85*sin(u),z-w*.85*cos(u),w*.75,h*.58,u+1.6,2)
   outcrop(x-w*.75*sin(u),z+w*.75*cos(u),w*.43,h*.38,u+1.5,2)
  }
  for(let a of [[73,-36,16,15],[80,-24,8,8],[78,-57,6,8],[91,44,13,12],[82,37,7,6],[111,4,19,14],[102,-6,8,7]])outcrop(...a,1.1,2)
 }
 for(let o of scene.children)if((o.isMesh||o.isGroup)&&o.name!=="Windmill"&&!o.userData.animatedLandscape)o.userData.fixed=true;const sail=boats(scene,ground,cpu),monuments=landmarks(scene,ground,cpu),birds=[]
 for(let i=0;i<11;i++){
  let o=new T.Group();scene.add(o);birds.push(o)
  for(let s of [-1,1]){
    let wing=new T.BufferGeometry();wing.setAttribute('position',new T.Float32BufferAttribute([0,0,-.17,s*.36,.14,0,0,0,.19,s*.36,.14,0,s*.72,0,.21,0,0,.19],3));o.add(new T.Mesh(wing,new T.MeshBasicMaterial({side:T.DoubleSide,color:0xfff8e6})))
  }
 }
 // Past 300 m the fog transmits less than 0.12% of the surface colour.
 // Cull only patches whose closest possible point is beyond that distance.
 const terrainPatches=cpu?[]:scene.children.filter(o=>o.name==='Terrain'||o.name.startsWith('Watershed ')).map(mesh=>{
  const g=mesh.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  return [mesh,g.boundingBox.clone().translate(mesh.position)]
 })
 const rustle=grove(scene,cpu,ground)
 return {blocked,floorY,huts,trees,update(t,p){
   if(p)for(const [mesh,box] of terrainPatches)mesh.visible=box.distanceToPoint(p)<318
   atlas.update(t,p)
   rustle(t);monuments(t);sail(t);wave(t);wind(t);for(let b of mills)if(b)b.rotation.z=t*.33
   birds.forEach((o,i)=>{let u=t*.17+i*.44;o.position.set(12+23*sin(u),17+i*.7+sin(t+i),-18+cos(u)*17+i*.7);o.rotation.y=u-PI/2;o.children.forEach((b,k)=>b.rotation.z=(k-.5)*sin(t*4+i))})
 }}
}
