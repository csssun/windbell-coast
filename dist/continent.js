import * as T from 'three'
import {roadDistance} from './roads.js'
const {sin,cos,min,max,abs,floor,sqrt}=Math
const fade=(lo,hi,t)=>{const a=min(1,max(0,(t-lo)/(hi-lo)));return a*a*(3-2*a)}
// Overlapping highlands, warped in world coordinates. Waterways cut across
// province boundaries. Town positions stay stable when a shoreline changes.
function coast(x,z){
 const u=x+12*sin(.049*z+.019*x)+6*cos(.107*x+.061*z)+2.5*sin(.28*z-.22*x)
 const v=z+17*sin(.034*x-.02*z)+5*cos(.123*z-.071*x)+3*cos(.32*x+.17*z)
 const oval=(a,b,w,h)=>1-((u-a)/w)**2-((v-b)/h)**2
 let f=max(oval(-315,-118,222,210),oval(-414,64,124,205),oval(-236,60,139,266),
   oval(-88,-253,247,111),oval(32,-355,197,82),oval(103,-442,117,119),
   oval(181,-305,100,138),oval(210,-155,87,169),oval(217,-12,91,132),
   oval(-212,245,207,70),oval(-5,244,138,99),oval(166,171,24,39),
   oval(219,253,74,59),oval(306,225,15,26),oval(142,329,19,13),oval(-387,-277,45,77),
   oval(-474,-118,97,96),oval(-252,-249,91,106),oval(-444,181,79,81),oval(106,270,39,18),oval(289,161,14,19),oval(296,124,9,12),oval(81,191,17,23),oval(51,145,13,17),oval(124,85,19,14))
 // Lakes, estuaries and the glacial cirque.
 f=min(f,-oval(-353,-9,29,62),-oval(-139,-177,54,51),-oval(78,-339,40,27),
     -oval(-90,316,28,65),-oval(-309,136,26,48),-oval(266,-117,43,30),-oval(237,136,39,56),-oval(87,247,28,61),-oval(-511,88,53,35))
 const river=abs(u+403+.22*v+11*sin(.044*v))
 if(v>-130&&v<190)f=min(f,(river-7+max(0,-97-v,v-160)*.6)*.055)
 const creek=abs(v+305-.16*u+15*sin(.031*u))
 if(u>-240&&u<73)f=min(f,(creek-6+max(0,-210-u,u-43)*.5)*.06)
 return f
}
function nearest(x,z,areas){
 let idx=0,best=Infinity
 for(let i=0;i<areas.length;i++){
  const a=areas[i],d=(x-a[0])**2+(z-a[1])**2
  if(d<best){idx=i;best=d}
 }
 return idx
}
function relief(x,z,d,road){
 const shore=max(coast(x,z),(.65+cos(.17*x+.22*z)*.13)*(1-fade(64,94,d))-.24)
 const waves=sin(x*.066+cos(.079*z))+.6*cos(z*.14-x*.053)+.21*sin(.3*x-.17*z)
 const fold=1-abs(sin(x*.028+z*.021+.53*cos(z*.078)+.26*waves))
 const alpine=fade(-175,-366,z)
 const rise=4+2*waves+(8+alpine*29)*fold**2
 let h=-9+fade(-.24,.24,shore)*(9+rise)
 // Make the old harbor an open inlet; its original 3D surface owns the center.
 h=-10+fade(122,150,sqrt(x*x+z*z))*(h+10)
 const grade=6+fade(65,111,d)*(1.9*sin(.067*x+.041*z)+1.2*cos(.12*z)+alpine*5)
 return h+(grade-h)*(1-fade(3.3,shore<-.2?8:16,road))
}
const pitch=128,tiles=new Map()
const tileId=(a,b)=>a*32+b
export function floorAt(x,z,fallback=-10){
 const a=floor(x/pitch),b=floor(z/pitch)
 const tile=tiles.get(tileId(a,b))
 if(!tile)return fallback
 const {step,n,heights}=tile,X=(x-a*pitch)/step,Z=(z-b*pitch)/step
 const i=min(n-1,floor(X)),j=min(n-1,floor(Z)),u=X-i,v=Z-j,k=j*(n+1)+i
 return u+v<=1?heights[k]*(1-u-v)+heights[k+1]*u+heights[k+n+1]*v:
  heights[k+n+2]*(u+v-1)+heights[k+1]*(1-v)+heights[k+n+1]*(1-u)
}
export function terrain(scene,cpu,material,areas,sample){
 tiles.clear()
 const n=cpu?80:192,step=pitch/n
 const sand=new T.Color(0xefd39a),path=new T.Color(0xe7bf85)
 const dust=areas.map(row=>new T.Color(row[5]))
 const slopes=[0xacd3dd,0xd89b5e,0x56a780,0xb77447,0x81535c,0x957eb9,0xa4bc60,0x5da99e,0x4c9860,0xd6b755,0xbbd8f9].map(c=>new T.Color(c))
 for(let a=-5;a<3;a++)for(let b=-5;b<3;b++){
  const ox=a*pitch,oz=b*pitch
  const heights=new Float32Array((n+1)**2),zones=new Uint8Array(heights.length),paths=new Float32Array(heights.length)
  let high=-Infinity
  for(let j=0,k=0;j<=n;j++)for(let i=0;i<=n;i++,k++){
   const x=ox+i*step,z=oz+j*step,r=nearest(x,z,areas)
   const u=x-areas[r][0],v=z-areas[r][1],d=sqrt(u*u+v*v),road=roadDistance(x,z)
   let h=relief(x,z,d,road)
   paths[k]=road;zones[k]=r
   if(d<96){
    const [local,trail]=sample(u,v,r,d,road)
    h=local+(h-local)*fade(65,96,d)
    if(r<3){
     const end=r===0?v:r===1?u:-v
     const width=r===1?abs(v):abs(u)
     const ramp=fade(59,65,end)*fade(93,84,end)*fade(10,4,width)
     h+=ramp*(6-h)
    }
    paths[k]=min(road,trail+max(0,d-79))
   }
   heights[k]=h;high=max(high,h)
  }
  if(high<-.8)continue
  tiles.set(tileId(a,b),{heights,n,step})
  const g=new T.PlaneGeometry(pitch,pitch,n,n)
  g.rotateX(-Math.PI/2)
  const p=g.attributes.position
  for(let k=0;k<p.count;k++)p.setY(k,heights[k])
  g.computeVertexNormals()
  const colors=new Float32Array(3*p.count)
  for(let k=0;k<p.count;k++){
   const x=ox+pitch/2+p.getX(k),z=oz+pitch/2+p.getZ(k),r=zones[k],h=heights[k]
   const [cx,cz,asset]=areas[r],u=x-cx,v=z-cz,d=sqrt(u*u+v*v)
   const ny=g.attributes.normal.getY(k),slope=sqrt(max(0,1-ny*ny))/max(.06,ny)
   const c=asset.tint(u,v,h,slope).clone()
   if(d>63){
    let sum=0,red=0,blue=0,green=0
    for(let j=0;j<areas.length;j++){
     const w=1/((x-areas[j][0])**2+(z-areas[j][1])**2)**3
     red+=w*slopes[j].r;green+=w*slopes[j].g;blue+=w*slopes[j].b;sum+=w
    }
    c.lerp({r:red/sum,g:green/sum,b:blue/sum},fade(63,102,d))
    c.multiplyScalar(1-.29*fade(.32,1.3,slope)*fade(63,102,d))
   }
   c.lerp(sand,.76*fade(1.75,.22,h)).lerp(d>74?path:dust[r],.79*fade(2.6,1.13,paths[k]+.26*sin(x*1.7+z*.7)))
   c.multiplyScalar(.968+.046*sin(34*x+23*z)+.05*cos(x*.44+z*.6)).toArray(colors,3*k)
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  const mesh=new T.Mesh(g,material)
  mesh.position.set(ox+pitch/2,0,oz+pitch/2)
  mesh.receiveShadow=true;mesh.name='Watershed '+a+','+b
  scene.add(mesh)
 }
}
