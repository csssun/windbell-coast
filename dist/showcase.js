import * as T from 'three'
import {magic,skills} from './magic.js'
import {makeHero} from './hero.js'
import {mob} from './props.js'
import {habits,warning} from './encounter.js'

// A second scene draws into the game's existing context. All preview effects are
// local, so they cannot change health, quest counters, cooldowns or unlocks.
export function showcase(renderer,panel,names,species,tints,enemies,spots,lv,rarity){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.04,120)
 scene.userData.indoor=true
 scene.background=new T.Color(0x101c35)
 const sun=new T.DirectionalLight(0xffeddb,2.48),rim=new T.DirectionalLight(0xaedfff,2.38)
 sun.position.set(3,6,4);rim.position.set(-3,3,-3)
 scene.add(sun,rim,new T.HemisphereLight(0xe8f5ff,0xdac3ff,1.76))
 function tile(g,c,height){
  let m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.y=height;m.userData.fixed=true;scene.add(m);return m
 }
 tile(new T.SphereGeometry(55,48,24),0x101d33,0)
 tile(new T.CircleGeometry(35,96).rotateX(-Math.PI/2),0x142a44,-.035)
 tile(new T.CircleGeometry(1.46,128).rotateX(-Math.PI/2),0x244562,-.014)
 for(let r of [1.18,1.36,1.4,3,5,8,12])tile(new T.RingGeometry(r,r+.012,128).rotateX(-Math.PI/2),r<1.4?0xe9c889:0x3c6482,-.009)
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(.016),new T.MeshBasicMaterial({color:0xb1def4}),250)
 const tmp=new T.Object3D()
 for(let i=0;i<250;i++){
  tmp.position.set(8*Math.sin(i*2.4),.32+i%19*.53,8*Math.cos(i*2.4));tmp.scale.set(.68,1+(i%5)*.45,.68);tmp.updateMatrix();dust.setMatrixAt(i,tmp.matrix)
 }
 scene.add(dust)
 let analysisView=false,portrait=false,trial,object,model=-1,isMob=false,clock=0,angle=0,tilt=.08,distance=1,spell=0,elapsed=10,drag,fx=magic(scene,()=>0,()=>{},()=>{}),wide=0
 function releasePreview(model){
  const assets=new Set()
  model.traverse(o=>{
    if(!o.isMesh)return
    for(const v of [o.geometry,o.material,o.skeleton,o.isSkinnedMesh&&o.material.map])if(v)assets.add(v)
  })
  for(const v of assets)v.dispose()
 }
 function reset(){
  panel.classList.remove('museum')
  if(!object)return
  trial?.fx.dispose();trial=null
  scene.remove(object);releasePreview(object)
  object=null;drag=null;model=-1
  for(let i=0;i<6;i++)fx.update(10)
 }
 function present(monster,i){
  const retain=object&&!isMob&&!monster&&portrait
  reset()
  if(!retain){portrait=false;analysisView=false}
  isMob=monster;model=(i+16)%16
  const j=model,roster=monster?species:names
  object=monster?mob(j):makeHero(j);object.rotation.y=monster?0:Math.PI
  object.userData.player=true;scene.add(object)
  const bb=new T.Box3().setFromObject(object)
  const size=bb.getSize(new T.Vector3())
  if(monster)object.scale.setScalar(Math.min(1.92/size.y,2.65/size.x,1.6))
  clock=0;elapsed=10;wide=0
  if(!retain){angle=.14;tilt=.09;distance=1}
  const matches=enemies.filter(e=>e.kind===j).sort((a,b)=>a.level-b.level)
  if(monster){
   const {kind,reach,windup}=matches[0]
   trial={kind,reach,windup,hp:1,maxHP:1,p:object.position,attack:0}
   trial.fx=warning(scene,()=>0,trial)
  }
  const info=monster?matches.map(e=>{
   let p=e.home,near=spots.slice().sort((a,b)=>Math.hypot(p.x-a[1],p.z-a[2])-Math.hypot(p.x-b[1],p.z-b[2]))[0]
   return '<p><strong>'+['普通','精英','首领'][e.type]+'　Lv.'+e.level+'</strong>　'+near[0]+'附近　生命 '+e.maxHP+'</p>'
  }).join(''):'<p>'+rarity(j)+'　'+(lv(j)?'Lv.'+lv(j):'未获得 · 仅供预览')+'</p>'
  panel.classList.add('museum')
  panel.innerHTML='<div class="lens"></div><div class="guideHead"><button data-mode="0" class="'+(!monster?'picked':'')+'">旅人试演</button><button data-mode="1" class="'+(monster?'picked':'')+'">魔物图鉴</button><button aria-label="关闭" data-do="close">×</button></div>'+
   '<section class="dossier"><small>风 铃 海 岸　 /　'+String(j+1).padStart(2,'0')+'　·　16</small><h2>'+roster[j]+'</h2>'+info+(monster?'<p class="habit">'+habits[j]+'</p><button data-fx="0">◇　演示攻击范围</button>'+(j>=14?'<button data-fx="1">◆　半血阶段</button>':''):skills[j].map((s,i)=>'<button data-fx="'+i+'"><strong>'+('ERQ'[i])+'　'+s.name+'</strong><span>'+s.desc+'</span></button>').join(''))+'</section>'+
   '<div class="picker">'+roster.map((n,i)=>'<button data-index="'+i+'" class="'+(j===i?'picked':'')+'">'+n+'</button>').join('')+'</div><div class="turnHint">拖动旋转　·　滚轮缩放　·　← → 切换</div>'
  panel.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>present(b.dataset.mode==='1',0))
  panel.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>present(monster,+b.dataset.index))
  panel.querySelector('.picked[data-index]').scrollIntoView({inline:'center',block:'nearest'})
  panel.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>play(+b.dataset.fx))
  if(!monster){
   const views=document.createElement('div')
   views.className='modelViews'
   const current=object
   const status=panel.querySelector('.turnHint')
   const instructions=status.textContent
   status.textContent='正在载入旅人…'
   current.userData.ready.then(()=>{
    if(object===current)status.textContent=instructions
    else releasePreview(current)
   }).catch(err=>{
    console.error(err)
    if(object===current)status.textContent='旅人载入失败，请重新选择'
   })
   const updateView=()=>{
    current.userData.showHair(!analysisView)
    const toggle=views.querySelector('[data-hair]')
    if(toggle){
     toggle.textContent=analysisView?'显示发型':'隐藏发型'
     toggle.setAttribute('aria-pressed',String(analysisView))
    }
   }
   for(const [i,title] of ['正面','侧面','背面','面部','隐藏发型'].entries()){
    const b=document.createElement('button')
    b.textContent=title
    if(i===4)b.dataset.hair=''
    b.onclick=()=>{
     if(i===4){
      analysisView=!analysisView
      if(!portrait){portrait=true;distance=.245;angle=0;tilt=.025}
      updateView()
      return
     }
     analysisView=false
     updateView()
     portrait=i===3
     angle=[0,Math.PI*.5,Math.PI,.19][i]
     tilt=portrait?.05:.01
     distance=portrait?.245:1.04
    }
    views.appendChild(b)
   }
   const atelier=document.createElement('button')
   atelier.textContent='衣装室 ↗'
   atelier.setAttribute('aria-label','在新标签页打开当前旅人的衣装室')
   atelier.onclick=()=>window.open('./atelier.html?slot='+j,'_blank','noopener')
   views.appendChild(atelier)
   panel.appendChild(views)
   updateView()
  }
  const lens=panel.querySelector('.lens')
  lens.onpointerdown=e=>{drag=[e.clientX,e.clientY];lens.setPointerCapture(e.pointerId)}
  lens.onpointermove=e=>{
   if(!drag)return
   angle-=(e.clientX-drag[0])*.009;tilt=T.MathUtils.clamp(tilt+(e.clientY-drag[1])*.006,.005,1.1)
   drag=[e.clientX,e.clientY]
  }
  lens.onpointerup=lens.onpointercancel=()=>drag=null
  lens.onwheel=e=>{distance=T.MathUtils.clamp(distance+e.deltaY*.00085,isMob?.46:.245,1.55);e.preventDefault()}
 }
 function play(k){
  if(isMob&&k!==0&&(model<14||k!==1))return
  if(analysisView)panel.querySelector('[data-hair]')?.click()
  if(portrait){portrait=false;distance=1}
  spell=k;elapsed=0
  if(isMob){
   object.position.set(0,0,0)
   trial.hp=k===1?.4:1
   trial.attack=trial.windup
   trial.fx.begin(new T.Vector3(0,0,Math.min(4,trial.reach*.84)))
  }else{
   for(let j=0;j<5;j++)fx.update(10)
   fx.cast(model,k,new T.Vector3(),new T.Vector3(0,0,1))
  }
 }
 function key(code){
  if(code==='ArrowRight'||code==='ArrowLeft')present(isMob,model+(code==='ArrowLeft'?-1:1))
  const index=['KeyE','KeyR','KeyQ'].indexOf(code)
  if(index>=0)play(index)
 }
 function draw(dt){
  clock+=dt;elapsed+=dt;dust.rotation.y=clock*.042
  if(isMob){
   if(trial.attack>0){
    trial.attack=Math.max(0,trial.windup-Math.max(0,elapsed-.34)*trial.windup/2.55)
    trial.fx.update((p,x,z)=>{p.x+=x;p.z+=z})
   }else if(elapsed>3)object.position.z*=Math.exp(-dt*9)
   object.userData.animate(clock,1-trial.attack/trial.windup,0)
  }
  else object.userData.animate(clock,0,elapsed<.52?elapsed/.52:0,false,{slot:spell,idle:clock})
  fx.update(dt)
  wide+=((elapsed<3.5?1:0)-wide)*Math.min(1,dt*(elapsed<3.5?7:3.5))
  const aspect=cam.aspect=innerWidth/innerHeight,narrow=aspect<.88
  const range=isMob?(model===12||model===15?18:model>=9?14:trial.reach*2.8+3.8):13.82
  const focus=isMob?(model===15?4:model===12||model<9?0:2.9):3.8
  const d=(4.12*distance*(1-wide)+wide*range)*(narrow?1.7:1),a=angle+wide*1.83,v=tilt+(isMob?.72:.34)*wide
  const center=new T.Vector3(0,(isMob?1.01:.91)+(isMob?Math.max(0,1-distance)*.91:0)+wide*.25,focus*wide)
  if(!isMob && distance<1 && object.userData.focus){
   const face=object.userData.focus.getWorldPosition(new T.Vector3())
   center.lerp(face,Math.min(1,(1-distance)/.755)*(1-wide))
  }
  cam.position.set(Math.sin(a)*d*Math.cos(v),Math.sin(v)*d,Math.cos(a)*d*Math.cos(v)).add(center)
  cam.lookAt(center);cam.updateProjectionMatrix()
  cam.projectionMatrix.elements[8]=narrow?0:.25;cam.projectionMatrix.elements[9]=narrow?-.24:0
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  scene.userData.portrait=portrait
  renderer.render(scene,cam)
 }
 return {present,reset,key,draw}
}
