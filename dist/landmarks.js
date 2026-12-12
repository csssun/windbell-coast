import * as T from 'three'

// Three roadside relics. Parts with common material and motion share buffers.
export function landmarks(scene,ground,cpu){
 const {PI,sin,cos}=Math,tau=PI*2,V=(...p)=>new T.Vector3(...p),up=V(0,1,0)
 const gold=0xf2bf58,amber=0xae6628,shine=0xffdf96,patina=0x276060,bronze=0x663e31,black=0x21303e,slate=0x59677e,stone=0xab9d89,blue=0x4acfff,ice=0xa9ffff,navy=0x16477d,wood=0x702e21,red=0xc74327,jade=0x32bd9b
 const tick=[],cache=new Map(),solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.14,side:T.DoubleSide}),lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 let pos=[],col=[],nor=[],root
 function begin(x,z,name){
   root=new T.Group();root.position.set(x,ground(x,z),z);root.name=name;scene.add(root)
 }
 function batch(glow=false,x=0,y=0,z=0){
   const g=new T.BufferGeometry()
   for(let [name,data] of [['position',pos],['color',col],['normal',nor]])g.setAttribute(name,new T.Float32BufferAttribute(data,3))
   const m=new T.Mesh(g,glow?lit:solid)
   m.position.set(x,y,z);m.castShadow=m.receiveShadow=m.userData.cpuShadow=!glow
   m.userData.cpuDistance=70;root.add(m);pos=[];col=[];nor=[]
   return m
 }
 function add(Kind,args,p,scale,c,rot){
   const key=Kind.name+':'+args.join(',')
   if(!cache.has(key))cache.set(key,new Kind(...args))
   const g=cache.get(key),color=new T.Color(c)
   const q=rot?.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...(rot||[])))
   const m=new T.Matrix4().compose(p,q,scale),nm=new T.Matrix3().getNormalMatrix(m),v=V()
   for(let i=0;i<(g.index?.count||g.attributes.position.count);i++){
    let k=g.index?g.index.array[i]:i
    v.fromBufferAttribute(g.attributes.position,k).applyMatrix4(m);pos.push(v.x,v.y,v.z)
    v.fromBufferAttribute(g.attributes.normal,k).applyNormalMatrix(nm);nor.push(v.x,v.y,v.z)
    col.push(color.r,color.g,color.b)
   }
 }
 const box=(p,w,h,d,c,r)=>add(T.BoxGeometry,[1,1,1],p,V(w,h,d),c,r)
 const disc=(p,a,b,h,c,n=12,r)=>add(T.CylinderGeometry,[a,b,h,n],p,V(1,1,1),c,r)
 const gem=(p,w,h,c,r)=>add(T.OctahedronGeometry,[1],p,V(w,h,w),c,r)
 const ring=(p,r,t,c,rot=[PI/2,0,0],arc=tau,n=32)=>add(T.TorusGeometry,[r,t,6,n,arc],p,V(1,1,1),c,rot)
 const rod=(a,b,w,c,n=6)=>disc(a.clone().lerp(b,.5),w,w,a.distanceTo(b),c,n,new T.Quaternion().setFromUnitVectors(up,b.clone().sub(a).normalize()))
 function layers(rows,n=12){for(let [y,h,w,c,r=w] of rows)disc(V(0,y,0),r,w,h,c,n)}
 function glints(y,c,r){
   const m=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:c}),16)
   const o=new T.Object3D();root.add(m);m.frustumCulled=false
   tick.push(t=>{
    for(let i=0;i<16;i++){
     const a=t*.48+i*2.4,h=(t*.37+i*.618)%1,d=.45+.54*(.5+.5*sin(i)),s=.029*sin(PI*h)**2
     o.position.set(r*d*cos(a),y+.18*sin(t*2+i)+1.52*(h-.5),r*d*sin(a));o.scale.set(s,s*2.33,s);o.updateMatrix();m.setMatrixAt(i,o.matrix)
    }
    m.instanceMatrix.needsUpdate=true
   })
 }
 begin(-56,-51,'眠星回声')
 // A blue seal suspended in a fractured outer archivolt.
 for(let k=0;k<14;k++){
   const a=(k+.5)*PI/14
   if(k===3||k===9||k===10)continue
   const p=V(-2+2.73*cos(a),3.07+2.73*sin(a),-1.195)
   box(p,.58,.41,.36,k%3===0?stone:slate,[0,0,a-PI/2])
   box(p.clone().add(V(0,0,.19)),.37,.23,.048,black,[0,0,a-PI/2])
   box(p.clone().add(V(0,0,.22)),.129,.129,.032,gold,[0,0,a-.785])
 }
 for(let i=-3;i<=3;i++)for(let j=-1;j<=3;j++){
   if(i*i+j*j>11)continue
   box(V(-2+i*.794,-.066,-.81+j*.794),.778,.18,.778,[0x978880,0xa49f93,0xb4aa9d][(i*7+31+j)%3])
 }
 for(let a of [.64,1.41,1.59])ring(V(-2,.017,-.81),a,.019,amber,[PI/2,0,0],tau,48)
 for(let i=0;i<24;i++){
   let a=i*tau/24
   box(V(-2+1.5*sin(a),.027,-.81+1.5*cos(a)),.059,.016,.118,black,[0,a,0])
 }
 layers([[.012,.19,.49,slate,.43],[.129,.065,.427,gold],[.19,.09,.423,black,.33],[.4,.37,.325,navy,.26],[.62,.074,.28,amber,.35],[.72,.16,.335,slate,.418],[.827,.06,.42,gold],[.874,.044,.38,navy]],8)
 for(let i=0;i<8;i++){
   const a=i*PI/4,p=(r,y)=>V(r*sin(a),y,r*cos(a))
   rod(p(.355,.17),p(.297,.59),.032,gold)
   gem(p(.376,.997),.064,.187,amber)
   gem(p(.37,1.056),.042,.176,gold)
 }
 batch()
 for(let i of [0,1]){
   ring(V(-2,3.07,-.974),2.71+i*.115,.024,blue,[0,0,.21+i*.6],1.22,40)
   ring(V(-2,3.07,-.974),2.71+i*.115,.024,blue,[0,0,1.73+i*.17],.93,36)
 }
 for(let r of [.26,.32])ring(V(0,.896,0),r,.016,ice)
 for(let i=0;i<8;i++)gem(V(.313*sin(i*PI/4),.417,.313*cos(i*PI/4)),.047,.153,blue)
 batch(true)
 ring(V(),.484,.026,gold,[0,0,0])
 ring(V(),.54,.016,shine,[0,0,0])
 for(let s of [-1,1])gem(V(s*.514,0,0),.07,.17,gold,[0,0,PI/2])
 let halo=batch(false,0,1.73,0)
 tick.push(t=>{halo.rotation.set(.2*sin(t),.48*sin(t*.6),t*.31)})
 gem(V(),.255,.494,0x408bf9)
 gem(V(),.197,.524,0x82fff8,[0,.67,0])
 for(let s of [-1,1])gem(V(0,0,s*.232),.077,.237,ice)
 let crystal=batch(true,0,1.56,0)
 tick.push(t=>{crystal.rotation.y=.8*t;crystal.position.y=1.73+.067*sin(t*1.77)})
 glints(1.47,0x92ffff,.79)

 begin(17,11,'观潮仪')
 layers([[0,.29,.674,slate,.623],[.176,.077,.615,stone,.542],[.24,.061,.514,bronze],[.303,.074,.473,gold,.396],[.551,.42,.339,patina,.219],[.77,.091,.294,amber],[.876,.124,.235,bronze,.4],[.976,.083,.431,gold],[1.05,.063,.395,black]],16)
 for(let i=0;i<12;i++){
   const a=i*PI/6
   rod(V(.334*sin(a),.33,.334*cos(a)),V(.216*sin(a),.735,.216*cos(a)),.024,gold)
   gem(V(.422*sin(a),.985,.422*cos(a)),.027,.051,navy)
 }
 for(let s of [-1,1]){
   rod(V(s*.287,1.02,0),V(s*.55,1.347,0),.039,bronze)
   rod(V(s*.55,1.347,0),V(s*.55,1.78,0),.034,amber)
   disc(V(s*.55,1.78,0),.101,.101,.208,gold,12,[0,0,PI/2])
   disc(V(s*.667,1.78,0),.063,.063,.038,patina,12,[0,0,PI/2])
 }
 ring(V(0,1.78,0),.682,.032,amber,[0,0,0],tau,48)
 ring(V(0,1.78,0),.624,.015,shine,[0,0,0],tau,48)
 for(let i=0;i<72;i++){
   const a=i*PI/36
   box(V(.653*sin(a),1.78+.653*cos(a),.014),i%6===0?.039:.014,i%6===0?.104:.059,.026,gold,[0,0,-a])
 }
 for(let s of [-1,1])gem(V(s*.69,1.78,0),.063,.139,shine,[0,0,PI/2])
 batch()
 ring(V(),.512,.024,gold,[0,0,0],tau,44)
 ring(V(),.454,.018,patina,[0,1.02,0],tau,44)
 ring(V(),.425,.027,amber,[1.158,.14,0],tau,44)
 for(let i=0;i<12;i++){
   const a=i*PI/6
   gem(V(.52*sin(a),.52*cos(a),0),.039,.074,i%3?shine:jade,[0,0,-a])
 }
 let orbit=batch(false,0,1.78,0)

 // Sight tube and graduated eyepiece.
 const slope=new T.Quaternion().setFromUnitVectors(up,V(.48,.37,-.8).normalize())
 const axis=V(0,0,1)
 const align=new T.Quaternion().setFromUnitVectors(axis,V(.48,.37,-.8).normalize())
 tick.push(t=>orbit.quaternion.setFromAxisAngle(axis,.43*t).premultiply(align))
 rod(V(-.55,0,0),V(.55,0,0),.029,bronze)
 for(let [lo,hi,w,c] of [[-.56,-.41,.064,bronze],[-.42,-.36,.09,gold],[-.36,.24,.115,patina],[.19,.26,.137,gold],[.26,.51,.139,amber],[.48,.57,.164,gold],[.565,.58,.149,navy],[-.58,-.56,.051,blue]]){
   disc(V(0,(hi+lo)/2,0).applyQuaternion(slope),w,w,hi-lo,c,16,slope)
 }
 for(let h of [-.27,-.24,.091,.134,.372])disc(V(0,h,0).applyQuaternion(slope),h>.27?.146:.12,h>.27?.146:.12,.017,shine,16,slope)
 batch(false,0,1.78,0)
 glints(1.72,0xffed99,.87)
 begin(-48,10,'林风祠')
 layers([[-.28,.74,.73,slate,.696],[.13,.135,.694,stone,.58],[.247,.1,.569,wood],[.315,.045,.519,gold],[.446,.21,.449,red],[.591,.095,.537,wood],[.663,.064,.561,gold,.51]],8)
 for(let s of [-1,1])for(let q of [-1,1]){
   let x=.433*s,z=.282*q
   disc(V(x,1.45,z),.064,.079,1.69,red,9)
   for(let y of [.73,.835,2.059,2.217]){
    disc(V(x,y,z),.096,.096,.067,wood,9)
    disc(V(x,y+.037,z),.098,.098,.021,gold,9)
   }
   rod(V(x,1.857,z),V(x+.243*s,2.304,z),.036,wood)
   rod(V(x,1.857,z),V(x-.243*s,2.304,z),.036,wood)
   gem(V(.365*s,.443,.311*q),.056,.109,shine)
 }
 box(V(0,2.26,.096),1.26,.081,.087,wood)
 for(let q of [-1,1]){
   box(V(0,2.26,q*.29),1.53,.116,.124,wood)
   box(V(0,2.347,q*.29),1.59,.069,.125,red)
   box(V(q*.434,2.317,0),.139,.1,1.13,gold)
 }
 for(let i=0;i<7;i++){
   const y=2.414+i*.085,w=.97-.112*i
   disc(V(0,y,0),w-.163,w+.03,.135,i%2===0?patina:0x23464a,4,[0,PI/4,0])
   disc(V(0,y-.05,0),w+.024,w+.044,.032,i===0?gold:0x468785,4,[0,PI/4,0])
 }
 for(let s of [-1,1])for(let q of [-1,1]){
   rod(V(.132*s,2.98,.132*q),V(.691*s,2.407,.691*q),.04,amber,7)
   rod(V(.691*s,2.407,.691*q),V(.779*s,2.542,.779*q),.042,gold,7)
   rod(V(.624*s,2.396,.624*q),V(.624*s,2.133,.624*q),.012,red)
   gem(V(.624*s,2.12,.624*q),.065,.102,shine)
   gem(V(.624*s,1.961,.624*q),.037,.132,red)
 }
 layers([[2.987,.12,.123,amber,.084],[3.072,.065,.116,gold],[3.198,.23,.088,shine,.007]],8)
 for(let s of [-1,1]){
   rod(V(s*.437,1.406,-.293),V(s*.354,1.406,-.293),.017,gold)
 }
 ring(V(0,1.406,-.293),.361,.021,amber,[0,0,0])
 box(V(0,2.178,.388),.356,.298,.049,gold)
 box(V(0,2.178,.421),.311,.247,.04,black)
 box(V(0,2.178,.447),.13,.13,.014,shine,[0,0,PI/4])
 box(V(0,2.178,.458),.075,.075,.016,jade,[0,0,PI/4])
 batch()
 for(let i=-1;i<=1;i++){
   let length=i===0?.296:i===1?.549:.427
   rod(V(),V(0,-length,0),.009,red)
   disc(V(0,-length,0),.059,.119,.169,i?jade:gold,12)
   ring(V(0,-length-.082,0),.116,.015,shine)
   disc(V(0,-length-.121,0),.017,.017,.137,wood)
   gem(V(0,-length-.135,0),.037,.067,amber)
   box(V(0,-length-.376,0),.085,.372,.019,i?0xffedbb:red)
   for(let j=0;j<3;j++)box(V(0,-length-.279-.085*j,.014),.036,.036,.009,i?red:shine,[0,0,PI/4])
   const bell=batch(false,i*.232,2.237,.096)
   tick.push(t=>bell.rotation.set(.072*sin(t*3.1+i),.31*sin(t*1.45+i),.122*sin(t*2.34+i*.8)+.048*cos(4.2*t)))
 }
 glints(1.59,0xffeda7,.811)
 for(let g of cache.values())g.dispose()
 return t=>{for(let fn of tick)fn(t)}
}
