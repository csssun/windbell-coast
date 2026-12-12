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
 if(type>=9)return fieldBeast(type)
 if(type>2)return wild(type)
 const root=new T.Group(),spirit=new T.Group(),key='mob'+type
 root.add(spirit)
 const [c,dark,bright,light]=[
  [0x12b9af,0x0a475f,0x72f2c9,0xfcf772],
  [0xff6a38,0x912747,0xffb935,0xfbff9d],
  [0x7224b5,0x29134d,0xcf65ff,0x67ffff]
 ][type],gold=0xffc554,mask=0x17132e
 const [body,bake]=batch(spirit,key),[glow,finish]=batch(spirit,key+'face',true)
 body(shell,c,0,.03,0,.455,.42,.38)
 body(gem,dark,0,-.205,-.025,.35,.29,.308)
 body(shell,mask,0,.015,.205,.396,.314,.232)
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
 for(let s of [-1,1]){
  for(let j=0;j<3;j++)glow(gem,j===1?gold:light,s*(.21+j*.033),-.049-.012*j,.369-.016*j,.012,.019,.017)
  body(diamond,gold,s*.19,-.301,.211,.043,.116,.044,s*.87)
 }
 if(type===2)body(hoop,gold,0,.562,-.155,.339,.34,.26,pi/9,pi/2)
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
 for(let s of [-1,1]){
  if(k===3){
   b(orb,l,0,-.158,.332,.224,.108,.061)
   for(let j=0;j<3;j++)b(diamond,l,s*(.108+.126*j),.264-.016*j,.236-.017*j,.05,.133,.055,-s*.43)
   b(gem,0xff977b,s*.245,-.073,.338,.054,.022,.028)
  }
  if(k===4){
   b(gem,0xf5938c,s*.231,-.06,.322,.061,.039,.046)
   b(orb,0x539745,s*.081,.639,-.022,.06,.156,.033,-s*.823)
  }
  if(k===5||k===6){
   b(diamond,l,s*.221,.138,.318,.066,.033,.044,s*.48)
   b(diamond,d,s*.134,.134,.336,.091,.019,.046,s*.46)
   b(diamond,l,s*.144,-.261,.261,.086,.141,.045,s*.39)
   if(k===6)b(diamond,ivory,s*.08,-.121,.355,.023,.071,.024)
  }
  if(k===7){
   for(let j=0;j<6;j++){
    let a=j*pi/6,z=.567*cos(a)
    b(diamond,mint,s*.567*sin(a),.364,z,.056,.122,.056,-s*.288)
   }
  }
  if(k===8){
   b(rock,c,0,-.287,.023,.342,.25,.231)
   b(diamond,l,0,-.28,.245,.076,.094,.054)
   b(diamond,l,s*.247,.18,.282,.159,.024,.036,s*.32)
   b(diamond,brass,s*.486,.091,.223,.097,.086,.041)
  }
 }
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

// Articulated creatures. Rigid parts share a single batched mesh per joint.
const shell=new T.SphereGeometry(1,20,14), crystal=new T.DodecahedronGeometry(1), hoop=new T.TorusGeometry(1,.075,7,36)
const ink=0x161329, ivory=0xfff4d5, brass=0xffbd4c, mint=0xa3fff7
function fieldBeast(k){
 const root=new T.Group(),joints=[],animations=[],sides=[-1,1]
 function part(label,origin,build,move,host=root){
  const tag='fauna'+k+label,[put,finish]=batch(host,tag)
  if(!cached.has(tag)){
   // Swept horns, feelers and legs with changing cross sections.
   const sweep=(color,list,n=12,edges=8)=>{
    const curve=new T.CatmullRomCurve3(list.map(p=>new T.Vector3(...p)),false,'catmullrom')
    let g=new T.TubeGeometry(curve,n,1,edges,false)
    const attr=g.attributes.position
    for(let i=0;i<=n;i++){
     const u=i/n*(list.length-1),j=Math.min(Math.floor(u),list.length-2)
     const r=Math.max(.001,list[j][3]+(u-j)*(list[j+1][3]-list[j][3]))
     const c=curve.getPointAt(i/n)
     for(let a=0;a<=edges;a++){
      const idx=i*(edges+1)+a
      let p=new T.Vector3().fromBufferAttribute(attr,idx).sub(c).multiplyScalar(r).add(c)
      attr.setXYZ(idx,p.x,p.y,p.z)
     }
    }
    g.computeVertexNormals();put(g,color,0,0,0,1,1,1);g.dispose()
   }
   const eye=(s,x,y,z,r,c=brass,tilt=.22)=>{
    put(orb,ink,s*x,y,z,r,r*1.17,r*.59,-s*tilt)
    put(orb,c,s*x,y,z+r*.34,r*.76,r*.93,r*.35,-s*tilt)
    put(gem,ink,s*x,y,z+r*.63,r*.26,r*.69,r*.18,-s*tilt)
    put(gem,0xffffff,s*x-.26*r,y+.42*r,z+r*.76,.21*r,.24*r,.12*r)
   }
   build(put,sweep,eye)
  }
  const m=finish();m.position.set(...origin);m.name='Fauna '+k+' | '+label;joints.push(m)
  if(move)animations.push((t,a,h)=>move(m,t,a,h))
  return m
 }
 if(k===9){
  const jade=0x128676,green=0x42eab7,deep=0x193951
  const core=part('thorax',[0,.63,0],(p,sweep,eye)=>{
   p(shell,deep,0,0,-.06,.54,.46,.64)
   p(shell,jade,0,.02,.43,.417,.347,.302)
   p(orb,deep,0,-.12,.648,.28,.16,.14)
   sweep(deep,[[0,.159,.625,.15],[0,.43,.82,.095],[0,.71,.81,.055],[0,.85,.68,.001]])
   p(diamond,brass,0,.313,.735,.063,.109,.07,0,.38)
   for(const s of sides){
    eye(s,.228,.026,.674,.092,0xfbf26d)
    sweep(ivory,[[s*.124,-.129,.72,.053],[s*.201,-.175,.858,.036],[s*.137,-.068,.924,0]])
    sweep(brass,[[s*.389,.12,.27,.048],[s*.266,.4,.26,.034],[0,.45,.26,.033]])
    sweep(green,[[s*.067,.435,.798,.045],[s*.122,.575,.86,.04],[s*.161,.677,.829,.001]])
   }
  },(m,t,a,h)=>{m.position.y=.63+.021*sin(t*4);m.rotation.x=.08*sin(t*4)+a*.29-h*.19;m.position.z=.29*a})
  for(const s of sides){
   part('elytron'+s,[s*.095,.19,.21],(p,sweep)=>{
    p(shell,jade,s*.152,.071,-.365,.328,.307,.524,0,-.3)
    sweep(brass,[[s*.082,.07,.081,.026],[s*.25,.297,-.239,.028],[s*.333,.35,-.472,.015],[s*.303,.208,-.777,.003]])
    for(let j=0;j<4;j++)p(gem,green,s*(.36-.015*j),.151+.082*sin(j),-.18-.161*j,.05,.053,.073)
   },(m,t,a)=>{m.rotation.y=-s*(.04*sin(t*6)+.43*a)},core)
   for(let j=0;j<3;j++)part('foot'+s+j,[s*.33,.56,.3-j*.352],(p,sweep)=>{
    sweep(deep,[[0,0,0,.104],[s*.296,-.055,0,.067],[s*.376,-.377,.023,.046],[s*.402,-.555,.094,0]])
    p(orb,jade,s*.294,-.072,0,.095,.119,.086,s*.42)
    p(diamond,brass,s*.312,-.089,.083,.034,.067,.021)
   },(m,t,a)=>{m.rotation.x=sin(t*7+s*1.57+j*pi)*.214;m.position.y=.56+.086*Math.max(0,sin(t*7+s*1.57+j*pi))+.09*a})
  }
 }
 if(k===10){
  const aub=0x61214b,orange=0xff7529,amber=0xffcf51
  const core=part('lantern',[0,1.018,0],(p,sweep,eye)=>{
   p(shell,aub,0,.083,0,.245,.251,.239)
   p(shell,amber,0,-.293,0,.21,.28,.19)
   for(let j=0;j<6;j++){
    let a=j*pi/3
    sweep(aub,[[.08*cos(a),-.068,.08*sin(a),.034],[.21*cos(a),-.291,.19*sin(a),.021],[.09*cos(a),-.555,.09*sin(a),.023]])
   }
   for(const s of sides){
    eye(s,.111,.103,.19,.069,amber)
    sweep(aub,[[s*.068,.22,0,.03],[s*.119,.43,.05,.024],[s*.237,.528,.1,.011]])
    p(gem,orange,s*.237,.528,.1,.042,.057,.042)
   }
   p(diamond,orange,0,-.622,0,.079,.17,.079)
  },(m,t,a,h)=>{m.position.y=1.018+.071*sin(t*5)-.157*a;m.rotation.x=.152*sin(t*3)+a*.36-.23*h})
  for(const s of sides)part('wing'+s,[s*.109,.093,0],p=>{
   for(let j=0;j<2;j++){
    const x=s*(j?.351:.474),y=j?-.298:.221,r=j?.69:1,ang=s*(j?-1.018:.845)
    p(shell,aub,x,y,0,.627*r,.269*r,.074,ang)
    p(shell,orange,x,y,0,.559*r,.226*r,.083,ang)
    p(shell,amber,x*.847,y*.795,0,.401*r,.154*r,.092,ang)
    for(const f of sides){
     p(orb,aub,x*1.26,y*1.5,.061*f,.133*r,.139*r,.044)
     p(orb,ivory,x*1.26,y*1.5,.099*f,.082*r,.097*r,.024)
     p(diamond,orange,x*1.26,y*1.5,.124*f,.055*r,.069*r,.011)
     for(let l=0;l<4;l++)p(diamond,ivory,x*(.716+l*.135),y*(.101+l*.22),f*.083,.022,.039,.011,ang)
    }
   }
  },(m,t,a)=>{m.rotation.y=s*(.33+.597*sin(13*t)+a*.369);m.rotation.z=s*.086*cos(13*t)},core)
 }
 if(k===11||k===14){
  const frost=k===14,c=frost?0x99e1ff:0xedcea2,d=frost?0x2f4983:0x663957,l=frost?mint:ivory
  const body=part('saddle',[0,.755,0],(p,sweep)=>{
   p(shell,c,0,0,-.074,.327,.306,.566)
   p(shell,l,0,.137,.224,.282,.33,.287)
   p(shell,c,0,.266,.292,.243,.379,.23,0,.345)
   for(let q=0;q<8;q++){
    const a=q*pi/4
    p(diamond,q%2===0?c:l,.217*cos(a),.153,.251+.226*sin(a),.139,.272,.131,-.36*cos(a),.36*sin(a))
   }
   for(let s of sides)for(let j=0;j<4;j++)p(diamond,j===0?brass:l,s*.295,.09+.044*sin(j*2),-.1*j,.029,.09,.063)
   p(orb,l,0,.122,-.608,.105,.125,.201,0,.583)
   p(diamond,brass,0,.09,.537,.086,.142,.04)
   p(diamond,d,0,.09,.576,.047,.071,.019)
  },(m,t,a,h)=>{m.position.y=.755+.016*sin(3*t)-.056*a;m.rotation.x=.17*a-h*.14})
  for(let s of sides)for(let f of sides){
   part('hoof'+s+','+f,[s*.182,.698,f*.345-.05],(p,sweep)=>{
    sweep(c,[[0,0,0,.137],[0,-.316,-f*.068,.082],[0,-.594,.016,.053]])
    p(orb,d,0,-.609,.033,.079,.089,.106,0,-.24)
    p(orb,brass,0,-.509,.013,.067,.032,.074)
   },(m,t,a)=>{m.rotation.x=s*f*sin(3.7*t)*.061-.319*a*f;m.position.y=.698+(f>0?a*.084:0)})
  }
  part('crown',[0,.492,.407],(p,sweep,eye)=>{
   p(shell,c,0,0,0,.233,.254,.237)
   p(orb,l,0,-.095,.19,.156,.124,.176)
   p(orb,d,0,-.05,.331,.077,.051,.05)
   p(diamond,brass,0,.138,.203,.076,.13,.029)
   p(diamond,frost?mint:d,0,.152,.23,.04,.085,.023)
   for(let s of sides){
    eye(s,.138,.009,.177,.058,frost?0x39d8ed:brass)
    p(orb,d,s*.296,.083,-.055,.185,.074,.081,s*.36)
    p(orb,l,s*.305,.086,.002,.117,.04,.04,s*.36)
    if(!frost){
     sweep(d,[[s*.109,.169,0,.121],[s*.25,.38,0,.141],[s*.393,.305,.085,.1],[s*.409,.113,.15,.066],[s*.307,.085,.186,.032],[s*.281,.179,.19,.001]],23)
     for(let j=0;j<4;j++)p(orb,brass,s*(.235+.052*j),.365-.016*j*j,.052+j*.026,.021,.113-.014*j,.107-j*.009,-s*(.32*j),0,.3*s)
    }else{
     sweep(d,[[s*.132,.19,0,.064],[s*.25,.402,-.1,.052],[s*.57,.51,-.158,.032],[s*.725,.75,-.161,.001]])
     for(let j=0;j<3;j++){
      const x=.262+.148*j,y=.413+.052*j,z=-.103-.028*j
      sweep(j===1?brass:0x458eda,[[s*x,y,z,.039],[s*(x-.013),y+.138,z,.032],[s*(x+.036),y+.351-.044*j,z,.001]])
      p(diamond,mint,s*(x+.021),y+.22-.032*j,z,.042,.113,.046,-s*.19)
      p(orb,brass,s*x,y,z,.057,.042,.054)
     }
     sweep(brass,[[s*.56,.504,-.13,.007],[s*.56,.313,-.13,.007]],4)
     p(diamond,mint,s*.56,.257,-.13,.049,.094,.049)
    }
   }
  },(m,t,a,h)=>{m.rotation.x=.052*sin(2.5*t)+a*.81-h*.19;m.rotation.y=.113*sin(1.69*t)},body)
 }
 if(k===12){
  const violet=0x614fd5,cyan=0x4ef6ff
  const core=part('mantle',[0,.802,0],(p,sweep,eye)=>{
   p(shell,violet,0,.043,-.046,.499,.574,.455,0,-.257)
   p(shell,0x937be8,0,-.136,.131,.45,.314,.389)
   for(let s of sides){
    eye(s,.211,-.058,.433,.103,cyan)
    for(let i=0;i<3;i++)p(hoop,cyan,s*(.333-i*.079),.163+i*.122,.267,.099,.093,.088,0,-.481,s*.53)
    p(orb,violet,s*.496,.283,-.088,.192,.084,.211,s*.47)
   }
   p(hoop,ink,0,-.237,.486,.094,.087,.074)
   p(gem,ink,0,-.237,.493,.078,.077,.031)
   p(diamond,brass,0,.586,-.107,.074,.216,.08)
  },(m,t,a,h)=>{m.position.y=.802+.046*sin(3*t)+a*.182;m.scale.y=1+.05*sin(4*t)-h*.117})
  for(let j=0;j<8;j++){
   const u=j*pi/4+.3927
   part('curl'+j,[.207*sin(u),-.272,.207*cos(u)],(p,sweep)=>{
    sweep(violet,[[0,0,0,.145],[0,-.304,.09,.113],[0,-.39,.332,.086],[0,-.34,.57,.06],[0,-.19,.55,.038],[0,-.212,.465,0]],17)
    for(let n=0;n<4;n++)p(orb,cyan,0,-.287,.192+.061*n,.081-.012*n,.039,.031)
   },(m,t,a)=>{m.rotation.set(-.105+.102*sin(4*t+u*2)-.639*a,u+.133*sin(3*t+u),0,'YXZ')},core)
  }
 }
 if(k===13){
  const deep=0x222f63,light=0x5cffff
  const engine=part('lens',[0,.998,0],p=>{
   p(crystal,deep,0,0,0,.375,.375,.375)
   p(hoop,brass,0,0,.253,.283,.283,.289)
   p(orb,light,0,0,.283,.196,.196,.153)
   p(diamond,deep,0,0,.444,.055,.146,.018)
   for(let s of sides){
    p(diamond,brass,0,s*.546,0,.102,.287,.12)
    p(diamond,light,0,s*.546,.122,.05,.163,.054)
   }
  },(m,t,a,h)=>{m.position.y=.998+.084*sin(2*t);m.position.z=a*.2-h*.12})
  for(let s of sides)part('orrery'+s,[0,0,0],p=>{
   const r=s>0?.776:.562
   p(hoop,brass,0,0,0,r,r,.52)
   p(hoop,deep,0,0,0,r-.043,r-.043,.381)
   for(let j=0;j<12;j++){
    const a=j*pi/6
    p(diamond,j%3===0?light:ivory,sin(a)*r,cos(a)*r,0,.049,j%3===0?.158:.069,.062,-a)
   }
  },(m,t,a)=>{m.rotation.set(.56*s+.29*sin(2*t),s*(.39+.19*cos(t)-.39*a),s*(t*1.68+3*a))},engine)
 }
 if(k===15){
  const red=0xc73237,fire=0xff6829,dark=0x401c42
  const core=part('chest',[0,.843,0],(p,sweep)=>{
   p(shell,red,0,0,-.096,.36,.388,.564)
   sweep(red,[[0,0,.123,.314],[0,.316,.331,.235],[0,.457,.459,.22]])
   for(let j=0;j<5;j++)p(orb,j%2?brass:0xffcf7b,0,.336-j*.115,.523-.028*j,.193+j*.011,.079,.071)
   for(let j=0;j<5;j++)p(diamond,dark,0,.584-j*.069,.119-.179*j,.062,.239-.028*j,.113,0,-.5)
   for(let s of sides){
    p(orb,red,s*.273,-.259,-.154,.184,.257,.221)
    p(orb,dark,s*.267,-.509,-.041,.14,.118,.237)
    for(let j=-1;j<=1;j++)p(diamond,ivory,s*.267+.083*j,-.533,.153,.05,.044,.119)
   }
  },(m,t,a,h)=>{m.position.y=.843+.089*cos(t*5)-a*.103;m.rotation.x=.13*a-h*.18})
  part('jaw',[0,.49,.508],(p,sweep,eye)=>{
   p(shell,red,0,0,0,.295,.24,.304)
   p(orb,dark,0,-.142,.243,.217,.087,.207)
   p(orb,fire,0,-.082,.262,.218,.091,.212)
   p(diamond,brass,0,.131,.251,.057,.152,.056,0,-.337)
   for(let s of sides){
    eye(s,.158,.049,.215,.086,brass,.48)
    p(orb,ink,s*.079,-.038,.438,.025,.018,.032)
    p(diamond,ivory,s*.146,-.161,.375,.035,.071,.031)
    sweep(dark,[[s*.163,.13,-.044,.104],[s*.265,.292,-.21,.069],[s*.252,.558,-.31,0]])
    p(diamond,brass,s*.251,.308,-.217,.077,.121,.081,0,-.389)
    for(let j=0;j<3;j++)p(diamond,j%2?red:fire,s*(.308-.013*j),.065-.08*j,.022,.089,.235-.017*j,.074,-s*(1.07+j*.336),0,s*.32)
   }
  },(m,t,a)=>{m.rotation.x=.089*sin(t*3)+.571*a;m.rotation.y=.124*sin(2*t)},core)
  part('tail',[0,.021,-.437],(p,sweep)=>{
   sweep(red,[[0,0,0,.224],[.15,-.11,-.451,.117],[.281,.023,-.73,.063],[.233,.233,-.912,.018]])
   p(diamond,fire,.233,.233,-.912,.112,.211,.097,0,-.619)
   p(diamond,brass,.233,.286,-.925,.071,.208,.062,0,-.48)
  },(m,t,a)=>{m.rotation.y=.458*sin(3*t);m.rotation.x=.074*cos(t)+a*.43},core)
  for(let s of sides)part('sail'+s,[s*.236,.147,-.037],(p,sweep)=>{
   const knots=[[0,0,0],[s*.423,.447,-.168],[s*1.037,.631,-.374],[s*.955,.205,-.432],[s*.775,-.058,-.427],[s*.477,-.25,-.289],[s*.218,-.208,-.174]]
   const ridge=knots[1]
   // Double-faced, arched wing membranes between the radial bones.
   for(let j=2;j<7;j++){
    const b=knots[j],c=knots[(j+1)%7],mid=b.map((v,n)=>(v+c[n])/2+(ridge[n]-(v+c[n])/2)*.159)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([ ...ridge,...b,...mid,...ridge,...mid,...c,...ridge,...mid,...b,...ridge,...c,...mid],3))
    g.computeVertexNormals();p(g,j%2?0x902344:red,0,0,0,1,1,1);g.dispose()
    sweep(j===2?dark:fire,[[...ridge,.035],[...b,.012]],6)
   }
   sweep(dark,[[0,0,0,.091],[...ridge,.064],[s*.761,.618,-.275,.041],[s*1.119,.689,-.391,0]])
   p(diamond,brass,s*.422,.493,-.167,.055,.155,.056,-s*.29)
  },(m,t,a)=>{m.rotation.z=s*(.328*sin(t*5)+.17*a);m.rotation.y=s*(.181+.118*cos(t*5)-.46*a)},core)
 }
 root.userData.animate=(t,attack=0,hurt=0)=>{
  const a=sin(pi*attack),h=sin(pi*hurt)
  for(const update of animations)update(t,a,h)
  for(const m of joints)m.material.emissive.setRGB(h*.7+.065*a,h*.26+.017*a,h*.09)
 }
 root.userData.animate(0)
 return root
}
