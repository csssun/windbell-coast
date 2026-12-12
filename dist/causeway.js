import * as T from 'three'

// Tread elevations are shared by the visible stonework, the walker and camera.
export function deck(x,z){
 if(x>=38&&x<=58&&z>=21&&z<=41){
  if(x>42.14&&x<43.3&&Math.abs(z-31)<2.09)return x>42.65?2.351:2.226
  return 2
 }
 if(x>=15&&x<38&&Math.abs(z-31)<2.36)return 2+Math.max(0,46-Math.floor((x-15)/.46))*.225-(x<15.46?.145:0)
 return -Infinity
}
export function causeway(scene,cpu,ground,obstacles){
 const {abs,sin,cos,PI}=Math
 const root=new T.Group();root.name='Harbor | Cloud Stair';scene.add(root)
 const V=(...xyz)=>new T.Vector3(...xyz)
 const boxes=[],stones=[],posts=[],lights=[],sprays=[]
 const add=(items,x,y,z,w,h,d,c,rot=0,tilt=0)=>{
   let q=new T.Quaternion().setFromEuler(new T.Euler(0,rot,tilt))
   items.push([new T.Matrix4().compose(V(x,y,z),q,V(w,h,d)),new T.Color(c)])
 }
 const block=(x,z,w,d,h,round=false)=>obstacles.push([x,z,w,d,h-ground(x,z),0,round])
 block(48,31,5,5,17.6)
 for(let x of [40.5,44.25,48,51.75,55.5])for(let z of [22.4,24.4])block(x,z,.195,.195,5,true)
 for(let [x,z,w,d] of [[58,31,.11,10],[48,21,10,.11],[48,41,10,.11],[38,24.5,.11,3.5],[38,37.5,.11,3.5]])block(x,z,w,d,3.12)
 block(54,38,1.25,1.25,18,true)
 for(let z of [25.7,37.7])block(z===25.7?21.7:21.9,z,.45,.45,ground(21.8,z)+5.1,true)
 let seed=817;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const stone=()=>new T.Color(0xbfc2b1).lerp(new T.Color(0x899899),rnd()*.89)
 const wood=0x773529,gilt=0xdba648,ink=0x253944
 add(boxes,48,-3.25,31,19.84,9.95,19.84,0x546c71)
 for(let j=0;j<20;j++)for(let k=0;k<20;k++){
   add(boxes,38.5+j,1.84,21.5+k,.994,.32,.994,stone())
   if(j<6)for(let s of [-1,1]){
     const y=1.54-j*.36
     add(boxes,48+s*9.94,y,21.5+k,.27,.349,.985,stone())
     add(boxes,38.5+k,y,31+s*9.94,.985,.349,.27,stone())
   }
 }
 const post=(x,y,z,large)=>{
   add(boxes,x,y+.11,z,.38,.22,.38,stone())
   add(boxes,x,y+.62,z,.19,1.05,.19,wood)
   for(let h of [.32,1.01])add(boxes,x,y+h,z,.23,.062,.23,gilt)
   add(boxes,x,y+1.16,z,.315,.12,.315,ink)
   if(large){
     add(lights,x,y+1.51,z,.34,.6,.34,0xffb246)
     for(let a of [-.154,.154])for(let b of [-.154,.154])add(boxes,x+a,y+1.51,z+b,.032,.59,.032,wood)
     add(boxes,x,y+1.84,z,.55,.09,.55,ink)
     add(stones,x,y+1.92,z,.25,.15,.25,ink)
   }
   add(stones,x,y+(large?2.08:1.31),z,.105,.13,.105,gilt)
 }
 for(let i=0;i<50;i++){
   const x=15+(i+.5)*.46,y=deck(x,31)
   const split=2.36+(i%3-1)*.41
   add(boxes,x,y-.22,28.64+split/2,.458,.44,split-.01,stone())
   add(boxes,x,y-.22,31+split/2,.458,.44,4.71-split,stone())
   add(boxes,x+.21,y-.036,31,.065,.069,4.73,0xd6ccb0)
   for(let s of [-1,1]){
    let z=31+2.175*s
    add(boxes,x,y-.23,z,.461,.66,.34,stone())
    if(i%5===0){
     post(x,y,z,i%10===0)
     if(i>5){
      add(posts,x,y/2-1,z,.43,y+1.68,.43,wood)
      add(posts,x,.08,z,.65,.83,.65,0x697575)
      add(boxes,x,y-.66,31,.39,.46,4.82,wood)
      add(boxes,x,y-1.04,z,.41,.11,.41,gilt)
     }
    }
    if(i<49){
     const next=deck(x+.46,31),a=Math.atan2(next-y,.46)
     for(let h of [.43,.91])add(boxes,x+.23,(y+next)/2+h,z,.54,.108,.122,wood,0,a)
     if(i%5!==0)add(boxes,x,y+.65,z,.065,.48,.065,i%2?gilt:wood)
    }
   }
 }
 for(let s of [-1,1])block(26.5,31+s*2.18,11.47,.13,14.5)
 // Tidal shoals. The contours stop short of the walkable slabs.
 for(let j=0;j<28;j++){
   const a=PI*2*j/28,dx=cos(a),dz=sin(a)
   const x=48+10.52*dx/Math.max(abs(dx),abs(dz)),z=31+10.52*dz/Math.max(abs(dx),abs(dz))
   if(x<40&&abs(z-31)<4)continue
   const r=.68+rnd()*1.06
   for(let k=0;k<9;k++)add(stones,x+2*rnd()-1,k===0?-.19:-.63,z+2*rnd()-1,r*(.29+rnd()),.31+rnd()*r,r*.85,stone().multiplyScalar(.43+rnd()*.36),a,rnd()-.5)
   for(let k=0;k<(cpu?3:22);k++)add(sprays,x+rnd()*1.4-.7,.36,z+rnd()*1.4-.7,.095,.81+rnd(),.118,k%3?0x85bc62:0x498879,k,rnd()-.5)
 }
 for(let j=0;j<175;j++){
   let x=23+rnd()*13,z=31+(4+rnd()*17)*(j%2?1:-1),y=ground(x,z)
   if(y>.52)continue
   const w=.25+rnd()*1.37
   add(stones,x,Math.min(y+.3,-.42),z,w,.9*w,.75*w,stone().multiplyScalar(.61),j,rnd()-.5)
 }
 // Columnar limestone and low pine terraces behind the bay.
 const faces=[],xyz=[],tints=[],trunks=[],needles=[]
 // Wind-cut shelves. Each ring follows a common fracture pattern up the wall.
 function reef(x,z,w,top,a,phase){
   const n=cpu?9:19, base=xyz.length/3, slant=.23*sin(phase), dz=.19*cos(phase)
   const grey=stone().multiplyScalar(.72+rnd()*.34)
   const moss=new T.Color(0x4e895d).lerp(new T.Color(0xacc955),.45+.42*sin(a+phase))
   const levels=[[0,1.32],[.3,1.16],[.57,.92],[.69,.95],[.87,.77],[.94,.67],[.974,.52],[1,.28],[1,0]]
   for(let j=0;j<levels.length;j++)for(let k=0;k<n;k++){
     const [t,r]=levels[j],u=k*2*PI/n
     const ridge=.21*cos(3*u+phase)+.102*sin(5*u+phase+t)+.098*sin(8*u+phase)
     const rr=w*r*(1+ridge+.06*sin(16*t+u+phase)), erode=(.056*sin(2*u+phase)+.057*cos(u+a)+.067*ridge)*r
     const y=(top+2.7)*(t+erode)-2.7
     xyz.push(x+rr*cos(u+a)+w*slant*(1-t),y,z+rr*.82*sin(u+a)+w*dz*(1-t))
     const grass=Math.min(1,Math.max(0,(t-.86+.048*sin(5*u+phase)+.035*cos(u+phase))*9))
     const pigment=grey.clone().lerp(moss,grass).multiplyScalar((.56+.54*t+.29*ridge)*(.95+.12*cos(phase+j*2.7+u)))
     tints.push(pigment.r,pigment.g,pigment.b)
     if(j){
       const v=base+j*n+k,b=base+j*n+(k+1)%n
       faces.push(v-n,v,b-n)
       if(j<levels.length-1)faces.push(b-n,v,b)
     }
   }
 }
 for(const [x,z,size,h] of [[71,61,6.7,4],[84,19,9,11],[98,3,12,18],[67,-9,6,3.5],[77,79,12,14],[102,58,12,21],[126,23,10,28],[63,23,3,1.2]]){
  const hue=[0x507e60,0x6d9f52,0x419070,0x399a8b]
  for(let j=0;j<(cpu?12:28);j++){
   const a=j*2.3999,r=size*Math.sqrt(j/(cpu?12:28)),w=size*(.24+.22*rnd())
   const xx=x+r*sin(a),zz=z+r*cos(a)
   const top=.22+h*(1-r/size*.93)*(.55+.65*rnd())
   reef(xx,zz,w,top,a,xx*.72+zz*.46)
   if(j%4===1)reef(xx+w*.71,zz-w*.5,w*.43,top*(.41+.49*rnd()),a+1,zz)
   if(j%3===2){
     for(let k=0;k<7;k++){
       const r=.25+.36*rnd()
       add(needles,xx+w*.31*sin(k),top-.05,zz+w*.27*cos(k),r,r*.76,r*.73,k%2?0x86b342:0x448b59,k)
     }
   }
   if(j%3!==0||size<=3)continue
   const height=1.15+2.72*rnd(),tone=hue[j%4]
   add(trunks,xx,top+.5*height,zz,.18,height,.19,0x4d3933,a,.09)
   for(let k=0;k<(cpu?4:13);k++){
    const b=2.4*k,w=height*(.29+.12*rnd()),v=height*.34*rnd()
    add(needles,xx+v*sin(b),top+height-v*.75,zz+v*cos(b),w,w*(.39+.22*rnd()),w,new T.Color(tone).multiplyScalar(.74+.6*rnd()),b)
   }
  }
 }
 const crags=new T.BufferGeometry()
 crags.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 crags.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 crags.setIndex(faces)
 const cut=crags.toNonIndexed()
 cut.computeVertexNormals()
 const stacks=new T.Mesh(cut,new T.MeshLambertMaterial({vertexColors:true}))
 stacks.castShadow=stacks.receiveShadow=true
 root.add(stacks)
 for(let [items,g,on] of [[trunks,new T.CylinderGeometry(.4,.65,1,6)],[needles,new T.DodecahedronGeometry(1,0)],[boxes,new T.BoxGeometry()],[stones,new T.DodecahedronGeometry(1,cpu?0:1)],[lights,new T.BoxGeometry(),true],[posts,new T.CylinderGeometry(.5,.56,1,12)],[sprays,new T.ConeGeometry(.5,1,5)]]){
   const m=new T.InstancedMesh(g,on?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.84}),items.length)
   items.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)})
   m.castShadow=m.receiveShadow=!on;root.add(m)
 }
}
