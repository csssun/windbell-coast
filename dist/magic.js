import * as T from './three.js';

export const skills = [
 [['风弦','双道风刃先后横扫前方',4],['回岚','召起旋风，持续卷击并恢复生命',7],['苍穹交响','三重风涡合流，震荡整片战场',18]],
 [['燎原','引燃前方一列火种',4],['坠焰','召来一颗爆裂陨火',6],['日落熔城','三颗陨星与熔岩地脉相继爆发',19]],
 [['星轨','令三颗星沿螺旋轨道坠落',4],['星池','星阵在身边脉动并治疗',8],['天琴座','六芒星落下，核心迸发星辉',18]],
 [['霜径','冰棱沿直线接连刺出',4],['镜雪','冰环绽放，凝结第二层冰刺',7],['永冬王庭','层叠冰冠刺穿地面，破碎成雪',20]],
 [['日冕','聚集日轮后释放耀斑',4],['光之秤','两束日光裁决前路并治疗',8],['千轮圣日','巨大金色太阳落下，灼烧四周',20]],
 [['棘蔓','两列荆棘交错生长',4],['古木之心','荆棘环为你汲取生命',8],['森罗万象','树海绽出三圈荆棘并恢复生命',20]],
 [['花信','飞花回旋两次切割敌人',4],['桃源','繁花盛放，分三次疗愈',8],['绯樱千重','花瓣风暴从四方升起，落英斩击',19]],
 [['弦月','放出一道宽阔的月牙',4],['月蚀','暗月收缩后向外爆开',6],['长夜无明','朔月降临，七道月刃贯穿夜幕',18]],
 [['叶笛','飞叶从两侧夹击',4],['朝露','翠叶带来两次治疗与冲击',7],['万叶归歌','八道叶刃掠过草海，恢复大量生命',21]],
 [['焰火','三发烟火依次炸开',4],['火花阵','身旁六枚火花向外爆破',7],['盛夏花祭','烟花连发，最终迸射金色火雨',18]],
 [['浪涌','推送一波向前翻滚的海浪',4],['潮汐','两次潮汐回流，恢复生命',7],['深蓝海啸','三层巨浪沿途席卷，升起深海漩涡',20]],
 [['白虹','一道白光击穿前方地面',4],['祈愿','召下圣光治疗并冲击周围',9],['星门启示','四座星门射出光柱，恢复生命',21]],
 [['雷链','三束闪电向前传导',4],['电幕','环状落雷和中心电爆',7],['万钧天劫','雷霆在风眼中交织，终结于天罚',18]],
 [['岩脊','三排石柱破土而出',4],['地鸣','两次巨震激起岩浪',6],['大地之冠','巨岩从四方拱起，粉碎成陨尘',19]],
 [['流火翎','两翼火羽交叉突进',4],['浴火','火环收拢后爆发并回复生命',8],['不死鸟','召唤火鸟俯冲，引燃前方并涅槃',21]],
 [['裂隙','撕开两道交叉空间裂隙',4],['虚空核','形成持续脉动的引力场',7],['群星终点','四重星轨坍缩为奇点，炸裂时空',20]]
].map(row=>row.map(([name,desc,cd])=>({name,desc,cd})));

const tau=Math.PI*2,V=T.Vector3, white=0xfffbea;
const colors=[0x13d9b0,0xff4c12,0x9343fa,0x42caff,0xffb217,0x51c634,0xff60a4,0x3250dc,0x48f4ad,0xff7611,0x058cff,0xffe6ad,0x6246ff,0xe68920,0xea1532,0x9b22fb];
const accents=[0x9bffe6,0xffd248,0xffbdff,0xd7fdff,0xfffaab,0xc1ff66,0xffdfef,0xb1dcff,0xf5ff93,0xffed83,0x56ffff,0xffffff,0x9efeff,0xffdf6e,0xffb329,0xfb81ff];
const clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>1-(1-x)**3;
const ball=new T.SphereGeometry(1,32,18), shard=new T.OctahedronGeometry(1), basalt=new T.CylinderGeometry(.78,1,2,6);
const ring=new T.RingGeometry(.938,1,96).rotateX(-Math.PI/2);
const crescent=new T.RingGeometry(.84,1,52,1,-1.18,2.36).rotateX(-Math.PI/2).rotateY(Math.PI/2);
const dummy=new T.Object3D();
function seal(n){
 const vertices=[];
 function edge(a,b,w){
  let x=b[0]-a[0],z=b[1]-a[1],r=w/Math.hypot(x,z);
  x*=r;z*=r;
  for(let [p,k] of [[a,1],[a,-1],[b,1],[b,1],[a,-1],[b,-1]]) vertices.push(p[0]+z*k,0,p[1]-x*k);
 }
 const P=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
 for(let i=0;i<96;i++){
  let a=i*tau/96,b=(i+1)*tau/96;
  for(let r of [1,.85,.45])edge(P(r,a),P(r,b),.006);
  edge(P(.88,a),P(i%4?.916:.98,a),.009);
 }
 for(let j=0;j<n;j++){
  let a=tau*j/n;
  for(let s of [-1,1]){
   edge(P(.84,a),P(.84,a+s*tau*2/n),.005);
   edge(P(.5,a),P(.65,a+s*.105),.011);
   edge(P(.82,a),P(.65,a+s*.105),.011);
  }
  edge(P(.4,a),P(.4,a+tau*2/n),.013);
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));return g;
}
const sigils=[5,6,7,8].map(seal);
export function magic(scene,height,deal,restore){
 const live=[];
 const light=new T.PointLight(white,0,12,2); scene.add(light);
 function update(dt){
  light.intensity*=Math.exp(-dt*8);
  for(let i=live.length-1;i>=0;i--){
   const e=live[i];e.t+=dt;
   if(e.t<0)continue;
   e.run(clamp(e.t/e.life));
   if(e.t>=e.life){ e.free?.();live.splice(i,1) }
  }
 }
 function after(delay,run){live.push({t:-delay,life:1e-6,run(p){if(p===1)run()}})}
 function fx(geo,col,delay,life,fn,count=0,add=false){
  const mat=new T.MeshBasicMaterial({color:col,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,blending:add?T.AdditiveBlending:T.NormalBlending});
  mat.forceSinglePass=true;
  const m=count?new T.InstancedMesh(geo,mat,count):new T.Mesh(geo,mat);
  m.visible=false;m.frustumCulled=false;m.renderOrder=add?12:11;scene.add(m);
  live.push({t:-delay,life,run(p){
    m.visible=true;mat.opacity=clamp(fn(m,p)??1);if(count)m.instanceMatrix.needsUpdate=true;
  },free(){scene.remove(m);mat.dispose();if(count)m.dispose()}});
 }
 function cast(id,slot,origin,dir){
  const hit=(x,z,r,power)=>deal(x,z,r,power,id),heal=n=>restore(n,id)
  const C=colors[id],A=accents[id],ult=slot===2;
  const front=dir.clone().setY(0).normalize(),right=new V(-front.z,0,front.x);
  function at(f,s=0){let pos=origin.clone().addScaledVector(front,f).addScaledVector(right,s);pos.y=height(pos.x,pos.z)+.12;return pos}
  const o=at(0),b=at(6),a=at(3),far=at(10);
  function around(pos,k,r,delay,fun){
   for(let i=0;i<k;i++){
    let t=i/k*tau,x=pos.x+r*Math.cos(t),z=pos.z+r*Math.sin(t);
    fun(new V(x,height(x,z)+.1,z),i*delay,i);
   }
  }
  const flare=(v,power)=>{light.position.copy(v);light.position.y+=1.7;light.color.setHex(C);light.intensity=power};
  function spray(v,r,d,amount=32,kind='spark'){
   const petal=kind==='petal',life=petal?1.45:.74;
   const coords=Array.from({length:amount},()=>[Math.random()*tau,.2+Math.random()*.8,Math.random(),.5+Math.random()*.6]);
   fx(shard,white,d,life,(m,p)=>{
    m.position.copy(v);
    coords.forEach(([angle,s,l,h],i)=>{
     const t=angle+(petal?p*3:0),dist=r*s*ease(p),size=r*.039*h*(1-p*.65);
     dummy.position.set(Math.cos(t)*dist,.3+r*((petal?1.2:.6)*Math.sin(p*Math.PI)*l+p*.18),Math.sin(t)*dist);
     dummy.scale.set(size*.45,size*(petal?1.25:2.3),size*(petal?1:.46));
     dummy.rotation.set(l*7+p*4,t,p*8+l);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
    });
    if(!m.userData.tinted){
     for(let j=0;j<amount;j++)m.setColorAt(j,new T.Color(j%3?C:A));m.instanceColor.needsUpdate=true;m.userData.tinted=true;
    }
    return 1-p*p;
   },amount)
  }
  function blast(v,r,power,d=0){
   after(d,()=>{flare(v,r*17);if(power)hit(v.x,v.z,r,power)});
   for(let j=0;j<2;j++)fx(ring,j?white:C,d+j*.045,.54,(m,p)=>{
     m.position.copy(v);m.position.y+=.15+p*.28;m.scale.setScalar(r*ease(p)*(j?.93:1));return 1-p*p;
   },0,!!j);
   fx(ball,C,d,.36,(m,p)=>{
    m.position.copy(v);m.scale.set(r,r*.53,r).multiplyScalar(.2+ease(p)*.73);return .58*(1-p)**2;
   });
   spray(v,r*.95,d,r>7?100:28,[5,6,8].includes(id)?'petal':'spark')
  }
  function glyph(v,r,d,life=1.4,vertical=false){
   fx(sigils[id%4],A,d,life,(m,p)=>{
    m.position.copy(v);m.position.y+=vertical?1.4:.32+p*.32;
    m.rotation.set(0,vertical?Math.atan2(front.x,front.z):p*1.8,0);
    if(vertical){m.rotateX(Math.PI/2);m.rotateY(p*3)}
    m.scale.setScalar(r*ease(clamp(5*p)));return Math.min(.95,4*(1-p))
   })
  }
  function slash(x1,x2,r,d,power,bank=0,life=.46){
   const yaw=Math.atan2(-front.x,-front.z);
   for(let j=0;j<2;j++)fx(crescent,j?A:C,d+j*.045,life,(m,p)=>{
     m.position.lerpVectors(x1,x2,p);m.position.y+=.93;
     m.rotation.set(0,yaw,bank,'YXZ');let s=r*(.65+.35*Math.sin(Math.PI*p));m.scale.set(s,s,s*.4);
     return clamp((1-p)*4);
   },0,!!j);
   for(let j=1;j<=3;j++){
    const x=x1.clone().lerp(x2,j/3);
    after(d+j/3*life,()=>{flare(x,48);hit(x.x,x.z,r,power)})
   }
  }
  function vortex(v,r,d,life,power,dir=1){
   for(let j=0;j<6;j++)fx(crescent,j%2?A:C,d+.047*j,life,(m,p)=>{
     let y=(p*2+j/6)%1,h=r*(.36+y*.64)*Math.sin(Math.PI*p)**.35;
     m.position.copy(v);m.position.y+=.28+y*r;
     m.rotation.set(.19,dir*(p*17+j*tau/6),.16,'YXZ');m.scale.setScalar(h);return .86*Math.sin(Math.PI*y)
   },0,j%2===0);
   for(let j=0;j<4;j++)after(d+life*(j+1)/5,()=>{hit(v.x,v.z,r,power);flare(v,r*11)});
   spray(v,r,d,70,'petal')
  }
  function orb(v,r,d,life,fall=0){
   for(let j=0;j<3;j++)fx(j===2?ring:ball,j===1?A:C,d,life,(m,p)=>{
    m.position.copy(v);m.position.y+=.5+r*.5+fall*(1-p*p);
    let s=r*ease(clamp(p*4))*(1-.6*p**6);
    m.scale.setScalar(s*[1,.82,1.53][j]);m.rotation.set(.6,p*6,.48,'YXZ');
    return j===0?.56:.96
   },0,j===1&&![7,15].includes(id));
  }
  function column(v,r,d,power){
   glyph(v,r*.76,d,.88);
   for(let j=0;j<2;j++)fx(basalt,j?white:C,d+.19,.65,(m,p)=>{
    m.position.copy(v);m.position.y+=9;let s=(j?.11:.32)*r*(1-p)**1.8;m.scale.set(s,10,s);return .88*(1-p);
   },0,!!j);
   blast(v,r,power,d+.21)
  }
  function crown(v,r,d,power,n=12){
   fx(id===13?basalt:shard,C,d,1.12,(m,p)=>{
    m.position.copy(v);
    for(let j=0;j<n;j++){
     let t=tau*j/n,h=(.25+.19*Math.cos(5*t))*r+.5;
     dummy.position.set(r*.66*Math.cos(t),h*(ease(clamp(p*5))-p**4)*.63,r*.66*Math.sin(t));
     dummy.rotation.set(0,-t,-.43,'YXZ');dummy.scale.set(.115*r,h,.115*r).multiplyScalar(ease(clamp(p*5)));
     dummy.updateMatrix();m.setMatrixAt(j,dummy.matrix);
    }
    return 1-p**3
   },n);
   blast(v,r,power,d+.12)
  }
  function meteor(v,r,d,power){
    orb(v,r*.31,d,.55,15);blast(v,r,power,d+.54);
  }
  function lightning(v,r,d,power){
   const path=Array.from({length:10},(_,i)=>new V((Math.random()-.5)*Math.min(i,2),i*1.46,(Math.random()-.5)*Math.min(i,2)));
   for(let j=0;j<2;j++)fx(basalt,j?white:C,d,.42,(m,p)=>{
    m.position.copy(v);
    for(let k=0;k<9;k++){
     const axis=path[k+1].clone().sub(path[k]),w=(j?.10:.24)*(1-p);
     dummy.position.lerpVectors(path[k],path[k+1],.5);dummy.scale.set(w,axis.length()*.52,w);
     dummy.quaternion.setFromUnitVectors(new V(0,1,0),axis.normalize());dummy.updateMatrix();m.setMatrixAt(k,dummy.matrix)
    }
    return 1-p*p
   },9,!!j);
   blast(v,r,power,d)
  }
  function mend(amount,d){
    after(d,()=>heal(amount));spray(o,2.6,d,30,'petal')
  }
  if(slot===3){
   const end=at(14),start=origin.clone().addScaledVector(front,.66);
   start.y+=1.06;end.y+=.87;
   for(let j=0;j<3;j++)fx(j===0?ball:shard,[A,C,white][j],j*.035,.47,(m,p)=>{
    m.position.lerpVectors(start,end,p);m.lookAt(end);m.scale.set(.19,.19,[.28,1.08,1.4][j]);return landed?0:.97-p**8;
   },0,j===2);
   flare(start,28);
   let landed=false;
   for(let k=1;k<=7;k++){
    const v=at(k*2);
    after(.47*k/7,()=>{if(!landed&&hit(v.x,v.z,1.35,40)){landed=true;spray(v,1.5,0,14)}})
   }
   return
  }
  glyph(o,ult?4.7:1.05,0,ult?2.15:.52,!ult);
  if(ult)glyph(a,8,.21,1.84);
  flare(o,ult?95:46);
  const rep=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
  switch(id*3+slot){
   case 0: slash(o,far,3.9,0,42,.23);slash(o,far,3.9,.18,42,-.23);break;
   case 1: vortex(a,5.5,0,1.4,34);mend(90,.62);break;
   case 2: for(let i of [-1,1])vortex(at(5,i*3),5,.08,1,28,i);vortex(a,8,.55,1.3,46);blast(a,9,222,1.72);break;
   case 3: rep(5,i=>blast(at(2+i*2),2.8,61,i*.11));break;
   case 4: glyph(b,6,0);meteor(b,6.3,0,155);break;
   case 5: rep(3,i=>meteor(at(2+3*i),6,.23*i,110));crown(a,9,1.13,230,22);break;
   case 6: around(a,3,2.1,.19,(x,d)=>meteor(x,4.4,d,51));break;
   case 7: glyph(o,6,0);rep(3,i=>blast(o,6,39,.45*i));mend(150,.45);break;
   case 8: around(b,6,4,.095,(x,d)=>meteor(x,6,d,54));column(a,9,1.11,278);break;
   case 9: rep(4,i=>crown(at(2.5+i*2.5),3.4,i*.12,58,6));break;
   case 10: crown(o,4,0,80);crown(o,6,.34,92,16);break;
   case 11: rep(3,i=>crown(a,4+i*2,.28*i,106,10+i*6));blast(a,10,210,1.52);spray(a,9,1.48,160,'petal');break;
   case 12: orb(a,2.1,0,.6);blast(a,6,126,.6);break;
   case 13: column(a,4.4,0,74);column(at(8),4.4,.32,74);mend(128,.67);break;
   case 14: orb(b,4.2,0,1.2,8);around(b,6,5,.14,(x,d)=>column(x,4.5,d,53));blast(a,10,328,1.14);blast(a,9,114,1.6);break;
   case 15: rep(6,i=>crown(at(2+1.45*i,i%2?1.3:-1.3),2.8,i*.07,47,5));break;
   case 16: crown(o,6,0,117,18);mend(205,.54);break;
   case 17: rep(3,i=>{crown(a,6+i*1.5,.45*i,154,17+i*4);mend(90,.45*i)});break;
   case 18: vortex(a,4.9,0,.85,16);slash(o,b,4,0,21,.34);slash(b,o,4,.46,20,-.34);break;
   case 19: glyph(o,5,0);rep(3,i=>{mend(97,i*.39);blast(o,5,31,i*.39)});break;
   case 20: around(a,4,4,.09,(x,d,i)=>vortex(x,5,d,1.2,16,i%2?1:-1));rep(5,i=>slash(o,far,6,1+i*.15,38,i*.65));break;
   case 21: slash(o,far,5.1,0,68,.17,.63);break;
   case 22: glyph(a,5,0);orb(a,2.9,0,.8);blast(a,6,154,.81);break;
   case 23: orb(b,3.6,0,1.53,3);rep(7,i=>slash(o,far,6,i*.21,24,i*1.23));blast(a,9,219,1.55);break;
   case 24: for(let i of [-1,1])slash(at(0,i*2.2),at(10,-i*2.2),3.6,0,39,i*.56);spray(a,5,.17,45,'petal');break;
   case 25: rep(2,i=>{mend(95,i*.6);blast(a,5,57,i*.6)});break;
   case 26: around(a,8,7,.13,(x,d,i)=>slash(x,a,4,d,24,Math.cos(i)));blast(a,9,224,1.61);mend(388,1.61);break;
   case 27: rep(3,i=>{let v=at(2+i*3);orb(v,1.1,i*.18,.3);blast(v,3.8,68,.3+i*.18)});break;
   case 28: around(o,6,3,.075,(x,d)=>blast(x,3.7,31,d));break;
   case 29: around(a,9,4,.15,(x,d)=>{spray(x.clone().add(new V(0,3,0)),3.7,d,42);blast(x,5,d===0?60:45,d)});meteor(a,10,1.02,244);break;
   case 30: slash(o,far,4.4,0,54,0,.8);rep(4,i=>spray(at(3*i),3,.18*i,32));break;
   case 31: rep(2,i=>{slash(far,o,4.7,i*.47,32,0);mend(64,.39+i*.47)});break;
   case 32: rep(3,i=>{slash(o,far,7,.41*i,43,.13,.75);spray(a,7,i*.41,85)});vortex(b,8,.7,1.4,61);break;
   case 33: column(b,6.5,0,138);break;
   case 34: column(o,5,0,92);mend(323,.22);break;
   case 35: around(a,4,3,.28,(x,d)=>column(x,6.9,d,97));blast(a,9,108,1.49);mend(415,1.49);break;
   case 36: rep(3,i=>lightning(at(2.7+i*3),3.8,.12*i,75));break;
   case 37: around(o,5,3.7,.058,(x,d)=>lightning(x,3.5,d,42));blast(o,6,91,.42);break;
   case 38: vortex(a,7,0,1.48,32);around(a,10,4,.12,(x,d)=>lightning(x,4.5,d,31));lightning(a,10,1.62,248);break;
   case 39: rep(3,i=>crown(at(3.1+i*3),3.6,i*.21,76,5));break;
   case 40: blast(o,5.5,71);crown(o,7,.53,89,19);break;
   case 41: around(a,4,4,.19,(x,d)=>crown(x,5,d,79,7));crown(a,9,.85,116,19);blast(a,10,174,1.59);break;
   case 42: for(let i of [-1,1]){slash(at(0,1.4*i),at(9,-1.4*i),4,0,36,i*.84);spray(at(4,i*2),3,.11,23,'petal')}break;
   case 43: vortex(o,5.4,0,.9,17,-1);blast(o,6,74,.95);mend(159,.95);break;
   case 44:
    // Each pair of primary feathers beats around the bird's raised spine.
    for(let j=0;j<2;j++)fx(shard,j?A:C,0,1.38,(m,p)=>{
     m.position.lerpVectors(o,far,p);m.position.y+=1.5+Math.sin(Math.PI*p)*4;
     m.rotation.y=Math.atan2(-front.x,-front.z);
     for(let k=0;k<28;k++){
      let u=(k>>1)/14,s=k%2?1:-1;
      dummy.position.set(s*u*5.1,2*u*Math.sin(p*11)+u*u,(1-u)**2*1.8-u*.6);
      dummy.rotation.set(.14,s*(u-.22)*-.73,0);
      dummy.scale.set(.54,.24,(1-u)*1.4+.9).multiplyScalar(j?.8:1);
      dummy.updateMatrix();m.setMatrixAt(k,dummy.matrix)
     }
     return Math.min(1,10*p,8*(1-p))
    },28,!!j);
    rep(5,i=>blast(at(1+2*i),5,88,.25*i));blast(b,10,254,1.36);mend(243,1.36);break;
   case 45: slash(o,far,4,0,41,.79);slash(o,far,4,.23,41,-.79);break;
   case 46: orb(a,2.6,0,1.28);vortex(a,5,0,1.28,39,-1);break;
   case 47: rep(4,i=>glyph(at(3+i),5-i*.7,.15*i,1.26,true));orb(b,4.1,0,1.67);vortex(a,8,0,1.66,49,-1);blast(a,10,347,1.68);break;
  }
 }
 return {cast,update};
}
