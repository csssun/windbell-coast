import * as T from './three.js'

// Ore, gem tips, foliage, bloom, local stone and enamel, in atlas order.
const hues=[
 [0x138798,0x99fff1,0x349348,0xfff6ce,0x385461,0x217e86],
 [0x3d84da,0xd8ffff,0x488f9f,0xb1edff,0x44597c,0x3277ae],
 [0xc25014,0xffd75b,0x409766,0xfd6554,0x834529,0x176171],
 [0x258a74,0x85ffc4,0x306c82,0x91f9ed,0x3e425e,0x18656d],
 [0xe04d1c,0xffc840,0x952521,0xff7323,0x633632,0xba3923],
 [0xa01e24,0xff8534,0x473052,0xf44527,0x332439,0x88273c],
 [0x7632c0,0xe4a6ff,0x505594,0xe877ff,0x3e315c,0x7641a6],
 [0x65a03a,0xf2ff99,0x639638,0xfff5d5,0x5e5941,0x337d5b],
 [0xdd4878,0xffdab4,0xd74442,0xff917d,0x37606a,0x138291],
 [0x258540,0xd0ff58,0x247047,0xc8f356,0x435550,0x136345],
 [0xe28b2a,0xffee91,0x7a932d,0xffc44a,0x8b5e36,0xb94729],
 [0x3669a0,0xa3faff,0x33619e,0xffcc53,0x39445e,0x354d95]
]
const {PI,sin,cos,min,max}=Math,tau=PI*2
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1)
const at=(a,r,y)=>V(cos(a)*r,y,sin(a)*r)
const rot=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const C=c=>new T.Color(c),mix=(c,d,f)=>C(c).lerp(C(d),f)
const gold=0xf3bb54,ivory=0xfff5c6
const templates=new Map()
const satin=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.55,metalness:.08})
const fire=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})

// Geometry is shared by every spawn in a region. Split only at a material
// or a separately animated pivot, never per petal, vein or stone.
export function makeFieldArt(kind,area,cpu=false){
 const key=kind+':'+area+':'+cpu
 if(!templates.has(key))templates.set(key,build(kind,area,cpu))
 const root=templates.get(key).clone(),body=root.getObjectByName('body'),crown=root.getObjectByName('crown')
 const sparks=root.getObjectByName('sparks'),crack=root.getObjectByName('crack')
 root.userData.cpuDistance=kind==='game'?55:32
 root.userData.animate=(t,hp=1,hit=0)=>{
  const a=t*1.83+area*.57+root.position.x*.9
  sparks.rotation.y=t*.74
  sparks.position.y=.046*sin(a)
  sparks.scale.setScalar(.95+.09*cos(a*2))
  if(kind==='ore'){
   const broken=hp<=.5
   crack.visible=broken
   crown.visible=!broken
   body.rotation.z=.12*hit*sin(t*79)
   body.position.y=.046*hit
   body.scale.y=broken?.84:1
  }else if(kind==='plant'){
   crown.rotation.z=sin(a)*.037
   crown.rotation.x=cos(a*.7)*.025
  }else{
   crown.rotation.y=t*.69
   crown.position.y=.056*sin(a)
  }
 }
 return root
}

const chip=new T.OctahedronGeometry(),flake=new T.DodecahedronGeometry()
const shardMat=new T.MeshBasicMaterial()
export function shatter(scene,p,area,kind){
 const stone=kind==='ore',count=stone?24:17,[ore,tip,leaf,bud,rock]=hues[area]
 const pieces=new T.InstancedMesh(stone?flake:chip,shardMat,count)
 pieces.position.copy(p);pieces.frustumCulled=false;scene.add(pieces)
 const states=Array.from({length:count},(_,i)=>{
  pieces.setColorAt(i,C((stone?[ore,tip,rock,ivory]:[bud,leaf,ivory])[i%(stone?4:3)]))
  const a=i*2.39996,r=.57+Math.random()*2.1
  return [cos(a)*r,sin(a)*r,.4+Math.random()*.41,1.1+Math.random()*2.35,.035+Math.random()*.063]
 })
 const mat=new T.Matrix4(),v=V(),size=V(),q=rot(),e=new T.Euler()
 let time=0
 function tick(dt){
  time+=dt
  if(time>=.81){pieces.removeFromParent();pieces.dispose();return false}
  for(let i=0;i<count;i++){
   const [x,z,y,dy,r]=states[i],s=r*min(1,(.81-time)*3)
   v.set(x*time,max(.035,y+dy*time-(stone?6.8:4.7)*time*time),z*time)
   q.setFromEuler(e.set(i+time*11,time*9+i*2,time*5))
   size.set(s,s*(stone?1.4:1.91),s*(stone?.8:.19))
   pieces.setMatrixAt(i,mat.compose(v,q,size))
  }
  pieces.instanceMatrix.needsUpdate=true
  return true
 }
 tick(0)
 return tick
}

function build(kind,area,cpu){
 const [ore,tip,leaf,bud,rock,enamel]=hues[area]
 const root=new T.Group(),batches=new Map()
 function pivot(name){
  const g=new T.Group();g.name=name;root.add(g);batches.set(g,new Map());return g
 }
 const base=pivot('body'),top=pivot('crown'),stars=pivot('sparks'),chips=pivot('crack')
 chips.visible=false
 let target=base
 const mat=new T.Matrix4(),normal=new T.Matrix3(),v=V(),q0=rot()
 function batch(lit){
  const set=batches.get(target),material=lit?fire:satin
  if(!set.has(material))set.set(material,{p:[],n:[],c:[],f:[]})
  return set.get(material)
 }
 function put(g,pos,scale,color,q=q0,lit=false){
  const b=batch(lit),off=b.p.length/3,{position:P,normal:N}=g.attributes,tone=C(color)
  mat.compose(pos,q,scale);normal.getNormalMatrix(mat)
  for(let i=0;i<P.count;i++){
   v.fromBufferAttribute(P,i).applyMatrix4(mat);b.p.push(v.x,v.y,v.z)
   v.fromBufferAttribute(N,i).applyNormalMatrix(normal);b.n.push(v.x,v.y,v.z)
   b.c.push(tone.r,tone.g,tone.b)
  }
  if(g.index)for(const idx of g.index.array)b.f.push(off+idx)
  else for(let i=0;i<P.count;i++)b.f.push(off+i)
 }
 const sphere=new T.SphereGeometry(1,cpu?7:14,cpu?4:9)
 const plate=new T.CylinderGeometry(1,1,1,cpu?14:44)
 const rod=new T.CylinderGeometry(1,1,1,cpu?4:7,1,true)
 const stone=new T.DodecahedronGeometry(1,cpu?0:1)
 // Keep angular outcrops even as subdivision adds facets.
 if(kind==='ore'&&!cpu){
  const pos=stone.attributes.position
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i)
   const r=.992+.075*sin(5*v.x+v.z*3)*cos(4*v.z+2*v.y)+.053*sin(7*v.y-4*v.x)
   pos.setXYZ(i,v.x*r,v.y*r,v.z*r)
  }
  stone.computeVertexNormals()
 }
 const ball=(p,r,c,h=r,d=r,q=q0,lit=false)=>put(sphere,p,V(r,h,d),c,q,lit)
 const gem=(p,r,h,c,q=q0,lit=true)=>put(chip,p,V(r,h,r),c,q,lit)
 const pebble=(p,r,h,d,c,q=q0)=>put(stone,p,V(r,h,d),c,q)
 const drum=(y,r,h,c,lit=false)=>put(plate,V(0,y),V(r,h,r),c,q0,lit)
 function beam(a,b,r,c,lit=false){
  const vec=b.clone().sub(a)
  put(rod,a.clone().lerp(b,.5),V(r,vec.length(),r),c,new T.Quaternion().setFromUnitVectors(up,vec.normalize()),lit)
 }
 function ring(p,r,t,c,q=rot(PI/2),lit=false){
  put(new T.TorusGeometry(r,t,cpu?4:8,cpu?18:48),p,V(1,1,1),c,q,lit)
 }
 // An asymmetric cut crown sits on alternating dark and bright prism faces.
 function crystal(p,a,lean,r,h,sides,c,light){
  const turn=rot(0,-a,-lean),b=batch(false)
  const point=(phi,f,y)=>at(phi,r*f,h*y).applyQuaternion(turn).add(p)
  const angles=Array.from({length:sides},(_,i)=>i*tau/sides)
  const profile=angles.map((phi,i)=>[
   point(phi,.77,0),point(phi,1,.19),
   point(phi,.91,.72+sin(i*3.7+a)*.055),point(phi,.61,.84+cos(i*2.7)*.03),
   point(.28,.15,1)
  ])
  function face(a,b1,c,d,color){
   const n=b1.clone().sub(a).cross(c.clone().sub(a)).normalize(),i=b.p.length/3
   for(const pt of d?[a,b1,c,d]:[a,b1,c]){
    b.p.push(pt.x,pt.y,pt.z);b.n.push(n.x,n.y,n.z);b.c.push(color.r,color.g,color.b)
   }
   b.f.push(i,i+1,i+2);if(d)b.f.push(i,i+2,i+3)
  }
  for(let j=0;j<sides;j++){
   const l=profile[j],m=profile[(j+1)%sides]
   for(let i=0;i<4;i++)face(l[i],l[i+1],m[min(i+1,3)],i===3?null:m[i],
    mix(c,light,(.1+.1*sin(j*9+a))+.69*(i/3)**2).multiplyScalar(.74+.23*cos(j*2.4+a)))
   if(!cpu&&j%2===0)beam(l[1],l[2],.004,mix(light,ivory,.37),true)
  }
 }
 // Folded, arched lamina with a tapered tip, light margins and a raised vein.
 function blade(p,a,length,rise,width,arch,baseColor,endColor,vein=false){
  const b=batch(false),steps=cpu?5:11,cols=cpu?2:4
  const color=C(baseColor),tip=C(endColor)
  let prev
  for(let j=0;j<=steps;j++){
   const t=j/steps,f=max(.025,sin(t*PI))**.76,rad=length*t
   const y=rise*t+arch*sin(PI*t)
   const pt=at(a,rad,y).add(p)
   if(vein&&!cpu&&prev)beam(prev,pt,.005,tip)
   prev=pt
   for(let i=0;i<=cols;i++){
    const side=i*2/cols-1,edge=Math.abs(side),sw=side*width*f
    const k=b.p.length/3
    b.p.push(pt.x-sin(a)*sw,pt.y+width*f*(.35*edge*edge-.25*edge),pt.z+cos(a)*sw)
    const n=V(-cos(a)*(rise+PI*arch*cos(t*PI))+.19*side*sin(a),length,-sin(a)*(rise+PI*arch*cos(t*PI))-.19*side*cos(a)).normalize()
    const shade=color.clone().lerp(tip,min(1,.92*t+.12*edge)).multiplyScalar(1.04-.16*edge)
    b.n.push(n.x,n.y,n.z);b.c.push(shade.r,shade.g,shade.b)
    if(j&&i)b.f.push(k-cols-2,k,k-1,k-cols-2,k-cols-1,k)
   }
  }
 }
 function flower(p,n,r,h,c){
  for(let i=0;i<n;i++)blade(p,i*tau/n,r,h,r*.42,.05,ivory,c)
  ball(p.clone().add(V(0,.045)),r*.31,gold,r*.24,r*.31,q0,true)
 }
 function floorStones(){
  pebble(V(0,-.055),.47,.179,.4,rock)
  for(let i=0;i<(cpu?5:10);i++){
   const a=2.4*i,r=.068+.075*(.5+.5*sin(5*i+1))
   pebble(at(a,.43+.08*sin(i*4),.014),r,r*.64,r*.86,mix(rock,tip,.025+.15*(i%3)),rot(.07,a,.14))
  }
 }
 function mine(){
  floorStones()
  pebble(V(0,.19),.626,.404,.515,rock,rot(.1,.61))
  for(let j=0;j<7;j++){
   const a=j*tau/7
   pebble(at(a,.398,.18),.3,.191+.104*(1+sin(a*2.5)),.226,mix(rock,ore,.08+.23*(j%2)),rot(.25,-a,.19))
   crystal(at(a,.379,.247),a,.55,.099,.355+.093*cos(a*2),5,ore,tip)
  }
  // Region-specific rosette, upright cluster and fan silhouettes.
  const count=[5,4,3,6,4,5,7,4,6,3,4,5][area]
  for(let i=0;i<count;i++){
   const a=i*tau/count+area*.3
   crystal(at(a,.19,.23),a,.29+.23*(1+cos(a*2)),.104+.05*(i%2),.656+.118*sin(a*3),5+area%3,ore,tip)
  }
  target=top
  crystal(V(0,.29),area*.8,.124,.228,1.04+.07*cos(area),5+area%4,ore,tip)
  target=chips
  crystal(V(0,.33),1,.2,.17,.376,5,rock,ore)
  for(let i=0;i<5;i++){
   const a=i*tau/5,p=at(a,.18,.54),q=at(a+.28,.405,.547),s=at(a,.632,.25)
   beam(p,q,.019,0xffee9e,true);beam(q,s,.012,0xffcb62,true)
  }
 }
 function flora(){
  floorStones();target=top
  for(let j=0;j<8;j++){
   const a=2.4*j
   blade(at(a,.02,.057),a,.35+.1*sin(j),.12+.11*(j%3),.074,.088,mix(leaf,rock,.36),leaf)
  }
  if(area===0){
   // Curved coastal lily bells. A scalloped lower rim and gold stamens.
   for(let i=0;i<4;i++){
    const a=i*2.4,s=.79+.13*sin(1+i*2.7)
    let p=V()
    for(let j=1;j<=9;j++){
     const t=j/9,q=at(a,.35*t*t,.1+s*(1.26*t+.32*sin(t*PI)))
     beam(p,q,.018,leaf);p=q
    }
    const bell=new T.LatheGeometry([[.002,0],[.082,-.042],[.092,-.138],[.12,-.19],[.154,-.223]].map(([r,y])=>new T.Vector2(r,y)),cpu?8:24)
    const attr=bell.attributes.position
    for(let j=4;j<attr.count;j+=5)attr.setY(j,-.224+.029*cos(j/5*tau*(cpu?4/8:6/24)))
    bell.computeVertexNormals();put(bell,p,V(1,1,1),bud)
    gem(p.clone().add(V(0,-.23)),.051,.093,gold)
   }
  }else if(area===1||area===5||area===6){
   const stem=V(0,.648)
   beam(V(),stem,.04,leaf)
   for(let i=0;i<3;i++){
    const count=area===5?7:9
    for(let j=0;j<count;j++){
     const a=(j+.46*i)*tau/count
     if(area===6)crystal(stem,a,1.23-.41*i,.078,.52,5,leaf,bud)
     else blade(stem,a,.52-.136*i,.065+i*.178,.144-.019*i,area===5?.122:-.059,area===1?0x629ee6:0x78122c,bud,true)
    }
   }
   crystal(stem,1,0,.105,.535,6,ore,tip)
   for(let i=0;i<9;i++)gem(at(i*tau/9,.155,.915),.024,.071,gold)
  }else if(area===2){
   for(const [x,y,z,w,h] of [[0,.43,0,.23,.453],[-.25,.71,.01,.175,.312],[.291,.61,-.04,.183,.247],[.13,.988,-.02,.169,.25]]){
    const p=V(x,y,z)
    ball(p,w,leaf,h,.102,rot(0,x*2,-x))
    for(let i=0;i<12;i++){
     const a=tau*i/12,q=V(x+cos(a)*w*.75,y+sin(a)*h*.72,z+.046)
     gem(q,.015,.035,ivory,rot(.48,0,-a))
    }
   }
   flower(V(.17,1.199,-.02),6,.157,.113,bud);flower(V(-.33,.977,0),5,.143,.086,bud)
  }else if(area===3){
   for(const [x,z,h,r] of [[0,-.06,.94,.416],[.347,.174,.526,.252],[-.326,.139,.39,.212]]){
    beam(V(x*.81,0,z),V(x,h,z),r*.177,tip)
    ball(V(x,h-.052,z),r,tip,.058,r,q0,true)
    ball(V(x,h+.05,z),r*1.036,leaf,r*.54,r*1.036)
    for(let i=0;i<10;i++){
     const a=i*tau/10,rad=r*(i%2?.854:.523)
     ball(at(a,rad,h+.05+r*(i%2?.32:.474)).add(V(x,0,z)),r*.087,tip,r*.07,r*.087,q0,true)
    }
   }
  }else if(area===4||area===9){
   const bark=0x693e2a
   beam(V(),V(0,.94),.037,bark)
   for(let i=0;i<7;i++){
    const a=i*2.4,p=V(0,.22+i*.102),q=at(a,.214,p.y+.154)
    beam(p,q,.016,bark)
    if(area===4){
     for(let j=-2;j<=2;j++)blade(q,a+j*.52,.23-.029*Math.abs(j),.13-.04*Math.abs(j),.056,.046,leaf,j===0?gold:bud)
    }else{
     for(const k of [-1,1])blade(q,a+k*.55,.245,.096,.077,.077,leaf,i>4?bud:0x80b638,true)
     if(i%2)flower(q,5,.092,.059,ivory)
    }
   }
   for(let i=0;i<3;i++)blade(V(0,.84),i*tau/3,.116,.34,.061,.035,leaf,bud,true)
  }else if(area===7||area===10){
   for(let i=0;i<5;i++){
    const a=i*2.4,q=at(a,.232,.774+.124*sin(3*i+1)),dir=at(a,.21,1)
    beam(V(),q,.014,leaf)
    blade(q.clone().multiplyScalar(.53),a,.32,.398,.047,.14,leaf,area===10?gold:0xdaf5a6)
    beam(q,q.clone().addScaledVector(dir,.39),.013,ivory)
    for(let j=0;j<12;j++){
     const side=j%2?1:-1,phi=a+side*1.35,p=q.clone().addScaledVector(dir,.032*j)
     if(area===7)blade(p,phi,.158-.007*j,.124,.036,.055,0x9acfbb,bud)
     else{
      const b=p.clone().add(at(phi,.038,.059))
      ball(b,.039,j%2?gold:bud,.075,.032,rot(0,-phi,-.53))
      beam(b,b.clone().add(at(phi,.029,.118)),.004,ivory)
     }
    }
   }
  }else if(area===8){
   for(let j=0;j<6;j++){
    const a=j*tau/6,p=at(a,.23,.41)
    beam(V(),p,.054,leaf)
    for(let i=-1;i<=1;i++){
     const q=at(a+.48*i,.442,.94-.27*Math.abs(i)+.074*sin(j))
     beam(p,q,.033,bud)
     ball(q,i?.051:.084,i?tip:ivory)
    }
   }
   ball(V(0,.673),.234,0xffe5d8);ball(V(.08,.814,.142),.045,ivory,.049,.045,q0,true)
  }else{
   const p=V(0,.941)
   beam(V(),p,.035,leaf)
   for(let i=0;i<17;i++){
    const a=tau*i/17
    blade(p,a,.491,.128+.087*(i%2),.081,-.049,0xe56b19,bud,true)
   }
   ball(p,.194,ore,.12,.194)
   for(let j=0;j<12;j++)gem(at(j*tau/12,.143,1.029),.032,.06,tip)
   gem(V(0,1.122),.089,.189,gold)
  }
 }
 function trial(){
  // Stepped foot, alternating enamel and brass bands, carved cornice.
  for(const [h,r,d,c] of [[.003,.752,.214,rock],[.13,.721,.059,gold],[.19,.659,.094,enamel],[.26,.581,.079,rock],[.346,.474,.131,enamel],[.422,.522,.043,gold],[.467,.583,.071,rock],[.52,.61,.044,gold],[.548,.555,.036,enamel]])drum(h,r,d,c)
  for(let j=0;j<16;j++){
   const a=tau*j/16
   gem(at(a,.665,.189),.04,.052,j%2?gold:tip,rot(0,-a))
   beam(at(a,.5,.264),at(a,.5,.419),.019,gold)
   beam(at(a,.324,.571),at(a,j%4?.404:.491,.571),.009,ivory,true)
  }
  ring(V(0,.566),.284,.012,tip,rot(PI/2),true)
  ring(V(0,.568),.482,.01,gold)
  drum(.586,.173,.056,rock)
  drum(.622,.118,.026,tip,true)
  for(let i=0;i<4;i++){
   const a=tau*(i+.5)/4
   crystal(at(a,.627,.14),a,.043,.073,.484,5,ore,tip)
  }
  target=top
  const p=V(0,1.068)
  if(area%3===0){
   const bowl=new T.LatheGeometry([[.015,.287],[.079,.248],[.154,.208],[.19,.114],[.208,-.098],[.245,-.19],[.314,-.222],[.318,-.253],[.28,-.253],[.223,-.21],[.16,-.13],[.122,.13],[.01,.207]].map(([r,y])=>new T.Vector2(r,y)),cpu?12:48)
   put(bowl,p,V(1,1,1),gold)
   for(const [h,r] of [[-.208,.285],[-.125,.221],[.114,.19],[.18,.165]])ring(V(0,p.y+h),r,.013,enamel)
   ring(V(0,1.408),.077,.023,gold,q0)
   for(let j=0;j<8;j++)gem(at(tau*j/8,.204,1.062),.044,.091,tip)
   gem(V(0,.786),.073,.108,tip)
  }else if(area%3===1){
   for(let i=0;i<4;i++){
    const a=i*PI/2
    beam(p,at(a,.387,1.242),.022,gold)
    ball(at(a,.353,1.242),.093,tip,.126,.093,q0,true)
    ring(at(a,.353,1.242),.12,.017,gold,rot(0,-a+PI/2))
    blade(V(0,.809),a,.389,.11,.111,-.095,enamel,gold,true)
   }
   gem(p,.169,.329,tip)
   ring(p,.224,.014,ivory,rot(.5,0,.4))
  }else{
   ring(p,.381,.022,gold,q0)
   ring(p,.317,.019,enamel,rot(.41,1.23,.15))
   ring(p,.245,.013,tip,rot(1.16,.25),true)
   ball(p,.127,gold,.127,.127,q0,true)
   for(let j=0;j<8;j++){
    const a=j*tau/8
    gem(V(cos(a)*.379,p.y+sin(a)*.379),.045,j%2?.064:.103,tip,rot(0,0,a-PI/2))
   }
  }
 }
 if(kind==='game')trial()
 else if(kind==='ore')mine()
 else flora()
 target=stars
 for(let i=0;i<5;i++){
  const a=i*tau/5,p=at(a,.41+.116*sin(a),.776+.57*(i/5)+.14*cos(area+a*2))
  gem(p,.017,.056,ivory)
  gem(p,.014,.035,tip,rot(0,-a,PI/2))
 }
 for(const [group,entries] of batches)for(const [material,b] of entries){
  const geometry=new T.BufferGeometry()
  for(const [name,a] of [['position',b.p],['normal',b.n],['color',b.c]])geometry.setAttribute(name,new T.Float32BufferAttribute(a,3))
  geometry.setIndex(b.f);geometry.computeBoundingSphere()
  const mesh=new T.Mesh(geometry,material)
  mesh.castShadow=mesh.receiveShadow=material===satin
  group.add(mesh)
 }
 return root
}
