// Metres in the world match source pixels. Sea contours use distance to the
// shoreline, since underwater terrain may be clipped at the edge of a tile.
const {min,max,sin,cos,floor,sqrt}=Math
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
   const contour=floor(h/5)!==floor(min(hx,hz)/5)?-16:0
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
 ctx.beginPath()
 for(const {points} of routes){
  ctx.moveTo(...points[0])
  for(let j=1;j<points.length;j++)ctx.lineTo(...points[j])
 }
 ctx.moveTo(road(-34),-34)
 for(let z=-33;z<=70;z++)ctx.lineTo(road(z),z)
 ctx.moveTo(-27,-18);ctx.lineTo(1,-18)
 ctx.strokeStyle='#70482fa1';ctx.lineWidth=4;ctx.stroke()
 ctx.strokeStyle='#ffe4a6';ctx.lineWidth=2.3;ctx.stroke()
 // Light dotted approaches lead to settlements. Only the surveyed
 // through-roads get a solid line.
 ctx.beginPath()
 for(const {points,from,to} of routes){
  for(const [n,[x,z]] of [[from,points[0]],[to,points.at(-1)]]){
   if(n<0)continue
   const [,a,b]=areas[n+1],u=x-a,v=z-b
   ctx.moveTo(x,z)
   ctx.bezierCurveTo(a+.7*u-.17*v,b+.7*v+.17*u,a+.43*u+.19*v,b+.43*v-.19*u,a+.2*u,b+.2*v)
  }
 }
 ctx.moveTo(-30,-68);ctx.bezierCurveTo(-29,-40,-36,-32,-25,-18)
 ctx.moveTo(-93,0);ctx.bezierCurveTo(-70,-18,-55,8,-25,-18)
 ctx.moveTo(-18,93);ctx.lineTo(-18,73);ctx.lineTo(road(70),70)
 ctx.setLineDash([2,3]);ctx.lineWidth=2.1;ctx.strokeStyle='#ffeac0';ctx.stroke();ctx.setLineDash([])
 for(let i=1;i<areas.length;i++){
  const [,a,b]=areas[i],roofs=['#31587b','#9f4526','#29775c','#9a3c27','#693b3b','#463c84','#697439','#247886','#33593f','#af582a','#3e647e']
  ctx.save();ctx.translate(a,b);ctx.rotate(sin(i*1.83)*.4)
  const sides=[6,8,5,4,8,6,4,8,4,6,8][i-1]
  ctx.fillStyle=roofs[i-1];ctx.strokeStyle='#fff2cf';ctx.lineWidth=1.35
  ctx.beginPath()
  for(let j=0;j<sides;j++){
   const t=(j+.5)*2*Math.PI/sides
   ctx.lineTo(cos(t)*8,sin(t)*8)
  }
  ctx.closePath();ctx.fill();ctx.stroke()
  ctx.fillStyle='#ffeacf';ctx.fillRect(-2,-2,4,4)
  if(i!==8)for(let j=0;j<3+i%4;j++){
   const t=1.3+j*2.4,r=13+noise()*7
   const x=cos(t)*r,z=sin(t)*r
   ctx.fillStyle='#f4e0b4';ctx.fillRect(x-2.8,z-2.3,5.6,4.6)
   ctx.fillStyle=roofs[i-1];ctx.fillRect(x-2,z-1.6,4,3.2)
  }
  ctx.restore()
 }
 ctx.fillStyle='#dac693';ctx.fillRect(15,28.64,23,4.72);ctx.fillRect(38,21,20,20)
 ctx.fillStyle='#346677';ctx.fillRect(42,25,12,12)
 ctx.fillStyle='#a34432';ctx.fillRect(44,27,8,8)
 for(const [x,z] of land.huts){
  ctx.fillStyle='#f5ddb2';ctx.fillRect(x-2.8,z-2.8,5.6,5.6)
  ctx.fillStyle='#b07557';ctx.fillRect(x-2.1,z-2.1,4.2,4.2)
 }
 return chart
}
