// The full world is sampled at 1 m. Zoomed contours read 0.5 m cells directly
// from the terrain. Sea colour uses distance to the
// shoreline, since underwater terrain may be clipped at the edge of a tile.
const {min,max,sin,cos,floor,sqrt,round,ceil}=Math
export const left=-655,top=-655,size=1080
const dyes=[
 [128,179,108],[191,214,229],[220,159,95],[85,174,134],
 [207,119,70],[147,105,106],[159,149,207],[168,191,99],
 [104,199,177],[92,156,111],[210,177,90],[148,190,212]
]
const mix=(a,b,k)=>a+(b-a)*k
const limit=t=>max(0,min(1,t))
function seaDepth(d,w){
 for(let i=w+1;i<d.length-w-1;i++){
  if(d[i])d[i]=min(d[i],d[i-1]+1,d[i-w]+1,d[i-w-1]+1.414,d[i-w+1]+1.414)
 }
 for(let i=d.length-w-2;i>w;i--){
  if(d[i])d[i]=min(d[i],d[i+1]+1,d[i+w]+1,d[i+w+1]+1.414,d[i+w-1]+1.414)
 }
}
export function relief({areas,ground,land,road,routes}){
 const chart=document.createElement('canvas')
 chart.width=chart.height=size
 const ctx=chart.getContext('2d'),img=ctx.createImageData(size,size)
 const elevations=new Float32Array(size*size),depth=new Float32Array(size*size)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const k=j*size+i
  elevations[k]=ground(i+left,j+top)
  depth[k]=elevations[k]<.13?300:0
 }
 seaDepth(depth,size)
 let seed=37092
 function noise(){seed=seed*16807%2147483647;return seed/2147483647-.5}
 const sand=[250,223,165],stone=[118,111,98],deep=[26,69,100],lagoon=[86,181,193]
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const k=j*size+i,h=elevations[k],d=depth[k]
  const x=i+left,z=j+top,grain=noise()*5
  if(d){
   const shoal=Math.exp(-d*.021)
   const wave=d<2?42:d<8?10:d<9?20:d<22?3:d<23?10:0
   for(let a=0;a<3;a++)img.data[4*k+a]=mix(deep[a],lagoon[a],shoal)+wave+grain*.6
  }else{
   // Feather neighbouring colours across the passes. Never paint a hard
   // administrative border through the contiguous terrain.
   const u=x+15*sin(z*.039+x*.031)+4*cos(x*.149-z*.08)
   const v=z+13*cos(x*.05+z*.023)+6*sin(x*.13+z*.141)
   let red=0,green=0,blue=0,total=0
   for(let n=0;n<areas.length;n++){
    const r=(u-areas[n][1])**2+(v-areas[n][2])**2
    const weight=1/(r+2300)**3
    red+=dyes[n][0]*weight;green+=dyes[n][1]*weight;blue+=dyes[n][2]*weight;total+=weight
   }
   const hx=elevations[k-1],hz=elevations[k-size]
   const slope=sqrt((hx-h)**2+(hz-h)**2)
   const contour=floor(h/5)!==floor(min(hx,hz)/5)?-8:0
   const light=max(-42,min(35,(h-hx+h-hz)*17))+contour+grain+floor(h/5)*3
   const shore=limit((2-h)*.58),ridge=.42*limit((slope-.4)*.85)
   const strokes=sin(.13*x+cos(z*.27))*cos(.11*z)*7
   for(let a=0;a<3;a++){
    const tint=(a===0?red:a===1?green:blue)/total
    img.data[4*k+a]=mix(mix(tint,stone[a],ridge),sand[a],shore)+light+strokes
   }
  }
  img.data[4*k+3]=255
 }
 ctx.putImageData(img,0,0)
 ctx.translate(-left,-top)
 for(const [x,z,r] of land.trees){
  ctx.fillStyle='#275d5080';ctx.beginPath();ctx.arc(x,z,r*1.8,0,Math.PI*2);ctx.fill()
 }
 ctx.lineCap=ctx.lineJoin='round'
 // Isolated wave strokes at sea and terrain-specific ink hatching on land.
 const texture=[]
 for(let z=top+9;z<top+size-9;z+=9)for(let x=left+9;x<left+size-9;x+=9){
  const a=round(x+noise()*8),b=round(z+noise()*8)
  const k=(b-top)*size+(a-left),h=elevations[k]
  if(h<.13){
   if(depth[k]>12&&depth[k]<92&&noise()>.41){
    ctx.strokeStyle='#aeefff59';ctx.lineWidth=.65;ctx.beginPath()
    ctx.moveTo(a-4,b);ctx.quadraticCurveTo(a-2,b-1.9,a,b);ctx.quadraticCurveTo(a+2,b+1.3,a+4,b);ctx.stroke()
   }
   continue
  }
  let area=-1,dist=Infinity
  for(let n=0;n<areas.length;n++){
   const d=(a-areas[n][1])**2+(b-areas[n][2])**2
   if(d<dist){area=n;dist=d}
  }
  if(dist<490||h<1.8||noise()<.02)continue
  const steep=Math.abs(h-elevations[k+2])+Math.abs(h-elevations[k-size*2])
  const mark=steep>2.5?peaks:motifs[area]
  const item={a,b,mark,r:.61+noise()*.49}
  texture.push(item)
  embellish(ctx,item,.19)
 }

 const highways=new Path2D()
 for(const {points} of routes){
  highways.moveTo(...points[0])
  for(let j=1;j<points.length;j++)highways.lineTo(...points[j])
 }
 highways.moveTo(road(-34),-34)
 for(let z=-33;z<=70;z++)highways.lineTo(road(z),z)
 highways.moveTo(-27,-18);highways.lineTo(1,-18)
 // Light dotted approaches lead to settlements. Only the surveyed
 // through-roads get a solid line.
 const lanes=new Path2D()
 for(const {points,from,to} of routes){
  for(const [n,[x,z]] of [[from,points[0]],[to,points.at(-1)]]){
   if(n<0)continue
   const [,a,b]=areas[n+1],u=x-a,v=z-b
   lanes.moveTo(x,z)
   lanes.bezierCurveTo(a+.7*u-.17*v,b+.7*v+.17*u,a+.43*u+.19*v,b+.43*v-.19*u,a+.2*u,b+.2*v)
  }
 }
 lanes.moveTo(-30,-68);lanes.bezierCurveTo(-29,-40,-36,-32,-25,-18)
 lanes.moveTo(-93,0);lanes.bezierCurveTo(-70,-18,-55,8,-25,-18)
 lanes.moveTo(-18,93);lanes.lineTo(-18,73);lanes.lineTo(road(70),70)

 function routesAndTown(g){
  g.strokeStyle='#70482f95';g.lineWidth=3.7;g.stroke(highways)
  g.strokeStyle='#ffe4a6';g.lineWidth=2.3;g.stroke(highways)
  g.setLineDash([2,3]);g.lineWidth=1.7;g.strokeStyle='#ffeac0';g.stroke(lanes);g.setLineDash([])
  g.fillStyle='#dac693';g.fillRect(15,28.64,23,4.72);g.fillRect(38,21,20,20)
  g.lineWidth=.4;g.strokeStyle='#655746'
  g.strokeRect(15,28.64,23,4.72);g.strokeRect(38,21,20,20)
  g.lineWidth=.16;g.beginPath()
  for(let i=0;i<46;i++){
   const x=15+i*.46
   g.moveTo(x,28.95);g.lineTo(x,33.05)
  }
  g.stroke()
  g.fillStyle='#346677';g.fillRect(39,22,18,18)
  g.strokeStyle='#f4e5b1';g.lineWidth=.32;g.strokeRect(40,23,16,16)
  landmark(g,9,48,33)
  for(const [x,z] of land.huts){
   if(z===6||z===23){landmark(g,7,x,z,.45);continue}
   g.save();g.translate(x,z);g.scale(.32,.32)
   for(const [path,color] of [[cottage,'#b07557'],[roof,'#864431']]){
    g.fillStyle=color;g.strokeStyle='#f5ddb2';g.lineWidth=1.4;g.fill(path);g.stroke(path)
   }
   g.restore()
  }
 }
 routesAndTown(ctx)
 for(let i=1;i<areas.length;i++){
  const [,a,b]=areas[i]
  landmark(ctx,i,a,b)
 }
 landmark(ctx,0,-59,-51)
 return {chart,detail:detailLayer(ground,areas,texture,routesAndTown)}
}

const cottage=new Path2D('M-6-2V6H6V-2ZM-2 6V1H2V6Z')
const roof=new Path2D('M-9 0L-1-7H4L9 0ZM-3 0L2-5')
// Miniature ink elevations. Coordinates share one 20 m cartouche.
// Each silhouette describes the landmark visible at the marked coordinate.
const facades=[
 ['#607780','M-8 5V-3L-5-6H5L8-3V5H4V-1Q0-6-4-1V5Z','M-10 6H10M-7-3H7M-6 1H-5M5 1H6'],
 ['#537496','M-8 6V-2L-4-6V-9L0-13L4-9V-6L8-2V6Z','M-10 6H10M-8-2L0-8L8-2M-2 6V2Q0 0 2 2V6M0-5A2 2 0 1 1-.01-5'],
 ['#a15435','M-9 6V-6L-7-9L-5-6V-1H5V-6L7-9L9-6V6ZM-5-1Q-6-6 0-9Q6-6 5-1Z','M-11 6H11M-5 1H5M-2 6V4Q0 1 2 4V6M0-9V-12M-9-5H-5M5-5H9'],
 ['#33715d','M-4 7L-1 0Q-10 0-9-5Q-8-9-5-8Q0-15 5-8Q10-8 9-4Q8 0 1 0L4 7Z','M-7 7H7M-5 3H5M0 6V-4M-4-5L0-1L4-5M-8-5Q-6-6-5-4'],
 ['#aa4431','M-6 6V3H-10L-5-1V-3H-8L-3-7H-6L0-12L6-7H3L8-3H5V-1L10 3H6V6Z','M-9 6H9M-6 3H6M-5-3H5M-3-7H3M0-12V-14M0-2V1'],
 ['#673543','M-9 6L-6-1L-4-7H4L6-1L9 6Z','M-10 6H10M-7 1H7M-5-3H5M-3-9Q-6-13-2-14M1-9Q-1-12 3-13M-2 6V4Q0 1 2 4V6'],
 ['#654497','M-3 7L-9-1L-8-6L-3-4L0-13L4-6L3-2L8-7L9-1L3 7Z','M-6 7H6M-3-4L0 7L3-2M-8-5L-2 4M8-6L2 5M0-12V-2'],
 ['#417061','M-5 6L-3-5L0-9L3-5L5 6ZM-1-4L-9-8L-7-11L0-5L4-13L7-11L1-4L9 0L7 3L0-3L-4 5L-7 3Z','M-7 6H7M-7-9L7 1M-5 3L5-11'],
 ['#9a525e','M-9 6Q-8-9 0-10Q8-9 9 6H5Q4-4 0-5Q-4-4-5 6Z','M-10 6H10M-7-3L-4-2M7-3L4-2M0-8V-1M0-1A2 2 0 1 1-.01-1'],
 ['#29675f','M-7 6V0L-10-3Q-4-2 0-8Q4-2 10-3L7 0V6ZM-5-5L-7-8Q-3-7 0-12Q3-7 7-8L5-5Z','M-10 6H10M-8 0H8M-4 0V6M4 0V6M-4-6H4M0 0V6'],
 ['#a35236','M-1 5V-6L5-10L10-6V5ZM-1 0A6 6 0 1 1-13 0A6 6 0 1 1-1 0','M-12 6H10M-7-6V6M-13 0H-1M-11-4L-3 4M-3-4L-11 4M1-4H9M4 5V0H7V5'],
 ['#3a537e','M-5 7L-2 3H2L5 7ZM0-12A8 8 0 1 1-.01-12','M-8 7H8M0-12V4M-8-4H8M-6 2Q-9-3 6-10Q9-5-6 2M-6-10Q9-3 6 2Q-9-5-6-10']
].map(([c,a,b])=>[c,new Path2D(a),new Path2D(b)])
function landmark(g,i,a,b,scale=.84){
 const [color,body,trim]=facades[i]
 g.save();g.translate(a,b);g.scale(scale,scale)
 g.lineCap=g.lineJoin='round'
 g.translate(.75,1);g.strokeStyle='#253a4470';g.lineWidth=3;g.stroke(body)
 g.translate(-.75,-1);g.strokeStyle='#fff2cd';g.lineWidth=2;g.stroke(body)
 g.fillStyle=color;g.fill(body)
 g.lineWidth=.85;g.strokeStyle='#fff1c1';g.stroke(trim)
 g.restore()
}
const ink=(c,d,t)=>[c,new Path2D(d),new Path2D(t)]
const peaks=ink('#515454','M-6 3L-2-3L1 1L3-2L6 3','M-3-1L-2-3L0 0M2 0L3-2L5 1')
const motifs=[
 ink('#3b784d','M-4 2Q-6 0-3-2Q-1-6 2-3Q6-2 4 2ZM0 2V4','M-3 0Q-2-2 0-2'),
 ink('#366672','M-3 3L0-5L3 3ZM0 3V5M2 2L4-2L6 2Z','M-2 0L0-5L2 0'),
 ink('#a35528','M-6 1Q0-3 6 0M-4 3Q1 0 4 2','M-5 0Q0-4 5-1'),
 ink('#15635d','M-5 2H5M0 2L-2-3M1 2L4-2M0 4H4','M-3 2H1M-2 0L-3-2'),
 ink('#9d381d','M0-5L1-1L4-3L3 0L5 1L0 3L-5 1L-3 0L-4-3L-1-1Z','M0 3V-2'),
 ink('#573345','M-5 3L-3-2L0-4L3-1L5 3ZM0 3L-1-2','M-4 1L-3-2L0-4'),
 ink('#534c93','M0-5L2-2L0 4L-2-2ZM-1 3L-4-2L-5 0L0 4L5-1L3-2L1 2','M0-4V1'),
 ink('#60803d','M-5 0Q-1-3 3-1Q5 1 3 1M-3 3Q0 1 5 3','M-4 0Q-1-2 2-1'),
 ink('#24788a','M0 3L0-3M0 2L-3 0V-2M0 1L3-1L4-4M-4 3H4','M1 1L3-1'),
 ink('#24654d','M-5 1Q0-3 5 0M-5 3Q0-1 5 2M-3-2Q0-4 3-3','M-3-1Q0-3 4-2'),
 ink('#976d2e','M-3 3V-3M0 3V-4M3 3V-2M-2 1L0 2L2 0M0-1L-1-2','M-3 0V-2M0-2V-4M3 1V-2'),
 ink('#416493','M-5 3L-2-2L1 1L3-3L5 2M1 3L3 0','M-3 0L-2-2L0 0M2 0L3-3L5 2')
]
function embellish(g,{a,b,r,mark},opacity){
 g.save();g.translate(a,b);g.scale(r,r)
 g.globalAlpha=opacity;g.strokeStyle=mark[0];g.lineWidth=1.1;g.stroke(mark[1])
 g.strokeStyle='#fff4bc';g.lineWidth=.7;g.stroke(mark[2]);g.restore()
}

// Split cells along their NE–SW diagonal and contour each triangle.
// Keep vectors in world units. Only magnified tiles need the finer survey.
function detailLayer(ground,areas,texture,routesAndTown){
 const cache=new Map(),span=48,N=span*2
 function tile(a,b){
  const key=a*128+b
  if(cache.has(key))return cache.get(key)
  const lines=[new Path2D(),new Path2D(),new Path2D()]
  const samples=new Float32Array((N+1)**2)
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)samples[j*(N+1)+i]=ground(a*span+i*.5,b*span+j*.5)
  function segment(x,y,h,hx,hy,s,level,path){
   // The odd vertex gives one endpoint on either incident edge.
   const l=h<level
   if(l!==(hx<level)&&l!==(hy<level)){
    path.moveTo(x+s*(level-h)/(hx-h),y);path.lineTo(x,y+s*(level-h)/(hy-h))
   }else if((hx<level)!==(hy<level)){
    const t=(level-hy)/(hx-hy)
    path.moveTo(x+s*t,y+s*(1-t))
    if(l!==(hx<level))path.lineTo(x+s*(level-h)/(hx-h),y)
    else path.lineTo(x,y+s*(level-h)/(hy-h))
   }
  }
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const k=j*(N+1)+i,x=a*span+i*.5,y=b*span+j*.5
   const nw=samples[k],ne=samples[k+1],sw=samples[k+N+1],se=samples[k+N+2]
   const lo=min(nw,ne,sw,se),hi=max(nw,ne,sw,se)
   if(hi<.13)continue
   for(let n=lo<.13?0:ceil(lo/2.5);n*2.5<=hi;n++){
    const level=n?n*2.5:.13,path=lines[n===0?0:n%2===0?1:2]
    segment(x,y,nw,ne,sw,.5,level,path)
    segment(x+.5,y+.5,se,sw,ne,-.5,level,path)
   }
  }
  if(cache.size>=320)cache.delete(cache.keys().next().value)
  cache.set(key,lines)
  return lines
 }
 return (g,cx,cz,w,h,s)=>{
  // Bound the number of uncached contour cells per frame on wide displays.
  const threshold=max(1.65,w/520,h/480)
  if(s<threshold)return
  const l=cx-w/(2*s),r=cx+w/(2*s),u=cz-h/(2*s),d=cz+h/(2*s)
  g.save();g.translate(w/2-cx*s,h/2-cz*s);g.scale(s,s)
  g.lineCap=g.lineJoin='round'
  g.globalAlpha=limit((s-threshold)/1.5)
  const styles=['#fff4ce','#53453e73','#57503e48']
  for(let a=floor(l/span);a<=floor(r/span);a++)for(let b=floor(u/span);b<=floor(d/span);b++){
   const paths=tile(a,b)
   for(let j=0;j<(s>4?3:2);j++){
    g.strokeStyle=styles[j];g.lineWidth=[1.65,1,.75][j]/s;g.stroke(paths[j])
   }
  }
  for(const item of texture)if(item.a>=l-7&&item.a<=r+7&&item.b>=u-7&&item.b<=d+7)embellish(g,item,.44*limit((s-threshold)/2.1))
  g.globalAlpha=limit((s-threshold)/1.5)
  routesAndTown(g)
  for(let n=0;n<areas.length;n++){
   const x=n?areas[n][1]:-59,z=n?areas[n][2]:-51
   if(x>=l-15&&x<=r+15&&z>=u-15&&z<=d+15)landmark(g,n,x,z)
  }
  g.restore()
 }
}
