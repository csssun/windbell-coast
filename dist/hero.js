import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'

const {sin,cos,PI,max,min}=Math,tau=PI*2
const sizes=[.991,1.035,.943,1.018,1,.974,.963,1.032,.951,.992,.994,1.02,.988,1.05,.992,1.014]

// Return a root immediately for the game's switch/preview API. Each load has
// its own skeleton, so preview and field poses never mutate one another.
export function makeHero(slot=0){
 const root=new T.Group()
 root.name='hero'+slot
 root.scale.setScalar(sizes[slot])
 let latest=[0],hairVisible=true
 const locks=[]
 root.userData.animate=(...args)=>{ latest=args }
 root.userData.showHair=show=>{
   hairVisible=show
   for(const mesh of locks)mesh.visible=show
 }
 const url=new URL('./travelers/'+String(slot).padStart(2,'0')+'.glb.gz',import.meta.url)
 root.userData.ready=fetch(url).then(async response=>{
   if(!response.ok)throw Error('旅人模型加载失败 '+response.status)
   let data=await response.arrayBuffer()
   // Some hosts serve .gz with Content-Encoding, so inspect the received bytes.
   if(new Uint8Array(data)[0]===0x1f){
     const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
     data=await new Response(stream).arrayBuffer()
   }
   return new GLTFLoader().parseAsync(data,new URL('.',url).href)
 }).then(({scene})=>{
   // Capture rest bases detached from any preview, room or player transform.
   scene.rotation.y=PI
   scene.updateMatrixWorld(true)
   const byName=new Map()
   scene.traverse(o=>{
     if(o.isBone)byName.set(o.name.replace(/[._]/g,''),o)
     if(o.isSkinnedMesh){
       o.castShadow=o.receiveShadow=true
       o.frustumCulled=false
       root.userData.skeleton=o.skeleton
       for(let node=o;node&&node!==scene;node=node.parent){
         if(/^hair/i.test(node.name)) {locks.push(o);break}
       }
     }
   })
   if(!root.userData.skeleton)throw Error('旅人模型缺少骨架 '+slot)
   root.userData.showHair(hairVisible)
   bind(root,byName,slot,scene.getObjectByName("Expression"))
   root.add(scene)
   root.userData.animate(...latest)
   return root
 })
 return root
}

function bind(root,byName,id,expression){
 const joints=[]
 function joint(key,optional=false){
   const bone=byName.get(key)
   if(!bone){
     if(optional)return new T.Object3D()
     throw Error('旅人模型缺少骨骼 '+key)
   }
   const basis=bone.parent.getWorldQuaternion(new T.Quaternion())
   const inverse=basis.clone().invert()
   const rest=basis.multiply(bone.quaternion)
   const origin=bone.position.clone()
   const proxy=new T.Object3D()
   joints.push(()=>{
     bone.quaternion.copy(inverse).multiply(proxy.quaternion).multiply(rest)
     bone.position.copy(proxy.position).applyQuaternion(inverse).add(origin)
   })
   return proxy
 }
 const hip=joint('hips'),spine=joint('spine'),torso=joint('chest'),neck=joint('neck'),head=joint('head'),hair=joint('hair',true)
 const focus=new T.Object3D(),skull=byName.get('head')
 focus.position.set(0,.07,-.038).applyQuaternion(skull.getWorldQuaternion(new T.Quaternion()).invert())
 skull.add(focus)
 root.userData.focus=focus
 // Semi-implicit, damped angular springs; each downstream strand is
 // driven by its simulated parent rather than by the input pose directly.
 function spring(proxy,frequency,damping=.69){
   const r=proxy.rotation,k=frequency*frequency,c=2*damping*frequency
   let vx=0,vz=0
   return (dt,pitch,roll)=>{
     vx+=dt*(k*(pitch-r.x)-c*vx)
     vz+=dt*(k*(roll-r.z)-c*vz)
     r.x+=dt*vx
     r.z+=dt*vz
     return r
   }
 }
 const arms=[],legs=[],silks=[],mane=spring(hair,19)
 for(const s of [-1,1]){
   const side=s<0?'L':'R'
   arms.push({s,arm:joint('upperarm'+side),fore:joint('elbow'+side),wrist:joint('hand'+side)})
   silks.push({s,root:spring(joint('tail'+side),20),
     mid:spring(joint('tailMid'+side),15),tip:spring(joint('tailTip'+side),11,.54),
     lock:spring(joint('hairMid'+side),16),curl:spring(joint('hairTip'+side),12,.57),
     temple:spring(joint('temple'+side),21),hem:spring(joint('hem'+side),18)})
   legs.push({s,thigh:joint('thigh'+side),shin:joint('shin'+side),foot:joint('foot'+side)})
 }
 const upper=Math.hypot(.388,.019),lower=Math.hypot(.390,.019),sole=.097
 const sat=(x,lo=0,hi=1)=>max(lo,min(hi,x)),ease=x=>sat(x)**2*(3-2*sat(x))
 // Optional manual poses after ready. Zero both to return to the automatic face.
 root.userData.setExpression=(joy=0,focus=0)=>{
   const w=expression.morphTargetInfluences,k=expression.morphTargetDictionary
   const j=sat(joy),f=sat(focus),norm=max(1,j+f)
   w[k.Joy]=j/norm
   w[k.Focus]=f/norm
   if(j+f>=1)w[k.Blink]=w[k.Talk]=0
 }
 const mix=(a,b,x)=>a+(b-a)*sat(x)
 let cycle=0,prev=0,landing=1,landingStrength=0,air=0,wasAir=false,lastVy=0
 let lean=0,terrain=0,attention=0,velocity=0,combo=1,prevAttack=0
 const ankleBasis=new T.Quaternion(),anklePose=new T.Euler()
 root.userData.animate=(t,run=0,attack=0,jump=false,ctx={})=>{
   const dt=sat(t-prev,0,.08);prev=t
   const {speed=5.35*run,vy=0,slope=0,turn=0,slot=3,idle=0,look=0,gesture=0}=ctx
   const follow=(v,w,k)=>mix(v,w,1-Math.exp(-dt*k))
   velocity=follow(velocity,sat(speed,0,11),16)
   lean=follow(lean,sat(turn*.22,-1,1),10)
   terrain=follow(terrain,sat(slope,-.45,.45),11)
   attention=follow(attention,sat(look,-.76,.76),9)
   if(wasAir&&!jump){landing=0;landingStrength=sat(-lastVy/7,.4,1)}
   if(jump)landing=1
   lastVy=vy;wasAir=jump;landing+=dt
   air=follow(air,jump?1:0,jump?19:32)
   const impact=sin(PI*sat(landing/.31)**.62)*landingStrength
   const rise=sat(vy/7),drop=sat(-vy/7),float=air*(1-drop*.83)
   const move=sat(run),sprint=ease((velocity-5.2)/3.8)
   const pace=1.1+.135*velocity,stance=min(.575,.56*pace/max(.01,velocity))
   cycle=(cycle+dt*pace*min(1,move*4)*(1-air*.91))%1
   const stride=velocity*stance/pace
   const gait=(cycle-stance*.5)*tau,step=sin(gait),body=cos(2*gait)
   const natural=t*(1.94+.045*(id%7))+id*2.2
   const breath=sin(natural)+.23*sin(natural*2)
   const watch=ease((idle-2.7)/1.2)*(1-move)*(1-air)
   const gestureTime=sin(t*5.8)*.6+sin(t*3.7)*.4
   const talk=sat(gesture)
   if(expression?.morphTargetInfluences){
     const time=(t+id*.719)%(3.56+.17*(id%5))
     const weights=expression.morphTargetInfluences, keys=expression.morphTargetDictionary
     const automatic=sat(1-weights[keys.Joy]-weights[keys.Focus])
     weights[keys.Blink]=automatic*ease(1-Math.abs(time-1.3)/.116)
     weights[keys.Talk]=automatic*sat(talk*(.52+.32*sin(17*t)+.16*sin(26*t))+.5*attack)
   }
   // Break up long waits with a brief glance at the open palm.
   const waiting=(idle+id*.41)%14
   const ponder=watch*ease((waiting-7)/1.04)*(1-ease((waiting-9.8)/.98))*(1-sin(attack*PI))*(1-talk)
   if(attack>0&&attack<prevAttack&&slot===3)combo=-combo
   prevAttack=attack
   // A raised windup leads into the impulse and a slower recovery.
   const prep=ease(attack/.23)*(1-ease((attack-.23)/.21))
   const release=ease((attack-.19)/.22)*(1-ease((attack-.51)/.49))
   const cast=sin(attack*PI),ultimate=slot===2,sweep=slot===1
   const hand=slot===3?combo:slot===1?-1:1
   const twist=hand*(release*(sweep?.95:.58)-prep*.39)
   const bend=sat(.11*impact+.067*prep+.04*release,0,.14)
   const rest=(1-move)*(1-air)*(1-cast)
   const shift=rest*(.016*sin(natural*.46)+.017*watch)+.016*cos(gait)*move
   hip.position.x=shift
   hip.position.y=.873-move*(.043+.019*body+.012*sprint)-bend+.002*breath*rest+.021*air
   // Solve each ankle position in the sagittal plane. During stance the
   // foot moves backward at travel speed, then clears the ground on return.
   for(const leg of legs){
     const s=leg.s,p=(cycle+(s<0?.5:0))%1,u=sat((p-stance)/(1-stance)),wave=sin(PI*u)
     let forward=p<stance?stride*(.5-p/stance):-stride*.5*cos(PI*u)-.13*sin(tau*u)*move
     forward+=s*hand*(prep*.043+release*.105)*(1-move)+s*.038*rest
     let pitch=Math.atan(terrain)+move*wave*(-.249-.448*cos(PI*u))
     let up=move*wave*(.087+(.119+.071*sprint)*(1-u))
     const lead=s===(id%2?-1:1)
     forward=mix(forward,lead?.305-.157*drop:-.239+.158*drop,air)
     up=mix(up,lead?.21-.14*drop:.128-.052*drop,air)
     pitch=mix(pitch,lead?-.14:-.64,air)
     // Keep the lowest sole point above the slope tangent, even while
     // toes roll down. A lifted heel sets the angular clearance.
     const tilt=pitch-Math.atan(terrain)
     const clearance=(sole*cos(tilt)+max(-.173*sin(tilt),.064*sin(tilt)))*Math.hypot(1,terrain)
     const target=max(sole*Math.hypot(1,terrain)+up,clearance+up*.21)+terrain*forward*(1-air)
     leg.target=target;leg.forward=forward;leg.pitch=pitch
     const maxReach=Math.sqrt(max(.01,(upper+lower-.002)**2-forward**2))
     hip.position.y=min(hip.position.y,target+maxReach)
   }
   for(const {thigh,shin,foot,target,forward,pitch,s} of legs){
     const length=hip.position.y-target
     const k=Math.acos(sat((length*length+forward*forward-upper*upper-lower*lower)/(2*upper*lower),-1,1))
     const a=Math.atan2(forward,length)+Math.atan2(lower*sin(k),upper+lower*cos(k))
     const roll=(.036+.033*cast+.066*air)*s-shift/.76
     thigh.rotation.set(a-Math.atan2(.019,.388),0,roll-s*.027,'ZXY')
     shin.rotation.x=-k+Math.atan2(.019,.388)+Math.atan2(.019,.390)
     ankleBasis.multiplyQuaternions(thigh.quaternion,shin.quaternion).invert()
     foot.quaternion.setFromEuler(anklePose.set(pitch,-s*.075,0)).premultiply(ankleBasis)
   }
   spine.rotation.x=-move*(.098+.058*sprint)-impact*.19-.084*prep-.027*float
   spine.rotation.y=.22*twist-.062*step*move+.039*sin(natural*.51)*rest
   spine.rotation.z=.065*lean-.04*cos(gait)*move-.031*watch
   torso.rotation.x=-.034*move+.021*breath+.11*prep-.134*release+.13*ultimate*cast
   torso.rotation.y=.78*twist-.121*step*move+.073*talk*gestureTime
   torso.rotation.z=.047*lean+.09*hand*cast
   torso.position.y=.005*breath+.0018*body*move
   const facing=attention-.32*ponder+.21*watch*sin(natural*.61)+.15*lean-.67*(torso.rotation.y+spine.rotation.y)
   neck.rotation.y=.42*facing
   neck.rotation.x=-(spine.rotation.x+torso.rotation.x)*.64
   head.rotation.y=.58*facing+.045*sin(t*1.27)
   head.rotation.z=-.047*lean+.042*sin(natural*.55)*rest-.073*talk
   head.rotation.x=-.23*ponder+.031*sin(t*2.3)+.134*terrain+.064*talk*gestureTime-.09*prep+.085*ultimate*release-.064*impact
   for(const {arm,fore,wrist,s} of arms){
     const lead=s===hand,weight=lead?1:.34
     const swing=move*s*step*(.61+.19*sprint)
     const thinking=s===1?ponder:0,speaking=talk*(s>0?1:.31),reach=release*(ultimate?1:weight)
     const arc=ultimate?.87:sweep?.68:.25
     arm.rotation.x=swing*(1-cast)-.13*move+.025*sin(natural+s)+.21*speaking+.48*thinking
       +air*(s*.21+.22*rise)-.52*prep*weight+reach*(ultimate?1.95:1.51)-.29*impact
     arm.rotation.z=s*(.018+.029*sin(natural+s)+.68*air+.18*drop+.13*impact+.19*speaking+.41*prep+arc*reach)
     arm.rotation.y=s*(-.071+reach*.16-.34*prep+.18*air+.35*thinking)
     fore.rotation.x=.034+.81*move*(1-cast)+.89*prep*weight+.24*reach+.89*speaking+1.52*thinking+.32*rise+.18*impact
     fore.rotation.z=-s*(.043+.07*move+.23*speaking)
     wrist.rotation.y=s*(.21*move-.45*reach-.51*speaking-1.21*thinking)
     wrist.rotation.z=s*(.034*sin(natural+s)+.42*reach+.17*speaking*gestureTime)
     wrist.rotation.x=.065*swing-.14*prep+.059*speaking-.27*thinking
   }
   const lift=sat(drop+.17*air+impact*.32)
   const wind=-.16*lean-.13*twist+.036*sin(natural*1.37)+.09*step*move
   const push=.36*move+.117*sprint+.226*lift+.213*cast
   const count=Math.max(1,Math.ceil(dt*120)),h=dt/count
   for(let n=0;n<count;n++){
     const crest=mane(h,-.057-.78*push+.029*sin(natural),.5*wind-.045*facing)
     for(const {s,root,mid,tip,lock,curl,temple,hem} of silks){
       const ripple=.022*sin(natural*1.79+s)
       const train=root(h,-.072-push+.082*s*step*move+ripple,wind+s*(.042+.074*cast))
       const panel=mid(h,.52*train.x+ripple,.5*train.z+ripple)
       tip(h,.49*panel.x+.07*move*cos(gait+s)+ripple,.57*panel.z-ripple)
       const lower=lock(h,.51*crest.x+ripple,.52*crest.z+s*.056*move)
       curl(h,.44*lower.x+ripple,.53*lower.z+ripple)
       temple(h,-.042*move+ripple,.38*wind+s*(.103*move+.086*cast))
       hem(h,-.08*move-.051*cast+ripple,.27*wind+s*(.08*move+.05*cast))
     }
   }
   hip.position.y-=.88
   for(const update of joints)update()
 }
}
