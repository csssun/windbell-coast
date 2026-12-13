import * as T from 'three'
import {floorAt} from './continent.js'
import {roadDistance,waystations} from './roads.js'

// The same stretch can contain both species of tree. Sample by distance
// along each route so there is no hard border at the watershed.
const canopies=[0x306765,0xb4874c,0x3a9766,0xe15d24,0x92413d,0x9258ad,0x86ad45,0x4fa793,0x247c53,0xc49e39,0x477581]
export function wayside(scene,cpu,areas){
 const material=new T.MeshLambertMaterial(),wood=0x693e32,stone=0x746862
 const shapes={post:new T.BoxGeometry(),crown:new T.DodecahedronGeometry(),cone:new T.ConeGeometry(1,1,6)}
 const groups=[],cells=new Map()
 let seed=18279
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const key=(x,z)=>Math.floor(x/8)*256+Math.floor(z/8)
 function wall(x,z,r,y){
  const k=key(x,z)
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push({x,z,r,y})
 }
 for(const [j,{x,z,u,v,from,to,name}] of waystations.entries()){
  const root=new T.Group(),parts={post:[],cone:[],crown:[]}
  root.position.set(x,0,z);root.name=name;scene.add(root);groups.push(root)
  function put(kind,a,h,b,w,l,d,color,yaw=0){
   const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw)
   const m=new T.Matrix4().compose(new T.Vector3(a-x,h,b-z),q,new T.Vector3(w,l,d))
   parts[kind].push([m,new T.Color(color)])
  }
  const A=x+v*3.7,B=z-u*3.7,Y=floorAt(A,B),yaw=Math.atan2(-v,u)
  put('post',A,Y+.16,B,1.15,.86,1.15,stone,yaw)
  put('post',A,Y+1.8,B,.26,3.68,.26,wood,yaw)
  for(const s of [-1,1]){
   const h=Y+2.45+s*.3,r=s*.49
   put('post',A+r*u,h,B+r*v,1.6,.43,.17,canopies[s<0?from:to],yaw)
   put('post',A+2*r*u,h+.21,B+2*r*v,.42,.06,.21,0xffdd94,yaw)
  }
  put('post',A,Y+3.5,B,.46,.65,.46,0xffd36f,yaw)
  put('cone',A,Y+4,B,.68,.52,.68,0x354c5f,yaw)
  wall(A,B,.55,Y+4)
  const left=areas[from],right=areas[to]
  for(let n=0;n<(cpu?95:200);n++){
   const along=(random()-.5)*(j===15?305:152),across=(random()-.5)*110
   const a=x+along*u-across*v,b=z+along*v+across*u,h=floorAt(a,b)
   if(h<1||roadDistance(a,b)<5.7||areas.some(([cx,cz])=>(cx-a)**2+(cz-b)**2<90**2))continue
   const d1=Math.hypot(a-left[0],b-left[1]),d2=Math.hypot(a-right[0],b-right[1])
   const region=random()<d1/(d1+d2)?to:from,color=canopies[region]
   const s=.55+random()**2*1.2
   if(random()<.25||region===4||region===1){
    put('crown',a,h,b,s,s*(.7+random()),s,region===1?0xbb7642:stone,a)
    wall(a,b,s*.88,h+s)
   }else{
    put('post',a,h+1.5*s,b,.34*s,4.5*s,.34*s,wood,b)
    if(region===0||region===10||region===5){
     for(let k=0;k<3;k++)put('cone',a,h+(2.9+k*1.34)*s,b,(2.04-.44*k)*s,3.7*s,(2.04-.44*k)*s,k===2&&region!==5?0xe3f6ff:color,k)
    }else{
     put('crown',a,h+3.6*s,b,2.5*s,1.64*s,2.1*s,color,a)
     put('crown',a+.8*s,h+4.82*s,b,1.62*s,1.26*s,1.82*s,color,b)
    }
    wall(a,b,.21*s,h+5*s)
   }
  }
  for(const [kind,items] of Object.entries(parts)){
   if(!items.length)continue
   const mesh=new T.InstancedMesh(shapes[kind],material,items.length)
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
   mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  }
 }
 return {
  update(p){
   for(const g of groups)g.visible=Math.hypot(p.x-g.position.x,p.z-g.position.z)<(cpu?224:340)
  },
  blocked(x,z,y,pad){
   const k=key(x,z)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const cell=cells.get(k+i*256+j)
    if(cell&&cell.some(o=>y<o.y&&(x-o.x)**2+(z-o.z)**2<(o.r+pad)**2))return true
   }
   return false
  }
 }
}
