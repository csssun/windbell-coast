import * as T from 'three'
export function market(scene,ground,obstacles,cpu){
 const {PI,sin,cos}=Math, V=(x,y,z)=>new T.Vector3(x,y,z), up=V(0,1,0)
 let seed=7882
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const verts=[],colors=[],weights=[],color=new T.Color()
 function tri(a,b,c,col,d=1){
  color.setHex(col).multiplyScalar(d)
  for(let p of [a,b,c]){verts.push(p.x,p.y,p.z);colors.push(color.r,color.g,color.b);weights.push(p.w||0)}
 }
 function quad(a,b,c,d,col,l=1){tri(a,b,c,col,l);tri(c,d,a,col,l)}
 function tube(a,b,r,s,n,col,cap=false){
  let v=b.clone().sub(a).normalize(),u=v.clone().cross(Math.abs(v.y)>.94?V(0,0,1):up).normalize(),w=v.clone().cross(u)
  let last,end
  for(let j=0;j<=n;j++){
   const angle=j*2*PI/n,q=u.clone().multiplyScalar(cos(angle)).addScaledVector(w,sin(angle))
   const p=a.clone().addScaledVector(q,r),t=b.clone().addScaledVector(q,s)
   if(j){quad(last,p,t,end,col,.86+.2*rand());if(cap)tri(end,t,b,col)}
   last=p;end=t
  }
 }
 let cloth
 const time={value:0}
 function flush(name,flags){
  const g=new T.BufferGeometry(),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  if(flags&&!cpu){
   g.setAttribute('breeze',new T.Float32BufferAttribute(weights,1))
   mat.onBeforeCompile=s=>{
    s.uniforms.seaHour=time
    s.vertexShader='uniform float seaHour; attribute float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z+=breeze*(.07*sin(seaHour*3.3+position.x*2.2)+.04*sin(seaHour*4.5-position.y*8.+position.x));')
   }
  }
  const m=new T.Mesh(g,mat);m.name=name;m.castShadow=m.receiveShadow=true;m.userData.cpuShadow=true
  scene.add(m)
  verts.length=colors.length=weights.length=0
  return m
 }
 const houses=scene.children.filter(o=>o.name==='House'),point=(h,x,y,z)=>h.localToWorld(V(x,y,z))
 const festive=[0xc94430,0xffd680,0x159aa1,0xfff0ca,0x3481ad]
 function hang(left,right,offset){
  const D=left.distanceTo(right),count=Math.floor(D/.86)
  const at=u=>left.clone().lerp(right,u).add(V(0,-.095*D*4*u*(1-u),0))
  for(let i=0;i<count;i++){
   let start=at(i/count),end=at((i+1)/count),h=.67+.22*rand(),c=festive[(i+offset)%5]
   tube(start,end,.024,.024,5,0x633b28)
   function flag(u,k){
    let a=start.clone().lerp(end,.5+(u-.5)*.84*(1-k))
    a.y-=h*k;a.x+=k*.12;a.z+=k*(.12*sin(i)+.09)+.088*sin(PI*k)+sin(PI*u)*.09*(1-k)
    a.w=k
    return a
   }
   // Tailored hem, contrasting stripe and folded point.
   for(let j=0;j<4;j++){
    let u=j*.25,v=u+.25,tone=.8+.2*sin(PI*v)
    quad(flag(u,0),flag(u,.14),flag(v,.14),flag(v,0),0xffd899,tone)
    quad(flag(u,.14),flag(u,.6),flag(v,.6),flag(v,.14),c,tone)
    quad(flag(u,.6),flag(u,.67),flag(v,.67),flag(v,.6),0xffe5ab,tone)
    tri(flag(u,.67),flag(.5,1),flag(v,.67),c,tone)
   }
  }
 }
 for(let side of [1,-1])hang(point(houses[0],3.55,5.68,side*3.03),point(houses[2],-3.55,5.68,side*3.03),side+2)
 hang(point(houses[4],-3.42,5.67,3.11),point(houses[6],3.42,5.67,3.11),0)
 cloth=flush('Harbor pennants',true)
 let potIndex=0
 function decorate(x,z,size,cask=false){
  const y=ground(x,z),s=size
  if(obstacles.some(([a,b,r,d,,yaw])=>Math.abs((x-a)*cos(yaw)-(z-b)*sin(yaw))<r+.4*s&&Math.abs((x-a)*sin(yaw)+(z-b)*cos(yaw))<d+.4*s))return
  const at=(dy)=>V(x,y+dy*s,z)
  const lathe=(a,b,r,t,c,cap=false)=>tube(at(a),at(b),r*s,t*s,cpu?9:14,c,cap)
  if(cask){
   lathe(-.13,.41,.32,.39,0x885234)
   lathe(.41,.94,.39,.33,0x9c6343,true)
   for(let t of [.12,.42,.81])lathe(t,t+.056,t===.42?.405:.374,t===.42?.405:.374,0x514c4a)
   obstacles.push([x,z,.38*s,.38*s,.94*s,0,true])
   return
  }
  const c=[0xc95f39,0x288a9e,0xb96841][potIndex%3],petals=[0xff6680,0xffc24f,0xfff4cf,0xde8dff][potIndex++%4]
  lathe(-.16,.5,.205,.375,c)
  lathe(.49,.59,.407,.4,0xffbd70,true)
  lathe(.59,.604,.341,.34,0x573536,true)
  obstacles.push([x,z,.36*s,.36*s,.72*s,0,true])
  for(let i=0;i<16;i++){
   const a=i*2.4,h=rand()*.34+.14,u=V(cos(a)*s,0,sin(a)*s),v=V(-sin(a)*s,0,cos(a)*s)
   let base=at(.5).addScaledVector(u,.1),mid=at(.68+h*.44).addScaledVector(u,.3)
   let tip=at(.55+h).addScaledVector(u,.37+.17*rand())
   for(let j of [-1,1]){
    let leaf=mid.clone().addScaledVector(v,j*.089);leaf.y-=.035*s
    tri(base,leaf,mid,0x387a44);tri(mid,leaf,tip,0x78ac33)
   }
   if(i%2)continue
   let crown=at(1+.25*rand()).addScaledVector(u,.14+.21*rand())
   tube(base,crown,.016*s,.012*s,3,0x4c963c)
   for(let k=0;k<6;k++){
    let angle=k*PI/3
    const p=crown.clone().add(V(cos(angle)*.103*s,.04*s,sin(angle)*.103*s))
    const q=V(-sin(angle)*.049*s,.035*s,cos(angle)*.049*s)
    tri(crown,p.clone().add(q),p.clone().sub(q),petals)
   }
   tube(crown,crown.clone().addScaledVector(up,.058*s),.045*s,.03*s,5,0xffbe37,true)
  }
 }
 for(const [i,side,scale,barrel] of [[0,1,1],[0,-1,.83,true],[1,1,.9],[2,-1,1],[2,1,.8],[3,1,.95,true],[4,-1,1],[4,1,1.15],[5,1,1.13],[5,-1,.9,true],[6,1,.97],[6,-1,1,true]]){
  const p=point(houses[i],side*1.6,0,3.83)
  decorate(p.x,p.z,scale,barrel)
 }
 // Shallow irregular, embedded limestone pavers around the crossroads.
 for(let row=0;row<31;row++){
  let z=-6-row*.645
  for(let j=-2;j<=2;j++){
   if(rand()<.28&&Math.abs(z+18)>3)continue
   let x=-6+j*.824+((row%2)-.5)*.41,y=ground(x,z)+.026+rand()*.021
   let col=[0xcdbca4,0xdac8ac,0xe4d1b1,0xcabca8][Math.floor(4*rand())]
   const a=rand()*.056
   let rim=[[-.28,-.308],[.33,-.292],[.394,-.2],[.394,.243],[.245,.301],[-.324,.301],[-.39,.19],[-.39,-.245]].map(([u,v])=>V(x+u+v*a,y-.027*v,z+v-u*a))
   for(let k=0;k<8;k++){
    let p=rim[k],q=rim[(k+1)%8]
    tri(p,V(x,y,z),q,col,.94+.05*rand())
    quad(p,q,q.clone().addScaledVector(up,-.125),p.clone().addScaledVector(up,-.125),col,.68)
   }
  }
 }
 flush('Quayside garden',false)
 return t=>{time.value=t}
}
