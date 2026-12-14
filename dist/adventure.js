import {hallWeather} from './hall-weather.js'
import {districts,residents} from './districts.js'
import {notes} from './voyages.js'
import {halls,staff,benches} from './halls.js'
import {outposts,regionOf} from './errands.js'
import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
import {people,shops,relics,places,tales,localities,chronicle} from './chronicle.js'
const V=T.Vector3,{abs,min,max,sin,cos,hypot,atan2,PI}=Math
const $=s=>document.querySelector(s)
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const uniforms=[
 [2,0x493759,0x254578,0xeaae58,0xacc9dd],[4,0x203870,0x2e7989,0x232940,0x495565],
 [3,0x137590,0xab4923,0x129a98,0x362224],[0,0x185176,0x663066,0xf77a9c,0x913b28],
 [0,0x185176,0x176c57,0xf77a9c,0x96e1cf],[5,0x4f7155,0x414278,0xcbc4b9,0x84ad91]
]
function travelerNPC(makeNPC,i){
 if(i<6)return makeNPC(i)
 const [base,before,coat,hair,dye]=uniforms[(i-6)%uniforms.length]
 const after=i>=43?districts[Math.floor((i-43)/3)][7]:i>=37?[0x8d4335,0x416387,0x197a64,0x678042,0xc57123,0x3c4191][i-37]:[0xa43c21,0xee8c32,0x732a33,0x413441,0x634daa,0xac7fc2,0x408a73,0xc09636,0x147a92,0xd35468,0x46784b,0x90723e,0x36748c,0xc67c23,0x5259ad,0x987bb5][i-12]??coat
 const actor=makeNPC(base)
 const pairs=[[before,after],[hair,dye]].map(pair=>pair.map(x=>new T.Color(x)))
 actor.traverse(o=>{
  if(!o.isMesh)return
  const c=o.geometry.attributes.color
  for(let j=0;j<c.count;j++)for(const [from,to] of pairs){
   if(abs(c.getX(j)-from.r)+abs(c.getY(j)-from.g)+abs(c.getZ(j)-from.b)<.0001)c.setXYZ(j,to.r,to.g,to.b)
  }
 })
 actor.name=people[i][0]
 actor.scale.setScalar([.98,1.04,1.02,.94,.99,1.05][(i-6)%uniforms.length])
 return actor
}
function instrument(scene,a,i,cpu){
 const site=new T.Group(),spindle=new T.Group()
 site.name=a.title;site.position.copy(a.p);site.userData.cpuDistance=68
 scene.add(site);site.add(spindle)
 const r=Math.floor(i/3),kind=i%3
 const material=(color,metalness=.18)=>new T.MeshStandardMaterial({color,metalness,roughness:.54})
 const stone=material([0x526884,0x9d4720,0x17534c,0xa34221,0x462a3a,0x624393,0x477444,0x146781,0x366246,0x8c5830,0x354882][r]),brass=material([0xa8dafa,0xe19c3e,0xb7d968,0xffbd58,0xd78353,0xcbb1ff,0xffde86,0xff9982,0xcede7b,0xeac275,0xeddbac][r],.4)
 const glow=new T.MeshBasicMaterial({color:[0x7bedff,0xffe17f,0x6affe0,0xffed92,0xff6122,0xaceaff,0xffffba,0x6cfff3,0xa7ffd4,0xffcf56,0x9dccff][r]})
 function mount(parent,g,m,y,x=0,z=0){
  let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=m!==glow;o.receiveShadow=true
  parent.add(o);return o
 }
 const tier=(y,t,b,h,m)=>mount(site,new T.CylinderGeometry(t,b,h,8),m,y)
 tier(0,.63,.78,.44,stone);tier(.25,.65,.68,.08,brass)
 tier(.57,.29,.42,.6,stone);tier(.84,.52,.34,.1,brass)
 tier(.94,.51,.52,.11,stone);tier(1,.47,.5,.035,glow)
 const ring=(w,m)=>mount(spindle,new T.TorusGeometry(w,.033,6,cpu?16:36),m,0)
 const hoops=ring(.49,brass);hoops.rotation.z=PI/8
 if(r===8){
  // Bamboo gauges • drinking cups, water threads and articulated pipes.
  for(let j=-1;j<=1;j++){
   const bamboo=mount(spindle,new T.CylinderGeometry(.074,.088,.81-j*.1,8),brass,0,.18*j)
   bamboo.rotation.z=kind===2?.94:.18*j
   mount(spindle,new T.OctahedronGeometry(.065),glow,.27*j,j*.21,.14)
  }
  if(kind===1)for(let j=-2;j<=2;j++)mount(spindle,new T.BoxGeometry(.75,.022,.04),glow,j*.135,.02,.12)
 }else if(r===9){
  if(kind===0){
   for(let j=0;j<8;j++){
    const a=j*PI/4
    mount(spindle,new T.BoxGeometry(.12,.32,.34),brass,.39*cos(a),.39*sin(a)).rotation.z=-a
   }
   ring(.21,glow)
  }else if(kind===1){
   mount(spindle,new T.BoxGeometry(1.06,.06,.06),brass,.21)
   for(let j of [-1,1]){
    mount(spindle,new T.CylinderGeometry(.012,.012,.47,5),glow,0,j*.4)
    mount(spindle,new T.CylinderGeometry(.18,.08,.09,8),brass,-.24,j*.4)
   }
  }else{
   mount(spindle,new T.BoxGeometry(.39,1.16,.22),stone,0)
   for(let j=-3;j<=3;j++)mount(spindle,new T.BoxGeometry(j%2?.17:.31,.026,.24),glow,j*.13)
  }
 }else if(r===10){
  ring(.37,glow).rotation.x=.65
  ring(.61,brass).rotation.y=1.12
  mount(spindle,new T.IcosahedronGeometry(.14),glow,0)
  if(kind===0)mount(spindle,new T.CylinderGeometry(.16,.09,1.22,10),brass,0).rotation.z=-.99
  if(kind===2)mount(spindle,new T.BoxGeometry(.046,.49,.05),glow,.23).rotation.z=.29
 }else if(kind===0){
  ring(.35,glow).rotation.y=PI/2
  mount(spindle,new T.OctahedronGeometry(.19),glow,0).scale.y=1.45
 }else if(kind===1){
  mount(spindle,new T.CylinderGeometry(.045,.1,1.29,6),brass,0)
  for(let s of [-1,1])mount(spindle,new T.OctahedronGeometry(.117),glow,.62*s)
  ring(.29,brass).rotation.x=.71
 }else{
  for(let k=0;k<5;k++){
   let theta=2*k*PI/5
   const mark=mount(spindle,new T.OctahedronGeometry(.11),glow,cos(theta)*.25,sin(theta)*.25)
   mark.scale.y=1.85;mark.rotation.z=-theta
  }
 }
 if(r===0){
  for(let s of [-1,1])mount(site,new T.ConeGeometry(.15,.69,5),brass,1.24,s*.5).rotation.z=-s*.23
 }else if(r===1){
  for(let k=0;k<8;k++)mount(spindle,new T.ConeGeometry(.083,.19,4),brass,.55*cos(k*PI/4),.55*sin(k*PI/4)).rotation.z=-k*PI/4
 }else if(r<8)for(let k=0;k<7;k++){
  const theta=k*2*PI/7,leaf=mount(site,new T.OctahedronGeometry(.155),brass,1.04,.47*sin(theta),.47*cos(theta))
  leaf.rotation.order='YXZ';leaf.rotation.y=theta;leaf.rotation.x=.81;leaf.scale.y=2.43
 }
 a.solid=true
 return t=>{spindle.position.y=1.65+.066*sin(t*1.7+i);spindle.rotation.y=.51*t+i}
}
async function voyageModels(){
 const response=await fetch(new URL('./voyage.glb.gz',import.meta.url))
 if(!response.ok)throw Error('区域模型加载失败 '+response.status)
 let data=await response.arrayBuffer()
 if(new Uint8Array(data)[0]===31){
  data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }
 return new GLTFLoader().parseAsync(data,'')
}
export async function adventure({scene,cpu,pos,camera,land,ready,action,icon,data,save,enemies,boxes}){
 const story=chronicle(data,save),locations=new Map(),interiors=[],[roomFile,annex,expansion]=await Promise.all([
  new GLTFLoader().loadAsync('rooms.glb'),new GLTFLoader().loadAsync('halls.glb'),voyageModels()
 ])
 const models=new Map(),air=[]
 expansion.scene.traverse(o=>{
  if(o.isMesh){
   o.material.side=T.DoubleSide
   o.material.roughness=.66
   o.receiveShadow=true
   o.userData.fixed=true
   models.set(o.name,o)
  }
 })
 const {makeNPC}=await import('./npc.js')
 let room=-1,focus=null,chosen=-1,viewQuest=story.s.track
 function add(key,title,x,z,inside=-1,obj=null){
  let p=inside===-1?new V(x,land.floorY(x,z),z):new V(x,0,z)
  let label=document.createElement('span');label.hidden=true;$('#markers').append(label)
  let marker={key,p,title,inside,obj,label}
  locations.set(key,marker)
  return marker
 }
 function place(key,x,z){
   const o=(models.get(key)||annex.scene.getObjectByName(key)).clone()
   o.position.set(x,land.floorY(x,z),z)
   o.userData.fixed=true;o.userData.cpuDistance=90
   o.receiveShadow=o.castShadow=true
   scene.add(o)
   return o
 }
 for(let [i,[name,key,x,z,angle,scale]] of shops.entries()){
  const room=new T.Scene(),mesh=i>=6?models.get(key):(i<3?roomFile:annex).scene.getObjectByName(key)
  room.userData.indoor=true;room.name=key;room.background=new T.Color(0x483a32)
  mesh.userData.fixed=true
  mesh.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.material.side=T.DoubleSide;o.material.roughness=.78}})
  room.add(mesh,new T.HemisphereLight(0xfff1d4,0xbec7f2,1.42))
  let sun=new T.DirectionalLight(0xffecd1,1.05);sun.position.set(-3,5,3);sun.castShadow=true;sun.shadow.normalBias=.018;sun.shadow.mapSize.set(1024,1024);room.add(sun)
  for(let [u,y,w,l,c] of [[0,3.7,.2,17,0xffdc94],[-2.6,3.1,-1.7,9,0xffc57a],[2.6,3.1,1.7,11,0xffe6b7],[2.6,2.5,-1.7,6,0xaccfff]]){
   let light=new T.PointLight(c,l,9,2);light.position.set(u,y,w);room.add(light)
  }
  function clue(index,u,v,inside=i){
   const [title,note]=notes[index-15]
   add('b'+index,title,u,v,inside).note=note
  }
  if(i<6){
   room.add(models.get('Annex'+i))
   for(const j of [0,1])clue(15+2*i+j,(j?1:-1)*(i<3?2.1:3.5),i<3?3.11:3.45)
  }
  if(i>=6){
   const r=i-6,first=27+5*r
   place('Front'+r,x,z)
   place('Garden'+r,x,z)
   place('Station'+r,x-4,z+6)
   clue(first+4,x-4,z+6,-1)
   for(let j=0;j<4;j++)clue(first+j,(j%2?1:-1)*3.55,j<2?1.6:-1.6)
   const accent=new T.PointLight(shops[i][7],18,6,2)
   accent.position.set(0,2.6,-3);room.add(accent)
  }else if(i<3){
   const desks=annex.scene.getObjectByName('Desk'+i)
   desks.scale.set(.68,1,.68);desks.userData.fixed=true
   room.add(desks)
  }else{
   place(key+'Gate',x,z)
   place(key+'Site',x-3.7,z+6)
   const site=add('b'+(9+i),halls[i-3][7],x-3.7,z+6)
   site.note=halls[i-3][8]
   for(const [dx,dz] of [[3.7,4],[3.9,6.25],[2.35,6.65],[-3.95,2],[-4,0],[3.98,-.8]]){
    place(key+'Bed',x+dx,z+dz)
   }
   // Uneven paving follows the actual terrain in both render modes.
   const path=new T.InstancedMesh(new T.CylinderGeometry(.5,.55,.14,7),
    new T.MeshStandardMaterial({color:[0xb9ad92,0xb88360,0x989eb8][i-3]}),18)
   for(let j=0;j<18;j++){
    const u=x+(j%2-.5)*.96+.12*sin(j),v=z+3.58+.55*Math.floor(j/2)
    const m=new T.Matrix4().makeScale(1.08,1,.64)
    m.setPosition(u,land.floorY(u,v)-.043,v);path.setMatrixAt(j,m)
   }
   path.receiveShadow=true;path.computeBoundingSphere();scene.add(path)
  }
  if(i<6)for(const j of [0,1]){
   const a=add('b'+(2*i+j),benches[i][2*j],(j?1:-1)*(i<3?1.66:3.5),i<3?.75:1.1,i)
   a.note=benches[i][2*j+1]
  }
  const climate=i>=6?i-6:i>=3?i+5:11
  const insideAir=hallWeather(room,new V(),climate,true,cpu)
  const origin=new V(x,land.floorY(x,z),z)
  const outsideAir=hallWeather(scene,origin,climate,false,cpu)
  air.push((t,current)=>{
   insideAir(t,current===i)
   outsideAir(t,current<0&&dist(origin,pos)<36)
  })
  interiors.push(room)
  let entry=add('d'+i,name,x+sin(angle)*scale*3.65,z+cos(angle)*scale*3.65)
  entry.yaw=angle
  entry.out=ready(x+sin(angle)*(3.13*scale+2.8),z+cos(angle)*(3.13*scale+2.8),.53)
  add('x'+i,'返回'+(shops[i][6]||'云栖镇'),0,4.68,i)
 }
 for(let [i,x,z,j] of [[0,-1.9,32.2,-1],[1,0,-1.85,0],[2,0,-1.85,1],[3,0,-1.85,2],[4,-19,72,-1],[5,-43,12,-1],...outposts,...staff,...residents]){
   let actor=travelerNPC(makeNPC,i),a=add('n'+i,people[i][0],x,z,j,actor)
   actor.userData.npc=true;actor.userData.cpuDistance=29
   actor.position.copy(a.p);(j===-1?scene:interiors[j]).add(actor)
 }
 const devices=[]
 for(let [i,[title,x,z]] of relics.entries()){
  const a=add('l'+i,title,x,z)
  if(i>=3)devices.push(instrument(scene,a,i-3,cpu))
 }
 function relevant(i=story.s.track,fromMap=false){
   let key=story.route(i)
   if(!key)return null
   let target=locations.get(key)
   if(key.startsWith('hunt')){
    const region=+key.slice(4)
    const list=enemies.filter(e=>regionOf(e)===region)
    const nearest=list.filter(e=>e.hp>0).sort((a,b)=>dist(a.p,pos)-dist(b.p,pos))[0]
    target={p:nearest?.p||list[0]?.home||locations.get('n'+(6+2*region)).p,key,inside:-1,title:nearest?'区域魔物':'等待魔物重现'}
   }
   if(key==='boss')target={p:enemies[6].p,key,inside:-1,title:'守夜星灵'}
   if(key==='forest'||key==='treasure'){
    let list=key==='forest'?enemies.filter(e=>[4,5,9].includes(e.i)&&e.hp>0):boxes.filter(b=>!data.looted.includes(b.i))
    let obj=list.sort((a,b)=>dist(a.p,pos)-dist(b.p,pos))[0]
    target={p:obj?.p||locations.get('n5').p,key,inside:-1,title:key==='forest'?(obj?'林地魔物':'等待魔物重现'):'未开启的宝箱'}
   }
   if(target&&fromMap)return target.inside!==-1?locations.get('d'+target.inside):target
   if(target&&target.inside!==room)return locations.get(room===-1?'d'+target.inside:'x'+room)
   return target
 }
 function nearest(){
   let found=null,least=100
   for(let a of locations.values()){
    if(a.inside!==room)continue
    let d=dist(a.p,pos),limit=a.key[0]==='d'?2.65:a.key[0]==='x'?2.1:2.75
    if(abs(a.p.y-pos.y)<2.45&&d<least&&d<limit){found=a;least=d}
   }
   return found
 }
 function drawMarkers(){
  let target=relevant()
  for(let a of locations.values()){
   let d=dist(a.p,pos),label=a.label,primary=a===target
   let inRange=room===a.inside&&d<(a.obj?12:a.key[0]==='d'?19:10)
   label.hidden=true
   if(!inRange&&!primary||focus)continue
   if(!primary&&d<1.1)continue
   let p=a.p.clone();p.y+=a.note?1.57:a.obj?2.06:a.key[0]==='l'?2.95:2.6;p.project(camera)
   if(p.z<0||p.z>1||abs(p.x)>.94||p.y>.92||p.y<-.8)continue
   const available=story.entries(a.key).length>0
   label.hidden=false;label.className=primary?'primary':available?'available':''
   label.style.left=(p.x+1)*50+'%';label.style.top=(1-p.y)*50+'%'
   const text=(primary?'✦　':available?'◇　':'')+a.title
   if(label.textContent!==text)label.textContent=text
  }
 }
 function animate(t,dt){
   for(let tick of air)tick(t,room)
   for(let tick of devices)tick(t)
   for(let a of locations.values())if(a.obj){
    let visible=a.inside===room&&dist(pos,a.p)<31
    a.obj.visible=visible;if(!visible)continue
    let desired=dist(pos,a.p)<6?atan2(pos.x-a.p.x,pos.z-a.p.z):.25*sin(.5*t)
    let diff=desired-a.obj.rotation.y
    a.obj.rotation.y+=atan2(sin(diff),cos(diff))*min(1,dt*6)
    a.obj.userData.talk(t,focus===a)
   }
 }
 function wall(x,z,y=0,cam=false){
  if(room<0)return false
  if(room>=3){
   const pad=cam?.16:.36
   return abs(x)>4.92-pad||z>5.13-pad||z< -2.62+pad||
    ((!cam||y<2.23)&&(room>=6?
      abs(abs(x)-3.55)<.85+pad&&abs(abs(z)-1.6)<.64+pad:
      abs(abs(x)-3.5)<.75+pad&&(abs(z-1.1)<.51+pad||abs(z-3.45)<.41+pad)))||
    (cam&&(y>4.65||y<.16))
  }
  if(abs(x)>1.52-(cam?.14:.32)&&abs(z-3.11)<.69&&(!cam||y<1.9))return true
  if(abs(x)>1.16-(cam?.1:.28)&&abs(z-.75)<.62&&(!cam||y<1.75))return true
  if(cam)return abs(x)>3.45||abs(z)>4.23||y>4.25||y<.16||abs(x)>2&&y<2.4||z<-2.92&&y<2.65
  return abs(x)>1.69||z< -2.61||z>3.66
 }
 function occupied(x,z,r=.62){
  for(let a of locations.values())if((a.obj||a.solid)&&room===a.inside&&hypot(x-a.p.x,z-a.p.z)<r+(a.solid?.45:0))return true
  return false
 }
 function switchRoom(n,hero){
   const prev=room;room=n
   let yaw=0
   if(n>=0){
    interiors[n].add(hero);pos.set(0,0,n>=3?2.78:1.65)
    const visited=data.rooms??=[];if(!visited.includes(n)){visited.push(n);save()}
   }else if(prev>=0){
     let a=locations.get('d'+prev);scene.add(hero);pos.copy(a.out);yaw=a.yaw+PI
   }
   hero.rotation.y=yaw
   document.body.classList.toggle('indoors',n>=0)
   for(let e of enemies)e.bar.hidden=true
   for(let a of locations.values())a.label.hidden=true
   return yaw
 }
 function prompt(a){
  if(!a)return ''
  let labels={b:'查看 · ',d:'进入',n:'交谈 · ',l:'调查',x:''}
  return labels[a.key[0]]+a.title
 }
 // Speech normally advances its first button. Let a focused option or a
 // numbered answer take precedence, even when the player has no pointer.
 window.addEventListener('keydown',e=>{
  if(!focus||$('#speech').hidden||e.ctrlKey||e.altKey||e.metaKey)return
  const digit=/^(?:Digit|Numpad)([1-9])$/.exec(e.code)
  const button=digit?$('#speech [data-answer="'+(Number(digit[1])-1)+'"]'):
   ['KeyF','Enter','Space'].includes(e.code)&&$('#speech button:focus')
  if(!button)return
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat)button.click()
 },true)
 function dialogue(a,i=-1){
  focus=a;chosen=i
  let n=+a.key.slice(1),who=a.note?[a.title,'调查',a.note]:a.obj?people[n]:[a.title,'调查',['铜盘上刻着星座的名字，镜筒朝着北方。','蓝色晶体发出低沉的回响。','微风吹过金铃，铃下是一层细砂。'][n]??relics[n][3]]
  let choices=story.entries(a.key),current=i>=0?story.detail(i,a.key):null
  const pending=tales.findIndex((_,j)=>!story.locked(j)&&story.current(j)?.[0]===a.key&&!story.can(j))
  let say=current?.[2]??(pending>=0?'还差一点，等你回来再聊吧。'+story.goal(pending):who[2])
  if(!current&&choices.length&&a.obj&&n<6)say=['风里有封信，等了好久，才等到你。','欢迎来到风笛旅店。要喝碗热汤，还是有信要交给我？','这边请，小心别碰倒那架星盘。','来看看这批新出窑的瓷器吧。','再过两次潮水，我又要出航了。','轻一点，别惊了树上的雀儿。'][n]
  let opts=current?action('commit',current[3],i,'gold'):choices.map(j=>action('topic',(tales[j].main?'主线':'支线')+' · '+tales[j].title,j,tales[j].main?'gold':'')).join('')
  const puzzle=current?.[5]
  if(puzzle?.question&&!story.solved(i)){
   say=puzzle.question
   opts=puzzle.choices.map((text,j)=>'<button class="pill" data-answer="'+j+'">'+(j+1)+' · '+text+'</button>').join('')
  }
  if(!current&&a.key==='n1')opts+=action('rest','喝碗热汤')
  $('#speech').innerHTML='<article><h2>'+who[0]+' <small>　'+who[1]+'</small></h2><p>'+say+'</p><div class="row">'+opts+action('close',current?'稍后再来':'离开','','leave')+'</div></article>'
  $('#speech').hidden=false
  for(const button of $('#speech').querySelectorAll('[data-answer]')){
   button.onclick=()=>{
    if(story.solve(i,a.key,+button.dataset.answer))dialogue(a,i)
    else $('#speech p').textContent=puzzle.question+'　提示 · '+puzzle.hint
   }
  }
 }
 function open(a){
  let choices=story.entries(a.key)
  dialogue(a,choices.length===1&&a.key!=='n1'?choices[0]:-1)
 }
 function talkCamera(cam,hero){
  if(!focus?.obj)return false
  let p=focus.p,d=pos.clone().sub(p).setY(0)
  if(d.length()<.01)d.set(0,0,1)
  d.normalize();let right=new V(d.z,0,-d.x)
  const gaze=p.clone().add(new V(0,1.04,0))
  let eye=p.clone().addScaledVector(d,2.16).addScaledVector(right,.58)
  eye.y=p.y+1.54
  for(let i=0;i<6;i++){
   if(room>=0?!wall(eye.x,eye.z,eye.y,true):!land.blocked(eye.x,eye.z,eye.y,.1,true)&&land.floorY(eye.x,eye.z)<eye.y-.18)break
   eye.lerp(gaze,.135)
  }
  hero.visible=false;cam.position.copy(eye);cam.lookAt(gaze);cam.updateMatrixWorld();return true
 }
 function routeFor(i){
   const r=story.route(i)
   if(locations.has(r))return locations.get(r).inside
   return -1
 }
 // Journal survey buttons select one of several open routes. The existing
 // page action redraws the journal after this delegated handler sets the pin.
 $('#panel').addEventListener('click',e=>{
  const pin=e.target.closest('[data-pin]')
  if(pin)story.track(+pin.dataset.n,pin.dataset.pin)
 })
 function log(i=story.s.track){
  viewQuest=i
  let q=tales[i],n=story.s.steps[i],active=story.current(i),key=story.route(i),index=localities[key]??(key==='forest'?3:null)
  const chapterOrder=tales.map((_,j)=>j).sort((a,b)=>Number(!!tales[b].main)-Number(!!tales[a].main))
  const body='<div class="chapters">'+chapterOrder.map(j=>{
   const state=story.done(j)?'✓ 已完成':story.locked(j)?'待解锁':story.s.track===j?'正在追踪':story.s.steps[j]?'进行中':'可接取'
   return '<button data-do="page" data-n="'+j+'" class="'+(j===i?'picked':'')+'"><small>'+(tales[j].main?'主线':'支线')+'　'+state+'</small>'+tales[j].title+'</button>'
  }).join('')+'</div>'
  requestAnimationFrame(()=>$('.chapters .picked')?.scrollIntoView({inline:'nearest',block:'nearest'}))
  const destination=routeFor(i)
  let list=q.steps.map(([,label,,,,part],j)=>{
   const state=j<n?'passed':j===n?'pending':''
   const title=j===n&&!part?.sites?story.goal(i):label
   let extra=''
   if(part?.sites&&j<=n){
    const marked=story.record(i,j)
    const actions=part.sites.map(([k,name])=>{
     if(marked.includes(k))return '<span class="passed">✓ '+name+'</span>'
     if(j<n)return ''
     return '<button class="pill '+(key===k?'gold':'')+'" data-do="page" data-n="'+i+'" data-pin="'+k+'">'+(key===k?'✦ ':'')+name+'</button>'
    })
    extra=(j===n?'　'+marked.length+'/'+part.need+(part.need>1?' · 顺序不限':' · 选择后保留结果'):'')+'<div class="row">'+actions.join('')+'</div>'
   }
   return '<li class="'+state+'">'+(j<n?'✓　':j===n?'✦　':'◇　')+title+extra+'</li>'
  }).join('')
  let buttons=active?action('follow','追踪目标',i,'gold')+(destination>=0?action('doorway','前往'+shops[destination][0],destination):index!=null?action('guide','传送至'+places[index],index):action('map','查看地图')):''
  if(story.locked(i)){
   list='<li class="pending">'+story.goal(i)+'</li>'
   buttons=action('page','查看前章',q.after,'gold')
  }
  return '<div class="split log">'+body+'<article><h2>'+q.title+'</h2><p>'+q.intro+'</p><ul>'+list+'</ul><p class="prize">'+(active?'完成奖励':'已领取')+'　星晶 × '+q.money+'　阅历 × '+q.xp+'</p><div class="row">'+buttons+'</div></article></div>'
 }
 function summary(){
  let i=story.s.track,target=relevant(i)
  if(!target)return ['海岸漫游','任务已完成 · 宝箱 '+data.looted.length+'/'+boxes.length]
  let desc=target.key.startsWith('d')?'进入'+target.title:target.key.startsWith('x')?target.title:story.goal(i)
  return [tales[i].title,desc+' · '+Math.ceil(dist(target.p,pos))+' m']
 }
 function symbols(ctx,s,big){
  ctx.save()
  const openSites=new Set(story.pending().map(([key])=>key))
  for(let a of locations.values()){
   if(a.inside!==-1)continue
   let x=a.p.x*s,y=a.p.z*s
   if(openSites.has(a.key)){
    ctx.strokeStyle='#ffce58';ctx.lineWidth=4
    ctx.beginPath();ctx.arc(x,y,11,0,PI*2);ctx.stroke()
   }
   ctx.beginPath();ctx.arc(x,y,a.key[0]==='d'?8:5,0,PI*2);ctx.fillStyle=a.key[0]==='d'?'#fff5dd':'#c6ffea';ctx.fill();ctx.strokeStyle='#22465b';ctx.lineWidth=2;ctx.stroke()
  }
  let target=relevant(story.s.track,true)
  if(target){
    let {x,z}=target.p;ctx.translate(x*s,z*s)
    ctx.fillStyle='#ffcf50';ctx.strokeStyle='#744022';ctx.lineWidth=2
    ctx.beginPath();for(let i=0;i<8;i++){let r=i%2?6:17;ctx.lineTo(cos(i*PI/4)*r,sin(i*PI/4)*r)}ctx.closePath();ctx.fill();ctx.stroke()
  }
  ctx.restore()
 }
 return {story,locations,relevant,nearest,drawMarkers,animate,wall,occupied,switchRoom,prompt,open,dialogue,talkCamera,log,summary,symbols,
   get room(){return room},get area(){return interiors[room]||scene},get name(){return shops[room]?.[0]},get focus(){return focus},get chosen(){return chosen},get page(){return viewQuest},
   clear(){focus=null;chosen=-1;$('#speech').hidden=true}}
}
