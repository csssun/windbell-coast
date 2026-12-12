import * as T from 'three'
const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos, cached=new Map(), box=new T.BoxGeometry(), diamond=new T.OctahedronGeometry(), gem=new T.SphereGeometry(1,7,5),orb=new T.SphereGeometry(1,12,8)
function batch(group,name,basic=false){
 const pos=[],normal=[],color=[],idx=[]
 const key=name
 function shape(g,c,x,y,z,sx,sy,sz,rz=0,rx=0,ry=0){
  if(cached.has(key))return
  let cg=g.clone().scale(sx,sy,sz).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),at=pos.length/3,t=new T.Color(c)
  pos.push(...cg.attributes.position.array);normal.push(...cg.attributes.normal.array)
  for(let i=0;i<cg.attributes.position.count;i++){color.push(t.r,t.g,t.b);if(!cg.index)idx.push(i+at)}
  if(cg.index)for(const i of cg.index.array)idx.push(at+i)
  cg.dispose()
 }
 function finish(){
  if(!cached.has(key)){
   const geo=new T.BufferGeometry()
   for(let [n,arr] of [['position',pos],['normal',normal],['color',color]])geo.setAttribute(n,new T.Float32BufferAttribute(arr,3))
   geo.setIndex(idx);cached.set(key,geo)
  }
  let mesh=new T.Mesh(cached.get(key),basic?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):new T.MeshStandardMaterial({vertexColors:true,metalness:.13,roughness:.49}))
  mesh.castShadow=mesh.receiveShadow=!basic;group.add(mesh);return mesh
 }
 return [shape,finish]
}
function sparks(root,c,n){
 const m=new T.InstancedMesh(diamond,new T.MeshBasicMaterial({color:c,toneMapped:false}),n*2),dummy=new T.Object3D()
 m.frustumCulled=false;root.add(m)
 return (t,open)=>{
  for(let i=0;i<n;i++){
   const phase=(t*(.44+.09*(i%3))+i*.38197)%1,angle=i*2.4+t*.63
   const s=Math.max(0,sin(pi*phase))**4*(i<3?.055:.028)*(open===1?0:1+open*1.8)
   dummy.position.set(.57*cos(angle),.61+phase*(.68+open*1.27),.36*sin(angle))
   for(let j=0;j<2;j++){
    dummy.scale.set(s*.22,s*(j?1.25:1.84),s*.22)
    dummy.rotation.set(.15,t,j*pi*.5,'YXZ');dummy.updateMatrix();m.setMatrixAt(i*2+j,dummy.matrix)
   }
  }
  m.instanceMatrix.needsUpdate=true;m.visible=open!==1
 }
}
export function chest(type){
 const root=new T.Group(),hinge=new T.Group(),key='chest'+type
 const [wood,alt,frame,trim,edge,star]=[
  [0x974923,0xbd692e,0x542e23,0xc6783d,0xffcc7a,0xffe674],
  [0x123462,0x1e538c,0x19253d,0x8ca4bf,0xdaffff,0x54ffff],
  [0x57216d,0x88339a,0x351349,0xf39928,0xffea6c,0xff86fa]
 ][type]
 const [base,bake]=batch(root,key+'B'),[lid,cap]=batch(hinge,key+'L')
 root.add(hinge);hinge.position.set(0,.53,-.357)
 base(box,frame,0,.105,0,1.19,.16,.708)
 for(let i=0;i<3;i++)for(let sign of [-1,1]){
  base(box,i%2?alt:wood,0,.198+i*.13,sign*.318,1.16,.126,.058)
  base(box,i%2?alt:wood,sign*.552,.198+i*.13,0,.06,.126,.65)
 }
 for(let y of [.107,.486])for(let sign of [-1,1]){
  base(box,trim,0,y,.36*sign,1.25,.078,.046)
  base(box,trim,sign*.595,y,0,.06,.078,.70)
  base(box,edge,0,y+.025,.387*sign,1.25,.012,.012)
 }
 for(let sign of [-1,1]){
  for(let face of [-1,1]){
   base(box,frame,.516*sign,.283,.36*face,.127,.472,.032)
   base(box,trim,.516*sign,.283,.377*face,.088,.465,.036)
   for(let yy of [.111,.48])base(diamond,edge,.516*sign,yy,.402*face,.032,.032,.018)
   base(box,trim,.544*sign,.052,.297*face,.146,.104,.161)
   base(box,trim,.325*sign,.295,.354*face,.041,.357,.02,face*sign*.64)
  }
  base(box,frame,.584*sign,.33,0,.059,.154,.29)
  base(box,trim,.628*sign,.325,0,.065,.054,.235)
 }
 // Seven tangential barrel boards and proud metal bands share a rear hinge.
 for(let i=0;i<7;i++){
  let theta=pi*(i+.5)/7-pi/2
  const plank=(shape,color,x,r,w,h,l)=>lid(shape,color,x,r*cos(theta),.357+r*sin(theta),w,h,l,0,theta)
  plank(box,i%2?wood:alt,0,.326,1.17,.049,.154)
  for(let sign of [-1,1]){
   plank(box,trim,sign*.512,.348,.112,.053,.163)
   plank(box,edge,sign*.46,.375,.018,.012,.171)
   plank(box,frame,sign*.564,.164,.049,.326,.148)
   if(i%2===0)plank(diamond,edge,sign*.515,.38,.022,.017,.022)
  }
  plank(box,trim,0,.353,.086,.027,.167)
 }
 for(let s of [-1,1]){
  lid(box,trim,0,.037,.357+s*.357,1.213,.076,.06)
  lid(box,edge,0,.011,.357+s*.39,1.223,.016,.011)
 }
 lid(box,frame,0,-.055,.756,.252,.252,.048,pi/4)
 lid(box,trim,0,-.055,.781,.207,.207,.03,pi/4)
 lid(box,frame,0,-.055,.801,.155,.155,.018,pi/4)
 const [shine,shineEnd]=batch(hinge,key+'S',true)
 shine(diamond,star,0,-.055,.824,.092,.113,.049)
 shine(diamond,0xffffff,0,-.055,.862,.038,.062,.018)
 const lock=shineEnd()
 for(let i=0;i<14;i++){
  const phi=i*2.4,r=Math.sqrt(i)*.079
  base(diamond,i%2?0xfba622:0xffdf53,1.22*r*cos(phi),.415-r*.19,.59*r*sin(phi),.113,.075,.094)
 }
 bake();cap()
 const twinkle=sparks(root,type===2?0xffed80:0xfffada,7)
 root.userData.animate=(t,f=0)=>{
  hinge.rotation.x=-1.88*f;lock.material.color.setScalar(.88+.3*sin(t*4))
  twinkle(t,f)
 }
 root.userData.animate(0);return root
}
export function mob(type){
 if(type>2)return wild(type)
 const root=new T.Group(),spirit=new T.Group(),key='mob'+type
 root.add(spirit)
 const [c,dark,bright,light]=[
  [0x12b9af,0x0a475f,0x72f2c9,0xfcf772],
  [0xff6a38,0x912747,0xffb935,0xfbff9d],
  [0x7224b5,0x29134d,0xcf65ff,0x67ffff]
 ][type],gold=0xffc554,mask=0x17132e
 const [body,bake]=batch(spirit,key),[glow,finish]=batch(spirit,key+'face',true)
 body(orb,c,0,.03,0,.455,.42,.38)
 body(gem,dark,0,-.205,-.025,.35,.29,.308)
 body(orb,mask,0,.015,.205,.396,.314,.232)
 body(diamond,bright,0,-.418,-.065,.193,.276,.178)
 body(diamond,gold,0,-.34,.216,.104,.095,.061)
 body(diamond,gold,0,.277,.344,.115,.139,.051)
 glow(diamond,light,0,.277,.383,.059,.091,.041)
 const wings=[]
 for(let s of [-1,1]){
  body(diamond,gold,s*.27,.198,.307,.055,.214,.036,-s*.78)
  body(diamond,bright,s*.376,.124,.139,.099,.216,.112,-s*.56)
  glow(gem,light,s*.145,.027,.405,.041,.107,.029,-s*.37,-.05,.25*s)
  glow(diamond,0xffffff,s*.134,.059,.435,.019,.038,.012,-s*.37)
  glow(diamond,light,s*.054,-.103,.421,.058,.015,.012,s*.32)
  if(type===0){
   body(diamond,dark,s*.263,.344,-.037,.132,.299,.097,-s*.56)
   body(diamond,bright,s*.28,.361,.025,.084,.221,.051,-s*.56)
  }else if(type===1){
   body(diamond,bright,s*.258,.34,-.021,.124,.253,.115,-s*.36)
   body(diamond,c,s*.328,.5,-.041,.077,.203,.063,s*.09)
  }else{
   body(diamond,gold,s*.376,.248,-.003,.12,.287,.099,-s*.96)
   body(diamond,dark,s*.543,.461,-.069,.101,.259,.116,-s*.24)
   body(diamond,bright,s*.538,.541,-.054,.071,.186,.081,-s*.24)
  }
  const [wing,pack]=batch(spirit,key+'wing'+s)
  for(let i=0;i<3;i++){
   const r=.23-i*.044
   wing(diamond,[bright,c,dark][i],r*s,-.096*i,-i*.06,.098,r+.051,.082,-s*(1.02+i*.37))
  }
  wing(gem,gold,0,0,0,.082,.084,.081)
  const w=pack();w.position.set(s*.402,-.091,0);wings.push(w)
 }
 if(type===2){
  body(diamond,gold,0,.459,0,.134,.272,.111)
  glow(diamond,light,0,.487,.095,.065,.143,.051)
 }
 const skin=bake();finish()
 const [aura,wrap]=batch(spirit,key+'aura',true)
 for(let i=0;i<5;i++)aura(diamond,i%2?light:bright,.471*cos(i*1.257),0,.471*sin(i*1.257),.032,.066,.032)
 const ring=wrap()
 root.userData.animate=(t,attack=0,hurt=0)=>{
  let a=sin(pi*attack),h=sin(pi*hurt)
  spirit.position.set(0,.858+.087*sin(3.4*t)+.092*a,.312*a-.135*h)
  spirit.rotation.set(.074*sin(t*2)+.38*a-.28*h,0,.071*cos(t*2.8)+.091*h)
  skin.material.emissive.setRGB(h*.96,h*.37,h*.29)
  for(let i=0;i<2;i++)wings[i].rotation.z=(i?1:-1)*(.39*sin(t*8)+a*.87)
  ring.rotation.set(.23,t*1.6,.12);ring.position.y=-.26+.092*sin(3*t)
 }
 root.userData.animate(0);return root
}

function wild(k){
 const root=new T.Group(),head=new T.Group(),arms=[],key='wild'+k
 root.add(head)
 const [b,end]=batch(head,key),[c,l,d]=[[0xe45130,0xffcd65,0x672641],[0xd64a64,0xffedb9,0x774151],[0x89d4ff,0xfcfeff,0x315ea3],[0x52408c,0xeeb3ff,0x281f55],[0x398fcc,0x96fff6,0x395599],[0x937051,0xffb43e,0x433d4a]][k-3]
 const round=new T.SphereGeometry(1,22,14),rock=new T.DodecahedronGeometry(1),cone=new T.ConeGeometry(1,2,16)
 const y=[.46,.57,.68,1,1.15,.88][k-3]
 b(k===8?rock:round,k===4?l:c,0,0,0,k===3?.59:.41,k===4?.5:.36,.4)
 for(let s of [-1,1]){
  b(orb,d,.153*s,.024,.376,.065,.102,.049,-s*.2)
  b(gem,k===8||k===6?l:0xffffff,.146*s,.054,.417,.027,.038,.021)
  if(k===5||k===6){
   b(cone,c,s*.254,.417,0,.161,.283,.16,-s*.28)
   b(diamond,l,s*.27,.41,.12,.091,.2,.06,-s*.28)
   b(diamond,l,s*.31,-.13,.24,.19,.095,.087,s*.18)
  }
  const [arm,seal]=batch(head,key+'limb'+s)
  if(k===3){
   for(let j=-1;j<=1;j++)b(orb,d,s*.53,-.218,j*.236,.09,.31,.069,s*.74)
   arm(orb,c,s*.17,.12,.17,.242,.195,.18)
   for(let j of [-1,1])arm(cone,l,s*(.18+j*.12),.31,.19,.1,.187,.1,-s*j*.27)
  }else if(k===4){
   arm(orb,0x359968,s*.15,.04,0,.23,.077,.085,s*.65)
   b(orb,d,s*.18,-.4,.065,.14,.13,.19)
  }else if(k===5){
   for(let j of [-1,1])arm(orb,l,0,-.21,j*.18,.088,.23,.1)
   b(orb,c,s*.14,.039,-.46,.154,.34,.409,-s*.23,.74)
   b(orb,l,s*.19,.26,-.71,.122,.175,.173,0,.74)
  }else if(k===6){
   for(let j=0;j<4;j++)arm(diamond,j===0?l:c,s*(.19+.159*j),.07+j*.085,0,.24,.37-j*.027,.062,-s*.49)
   arm(cone,d,s*.726,.408,0,.083,.213,.065,-s*.67)
  }else if(k===7){
   for(let j=-1;j<=1;j++)for(let n=0;n<7;n++)arm(gem,n===6?l:c,s*(j*.15+.064*sin(n+j)),-.1*n,0,.047,.093,.048)
  }else{
   arm(rock,d,0,-.24,0,.19,.276,.19)
   arm(rock,c,0,-.41,.069,.26,.23,.26)
   arm(diamond,l,0,-.43,.32,.077,.12,.035)
   b(rock,d,s*.213,-.568,0,.176,.33,.184)
   b(rock,c,s*.213,-.722,.064,.21,.16,.25)
   b(rock,c,s*.436,.173,0,.254,.236,.282)
   b(diamond,l,s*.437,.441,0,.113,.242,.12,-s*.31)
  }
  let a=seal();a.position.set(s*[.52,.31,.219,.31,.21,.515][k-3],k===7?-.265:k===5?-.22:0,k===3?.29:0);arms.push(a)
 }
 if(k===4||k===7){
  b(round,l,0,.248,0,.647,.127,.637)
  b(round,c,0,.349,0,.622,.291,.619)
  for(let i=0;i<10;i++)b(orb,l,.452*cos(i*tau/10),.531,.452*sin(i*tau/10),.072,.044,.073)
  b(orb,l,0,.635,0,.143,.04,.14)
 }
 if(k===5){b(orb,l,0,-.096,.369,.17,.117,.143);b(gem,d,0,-.062,.497,.06,.046,.048)}
 if(k===8)b(diamond,l,0,.27,.319,.088,.11,.07)
 const skin=end()
 root.userData.animate=(t,attack=0,hurt=0)=>{
  const a=sin(attack*pi),h=sin(hurt*pi),wave=sin(t*(k===6?10:3))
  head.position.set(0,y+(k===7||k===6?.106:.023)*wave+.11*a,.32*a-.107*h)
  head.rotation.x=.31*a-.22*h
  skin.material.emissive.setRGB(h*.77,h*.184,h*.08)
  arms.forEach((arm,i)=>{
   arm.rotation.z=(i?1:-1)*([.15,.26,.04,.64,.19,.11][k-3]*wave+a*(k===5?.06:.46))
   arm.rotation.x=k===5?.41*sin(8*t+i*pi):k===8?-a*1.57:k===7?.22*cos(3*t+i):a*.21
  })
 }
 root.userData.animate(0);return root
}
