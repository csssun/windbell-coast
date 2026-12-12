import * as T from 'three'
import {world,ground,clamp,spots,road} from './land.js'
import {makeHero} from './hero.js'
import {software} from './cpu.js'
import {magic,skills} from './magic.js'
import {atmosphere} from './air.js'
const $=s=>document.querySelector(s),canvas=$('#world'),V=T.Vector3,{min,max,hypot,PI,sin,cos,abs,atan2,round}=Math
const cpu=!canvas.getContext('webgl2',{antialias:true}),renderer=cpu?software(canvas):new T.WebGLRenderer({canvas,antialias:true})
const scene=new T.Scene,camera=new T.PerspectiveCamera(51,1,.065,650)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
scene.fog=new T.FogExp2(0xb7def0,.008)
scene.add(new T.HemisphereLight(0xfffaff,0xc1c5ee,1.72))
let sun=new T.DirectionalLight(0xfff2d8,2.17);scene.add(sun,sun.target);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:.5,far:180});sun.shadow.normalBias=.028;sun.shadow.bias=-.00015;sun.shadow.mapSize.set(2048,2048)
const land=await world(scene,cpu),sky=await atmosphere(scene,camera,renderer,ground,cpu)
const names='汐羽 烬川 星弥 凛夜 曜姬 森织 绯樱 玄汀 青萝 流焰 澜歌 晨央 霆霄 砾山 赤翎 幽衡'.split(' '),tints='64ffe1 ff7744 cf91ff 85d7ff ffce57 9bdf6d ff87c8 86a4ff 81ffbd f8934e 6acfff fff6b2 9e89ff d69155 ff5069 cf72ff'.split(' ').map(s=>'#'+s)
let data={team:[0,1,2,3],levels:[1,1,1,1,...Array(12).fill(0)],money:3200,xp:360,looted:[],pity:0,kills:0,visits:[0],sound:true,quality:1,cinema:true}
try{Object.assign(data,JSON.parse(localStorage.getItem('azureBell3')||'{}'))}catch{}
function save(){try{localStorage.setItem('azureBell3',JSON.stringify(data))}catch{}}
function resize(){camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?62:54;camera.updateProjectionMatrix();renderer.setPixelRatio(min(data.quality===1?1.5:.78,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
let id=data.team[0],hero=makeHero(id),pos=new V(0,land.floorY(0,36),36),yaw=0,pitch=.055,zoom=5.45,t=0
hero.userData.player=true;scene.add(hero)
let surge=0,pace=0,combatFocus=0
// Tree trunks already block the player. Test the wider, elevated crowns only
// against the camera boom, so the walker can still cross under low branches.
const crowns=land.trees.map(([x,z,s,k])=>{
 const pine=k===2
 return {x,z,y:ground(x,z)+(pine?3.58:4.16)*s,r:(pine?1.69:2.62)*s+.18,ratio:pine?.58:.91}
})
function clearCrowns(origin,ray,d){
 for(const tree of crowns){
   const dx=tree.x-origin.x,dz=tree.z-origin.z
   if(abs(dx)>d+tree.r||abs(dz)>d+tree.r)continue
   const dy=(tree.y-origin.y)*tree.ratio,vy=ray.y*tree.ratio
   const a=ray.x*ray.x+ray.z*ray.z+vy*vy,b=dx*ray.x+dz*ray.z+dy*vy
   const c=dx*dx+dy*dy+dz*dz-tree.r*tree.r,disc=b*b-a*c
   if(disc>0&&b>0&&c>0)d=min(d,max(2.08,(b-Math.sqrt(disc))/a-.12))
 }
 return d
}
function cameraStep(){
 const focus=sin(PI*surge/2.35),tilt=pitch+focus*.29+combatFocus*.135
 const origin=pos.clone().add(new V(0,1.45+focus*.45,0)),ray=new V(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt))
 let d=adv.room>=0?min(4.25,zoom):zoom+2.62*focus+pace*.46
 for(let j=.25;j<=d+.18;j+=.14){
 let v=origin.clone().addScaledVector(ray,j)
 if(adv.occupied(v.x,v.z,.28)&&v.y<2+(adv.room<0?land.floorY(v.x,v.z):0)){d=max(.08,j-.25);break}
 if(adv.room>=0?adv.wall(v.x,v.z,v.y,true):v.y<land.floorY(v.x,v.z)+.27||boxes.some(b=>dist(v,b.p)<.88&&v.y<b.p.y+1.12)||land.blocked(v.x,v.z,v.y,.24,true)){d=max(.08,j-.22);break}
 }
 if(adv.room<0)d=clearCrowns(origin,ray,d)
 camera.position.copy(origin).addScaledVector(ray,d)
 if(shake>.004){camera.position.y+=shake*sin(t*77);camera.position.x+=shake*cos(t*93)}camera.lookAt(origin);camera.updateMatrixWorld();hero.visible=d>1.92
 sun.target.position.copy(pos);sun.position.copy(pos).add(new V(-45,70,32))
}
function render(){
 hero.position.copy(pos)
 if(!adv.talkCamera(camera,hero))cameraStep()
 if(adv.room<0){land.update(t,pos);sky(t)}
 renderer.render(adv.area,camera);adv.drawMarkers()
}
import {warning,habits} from './encounter.js'
import {burst} from './burst.js'
import {showcase} from './showcase.js'
import {chest,mob} from './props.js'
import {adventure} from './adventure.js'
import {icon} from './icons.js'
const pic=i=>'background-image:url(faces'+(i>>2||'')+'.webp);background-position:'+(i%2*100)+'% '+(i%4>1?100:0)+'%'
const face=i=>'<i class="face" style="'+pic(i)+'"></i>'
const rarity=i=>i<6?'S':i<12?'SR':'SSR'
const lv=i=>data.levels[i],maximum=i=>900+lv(i)*100,boost=i=>1+(lv(i)-1)*.13+(i>=12?.22:i>=6?.1:0)
const cost=i=>lv(i)*45+35
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const assets=new Map([[id,hero]]),hp=names.map((_,i)=>maximum(i)),cool=names.map(()=>[0,0,0,0])
let keys={},padX=0,padY=0,state='',selection=id,dy=0,airborne=false,run=0,casting=0,cutTime=0,shake=0,lastDamage=-5,near=null,ac,timer,prev=0,frames=0,fps=0,since=0
function note(text){let el=$('#toast');el.textContent=text;el.style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>el.style.opacity=0,2300)}
function chime(freq=640,dur=.18,delay=0,amp=.06){
 if(!data.sound||!window.AudioContext)return
 ac??=new AudioContext();let time=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
 o.type='sine';o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*1.016,time+dur)
 g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(amp,time+.015);g.gain.exponentialRampToValueAtTime(.0001,time+dur)
 o.connect(g);g.connect(ac.destination);o.start(time);o.stop(time+dur)
}
function reward(){[523,659,784,1046].forEach((f,i)=>chime(f,.6,.095*i))}
function showHero(i){
 if(!lv(i))return
 hero.removeFromParent();let ang=hero.rotation.y
 if(!assets.has(i))assets.set(i,makeHero(i))
 hero=assets.get(i);hero.userData.player=true;hero.rotation.y=ang;adv.area.add(hero);id=i;casting=0;refresh()
}
function ready(x,z,rad=.5){
 for(let i=0;i<160;i++){
  let a=x+.035*i*sin(i*2.4),b=z+.035*i*cos(i*2.4)
  if(ground(a,b)>.45&&!land.blocked(a,b,-50,rad))return new V(a,land.floorY(a,b),b)
 }
 return new V(x,ground(x,z),z)
}
const boxes=[[2.1,31.7,0],[-9,-17,1],[10,7,1],[-18,19,0],[-48,8,2],[-57,-58,2],[-20,75,1],[6,48,0],[-33,-12,1],[-44,47,0],[-4,-43,2],[-68,32,1],[-84,-8,2],[-16,56,0],[-32,2,0],[-8,-6,0],[-23,-29,1],[-34,78,2],[-57,-227,0],[-1,-206,1],[26,-267,1],[-90,-252,2],[-26,-301,2],[-67,-190,1],[-279,17,0],[-223,38,1],[-196,-23,1],[-312,-8,2],[-248,-57,2],[-289,54,1],[-45,267,0],[11,288,1],[38,227,1],[-78,242,2],[-14,193,2],[-55,304,1]].map(([x,z,type],i)=>{
 let o=chest(type);o.position.copy(ready(x,z,.85));o.rotation.y=sin(i*6)*.65-.26;o.userData.cpuShadow=true;scene.add(o)
 return {o,i,type,p:o.position,open:+data.looted.includes(i)}
})
const species=['风灵','焰灵','守夜星灵','金钳潮蟹','铃伞菇','霜尾狐','夜翼蝠','流光水母','琥珀岩卫','翡翠甲虫','燃灯蛾','白棘山羊','蓝环章鱼','星盘机偶','霜冠鹿王','赤曜翼龙']
const enemies=[[-.4,23,0,1],[6,8,1,4],[-8,12,4,2],[-16,25,5,5],[-38,15,4,6],[-50,9,8,9],[-58,-49,2,15],[-51,-47,6,11],[-58,-38,8,12],[-45,-10,5,8],[-22,69,3,4],[-33,52,7,6],[-21,82,7,13],[-16,59,3,3],[-3,-39,6,10],[-77,13,1,9],[-79,30,8,16],[-32,4,0,5],[-15,40,9,3],[9,44,10,4],[4,-2,11,7],[-33,72,12,9],[-67,-37,13,13],[-66,-10,14,22],[-36,-58,15,28],[-45,41,11,10],[-68,26,9,8],[-27,-42,13,12],[-3,70,12,8],[-46,-24,10,11],[2,-222,5,6],[-61,-275,11,10],[-6,-279,14,16],[-72,-210,0,7],[13,-257,13,12],[-220,22,1,10],[-283,-31,8,13],[-228,-35,15,22],[-294,34,10,9],[-209,-13,13,15],[14,272,4,12],[-49,219,9,15],[6,215,12,24],[-60,284,7,11],[25,237,6,18]].map(([x,z,kind,level],i)=>{
 const type=level>=13?2:level>=7?1:0
 const speed=[2.3,2.1,1.9,1.8,1.55,3.6,3.1,1.65,1.32,1.92,1.7,2.38,1.6,1.63,2.52,2.1][kind]
 const reach=[5.6,7,5.7,4.8,8,7.3,7][kind-9]??(kind===7?4.6:kind===8?3.1:kind===2?3.6:2)
 const windup=kind>=14?1.65:reach>2?1.2:kind===5?.49:.72
 const scale=type===2?1.46:type===1?1.16:1
 let o=mob(kind),home=ready(x,z);o.position.copy(home);o.scale.setScalar(scale);scene.add(o)
 let bar=document.createElement('span');$('#bars').append(bar);bar.hidden=true
 let maxHP=round((225+level*40)*[1,1.23,1.7][type]*(kind>=14?1.43:kind===8?1.17:1))
 let tint=['#fffde9','#ffbd76','#ff8883'][type]
 bar.innerHTML='<b style="color:'+tint+'">'+['普通','精英','首领'][type]+' · Lv.'+level+'</b>　'+species[kind]+'<span class="hp"><i></i></span>'
 const e={o,home,i,type,kind,level,speed,reach,windup,scale,bar,hp:maxHP,maxHP,p:o.position,rest:0,attack:0,hurt:0,dead:0}
 e.fx=warning(scene,land.floorY,e)
 return e
})
const adv=await adventure({scene,cpu,pos,camera,land,ready,action,icon,data,save,enemies,boxes})
let idle=0,slot=3,interact=null,animTime=0
function changeRoom(i){
 close();yaw=adv.switchRoom(i,hero);pitch=i>=0?.115:.057
 dy=run=pace=surge=combatFocus=casting=0;airborne=false;keys={};near=interact=null
 $('#open').hidden=true;note(adv.name||'云栖镇');chime(349,.66);chime(523,.48,.075)
}
function use(){
 let a=adv.nearest()
 if(near&&(!a||dist(pos,near.p)<dist(pos,a.p)))return openChest()
 if(!a)return
 if(a.key[0]==='d')return changeRoom(+a.key[1])
 if(a.key[0]==='x')return changeRoom(-1)
 unlockView();state='speech';keys={};padX=padY=0;$('#hud').style.visibility='hidden'
 $('#toast').style.opacity=0;adv.open(a);chime(687,.18)
}
function anchor(el,p,y){
 let q=p.clone();q.y+=y;q.project(camera)
 el.hidden=q.z>1||q.z<0||abs(q.x)>1||abs(q.y)>1
 if(!el.hidden){el.style.left=(q.x+1)*50+'%';el.style.top=(1-q.y)*50+'%'}
}
function float(text,p,y=1.7){
 let s=document.createElement('b');s.textContent=text;s.className='damage';$('#bars').append(s);anchor(s,p,y);setTimeout(()=>s.remove(),850)
}
function heal(n,who=id){hp[who]=min(maximum(who),hp[who]+n)}
function hit(x,z,r,dmg,caster=id){
 let ok=false
 for(let e of enemies)if(e.hp>0&&hypot(x-e.p.x,z-e.p.z)<r+.54){
  ok=true;let n=round(dmg*boost(caster));e.hp-=n;e.hurt=.28;float(n,e.p,e.type===2?2.5:1.6);shake=max(shake,.038)
  if(e.hp<=0){
    e.attack=0;e.fx.root.visible=false;e.o.visible=false;e.bar.hidden=true;e.dead=34+e.type*10;data.kills++
    let exp=48+12*e.level+45*e.type,money=70+10*e.level+50*e.type;data.xp+=exp;data.money+=money;reward()
    if(e.type===2&&!lv(5)){data.levels[5]=1;hp[5]=maximum(5);note('新伙伴 · 森织 加入了旅队')}else note('星晶 +'+money+'　阅历 +'+exp)
    let next=adv.story.kill(e);if(next)note(next)
    save();wallet()
  }
 }
 return ok
}
const magicFX=magic(scene,land.floorY,hit,heal)
function cast(k){
 if(adv.room>=0||state||cutTime>0||cool[id][k]>0||casting>.23)return
 let aim=new V(-sin(yaw),0,-cos(yaw)),least=14
 for(let e of enemies){
  let d=dist(pos,e.p),dir=e.p.clone().sub(pos).setY(0).normalize()
  if(e.hp>0&&d<least&&(d<4||dir.dot(new V(-sin(yaw),0,-cos(yaw)))>.18)){aim.copy(dir);least=d}
 }
 hero.rotation.y=atan2(-aim.x,-aim.z);casting=.44;slot=k
 cool[id][k]=k===3?.38:skills[id][k].cd
 let f=240+id*16
 chime(f,.28);chime(f*1.5,.3,.06)
 const source=pos.clone(),caster=id,release=()=>{magicFX.cast(caster,k,source,aim);if(k===2){surge=2.35;shake=.17;chime(82,.95,0,.22)}}
 if(k===2&&data.cinema){
  $('#toast').style.opacity=0;
  cutTime=1.6;const cut=$('#cut');cut.hidden=false
  burst(cut,id,names[id],skills[id][2].name,tints[id])
  for(let i=0;i<9;i++)chime(f*(1+i/6),.45,i*.09)
  setTimeout(()=>{cut.hidden=true;cutTime=0;release()},1600)
 }else release()
}
function walk(p,dx,dz,monster=false){
 let steps=Math.ceil(hypot(dx,dz)/.105)
 for(let i=0;i<steps;i++)for(let axis of ['x','z']){
  let delta=(axis==='x'?dx:dz)/steps
  if(!delta)continue
  let x=p.x+(axis==='x'?delta:0),z=p.z+(axis==='z'?delta:0),y=land.floorY(x,z)
  if(adv.occupied(x,z))continue
  if(adv.room>=0){
    if(!adv.wall(x,z))p[axis]+=delta
    continue
  }
  if(y<.13||hypot(x,z)>372||land.blocked(x,z,p.y,.39)||y-p.y>.33)continue
  if(boxes.some(b=>abs(x-b.p.x)<.91&&abs(z-b.p.z)<.65))continue
  if(enemies.some(e=>e.hp>0&&e.p!==p&&hypot(x-e.p.x,z-e.p.z)<e.scale*.48+.31&&hypot(x-e.p.x,z-e.p.z)<dist(p,e.p)))continue
  if(monster&&hypot(x-pos.x,z-pos.z)<.84&&hypot(x-pos.x,z-pos.z)<dist(p,pos))continue
  p[axis]+=delta
  if(monster||!airborne)p.y=y
 }
}
function encounter(dt){
 for(let e of enemies){
  if(e.hp<=0){
   if((e.dead-=dt)<=0){e.hp=e.maxHP;e.o.visible=true;e.p.copy(e.home);e.rest=.85}
   continue
  }
  let d=dist(pos,e.p);e.rest-=dt;e.hurt=max(0,e.hurt-dt)
  if(d>92&&e.attack<=0){e.bar.hidden=true;continue}
  if(e.attack<=0&&d<11&&dist(e.home,pos)<20){
    let a=atan2(pos.x-e.p.x,pos.z-e.p.z);e.o.rotation.y=a
    if(d>e.reach*.78&&e.attack<=0)walk(e.p,sin(a)*dt*e.speed,cos(a)*dt*e.speed,true)
    if(d<=e.reach&&e.rest<=0&&abs(pos.y-e.p.y)<3.4){
      e.attack=e.windup;e.rest=e.windup+(e.kind>=14&&e.hp<e.maxHP/2?.88:1.52);e.fx.begin(pos)
    }
  }else if(e.attack<=0&&dist(e.p,e.home)>.4){let a=atan2(e.home.x-e.p.x,e.home.z-e.p.z);walk(e.p,sin(a)*dt*1.6,cos(a)*dt*1.6,true)}
  if(e.attack>0){
   let prev=e.attack;e.attack=max(0,e.attack-dt)
   e.fx.update(walk)
   if(prev>.21&&e.attack<=.21&&e.fx.hits(pos)){
    let n=38+5*e.level+18*e.type;hp[id]-=n;lastDamage=t;shake=.1;chime(112,.29);float('−'+n,pos)
    if(hp[id]<=0){hp[id]=maximum(id);travel(0);note('已在风铃坡苏醒')}
   }
  }
  if(d<47)e.o.userData.animate(t+e.i, e.attack?1-e.attack/e.windup:0,e.hurt/.28)
  if(d<14){anchor(e.bar,e.p,e.scale*1.98);e.bar.querySelector('i').style.width=e.hp/e.maxHP*100+'%'}else e.bar.hidden=true
 }
}
function openChest(){
 if(!near||data.looted.includes(near.i))return
 let b=near;data.looted.push(b.i)
 let m=[160,320,640][b.type],xp=[100,200,400][b.type]
 data.money+=m;data.xp+=xp
 if(data.looted.length===3&&!lv(4)){data.levels[4]=1;hp[4]=maximum(4);note('新伙伴 · 曜姬　星晶 +'+m+'　阅历 +'+xp)}
 else note('获得星晶 × '+m+'　阅历 × '+xp)
 save();reward();wallet();near=null;$('#open').hidden=true
}
function loot(dt){
 let found=null
 if(adv.room<0)for(let b of boxes){
   let d=dist(pos,b.p)
   if(d>65)continue
   if(data.looted.includes(b.i))b.open=min(1,b.open+dt*2.5)
   else if(d<2.6&&abs(pos.y-b.p.y)<2.1)found=b
   b.o.userData.animate(t+b.i,b.open)
 }
 near=found
 let a=adv.nearest()
 let next=near&&(!a||dist(pos,near.p)<dist(pos,a.p))?near:a
 if(next!==interact){
   interact=next
   $('#open').hidden=!next
   if(next)$('#open').innerHTML='<kbd>F</kbd>　'+(next===near?'开启'+['铜纹宝箱','银辉宝箱','星耀宝箱'][near.type]:adv.prompt(next))
 }
}
function step(dt){
 t+=dt;animTime+=dt
 const lastX=pos.x,lastZ=pos.z,lastAng=hero.rotation.y
 if(keys.ArrowLeft)yaw+=dt*1.8;if(keys.ArrowRight)yaw-=dt*1.8
 pitch=clamp(pitch+((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*dt,-.42,1.14)
 let x=(+!!keys.KeyD)-(+!!keys.KeyA)+padX,z=(+!!keys.KeyS)-(+!!keys.KeyW)+padY
 let d=hypot(x,z),speed=(adv.room>=0?2.72:keys.ShiftLeft||keys.ShiftRight?9.1:5.35)*dt/max(1,d)
 let a=x*cos(yaw)+z*sin(yaw),b=z*cos(yaw)-x*sin(yaw)
 if(d>.05){
   walk(pos,a*speed,b*speed)
   let da=atan2(-a,-b)-hero.rotation.y
   if(casting<.15)hero.rotation.y+=atan2(sin(da),cos(da))*min(1,dt*14)
 }
 surge=max(0,surge-dt)
 let target=!!(keys.ShiftLeft||keys.ShiftRight)&&d>.05?1:0
 pace+=(target-pace)*min(1,dt*8)
 if(abs(target-pace)<.01)pace=target
 const closeEnemy=adv.room<0&&enemies.some(e=>e.hp>0&&dist(e.p,pos)<10)?1:0
 combatFocus+=(closeEnemy-combatFocus)*min(1,dt*4)
 if(abs(closeEnemy-combatFocus)<.01)combatFocus=closeEnemy
 let actual=hypot(pos.x-lastX,pos.z-lastZ)/max(.0001,dt)
 run+=(min(1,actual/4.4)-run)*min(1,dt*16)
 if(airborne){dy-=20*dt;pos.y+=dy*dt;if(pos.y<=land.floorY(pos.x,pos.z)){pos.y=land.floorY(pos.x,pos.z);airborne=false;dy=0}}
 for(let arr of cool)for(let i=0;i<4;i++)arr[i]=max(0,arr[i]-dt)
 if(keys.KeyJ)cast(3)
 casting=max(0,casting-dt);shake*=Math.exp(-7*dt)
 if(t-lastDamage>7)heal(21*dt)
 if(adv.room<0){magicFX.update(dt);encounter(dt)}
 loot(dt);adv.animate(animTime,dt)
 idle=actual<.02&&!casting&&!airborne?idle+dt:0
 let theta=hero.rotation.y,slope=adv.room<0?land.floorY(pos.x-sin(theta)*.5,pos.z-cos(theta)*.5)-land.floorY(pos.x+sin(theta)*.5,pos.z+cos(theta)*.5):0
 let lookAt=interact?.obj?interact.p:null
 let diff=lookAt?atan2(pos.x-lookAt.x,pos.z-lookAt.z)-theta:0
 hero.userData.animate(animTime,run,casting?1-casting/.44:0,airborne,{speed:actual,vy:dy,slope,turn:(theta-lastAng)/max(.001,dt),slot,idle,look:atan2(sin(diff),cos(diff)),gesture:0})
}
const mini=$('#map canvas'),chart=document.createElement('canvas')
const regions=[['四境全图',-115,3,768],['风铃海岸',-22,5,224],['霜冠雪原',-30,-244,224],['赤砂王庭',-252,0,224],['萤梦泽',-18,250,224]]
const regionOf=(x,z)=>z<-121?2:z>124?4:x<-133?3:1
let atlasRegion=1
const atlasPins=[]
const mapLeft=-392,mapTop=-400
chart.width=1120;chart.height=1600
function cartography(){
 const g=chart.getContext('2d'),img=g.createImageData(chart.width,chart.height)
 const colors=[[44,125,166],[118,171,99],[177,210,222],[203,144,85],[86,163,137]]
 for(let y=0;y<chart.height;y+=2)for(let u=0;u<chart.width;u+=2){
   const x=mapLeft+u/2,z=mapTop+y/2,k=regionOf(x,z)
   const h=ground(x,z),shore=h<1.4&&h>=0
   const c=shore?[239,214,161]:colors[h<0?0:k]
   const l=h<0?clamp(1.24+h*.064,.74,1.24):clamp(.91+(ground(x-.8,z-.8)-h)*.16+h*.006,.57,1.32)
   for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){
     const j=((y+dy)*chart.width+u+dx)*4
     img.data[j]=c[0]*l;img.data[j+1]=c[1]*l;img.data[j+2]=c[2]*l;img.data[j+3]=255
   }
 }
 g.putImageData(img,0,0)
 g.scale(2,2);g.translate(-mapLeft,-mapTop)
 g.strokeStyle='#dbc696';g.lineWidth=4;g.beginPath()
 g.moveTo(-30,-68);g.lineTo(-30,-162)
 g.moveTo(-93,0);g.lineTo(-170,0)
 g.moveTo(-18,93);g.lineTo(-18,168);g.stroke()
 for(let [x,z,s] of land.trees){g.fillStyle='#37745c88';g.beginPath();g.arc(x,z,s*1.7,0,2*PI);g.fill()}
 g.strokeStyle='#e7d8a3';g.lineWidth=2.5;g.beginPath()
 for(let z=-34;z<=70;z++)g.lineTo(road(z),z)
 g.moveTo(-27,-18);g.lineTo(1,-18);g.stroke()
 // The sea stair and quay rise above the bathymetric map.
 g.fillStyle='#dac693';g.fillRect(15,28.64,23,4.72);g.fillRect(38,21,20,20)
 g.fillStyle='#346677';g.fillRect(42,25,12,12);g.fillRect(40,22,16,2.7)
 g.fillStyle='#a34432';g.fillRect(44,27,8,8)
 g.fillStyle='#f6b633';g.beginPath();g.arc(54,38,3.75,0,2*PI);g.fill()
 for(let [x,z] of land.huts){g.fillStyle='#f5ddb2';g.fillRect(x-2.8,z-2.8,5.6,5.6);g.fillStyle='#b07557';g.fillRect(x-2.1,z-2.1,4.2,4.2)}
}
cartography()
function mapPos(){return adv.room>=0?adv.locations.get('d'+adv.room).out:pos}
function drawMap(el,big=false){
 const pos=mapPos(),overview=big&&!atlasRegion
 const [,mx,mz,span]=regions[atlasRegion]
 const w=el.width,g=el.getContext('2d'),s=big?w/span:4.35,cx=big?mx:pos.x,cz=big?mz:pos.z
 const ox=w/2-cx*s,oz=w/2-cz*s
 g.save();g.fillStyle='#215d7b';g.fillRect(0,0,w,w);g.translate(ox,oz)
 g.drawImage(chart,mapLeft*s,mapTop*s,chart.width*s/2,chart.height*s/2)
 g.lineWidth=3;g.strokeStyle='#244660'
 if(big)atlasPins.length=0
 function pin(name,x,z,n,dx,dz){
   const px=x*s,pz=z*s,tx=px+dx,ty=pz+dz
   g.save()
   g.fillStyle='#fffbdf';g.beginPath();g.arc(px,pz,9,0,PI*2);g.fill();g.stroke()
   g.fillStyle='#34beed';g.beginPath();g.arc(px,pz,5,0,PI*2);g.fill()
   if(big){
     g.font='bold '+(overview?32:25)+'px sans-serif';g.textAlign='center';g.textBaseline='middle'
     g.fillStyle='white';g.lineWidth=7;g.lineJoin='round';g.strokeText(name,tx,ty);g.fillText(name,tx,ty)
     atlasPins.push({n,x:px+ox,z:pz+oz,tx:tx+ox,tz:ty+oz,r:g.measureText(name).width/2+7})
   }
   g.restore()
 }
 if(overview){
   for(let i=1;i<regions.length;i++){
     const [name,x,z]=regions[i]
     pin(name,x,z,i,0,-44)
   }
 }else{
   for(let b of boxes)if(!data.looted.includes(b.i)){
     g.save();g.translate(b.p.x*s,b.p.z*s);g.rotate(PI/4);g.fillStyle=['#ffe189','#d7f6ff','#fdc0ff'][b.type];g.fillRect(-5,-5,10,10);g.strokeRect(-5,-5,10,10);g.restore()
   }
   for(let e of enemies)if(e.hp>0&&(!big||e.type===2)){g.fillStyle='#eb6355';g.beginPath();g.arc(e.p.x*s,e.p.z*s,5,0,PI*2);g.fill()}
   adv.symbols(g,s,big)
   const offsets=[[-48,32],[48,-36],[61,-16],[-50,-31],[0,-36],[0,35],[70,5]]
   spots.forEach(([name,x,z],i)=>{
     if(!big||regionOf(x,z)===atlasRegion)pin(name,x,z,i,...(offsets[i]||[0,-36]))
   })
 }
 g.translate(pos.x*s,pos.z*s);g.rotate(-yaw)
 if(overview)g.scale(.72,.72)
 g.beginPath();g.moveTo(0,-25);g.lineTo(16,16);g.lineTo(0,10);g.lineTo(-16,16);g.closePath()
 g.strokeStyle='white';g.lineWidth=6;g.stroke();g.fillStyle='#11579f';g.fill();g.restore()
}
function atlasPanel(){
 const here=mapPos(),overview=atlasRegion===0
 const tabs=regions.map(([name],i)=>action('region',name,i,i===atlasRegion?'active':'')).join('')
 const list=spots.map(([name,x,z],n)=>!overview&&regionOf(x,z)!==atlasRegion?'':action('travel',(data.visits.includes(n)?'✦ ':'◇ ')+name+'<small>'+round(hypot(here.x-x,here.z-z))+' m</small>',n)).join('')
 const doors=atlasRegion===1?'<div class="destinations">'+['风笛旅店','潮汐藏书馆','青瓷工坊'].map((v,j)=>action('doorway',v,j)).join('')+'</div>':''
 return '<div class="atlasTabs">'+tabs+'</div><div class="split atlas"><canvas width="720" height="720" id="chart" aria-label="'+regions[atlasRegion][0]+'"></canvas><div><h2>地标传送</h2><p>'+(overview?'点地图上的区域放大，或选择地标直接传送。':'点击地标或下方名称传送。金色星标指向任务目标。')+'</p><div class="atlasList">'+list+'</div>'+doors+(overview?'':'<p>◆ 宝箱　<span style="color:#ff8173">●</span> 首领　<span style="color:#5be9ff">●</span> 地标</p>')+'</div></div>'
}
function bindAtlas(){
 const el=$('#chart')
 drawMap(el,true)
 el.onclick=e=>{
   const r=el.getBoundingClientRect(),x=(e.clientX-r.left)*el.width/r.width,z=(e.clientY-r.top)*el.height/r.height
   const pin=atlasPins.find(a=>hypot(a.x-x,a.z-z)<20||abs(x-a.tx)<a.r&&abs(z-a.tz)<20)
   if(pin)act(atlasRegion?'travel':'region',pin.n)
   else if(!atlasRegion){
     const region=atlasPins.find(a=>hypot(a.x-x,a.z-z)<96)
     if(region)act('region',region.n)
   }
 }
}
function doorstep(i){
 if(state==='journal')adv.story.track(adv.page)
 if(adv.room>=0)changeRoom(-1)
 const a=adv.locations.get('d'+i)
 pos.copy(a.out);yaw=a.yaw;pitch=.065;hero.rotation.y=yaw;zoom=4.6
 airborne=false;dy=pace=surge=combatFocus=run=0
 close();note(a.title+'　·　门前');chime(740,.8)
}
function travel(n){
 if(adv.room>=0)changeRoom(-1)
 surge=pace=combatFocus=0;
 let [label,x,z]=spots[n]
 pos.copy(ready(x,z,.64))
 yaw=n>=7?0:n===6?-PI/2:n===2?-1.12:n===5?-.62:0
 pitch=n===6?.048:n===2?.16:.055
 zoom=n===6?5.15:5.45
 hero.rotation.y=yaw;airborne=false;dy=0;keys={};close();note('✦　'+label+'　✦');chime(740,.8)
}
function wallet(){document.querySelectorAll('.wallet').forEach(e=>e.innerHTML=icon('crystal')+data.money.toLocaleString('en-US'))}
const key=(s)=>'<kbd>'+s+'</kbd>'
function refresh(){
 document.body.style.setProperty('--accent',tints[id])
 $('nav').innerHTML='<span class="wallet"></span>'+[['eye','试演与魔物图鉴 V'],['journal','任务日志 L'],['heroes','角色 C'],['star','祈星 G'],['bag','背包 B'],['gear','设置与操作 H']].map(([k,l])=>'<button aria-label="'+l+'" data-do="'+k+'">'+icon(k)+'</button>').join('')
 $('#team').innerHTML=data.team.map((i,n)=>'<button class="member '+(i===id?'current':'')+'" data-do="switch" data-n="'+i+'"><span>'+names[i]+'</span>'+face(i)+key(n+1)+'</button>').join('')
 $('#life')?.remove()
 $('#hud').insertAdjacentHTML('beforeend','<section id="life"><div><b>'+names[id]+'　Lv. '+lv(id)+'</b><small></small></div><span class="hp"><i></i></span></section>')
 $('#controls').innerHTML=['wing','wind','nova','strike'].map((k,n)=>'<button class="skill" data-do="cast" data-n="'+n+'" title="'+(skills[id][n]?.name||'普通攻击')+'">'+icon(k)+'<em></em>'+key('ERQJ'[n])+'</button>').join('')
 $('footer').innerHTML=key('W A S D')+' 移动　'+key('Shift')+' 疾跑　'+key('空格')+' 跳跃　移动鼠标转向　'+key('Esc')+' 释放鼠标'
 $('#jump').innerHTML=icon('jump');wallet();drawMap(mini)
}
function status(){
 let text=round(hp[id])+' / '+maximum(id)
 if($('#life small').textContent!==text){$('#life small').textContent=text;$('#life i').style.width=hp[id]/maximum(id)*100+'%'}
 document.querySelectorAll('.skill em').forEach((e,k)=>{let s=cool[id][k]>.01?(k===3?'':cool[id][k].toFixed(1)):'';if(e.textContent!==s)e.textContent=s})
 let place=0,least=Infinity
 spots.forEach(([,x,z],i)=>{let d=hypot(pos.x-x,pos.z-z);if(d<least){place=i;least=d}})
 let label=adv.name||spots[place][0]
 if($('#place').textContent!==label)$('#place').textContent=label
 if(adv.room<0&&least<8&&!data.visits.includes(place)){data.visits.push(place);data.money+=160;note('发现 '+label+'　星晶 +160');wallet();save()}
 let q=adv.summary()
 let task=q[0]+'<small>'+q[1]+'</small>'
 if($('#quest').dataset.label!==task){$('#quest').innerHTML=icon('quest')+'<div><b>'+task+'</b></div>';$('#quest').dataset.label=task}
 drawMap(mini)
}
let panel=$('#panel')
const gallery=showcase(renderer,panel,names,species,tints,enemies,spots,lv,rarity)
function inspect(beast,i){
 unlockView();adv.clear();keys={};padX=padY=0;state='inspect'
 $('#hud').style.visibility='hidden';panel.hidden=false;gallery.present(beast,i)
}
function close(){if(state==="inspect")gallery.reset();adv.clear();panel.hidden=true;panel.innerHTML='';state='';$('#hud').style.visibility='';keys={};padX=padY=0}
function action(k,label,n='',cls='',disabled=false){return '<button class="pill '+cls+'" data-do="'+k+'" data-n="'+n+'" '+(disabled?'disabled':'')+'>'+label+'</button>'}
function card(i,a='',extra=''){
 return '<button class="card '+rarity(i)+(lv(i)?'':' locked')+(selection===i?' chosen':'')+'" data-do="'+a+'" data-n="'+i+'">'+face(i)+'<b>'+rarity(i)+'</b><span>'+names[i]+' '+extra+'</span></button>'
}
let viewPage=null
function show(k){
 if(state==='inspect')gallery.reset()
 $('#toast').style.opacity=0;unlockView();adv.clear();state=k;keys={};padX=padY=0;panel.hidden=false;$('#hud').style.visibility='hidden'
 let body='',title={journal:'任务日志',heroes:'旅队图鉴',bag:'旅行背包',star:'星海祈愿',gear:'设置与操作',map:'四境舆图',results:'星辰回响'}[k]
 let i=selection
 if(k==='journal'){body=adv.log(viewPage??adv.story.s.track);viewPage=null}
 else if(k==='heroes'){
  body='<div class="split roster"><div class="cards">'+names.map((_,j)=>card(j,'select',lv(j)?'Lv.'+lv(j):'')).join('')+'</div><section class="detail"><aside style="'+pic(i)+'"></aside><h2>'+names[i]+'　<small>'+rarity(i)+(lv(i)?'　Lv.'+lv(i):'　未获得')+'</small></h2><p>生命 '+maximum(i)+'　伤害倍率 '+boost(i).toFixed(2)+'×</p>'+skills[i].map((s,n)=>'<div class="spell">'+key('ERQ'[n])+' <b>'+s.name+'</b>　'+s.cd+' 秒<p>'+s.desc+'</p></div>').join('')+action('preview','◇　模型与技能试演',i)+'<p>阅历　'+data.xp+'</p><div class="row">'+(lv(i)?action('equip',id===i?'当前出战':data.team.includes(i)?'切换出战':'替换'+names[id],i,'',id===i)+action('level',lv(i)>=50?'已满级':'升级 · '+cost(i),i,'gold',lv(i)>=50):action('star','前往祈星','','gold'))+'</div></section></div>'
 }else if(k==='star'){
  body='<div class="banner"><div class="portrait" style="'+pic(14)+'"></div><article><small>常驻星池　✦　16 位旅人</small><h1>群星赴约</h1><p>星光越过云海，远行者应召而来。</p><h3>再祈愿 '+(20-data.pity)+' 次必得 SSR</h3><p>SSR 5%　SR 25%　S 70%<br>SSR 仅可通过祈星获得。每次获得 SSR 后重新计数。<br>重复角色转为 100 / 200 / 400 阅历。</p><div class="row">'+action('pull','祈愿一次　✦ 160',1)+action('pull','祈愿十次　✦ 1600',10,'gold')+'</div></article></div>'
 }else if(k==='bag'){
   body='<div class="inventory">'+[['crystal','星晶',data.money,'打开宝箱、发现地标或击败星灵获得，用于祈星。'],['star','阅历',data.xp,'探索、战斗和重复祈愿时获得，用于角色升级。'],['heroes','同行旅人',data.levels.filter(Boolean).length+' / 16','在旅队图鉴选择已获得的旅人加入小队。'],['bag','海岸宝箱',data.looted.length+' / '+boxes.length,'铜纹、银辉与星耀宝箱可获得不同数量的星晶。']].map(([a,b,c,d])=>'<div>'+icon(a)+'<h2>'+b+'　'+c+'</h2><p>'+d+'</p></div>').join('')+'</div><div class="row">'+action('heroes','角色升级')+action('star','前往祈星','','gold')+'</div>'
 }else if(k==='map'){
   body=atlasPanel()
 }else if(k==='gear'){
   body='<div class="split help"><div><h2>操作指南</h2>'+[['W A S D','移动'],['Shift / 空格','疾跑 / 跳跃'],['移动鼠标 / 滚轮','转动镜头 / 缩放，触屏拖动'],['单击场景 / Esc','锁定视角跟随 / 释放鼠标'],['左键 / J','普通攻击，长按 J 连击'],['E / R / Q','两种战技 / 奥义'],['1 – 4 / F','切换角色 / 交谈、进门、调查或开箱'],['L','任务日志与追踪'],['V','魔物图鉴与旅人试演'],['M / C / G / B','地图 / 角色 / 祈星 / 背包'],['Esc / H','关闭 / 设置']].map(([a,b])=>'<p>'+key(a)+'　'+b+'</p>').join('')+'</div><div><h2>游戏设置</h2>'+action('sound','音效　'+(data.sound?'开启':'关闭'))+action('cinema','奥义动画　'+(data.cinema?'开启':'关闭'))+(cpu?'':action('quality','画质　'+(data.quality?'精细':'流畅')))+action('home','返回风铃坡')+'<p>当前进度自动保存在此浏览器。</p><p class="tech">'+(cpu?'软件渲染 · 兼容模式':'WebGL 2')+'　'+fps+' FPS<br>画面三角形　'+renderer.info.render.triangles.toLocaleString()+'</p></div></div>'
 }else if(k==='results'){
   body='<div class="result '+(drawn.length===1?'single':'')+'">'+drawn.map(([j,fresh],n)=>'<div style="animation-delay:'+n*.06+'s">'+card(j,'select')+'<p>'+(fresh?'新伙伴':'阅历 +'+(j<6?100:j<12?200:400))+'</p></div>').join('')+'</div><div class="row">'+action('star','返回星池')+action('heroes','查看旅队','','gold')+'</div>'
 }
 panel.innerHTML='<div class="sheet '+k+'"><header><h2>✦　'+title+'</h2><span class="wallet"></span><button id="exit" data-do="close" aria-label="关闭">×</button></header>'+body+'</div>'
 if(k==='map')bindAtlas()
 wallet()
}
let drawn=[]
function pull(n){
 if(data.money<n*160){note('星晶不足，可通过开箱或战斗获得');return}
 data.money-=n*160;drawn=[]
 for(let j=0;j<n;j++){
  let r=Math.random(),rank=(++data.pity>=20||r<.05)?2:r<.30?1:0
  if(rank===2)data.pity=0
  let i=rank*6+Math.floor(Math.random()*(rank===2?4:6))
  drawn.push([i,!lv(i)])
  if(lv(i))data.xp+=[100,200,400][rank];else {data.levels[i]=1;hp[i]=maximum(i)}
 }
 save();reward();selection=drawn[0][0];show('results')
}
function jump(){if(adv.room<0&&!airborne&&!state){dy=7.4;airborne=true;chime(390,.18)}}
function act(k,n){
 if(cutTime>0)return
 if(k==='cast')return cast(n)
 if(k==='jump')return jump()
 chime(594,.09)
 switch(k){
  case 'eye':return inspect(true,0)
  case 'preview':return inspect(false,n)
  case 'close':return close()
  case 'journal':return show('journal')
  case 'page':viewPage=n;return show('journal')
  case 'follow':adv.story.track(n);close();return note('追踪中　'+adv.story.goal(n))
  case 'doorway':return doorstep(n)
  case 'guide':adv.story.track(adv.page);return travel(n)
  case 'topic':return adv.dialogue(adv.focus,n)
  case 'rest':for(let i of data.team)hp[i]=maximum(i);close();reward();return note('热汤暖胃　全队生命已恢复')
  case 'commit':{
   let msg=adv.story.advance(n,adv.focus.key)
   close();wallet();reward();if(msg)note(msg);return
  }
  case 'switch':return showHero(n)
  case 'select':selection=n;return show('heroes')
  case 'equip':if(!lv(n))return;if(!data.team.includes(n))data.team[data.team.indexOf(id)]=n;showHero(n);save();return close()
  case 'level':if(!lv(n)||lv(n)>=50)return
  if(data.xp<cost(n)){note('阅历不足，探索或战斗可获得阅历');return}
  data.xp-=cost(n);data.levels[n]++;hp[n]=maximum(n);save();refresh();reward();return show('heroes')
  case 'travel':return travel(n)
  case 'home':return travel(0)
  case 'pull':return pull(n)
  case 'open':return use()
  case 'cinema':case 'sound':case 'quality':data[k]=+!data[k];save();resize();return show('gear')
  case 'heroes':selection=id;return show(k)
  case 'region':atlasRegion=n;return show('map')
  case 'map':atlasRegion=regionOf(mapPos().x,mapPos().z);return show(k)
  case 'star':case 'bag':case 'gear':return show(k)
 }
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]')
 if(b)act(b.dataset.do,Number(b.dataset.n))
 else if(e.target===panel)close()
})
onkeydown=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||cutTime)return
 let k=e.code
 if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(state==='speech'&&['KeyF','Enter','Space'].includes(k)){e.preventDefault();$('#speech button')?.click();return}
 if(k==='KeyV')return state==='inspect'?close():inspect(true,0)
 if(state==='inspect'&&k!=='Escape')return gallery.key(k)
 let m={KeyL:'journal',KeyC:'heroes',KeyG:'star',KeyB:'bag',KeyH:'gear',KeyM:'map'}[k]
 if(k==='Escape'&&!state){freeCursor=true;unlockView();return}
 if(k==='Escape'||m===state)return close()
 if(m)return act(m)
 if(state)return
 keys[k]=true
 if(k==='Space')jump()
 if(k==='KeyF')use()
 if(/^Digit[1-4]$/.test(k))act('switch',data.team[+k[5]-1])
 let slot=['KeyE','KeyR','KeyQ','KeyJ'].indexOf(k)
 if(slot!==-1)cast(slot)
}
onkeyup=e=>{keys[e.code]=false}
let drag=null,freeCursor=false
function unlockView(){
 drag=null
 if(document.pointerLockElement===canvas)document.exitPointerLock()
}
function look(dx,dy){
 yaw-=dx*.005
 pitch=clamp(pitch+dy*.004,-.42,1.14)
}
onblur=()=>{keys={};padX=padY=0;unlockView()}
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===canvas){
  if(state||document.hidden)return unlockView()
  freeCursor=false
 }else if(!state)freeCursor=true
})
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onmousemove=e=>{
 if(state||cutTime||freeCursor||e.altKey||drag||document.hidden)return
 if(e.sourceCapabilities?.firesTouchEvents)return
 look(e.movementX,e.movementY)
}
canvas.onpointerdown=e=>{
 if(state||cutTime)return
 if(e.pointerType==='mouse'){
  if(e.button!==0)return
  const resume=freeCursor
  freeCursor=false
  if(document.pointerLockElement!==canvas){
   try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
  }
  if(!resume)cast(3)
  return
 }
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,sum:0,id:e.pointerId}
}
canvas.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id||state||cutTime)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.sum+=hypot(dx,dy)
 look(dx,dy)
}
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(drag.sum<5&&e.button===0&&!state&&!cutTime)cast(3)
 drag=null
}
canvas.onpointercancel=()=>drag=null
canvas.onwheel=e=>{if(!state&&!cutTime)zoom=clamp(zoom+e.deltaY*.004,2.3,10)}
const pad=$('#pad')
function steer(e){
 let b=pad.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/38,y=(e.clientY-b.top-b.height/2)/38,l=max(1,hypot(x,y))
 padX=x/l;padY=y/l;pad.firstElementChild.style.transform='translate('+padX*32+'px,'+padY*32+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)}
pad.onpointerup=pad.onpointercancel=()=>{padX=padY=0;pad.firstElementChild.style.transform=''}
function tick(ms){
 let dt=prev?clamp((ms-prev)/1000,0,.16):.016;prev=ms
 if(!state&&!cutTime&&!document.hidden){
   let sub=Math.ceil(dt/.031)
   for(let i=0;i<sub;i++)step(dt/sub)
   render();status();frames++
   if(ms-since>=1000){fps=round(frames*1000/(ms-since));since=ms;frames=0}
 }else if(state==='inspect'&&!document.hidden){gallery.draw(dt)
 }else if(state==='speech'&&!document.hidden){
   animTime+=dt;adv.animate(animTime,dt);render();since=ms;frames=0
 }else {since=ms;frames=0}
 requestAnimationFrame(tick)
}
refresh();tick(performance.now());$('#boot').hidden=true
