import * as T from 'three'

// A small fleet of gaff cutters riding at anchor. Local +Z is the bow.
export function boats(scene,ground,cpu){
 const V=(...args)=>new T.Vector3(...args),C=x=>new T.Color(x)
 const {sin,cos,PI}=Math
 const gold=0xf7bf5e,oak=0x854523,rail=0x532e26,tar=0x32202a,ivory=0xfff3cb
 function cutter(paint){
  const positions=[],colors=[]
  function tri(a,b,c,color){
   for(let v of [a,b,c]){
    positions.push(v.x,v.y,v.z)
    colors.push(color.r,color.g,color.b)
   }
  }
  function panel(a,b,c,d,color){
   tri(a,b,c,color);tri(a,c,d,color)
  }
  function spar(a,b,r,col,n=5){
   const axis=b.clone().sub(a).normalize(),u=axis.clone().cross(Math.abs(axis.x)>.89?V(0,1,0):V(1,0,0)).normalize(),v=axis.clone().cross(u)
   const offset=i=>u.clone().multiplyScalar(r*cos(2*PI*i/n)).addScaledVector(v,r*sin(2*PI*i/n))
   for(let i=0;i<n;i++){
    let o=offset(i),p=offset(i+1)
    panel(o.clone().add(a),p.clone().add(a),p.add(b),o.add(b),C(col))
   }
  }
  function box(x,y,z,w,h,d,color){
   let p=(a,b,c)=>V(x+a*w/2,y+b*h/2,z+c*d/2),c=C(color)
   for(let s of [-1,1]){
    panel(p(s,-1,-1),p(s,1,-1),p(s,1,1),p(s,-1,1),c)
    panel(p(-1,s,-1),p(-1,s,1),p(1,s,1),p(1,s,-1),c)
    panel(p(1,-1,s),p(1,1,s),p(-1,1,s),p(-1,-1,s),c)
   }
  }
  const planks=[[-.83,.14,tar],[-.2,.78,0x703523],[.12,.89,0x9f562c],[.25,.93,gold],[.34,.96,paint],[.72,1,gold],[.79,1,0x8f4b26],[.97,.985,rail],[1.05,.995,gold],[1.12,1]]
  function point(t,s,k){
   const [y,w]=planks[k],rise=(.44*(2*t-1)**2+.09*t)*Math.max(0,y)
   return V(s*w*(1.57*sin(PI*(.16+.835*t))**.71+.015),y+rise,(t-.5)*(8+.78*y))
  }
  const count=16
  for(let i=0;i<count;i++){
   let t=i/count,q=(i+1)/count
   for(let side of [-1,1]){
    for(let k=0;k<9;k++)panel(point(t,side,k),point(t,side,k+1),point(q,side,k+1),point(q,side,k),C(planks[k][2]).multiplyScalar(.94+.065*sin(i*4+k)))
    if(i%2===1&&i<14){
     let p=point(t,side,4);p.y+=.19;p.x+=side*.035
     spar(p,p.clone().add(V(.05*side,0,0)),.104,gold,7)
     let r=p.clone().add(V(.051*side,0,0))
     for(let h=0;h<7;h++)tri(r,r.clone().add(V(0,.082*sin(h*.898),.082*cos(h*.898))),r.clone().add(V(0,.082*sin((h+1)*.898),.082*cos((h+1)*.898))),C(tar))
    }
    let p=point(t,side,9),b=point(q,side,9)
    spar(p,p.clone().add(V(0,.26,0)),.035,oak,4)
    spar(p.add(V(0,.26,0)),b.add(V(0,.26,0)),.041,rail,4)
   }
   panel(point(t,-1,9),point(q,-1,9),point(q,1,9),point(t,1,9),C(i%2?0xbf7a40:0xd39058))
  }
  for(let t of [0,1])for(let k=0;k<9;k++)panel(point(t,-1,k),point(t,1,k),point(t,1,k+1),point(t,-1,k+1),C(planks[k][2]))
  box(0,1.78,-2.45,1.94,.82,2.04,oak)
  box(0,2.24,-2.45,2.11,.11,2.26,gold)
  box(0,2.34,-2.45,2.21,.13,2.32,paint)
  for(let s of [-1,1])for(let z of [-3.03,-2.44,-1.85]){
   box(s*.977,1.84,z,.038,.45,.49,rail)
   box(s*1.01,1.84,z,.031,.31,.37,0xffdd91)
  }
  const top=V(0,10.6,.51),foot=V(0,1.04,.51),bow=V(0,2.2,5.89)
  spar(foot,top,.109,oak,9)
  spar(V(0,1.32,2.71),bow,.081,oak,7)
  for(let s of [-1,1]){
   for(let z of [-1.1,.23,1.26])spar(V(s*1.42,1.25,z),V(0,8.95,.51),.017,tar,3)
   spar(V(s*.55,1.6,-4),V(0,9.83,.51),.017,tar,3)
   spar(bow,V(s*1.1,1.27,2.55),.026,tar,3)
  }
  spar(top,bow,.021,tar,4)
  const main=(u,v)=>V(-1.51*sin(PI*u)*(.06+sin(PI*v)**.63)-.78*u,2.92+u*(.28+1.25*v)+v*5.18,.43-u*(4.88-1.64*v))
  const jib=(u,v)=>V(-.92*sin(PI*u)*(1-v),2.46+v*6.95-.22*u*(1-v),.74+(4.72*u+.22)*(1-v))
  for(let sail of [main,jib]){
   for(let i=0;i<12;i++)for(let j=0;j<12;j++){
    const u=i/12,v=j/12,du=1/12
    let shade=ivory
    if(!j||j===11)shade=paint
    if(j===1||j===10)shade=gold
    const mid=Math.abs(i-5.5)+Math.abs(j-5.5)
    if(sail===main&&mid<3.5)shade=mid<1.5?gold:paint
    if(sail===main&&(i===5||i===6)&&mid===4)shade=paint
    panel(sail(u,v),sail(u,v+du),sail(u+du,v+du),sail(u+du,v),C(shade).multiplyScalar((.92+.11*sin(PI*u))*(i%2?1:.93)))
   }
  }
  for(let v of [0,1])spar(main(0,v),main(1.04,v),.071,oak,6)
  spar(main(1,1),top,.019,tar,4)
  spar(main(1,0),V(0,1.8,-4.3),.021,tar,4)
  const flag=(u,v)=>V(.24*sin(u*7),10.58+v*(1-u)*.71-.19*u,.5-2.41*u)
  for(let j=0;j<9;j++){
    panel(flag(j/9,0),flag(j/9,1),flag((j+1)/9,1),flag((j+1)/9,0),C(j===2?gold:paint))
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  mesh.name='Coastal cutter'
  return mesh
 }
 let anchors=[[31,-16,.92,.26,0x117b89],[40,37,.79,-.54,0xb34239],[53,3,.53,.2,0x1f5486],[65,61,.87,-.82,0xc25836]]
 const boats=anchors.map(([x,z,size,yaw,paint])=>{
   while(ground(x,z)>-1.1&&x<62)x++
   let ship=cutter(paint);ship.scale.setScalar(size);ship.position.set(x,0,z);scene.add(ship)
   return {ship,x,z,yaw}
 })
 return t=>boats.forEach(({ship,x,z,yaw},i)=>{
   let f=t+i*17
   ship.position.set(x+.34*sin(.27*f),.061*sin(f*1.42)+.035*sin(f*1.88),z+.48*cos(.28*f))
   ship.rotation.set(.018*sin(f*1.4),yaw+.068*sin(f*.33),.036*cos(f*1.62),'YXZ')
 })
}
