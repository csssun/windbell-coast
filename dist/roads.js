// The three historic bridges and the overland caravan tracks share the atlas.
// Endpoints are on the public paths around towns, well clear of their buildings.
export const bridges=[[-30,-68,0,-1,94,3.4],[-93,0,-1,0,77,18],[-18,93,0,1,75,10.5]]
export const routes=bridges.map(([x,z,u,v,n],to)=>({from:-1,to,points:[[x,z],[x+u*n,z+v*n]]}))
function pass(from,to,points){
 // Two corner-cutting passes keep the switchbacks aligned at all zoom levels.
 for(let j=0;j<2;j++){
  const line=[points[0]]
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[a,b]=points[i]
   for(const t of [.25,.75])line.push([x+(a-x)*t,z+(b-z)*t])
  }
  line.push(points.at(-1));points=line
 }
 routes.push({from,to,points})
}
pass(2,3,[[-69,250],[-88,251],[-112,226],[-148,230],[-174,257],[-201,250]])
pass(3,1,[[-252,199],[-234,168],[-237,146],[-277,108],[-271,88],[-252,51]])
pass(1,4,[[-252,-51],[-271,-78],[-280,-106],[-229,-155],[-252,-193]])
pass(4,0,[[-201,-244],[-182,-263],[-141,-272],[-117,-246],[-81,-244]])
pass(0,5,[[21,-244],[50,-234],[83,-263],[103,-267],[130,-247],[153,-244]])
pass(5,6,[[204,-193],[226,-166],[223,-132],[188,-111],[182,-83],[204,-51]])
pass(6,7,[[204,51],[174,81],[170,103],[213,136],[225,156],[204,199]])
pass(7,2,[[153,250],[136,265],[118,264],[91,232],[57,229],[33,250]])
pass(4,8,[[-303,-244],[-353,-245],[-363,-201],[-406,-185],[-425,-155]])
pass(8,1,[[-414,-123],[-384,-110],[-384,-83],[-342,-74],[-328,-25],[-303,0]])
pass(8,9,[[-465,-72],[-493,-34],[-490,9],[-452,37],[-461,81],[-429,107]])
pass(9,1,[[-378,158],[-357,130],[-367,102],[-339,63],[-318,61],[-293,30]])
pass(9,3,[[-389,190],[-378,224],[-342,239],[-334,267],[-303,250]])
pass(0,10,[[-30,-295],[-15,-334],[17,-348],[29,-383],[65,-393],[71,-422]])
pass(10,5,[[143,-430],[183,-422],[193,-388],[166,-348],[187,-326],[204,-295]])
pass(4,10,[[-219,-283],[-190,-314],[-136,-322],[-111,-384],[-43,-385],[7,-455],[52,-462]])
// Distance to the nearest road segment, indexed in 32m cells.
const grid=new Map()
const key=(x,z)=>Math.floor(x/32)*128+Math.floor(z/32)
for(const {points} of routes.slice(3))for(let i=1;i<points.length;i++){
 const [x,z]=points[i-1],[a,b]=points[i],u=a-x,v=b-z
 const segment={x,z,u,v,inv:1/(u*u+v*v)}
 for(let j=Math.floor((Math.min(x,a)-20)/32);j<=Math.floor((Math.max(x,a)+20)/32);j++)
 for(let k=Math.floor((Math.min(z,b)-20)/32);k<=Math.floor((Math.max(z,b)+20)/32);k++){
  const id=128*j+k
  if(!grid.has(id))grid.set(id,[])
  grid.get(id).push(segment)
 }
}
export function roadDistance(x,z){
 const cell=grid.get(key(x,z))
 if(!cell)return 20
 let best=400
 for(const s of cell){
  const a=x-s.x,b=z-s.z,t=Math.max(0,Math.min(1,(a*s.u+b*s.v)*s.inv))
  best=Math.min(best,(a-t*s.u)**2+(b-t*s.v)**2)
 }
 return Math.sqrt(best)
}

// Stable cache IDs, in the same order as the overland routes. Each cache
// contains one specialty from either side of the pass.
const passNames=['红叶汀','赭石坡','烟灰隘口','融雪脊','镜湖东岸','紫藤坳','潮风堤','白沙渡',
 '石炉茶道','古盐道','雨笺峡','晒麦坡','枫糖岭','星轨长阶','蓝冰隘口','长夜山径']
export const waystations=routes.slice(3).map(({from,to,points},i)=>{
 const k=Math.floor(points.length/2),[x,z]=points[k],[a,b]=points[k-1],[c,d]=points[k+1]
 const len=Math.hypot(c-a,d-b),u=(c-a)/len,v=(d-b)/len
 return {x,z,u,v,from,to,name:passNames[i]}
})
export const passBoxes=waystations.map(({x,z,u,v},i)=>[x-v*2.65,z+u*2.65,i%4===3?2:1])
