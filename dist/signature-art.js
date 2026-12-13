import * as T from './three.js'

// Ordered like the party roster. Local +Z is the over-the-shoulder view.
export const signatureNames=[
 '渡风琴','熔星鼎','天穹仪','凝霜冠','曜金衡','森息籽','千樱扇','夜汐月',
 '青萝笙','花火笼','沧海螺','曦光门','鸣雷梭','叠峦印','归烬翎','幽界环'
]
const enamel=[0x038b82,0xc23417,0x673ab5,0x3976bc,0xe58b16,0x378943,0xd23069,0x2b3989,
 0x148962,0xd14315,0x0e5cca,0xe5b34a,0x5024a1,0xb95c16,0xc70f29,0x4b127b]
const lights=[0x5affdb,0xff8c35,0xe9a6ff,0x95efff,0xfff48b,0xafff44,0xff9ecf,0x8bafff,
 0x72ffb8,0xffd333,0x31eaff,0xfffddf,0xb69aff,0xffc54a,0xff7631,0xf454ff]
const {PI,cos,sin}=Math,tau=2*PI
const V=(x,y,z=0)=>new T.Vector3(x,y,z)
const polar=(a,r,z=0)=>[r*cos(a),r*sin(a),z]
const spin=(p,a)=>[p[0]*cos(a)-p[1]*sin(a),p[0]*sin(a)+p[1]*cos(a),p[2]||0]
const shift=(p,x,y,z=0)=>[x+p[0],y+p[1],z+(p[2]||0)]
const tint=(c,f)=>new T.Color(c).multiplyScalar(f)

// Bake static ornamentation into indexed, vertex-coloured meshes. Each moving
// assembly gets at most one enamel, one metal and one illuminated draw call.
function builder(cpu){
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.35,side:T.DoubleSide})
 const lacquer=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,side:T.DoubleSide})
 const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const batches=new Map(),color=new T.Color()
 let part
 function select(group){part=group}
 function add(g,c,m=metal,shade=0){
  if(!batches.has(part))batches.set(part,new Map())
  const bin=batches.get(part)
  if(!bin.has(m))bin.set(m,{p:[],n:[],c:[],i:[]})
  const b=bin.get(m),o=b.p.length/3,{position:p,normal:n}=g.attributes
  color.set(c)
  for(let j=0;j<p.count;j++){
   const x=n.getX(j),y=n.getY(j),z=n.getZ(j)
   const v=1+shade*(.62*y-.33*x+.27*Math.abs(z))
   b.p.push(p.getX(j),p.getY(j),p.getZ(j));b.n.push(x,y,z)
   b.c.push(color.r*v,color.g*v,color.b*v)
  }
  if(g.index)for(const i of g.index.array)b.i.push(o+i)
  else for(let j=0;j<p.count;j++)b.i.push(o+j)
 }
 function flush(){
  for(const [node,materials] of batches)for(const [mat,b] of materials){
   const g=new T.BufferGeometry()
   for(const [key,arr] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(key,new T.Float32BufferAttribute(arr,3))
   g.setIndex(b.i);g.computeBoundingSphere()
   const mesh=new T.Mesh(g,mat)
   mesh.name=node.name+(mat===glass?' • opal':mat===metal?' • gilding':' • enamel')
   node.add(mesh)
  }
  batches.clear()
 }
 function orb([x,y,z=0],r,c,m=metal,scale=[1,1,1]){
  const g=new T.SphereGeometry(r,cpu?7:18,cpu?5:12)
  add(g.scale(...scale).translate(x,y,z),c,m,.34)
 }
 function gem([x,y,z=0],r,c,m=glass,length=1.5,a=0){
  // Concentric bevels produce a different highlight on every facet.
  const g=new T.LatheGeometry([[0,-length],[.65,-.62*length],[1,-.08],[1,.08],[.58,.62*length],[0,length]].map(([u,v])=>new T.Vector2(r*u,r*v)),cpu?5:9)
  const f=g.toNonIndexed()
  f.computeVertexNormals()
  add(f.rotateZ(a).translate(x,y,z),c,m,.75)
 }
 function line(points,r,c,m=metal,loop=false){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)),loop)
  const n=Math.max(2,points.length*(cpu?2:5))
  add(new T.TubeGeometry(path,n,r,cpu?4:8,loop),c,m,.18)
 }
 function ring([x,y,z=0],radius,r,c,m=metal,rx=0,ry=0,rz=0,arc=tau){
  const g=new T.TorusGeometry(radius,r,cpu?4:10,Math.max(8,Math.ceil((cpu?24:72)*arc/tau)),arc)
  add(g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),c,m,.21)
 }
 // Swept petal with a raised midrib, tapered edges and a curved back.
 function leaf(points,w,c,m=lacquer,vein=0){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  const positions=[],indices=[],midrib=[]
  const steps=cpu?8:22,n=cpu?6:12
  for(let j=0;j<=steps;j++){
   const f=j/steps,p=path.getPoint(f),t=path.getTangent(f)
   const u=V(-t.y,t.x,0).normalize(),v=V().crossVectors(t,u)
   const width=w*(.012+Math.pow(Math.max(0,sin(PI*f)),.74))*(1.25-.5*f)
   for(let k=0;k<n;k++){
    const angle=tau*k/n,s=sin(angle)
    const q=p.clone().addScaledVector(u,width*cos(angle)).addScaledVector(v,width*(.26*s+.14*s**3))
    positions.push(q.x,q.y,q.z)
    if(j>0){
     const a=(j-1)*n+k,b=(j-1)*n+(k+1)%n
     indices.push(a,b,b+n,a,b+n,a+n)
    }
   }
   if(vein&&(j%3===0||j===steps))midrib.push(p.clone().addScaledVector(v,width*.398).toArray())
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals()
  add(g,c,m,.39)
  if(vein)line(midrib,Math.min(.013,w*.094),vein)
 }
 function box([x,y,z=0],w,h,d,c,angle=0,m=metal){
  add(new T.BoxGeometry(w,h,d).rotateZ(angle).translate(x,y,z),c,m,.23)
 }
 return {add,select,flush,metal,lacquer,glass,orb,gem,line,ring,leaf,box}
}

export function makeSignature(id,cpu=false){
 const root=new T.Group()
 root.name=signatureNames[id]
 function group(name){
  const o=new T.Group();o.name=name;root.add(o);return o
 }
 const body=group('Heirloom'),wheel=group('Escapement'),drop=group('Pendant')
 const {add,select,flush,metal,lacquer,glass,orb,gem,line,ring,leaf,box}=builder(cpu)
 const gold=0xf4bb56,ivory=0xfff0cb,silver=0xc1e5ff,ink=0x202243
 const base=enamel[id],light=lights[id],deep=tint(base,.28),trim=[3,7,10,12,15].includes(id)?silver:gold
 const origin=[0,0,0]
 const radial=(num,fn,phase=0)=>{for(let k=0;k<num;k++)fn(k*tau/num+phase,k)}
 const mirror=fn=>{fn(-1);fn(1)}
 function star(p,r,c=ivory){
  gem(p,r*.36,c,glass,2.75);gem(p,r*.25,c,glass,2.8,PI/2)
 }
 function eye(x,y,r){
  const p=[x,y,.03]
  orb(p,r,deep,lacquer,[1,1,.76])
  ring(p,r*.99,r*.105,trim)
  orb([x,y,r*.48],r*.75,light,glass,[1,1,.74])
  star([x,y,r*1.05],r*.66)
 }
 function pendant(x,y,h){
  select(drop)
  line([[x,y],[x,y-h*.6]],.018,trim)
  orb([x,y-h*.18],.049,trim)
  gem([x,y-h*.7],h*.18,light,glass,1.8)
  select(body)
 }
 select(body)
 switch(id){
  case 0:{ // High-arched harp. Inlaid feathers and silk strings.
   mirror(s=>{
    const arm=[[0,-.68],[s*.46,-.32],[s*.63,.17],[s*.53,.56],[s*.73,.81]]
    line(arm,.085,deep,lacquer)
    line(arm.map(p=>shift(p,0,0,.079)),.024,gold)
    for(let j=0;j<3;j++)leaf([[s*.49,-.27+.17*j],[s*(.72+.072*j),-.21+.17*j],[s*(.85+.078*j),.03+.22*j]],.094,j===1?light:base,lacquer,ivory)
    orb([s*.51,.47],.088,trim)
   })
   line([[-.57,.52],[-.26,.63],[.21,.42],[.56,.53]],.059,trim)
   for(let j=-3;j<=3;j++){
    const x=j*.115
    line([[x,-.57+.82*Math.abs(x)],[x,.519-.09*sin(x*6.5)]],.014,j%2?ivory:light,glass)
   }
   eye(0,-.54,.18);pendant(0,-.7,.36);break
  }
  case 1:{ // Tripod brazier with a twisting flame
   const outline=[[.12,-.6],[.41,-.56],[.56,-.39],[.52,-.23],[.69,-.13],[.69,-.03],[.52,-.02],[.39,-.25],[0,-.29]]
   const bowl=new T.LatheGeometry(outline.map(p=>new T.Vector2(...p)),cpu?12:40)
   // The bowl's upper lip and gilded foot have different radii.
   add(bowl,deep,lacquer)
   for(const [r,y] of [[.69,-.07],[.52,-.39],[.35,-.58]])ring([0,y],r,.038,gold,metal,PI/2)
   radial(9,(a,k)=>{
    const x=.58*cos(a),z=.58*sin(a)
    gem([x,-.25,z],.069,k%3?gold:light,k%3?metal:glass,1.7)
    if(k%3===0)line([[x*.73,-.46,z*.73],[x,-.67,z],[x*1.23,-.74,z*1.23]],.061,gold)
   })
   mirror(s=>ring([s*.67,.03],.21,.041,gold))
   select(wheel)
   radial(5,(a,k)=>{
    const pos=(r,y,d)=>[r*cos(a+d),y,r*sin(a+d)]
    leaf([pos(.26,-.27,0),pos(.39,.22,.5),pos(.24,.5,1.3),pos(.33,k%2?.7:.89,2)],.15,k%2?base:light,k%2?lacquer:glass)
   })
   gem([0,.29],.23,0xffdf55,glass,2.6);break
  }
  case 2:{ // Moving orrery
   ring(origin,.78,.041,gold)
   ring(origin,.73,.016,base)
   radial(12,(a,j)=>j%3?orb(polar(a,.78),.036,ivory):star(polar(a,.79),.2,light))
   ring(origin,.64,.031,gold,metal,.91,0,-.7)
   select(wheel)
   ring(origin,.68,.029,light,glass,1.23,0,.45)
   ring(origin,.55,.036,gold,metal,0,.7,-.5)
   orb([.56,.27,.45],.102,light,glass)
   orb([-.52,-.19,-.1],.065,gold)
   orb(origin,.31,base,lacquer)
   ring(origin,.36,.022,gold,metal,1.16,0,.42)
   star([0,0,.316],.29);pendant(0,-.8,.33);break
  }
  case 3:{ // A cut ice coronet and twin fillets
   for(const r of [.57,.68])ring([0,-.33],r,.04,trim,metal,PI*.42)
   for(let j=-2;j<=2;j++){
    const x=j*.31,y=.87-Math.abs(j)*.15,z=.19-.12*Math.abs(j)
    leaf([[x*.87,-.41,z],[x,.02,z],[x*1.3,y,z]],.209,base,lacquer,light)
    gem([1.28*x,y,z],.062,light,glass)
    line([[x*.83,-.3,z+.096],[x*.94,-.1,z+.13],[x*1.23,y-.04,z+.04]],.018,silver)
   }
   mirror(s=>pendant(.49*s,-.42,.32))
   eye(0,-.23,.24);pendant(0,-.46,.47);break
  }
  case 4:{ // The twin scales of the sun
   line([[0,-.64],[0,.39]],.052,trim)
   ring([0,.44],.31,.04,gold);eye(0,.44,.21)
   for(let j=-3;j<=3;j++){
    const a=PI/2+j*.43
    leaf([shift(polar(a,.31),0,.44),shift(polar(a,.54),0,.44)],.069,light,glass)
   }
   line([[-.83,.14],[-.47,.08],[0,.19],[.47,.08],[.83,.14]],.046,trim)
   mirror(s=>{
    const x=s*.68
    for(const k of [-1,1])line([[x,.09],[x+k*.24,-.34]],.013,ivory)
    leaf([[x-.27,-.33],[x,-.49],[x+.27,-.33]],.086,base,lacquer,trim)
    orb([x,-.32],.1,light,glass)
   })
   gem([0,-.48],.13,gold,metal,1.68);pendant(0,-.64,.29);break
  }
  case 5:{ // Seed husk with new growth
   orb(origin,.34,light,glass,[1,1.35,1])
   radial(7,(a,j)=>{
    const p=(r,y,d)=>[r*cos(a+d),y,r*sin(a+d)]
    leaf([p(.04,-.65,0),p(.42,-.39,.25),p(.58,.03,.6),p(j%2?.53:.89,.51,.8)],.214,j%2?base:0x81b438,lacquer,gold)
    orb(p(.8,.56,.81),.043,light,glass)
   })
   line([[0,.25],[.14,.56],[.03,.88]],.032,trim)
   leaf([[.1,.63],[-.16,.84],[-.38,.81]],.123,base,lacquer,light)
   leaf([[.1,.74],[.3,.91],[.54,.9]],.095,light,lacquer,gold)
   pendant(0,-.6,.33);break
  }
  case 6:{ // Pleated blossom fan
   for(let j=-5;j<=5;j++){
    const a=PI/2+j*.21
    const p=(r,z=0)=>shift(polar(a,r,z),0,-.56)
    leaf([p(.23),p(.87),p(1.35)],.174,j%2?0xf990b3:base,lacquer,gold)
    line([p(.08,.085),p(1.18,.085)],.018,trim)
    orb(p(1.18,.086),.034,ivory)
   }
   radial(5,a=>leaf([[0,-.37,.095],shift(polar(a,.21,.12),0,-.37),shift(polar(a,.35,.1),0,-.37)],.103,light,lacquer,ivory))
   eye(0,-.37,.109);pendant(0,-.57,.39);break
  }
  case 7:{ // Crescent with a suspended evening star
   const arc=(r,c,w)=>ring([.11,.12],r,w,c,metal,0,0,PI*.53,PI*1.51)
   arc(.73,silver,.034);arc(.68,base,.035)
   const crescent=[[.08,.86],[-.48,.47],[-.44,-.46],[.25,-.56],[.84,.15]]
   leaf(crescent,.232,deep,lacquer,silver)
   for(let j=0;j<9;j++){
    const a=PI*(.63+j*.158)
    star([.11+.716*cos(a),.12+.716*sin(a),.104],j%2?.042:.066,light)
   }
   gem([.84,.17],.064,silver,metal,1.9,-.36)
   star([.22,.23],.31,light);ring([.22,.23],.24,.014,gold)
   for(const [x,y,s] of [[-.63,.18,.18],[.04,-.52,.38],[.48,-.43,.18]])pendant(x,y,s)
   break
  }
  case 8:{ // Panpipes bound with a sprig of ivy
   for(let j=-3;j<=3;j++){
    const x=.164*j,h=1.06-.102*j
    line([[x,-.57],[x,h-.62]],.073,j%2?0x3c825d:base,lacquer)
    for(const y of [-.52,-.2,h-.63])ring([x,y],.081,.018,trim,metal,1.47)
    orb([x,h-.63],.066,deep,lacquer,[1,.13,1])
   }
   line([[-.58,-.41,.096],[0,-.28,.1],[.48,.14,.09],[.62,.52,.04]],.03,gold)
   for(let j=0;j<4;j++){
    const x=.12+.15*j,y=-.19+.21*j,s=j%2?-1:1
    leaf([[x,y,.1],[x+s*.21,y+.062,.14],[x+s*.27,y+.28,.1]],.091,j%2?light:base,lacquer,ivory)
   }
   eye(-.24,-.33,.16);pendant(-.24,-.51,.44);break
  }
  case 9:{ // Faceted festival lantern
   orb(origin,.54,light,glass,[1,1.12,1])
   for(const s of [-1,1]){
    ring([0,s*.52],.37,.052,ink,metal,PI/2)
    ring([0,s*.59],.32,.032,trim,metal,PI/2)
   }
   radial(10,(a,k)=>{
    const p=(r,y)=>[cos(a)*r,y,sin(a)*r]
    line([p(.27,-.61),p(.53,-.35),p(.633,0),p(.53,.35),p(.27,.61)],.037,k%2?gold:base)
    if(k%2===0)gem(p(.63,0),.071,base,lacquer,2)
   })
   ring([0,.77],.17,.031,trim)
   for(const j of [-1,0,1])pendant(.19*j,-.58,j?.32:.47)
   break
  }
  case 10:{ // A scalloped shell enclosing a pearl
   for(let j=-5;j<=5;j++){
    const a=PI/2+j*.234
    const p=(r,z)=>shift(polar(a,r,z),0,-.52)
    const reach=1.32-.012*j*j
    leaf([p(.09,.13),p(.63,-.24),p(reach-.17,-.18),p(reach,.02)],.162,j%2?0x148ece:base,lacquer,silver)
    if(j%2===0)orb(p(reach,.023),.043,light,glass)
   }
   line([[-.83,-.06,.1],[-.37,-.56,.23],[0,-.62,.29],[.37,-.56,.23],[.83,-.06,.1]],.046,gold)
   orb([0,-.12,.18],.31,ivory,metal)
   ring([0,-.14,.2],.39,.024,light,glass,1.04,0,.23)
   orb([.13,.01,.44],.06,0xffffff,glass)
   pendant(0,-.66,.34);break
  }
  case 11:{ // Winged gate and four-star arch
   mirror(s=>{
    box([s*.36,.01],.106,1.03,.13,base)
    for(const j of [-1,1])box([s*.36,j*.51],.22,.095,.2,trim)
    line([[s*.4,.55],[s*.25,.73],[0,.85]],.064,trim)
    for(let j=0;j<4;j++)leaf([[s*.42,-.38+j*.185],[s*.74,-.25+j*.18],[s*(.84+.072*j),.023+j*.18]],.099,j%2?ivory:light,lacquer,gold)
   })
   box([0,-.6],1.11,.1,.21,trim)
   star([0,.04,.08],.38,light)
   ring([0,0],.26,.022,trim,metal,0,0,PI/4)
   gem([0,.81],.074,light);pendant(0,-.65,.32);break
  }
  case 12:{ // A pair of stylised thundercloud scrolls
   radial(2,a=>{
    const zig=[[.08,.94],[-.56,-.08],[.13,-.05],[-.14,-.65]]
    for(let j=0;j<3;j++){
     const p=spin(zig[j],a),q=spin(zig[j+1],a)
     box([(p[0]+q[0])/2,(p[1]+q[1])/2],Math.hypot(q[0]-p[0],q[1]-p[1]),.102,.12,base,Math.atan2(q[1]-p[1],q[0]-p[0]),lacquer)
     line([shift(p,0,0,.07),shift(q,0,0,.07)],.016,light,glass)
    }
    gem(spin(zig[0],a),.089,silver,metal,2.1,a-.56)
    gem(spin(zig[1],a),.089,light,glass,1.45,a-.56)
    leaf([[.12,.24],[.31,.44],[.33,.82]].map(p=>spin(p,a)),.073,base,lacquer,silver)
    leaf([[.25,.26],[.46,.36],[.57,.57]].map(p=>spin(p,a)),.061,base,lacquer,light)
    const scroll=Array.from({length:13},(_,j)=>spin(shift(polar(-PI*.55+j*.49,.33-.019*j),.57,.06),a))
    line(scroll,.046,trim)
    gem(scroll.at(-1),.078,light)
   })
   eye(0,0,.193);break
  }
  case 13:{ // Tiered mountain seal
   for(const j of [-2,-1,0,1,2]){
    const h=1.03-.21*Math.abs(j),x=.23*j
    gem([x,h*.42-.39],.225,j%2?base:0x884237,lacquer,h*.69/.225)
    gem([x,h-.42,.104],.146,light,metal,1.34)
   }
   for(const [y,r,c] of [[-.28,1.48,deep],[-.43,1.37,trim],[-.56,1.23,deep],[-.65,1.42,gold]])box([0,y],r,.14,.6,c)
   for(let i=-3;i<=3;i++)box([i*.17,-.49,.32],.111,.111,.04,base,PI/4)
   ring([0,.18,-.26],.583,.022,gold,metal,0,0,.04,PI-.08)
   mirror(s=>{
    line([[0,-.18,.24],[s*.22,.08,.24],[s*.42,-.04,.24],[s*.67,.12,.24]],.02,gold)
    leaf([[s*.21,-.19,.24],[s*.53,-.15,.24],[s*.8,.023,.24]],.081,light,metal,gold)
    pendant(.641*s,-.63,.294)
   })
   star([0,.24,.25],.142)
   gem([0,-.39,.34],.145,light,glass);break
  }
  case 14:{ // Two fans of overlapping phoenix feathers
   mirror(s=>{
    for(let j=0;j<6;j++){
     const h=j*.192,x=.71+.32*sin(j*.58)
     leaf([[s*.03,-.27,j*.021],[s*.53,h*.61-.36,.02],[s*x,h-.08,-.17]],.115,j%2?0xfc8315:base,lacquer,gold)
    }
    leaf([[s*.16,-.17],[s*.43,-.41],[s*.22,-.78]],.108,base,lacquer,light)
   })
   leaf([[0,-.94],[0,.19],[.12,.56],[-.16,.76]],.146,base,lacquer,gold)
   eye(0,-.072,.161);star([-.14,.75],.116,light);break
  }
  case 15:{ // Nested orbital frames around a dark pearl
   orb(origin,.29,0x150f32,lacquer);ring(origin,.32,.022,light,glass)
   for(let j=0;j<3;j++){
    const a=.36+j*PI/3
    ring(origin,.78,.044,j===0?trim:base,metal,1.12,0,a)
    line([polar(a,.43),polar(a,.83),polar(a+.13,.92)],.025,light,glass)
    gem(polar(a+PI,.81),.08,light)
   }
   select(wheel)
   ring(origin,.72,.014,trim)
   radial(6,(a,j)=>gem(polar(a,.72),j%2?.045:.087,j%2?light:trim,j%2?glass:metal,1.68,a+PI/2))
   break
  }
 }
 // Rank 2 and 4 add orbiting satellite lights. The selected branch controls
 // their orbit plane, hue and direction. At rank 5 a second filigree opens.
 const sparks=group('Orbit'),crown=group('Aureole')
 select(sparks)
 radial(3,(a,j)=>{
  gem(polar(a,1.06),.045,j===0?ivory:light,glass,1.82,a)
  orb(polar(a+.11,1.06),.021,trim)
 })
 select(crown)
 radial(4,a=>{
  const ray=[[-.21,.87],[0,.96],[.21,.87]].map(p=>spin(p,a))
  line(ray,.014,trim)
  gem(spin([0,.96],a),.04,light,glass,1.57,a)
 })
 const halo=group('Ascension')
 select(halo)
 radial(4,a=>ring([0,0,-.09],.995,.012,trim,metal,0,0,a+.27,1.025))
 flush()
 root.userData.animate=(t,rank=1,branch=0,casting=0)=>{
  const wave=t*1.91+id*.73,charge=sin(Math.min(1,Math.max(0,casting))*PI)
  const direction=branch===1?-1:1
  glass.color.set(branch===1?0xbcecff:0xffffff)
  root.visible=rank>0
  root.position.set(.625+.028*sin(wave*.61)+.087*charge,1.235+.054*sin(wave)+.12*charge,.21+.064*cos(wave*.83)-.195*charge)
  root.scale.setScalar((id===6||id===14?.269:.29)*(.94+.014*rank+.11*charge))
  root.rotation.set(.08*cos(wave),.19*sin(wave*.58),.066*cos(wave*.91))
  wheel.rotation.y=t*(id===1?1.64:.46)
  if(id!==1)wheel.rotation.z=t*.24
  drop.rotation.z=.079*sin(wave*1.6)
  sparks.visible=rank>=2||charge>.18
  sparks.rotation.set(direction*.56,.21*sin(wave),direction*t*.87+charge)
  crown.visible=rank>=4
  crown.rotation.z=-direction*t*.19
  halo.visible=rank>=5
 }
 root.userData.animate(0)
 return root
}
