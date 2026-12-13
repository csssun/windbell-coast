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
// Relief ornaments have a raised spine and a coloured rim. Each family shares
// one cached mesh, while the three spells choreograph it independently.
const emblems=new Map();
function emblem(id){
 if(emblems.has(id))return emblems.get(id);
 const v=[],col=[],idx=[],{sin,cos}=Math;
 function leaf(x,y,angle,length,width,bow=0){
  let start=v.length/3;
  for(let i=0;i<=8;i++){
   let p=i/8,w=sin(p*Math.PI)**.7;
   for(let side=-1;side<=1;side++){
    let r=length*p,s=width*(side*w+bow*w);
    v.push(x+r*cos(angle)-s*sin(angle),y+r*sin(angle)+s*cos(angle),side?0:.11*w);
    col.push(...new T.Color(side===0?white:side===1?accents[id]:colors[id]).toArray());
   }
   if(i)for(let j=0;j<2;j++){
    let k=start+3*i+j;idx.push(k-3,k,k+1,k-3,k+1,k-2)
   }
  }
 }
 function rays(n,w,bow=0,inner=1){
  for(let i=0;i<n;i++)leaf(0,0,tau*i/n+tau/4,i%2?inner:1,w,bow)
 }
 switch(id){
  case 0:for(let k=0;k<3;k++)leaf(-.85,.32*k-.32,.18,1.85-.22*k,.095,2.5);break;
  case 1:for(let i=-1;i<=1;i++)leaf(0,-.55,1.57+.44*i,i?1:1.67,.26,.35);break;
  case 2:rays(10,.136,.08,.42);break;
  case 3:rays(6,.075);for(let k=0;k<6;k++){let a=k*tau/6+tau/4;for(let j of [-1,1])leaf(.54*cos(a),.54*sin(a),a+j*.84,.38,.062)}break;
  case 4:rays(16,.069,1,.64);break;
  case 5:leaf(0,-.9,1.57,1.8,.072);for(let k=0;k<6;k++)leaf(0,-.66+k*.21,k%2?.79:2.35,.74-k*.062,.147,.46);break;
  case 6:rays(5,.32,.32);break;
  case 7:leaf(0,-1,1.57,2,.19,3);break;
  case 8:leaf(-.77,-.57,.62,1.89,.35,.36);break;
  case 9:rays(8,.09,.1,.77);break;
  case 10:for(let k=0;k<3;k++)leaf(-1,-.4+k*.4,0,2,.13,2.3);break;
  case 11:rays(4,.186);rays(8,.081,0,.46);break;
  case 12:leaf(.38,1,-2.22,1.34,.16);leaf(-.44,-.067,.17,.89,.131);leaf(.4,.09,-2.17,1.34,.154);break;
  case 13:for(let i=0;i<6;i++){let a=i*tau/6;leaf(cos(a),sin(a),a+tau/3,1,.12)}break;
  case 14:leaf(0,-1,1.57,2,.065);for(let i=0;i<5;i++)for(let s of [-1,1])leaf(0,-.63+.27*i,1.57+s*.74,.74-i*.086,.101,s*.65);break;
  case 15:for(let i=0;i<4;i++){let a=i*tau/4;leaf(cos(a),sin(a),a+tau*.375,Math.SQRT2,.116,.96)}break;
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
 geo.userData.emblemId=id;emblems.set(id,geo);return geo
}
// Spell ribbons are continuous surfaces in the caster's local 3D basis.
// Each row specifies strand count, fraction of a trajectory visible at once,
// strand half-width (metres), and lifetime. Rows follow the party order.
// A split crown keeps the near side legible: alternate facets, luminous tips
// and an inset seam distinguish jade vines, ice needles and sedimentary rock.
const spikes=new Map()
function crystal(id){
 if(spikes.has(id))return spikes.get(id)
 const geo=new T.BufferGeometry(),xyz=[],rgb=[],facets=id===5?5:7
 const layers=id===5?[[.44,-1],[.92,-.51],[.61,.2],[.35,.61],[.001,1]]:
  id===3?[[.41,-1],[.88,-.67],[.72,.46],[.81,.49],[.67,.52],[.001,1]]:
  [[1,-1],[.85,-.33],[.81,-.29],[.94,-.24],[.82,.48],[.75,.54],[.86,.57],[.73,.85],[.001,1]]
 for(let i=0;i<facets;i++){
  const hue=new T.Color(colors[id]),rim=new T.Color(accents[id])
  const l=.14+.86*(.5+.5*Math.cos(tau*i/facets+1.3))
  for(let j=1;j<layers.length;j++){
   for(const [s,n] of [[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]]){
    const step=j-1+n,[r,y]=layers[step],t=(i+s)*tau/facets+(id===5?y*.78:0)
    const offset=id===5?.55*y*y*(1+y):0
    xyz.push(r*Math.cos(t)+offset,y,r*Math.sin(t))
    const bright=(id===3&&step===3)||(id===13&&(step===2||step===5))
    const col=hue.clone().multiplyScalar(l*(.76+.34*y)).lerp(rim,bright?.89:step===layers.length-1?.92:l*l*(1+y)*.23)
    rgb.push(...col.toArray())
   }
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 spikes.set(id,geo);return geo
}

const scores=[
 [[4,.39,.095,.78],[4,.58,.115,1.6],[6,.64,.12,2.14]],
 [[5,.51,.066,.97],[5,.54,.085,1.09],[12,.51,.108,1.92]],
 [[3,.48,.077,1.32],[5,.79,.069,1.32],[6,.91,.1,2.01]],
 [[6,.52,.058,1.06],[8,.79,.068,1.33],[18,.96,.072,2.16]],
 [[8,.62,.049,1.02],[4,.69,.078,1.13],[16,.92,.095,1.96]],
 [[2,.5,.088,1.02],[7,.76,.055,1.29],[10,.95,.096,2.21]],
 [[3,.63,.071,1.26],[5,.94,.052,1.56],[10,.79,.089,2.37]],
 [[3,.83,.085,.93],[5,.54,.06,1.27],[7,.61,.109,2.07]],
 [[4,.43,.076,.98],[6,.68,.053,1.43],[8,.73,.09,2.02]],
 [[6,.56,.067,1.11],[6,.58,.076,1.03],[21,.62,.061,2.21]],
 [[6,.6,.072,1.11],[4,.49,.074,1.58],[10,.84,.099,2.28]],
 [[4,.54,.067,.82],[6,.86,.059,1.27],[12,.99,.083,2.29]],
 [[3,.55,.056,.83],[5,.75,.07,1.1],[10,.79,.084,2.08]],
 [[5,.49,.073,1.34],[6,.81,.07,1.49],[12,.94,.089,2.04]],
 [[4,.52,.078,1.08],[5,.36,.073,1.43],[14,.86,.072,2.15]],
 [[4,.62,.079,1.1],[5,.54,.076,1.67],[7,.75,.121,2.31]]
];
function currents(fx,id,slot,base,front){
 const {sin,cos,PI,abs,min,max,sqrt}=Math,code=id*3+slot
 const [n,trail,width,life]=scores[id][slot]
 const segments=slot===2?48:32, stride=segments+1, count=stride*n
 const c=new T.Color(colors[id]),a=new T.Color(accents[id]),ivory=new T.Color(white)
 const yaw=Math.atan2(-front.x,-front.z)
 const path=new Float32Array(count*3)
 // The centreline runs from tail to head. p is the emission time of
 // each cross-section, t animates shapes even when all tips have arrived.
 function curve(ix,j,p,t){
  const side=j%2?1:-1,q=j/n,b=2*q-1+1/n,k=q*tau,h=sin(PI*p),s=ease(p),u=t*tau
  let x=0,y=0,z=0
  function spiral(r,angle,up,depth){
   x=r*cos(angle); z=depth+r*sin(angle); y=up
  }
  function wheel(r,angle,up,depth){
   x=r*cos(angle); y=up+r*sin(angle); z=depth
  }
  switch(code){
   // Twin banked airfoil strokes, funnel, two braids rolling into a cyclone.
   case 0:x=side*(.15+h*(2.9-q)); y=1+h*b*1.47; z=11*p; break
   case 1:spiral(.5+p*3.8,k-11*p+u,.45+4*p,3);break
   case 2:spiral(1.3+2.6*p,k+13*p+u*side,.23+5.1*p,4);x+=side*3.25*(1-s);break
   case 3:x=1.19*sin(16*p+k)*h; y=.36+abs(sin(PI*5*p))*(.67+q*1.6);z=10*p;break
   case 4:spiral(3.44*(1-p)+.4,k+6*p,10.5*(1-p*p)+.2,6); break
   case 5:if(j<6){spiral(.36+1.88*(1-p),k+5*p,.22+9*(1-p*p),2+3*(j>>1));x+=side*(1-p)*2}
    else spiral(.2+6*p,k*2+1.3*h,.2+4.75*h*(1-p),3);break
   case 6:spiral(3.4-1.55*p,k+7*p,5.9*(1-p)+.38,3);break
   case 7:spiral(2.86+.49*cos(5*tau*p),k+p*tau,.38+h+.16*sin(u+k),0);break
   case 8:{
    // Two counterposed triangular constellations, with strings of light.
    const d=k+u*.21, e=d+tau/3,r=4*(1-.16*sin(u))
    x=r*(cos(d)*(1-p)+cos(e)*p);y=3.68+.75*r*(sin(d)*(1-p)+sin(e)*p);z=5+h*1.3*side;break
   }
   case 9:x=side*(.11+p*1.33);y=.2+s*2.7;z=1+1.52*j+h*.47;break
   case 10:spiral(5*p,k+.4*h*side,.35+h*1.48+1.3*p**6,0);break
   case 11:{
    const d=tau*(j%6)/6+u*.04,w=j<6?0:j<12?1:-1
    const r=w?2.1+1.47*p:4.2*p
    x=r*cos(d)-w*sin(d)*p;y=3.87+.78*(r*sin(d)+w*cos(d)*p);z=4+side*.54*h;break
   }
   case 12:wheel(2.22*p,k+2.1*p,2.31,3);break
   case 13:spiral(2.31*(1-p),k+8*p,8*(1-p)+.36,j<2?3:8);break
   case 14:wheel(2.77+2.43*h,k+.34*p+.22*u,4.84-2.31*t,6+side*h*.86);break
   case 15:x=side*(1.5+1.13*sin(17*p));y=.24+.65*abs(sin(17*p));z=1+9*p;break
   case 16:spiral(2.67+1.17*sin(tau*p),k+p*1.69,.31+3.35*p,0);break
   case 17:spiral(.3+p**2*5.47,k+1.59*p+.13*u,.2+6*s-2.32*p**6,4);break
   case 18:x=3.71*sin(k+tau*p);y=1.56+.85*cos(k+2*tau*p);z=3.75-3.65*cos(k+tau*p);break
   case 19:spiral(3.73*h,k+.91*(p-.5),.3+.8*h+.15*cos(u),0);break
   case 20:wheel((j<5?4.39:2.73)*h,k*2+.17*u+side*(p-.5)*1.22,3.58,5+h*side*1.21);break
   case 21:wheel(3.35+q*.49,PI*p,0,1+8*t+.53*h);y*=.64;break
   case 22:wheel(3.6*(1-p),k+6*p,2.81,3+1.81*h);break
   case 23:wheel(4.44-.55*h,k+2.26*p+.55*u,3.8,6-3*h);break
   case 24:x=side*(3.71-7.42*p);y=.48+(.66+2*q)*h;z=10*p;break
   case 25:spiral(3.46*(1-p),k+3*p,.35+2.59*h,3);break
   case 26:spiral(7.5*(1-p),k+3.6*p,.56+3.72*h*(1-.37*p),3); break
   case 27:x=side*1.55*h;y=.47+3.41*h;z=2+3*(j>>1)+.36*p;break
   case 28:spiral(5.13*s,k,.43+1.98*h,0);break
   case 29:{
    const tier=Math.floor(j/7),ang=tau*j/7+u*.055
    wheel((1.89+.44*tier)*s,ang,4+.52*tier-2*p**3,4+1.52*tier+.65*h*side);x+=(tier-1)*3.13;break
   }
   case 30:x=4.01*b;y=.31+h*(2.31-b*b);z=10*p+.85*sin(k+u);break
   case 31:x=(1+.94*q)*side*sin(8*p);y=.54+1.55*h;z=10*(1-p);break
   case 32:{
    const d=p*4.52,r=(1.97-.94*p)*(1-.33*b*b)
    x=6*b+.63*h*sin(u);y=.3+r*(1-cos(d));z=8*t+.91+r*sin(d)+b*b;break
   }
   case 33:spiral(1.38*(1-p),k+3*p,.2+8.4*(1-p),6);break
   case 34:spiral(1.98+.4*h,k+.63*p,.16+5.32*p,0);break
   case 35:{
    // Three ogee arches, each with inner tracery.
    const tier=Math.floor(j/4),r=j%4>1?1.84:1.45
    x=(tier-1)*3.13+side*r*(1-p**5);y=.18+(.77+r*2.28)*p;z=4.91-tier*.51+side*.33*h;break
   }
   case 36:x=.81*sin(38*p+k)*cos(23*p);y=1.34+.73*sin(42*p+k);z=10*p;break
   case 37:spiral(3.65+.57*sin(32*p),k+.31*cos(25*p),.3+5.3*(1-p),0);break
   case 38:spiral((6-5.6*p)+.72*sin(k+51*p),k+2.3*p+.18*cos(43*p+k),6.7*(1-p)+.31,4);break
   case 39:x=3.25*b;y=.26+1.36*abs(sin(3*PI*p));z=1+9*p;break
   case 40:spiral(6*p,k+.13*sin(17*p),.41+.66*abs(sin(14*p)),0);break
   case 41:spiral(4.36+1.42*h,k+side*PI*p/6,.32+(j%3?3.51:5.2)*(1-abs(2*p-1)),3);break
   case 42:x=side*(2.35-4.71*p);y=1.4+b*1.16+1.34*h;z=9*p;break
   case 43:spiral(4.8*(1-p),k+9*p,.43+3*p,0);break
   case 44:{
    let feather=(j>>1)/6
    x=side*(.26+p*(3.16+feather*2.91));y=1.54+1.46*sin(t*PI)+p*(1.24*sin(11*t)+2.54*feather-1.62)+.82*h
    z=9*t+1.3-2.41*p*(1-feather);break
   }
   case 45:x=side*(3-6*p);y=.39+3.6*p;z=2+q*6;break
   case 46:spiral(4.62*(1-p),k-9*p,.54+2.1*h,3);break
   case 47:{
    const v=k+tau*1.21*p-u*.53,r=(5.6-2.9*p)*(1-.6*t**4)
    x=1.24*r*cos(v);y=2.68+r*sin(v)*.48+.28*x;z=5+side*r*sin(v);break
   }
  }
  path[ix]=x;path[ix+1]=y;path[ix+2]=-z
 }
 const normal=new Float32Array(path.length)
 function trace(t){
  for(let j=0;j<n;j++){
   const lead=(t-.1*(j/n))/.9*(1+trail)
   for(let i=0;i<=segments;i++){
    const p=clamp(lead-trail*(1-i/segments))
    curve(3*(j*stride+i),j,p,t)
   }
   for(let i=0;i<=segments;i++){
    const r=3*(j*stride+i),l=i?r-3:r,h=i===segments?r:r+3
    // Project the tangent against the view axis; keep a second normal
    // component so that frontal and oblique casts both retain volume.
    let x=path[h]-path[l],y=path[h+1]-path[l+1],z=path[h+2]-path[l+2]
    let nx=y+.25*z,ny=-x,nz=-.25*x
    if(nx*nx+ny*ny<1e-10){nx=z;ny=-y;nz=-x}
    const pulse=1+.19*sin(19*i/segments-21*t+j)
    const w=width*pulse*sin(PI*i/segments)**.54/sqrt(nx*nx+ny*ny+nz*nz+1e-10)
    normal[r]=nx*w; normal[r+1]=ny*w; normal[r+2]=nz*w
   }
  }
 }
 // Separate the colored core from the feathered additive halo. The latter
 // fades to black for compatibility with the CPU additive compositor.
 for(const halo of [true,false]){
  const geo=new T.BufferGeometry(),index=[],col=[],v=new Float32Array(count*9)
  for(let j=0;j<n;j++){
   for(let i=0;i<=segments;i++){
    const f=i/segments,m=(j*stride+i)*3,ink=c.clone().lerp(a,f*f*.42)
    for(let k=0;k<3;k++){
     const tint=halo?ink.clone().multiplyScalar(k===1?.68:0):k===1?a.clone().lerp(ivory,f):ink
     col.push(tint.r,tint.g,tint.b)
     if(i&&k!==2)index.push(m+k-3,m+k-2,m+k,m+k,m+k-2,m+k+1)
    }
   }
  }
  const xyz=new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage)
  geo.setIndex(index);geo.setAttribute('position',xyz);geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.userData.castLocal=true
  fx(geo,0xffffff,0,life,(m,t)=>{
   // Live entries advance newest first: update the core and halo together.
   if(!halo)trace(t)
   m.position.copy(base);m.rotation.y=yaw
   const w=halo?3.71:1
   for(let i=0;i<path.length;i+=3){
    for(let k=0;k<3;k++){
     const r=i*3+k
     v[r]=path[i+k]-w*normal[i+k]
     v[r+3]=path[i+k]
     v[r+6]=path[i+k]+w*normal[i+k]
    }
   }
   xyz.needsUpdate=true
   return min(1,t*11,(1-t)*7)*(halo?.39:.93)
  },0,halo)
 }
 // Drifting fragments are emitted behind the moving leading edge; only
 // one instanced draw per cast. No frame-rate-dependent particle history.
 const sparks=slot===2?72:slot===1?32:20
 fx(shard,white,0,life,(m,t)=>{
  m.position.copy(base);m.rotation.y=yaw
  for(let i=0;i<sparks;i++){
   const phase=(t*3+i*.618034)%1,j=i%n,theta=i*2.39996
   const p=clamp((t-.1*(j/n))/.9*(1+trail)-phase*trail*.76)
   const k=(j*stride+Math.round(segments*(1-phase*.76)))*3
   const size=width*(.62+.5*cos(4*theta))*sin(PI*phase)*min(1,p*10,(1-p)*10)
   const drift=(.04+phase*.7)*sin(11*theta)
   dummy.position.set(path[k]+drift*cos(theta),path[k+1]+phase*(.5+.6*sin(theta)),path[k+2]+drift*sin(theta))
   dummy.scale.set(.39*size,1.76*size,.39*size)
   dummy.rotation.set(t*5,theta,theta+t*6);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)
   if(!m.userData.tint)m.setColorAt(i,i%3?a:c)
  }
  if(!m.userData.tint){m.instanceColor.needsUpdate=true;m.userData.tint=true}
  return .94
 },sparks)
}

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
  mat.vertexColors=!!geo.attributes.color;mat.forceSinglePass=true;
  const m=count?new T.InstancedMesh(geo,mat,count):new T.Mesh(geo,mat);
  m.visible=false;m.frustumCulled=false;m.renderOrder=add?12:11;scene.add(m);
  live.push({t:-delay,life,run(p){
    m.visible=true;mat.opacity=clamp(fn(m,p)??1);if(count)m.instanceMatrix.needsUpdate=true;
  },free(){scene.remove(m);mat.dispose();if(geo.userData.castLocal)geo.dispose();if(count)m.dispose()}});
 }
 function cast(id,slot,origin,dir){
  const hit=(x,z,r,power)=>deal(x,z,r,power,id,slot),heal=n=>restore(n,id)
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
     m.position.copy(v);m.position.y+=.15+p*.28;m.scale.setScalar(r*ease(p)*(j?.93:1));return (ult?.68:.86)*(1-p*p);
   },0,!!j);
   fx(ball,C,d,.36,(m,p)=>{
    m.position.copy(v);m.scale.set(r,r*.53,r).multiplyScalar(.2+ease(p)*.73);return (ult?.27:.4)*(1-p)**2;
   });
   spray(v,r*.95,d,r>7?100:28,[5,6,8].includes(id)?'petal':'spark')
  }
  function glyph(v,r,d,life=1.4,vertical=false){
   fx(sigils[id%4],A,d,life,(m,p)=>{
    m.position.copy(v);m.position.y+=vertical?1.4:.32+p*.32;
    m.rotation.set(0,vertical?Math.atan2(front.x,front.z):p*1.8,0);
    if(vertical){m.rotateX(Math.PI/2);m.rotateY(p*3)}
    m.scale.setScalar(r*ease(clamp(5*p)));return Math.min(ult?.54:.82,4*(1-p))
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
    return j===0?.46:j===1?.74:.88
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
   fx([3,5,13].includes(id)?crystal(id):shard,[3,5,13].includes(id)?0xffffff:C,d,1.12,(m,p)=>{
    m.position.copy(v);
    for(let j=0;j<n;j++){
     let t=tau*j/n,h=(.214+.124*Math.cos(5*t))*r+.41;
     dummy.position.set(r*.66*Math.cos(t),h*(ease(clamp(p*5))-p**4)*.63,r*.66*Math.sin(t));
     dummy.rotation.set(0,-t,-.43,'YXZ');dummy.scale.set(.093*r,h,.093*r).multiplyScalar(ease(clamp(p*5)));
     dummy.updateMatrix();m.setMatrixAt(j,dummy.matrix);
    }
    return .91*(1-p**3)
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
  function choreography(){
   const {PI,sin,cos,pow}=Math,code=id*3+slot;
   const n=[7,10,16][slot],duration=[.76,1.24,1.94][slot],size=[.38,.51,.69][slot];
   fx(emblem(id),0xffffff,0,duration,(m,t)=>{
    m.position.copy(o);m.rotation.y=Math.atan2(-front.x,-front.z);
    for(let i=0;i<n;i++){
     const u=i/n,k=u*tau,s=i%2?1:-1,b=(i>>1)/(n>>1),p=clamp((t-.23*u)/.77),q=ease(p),a=k+5*p,h=sin(PI*p);
     let X=0,Y=1,Z=0,roll=0,pitch=0,scale=1;
     function orbit(radius,angle,up,depth=0){X=radius*cos(angle);Y=up;Z=depth+radius*sin(angle);roll=angle}
     switch(code){
      case 0:X=s*(.45+2*h);Z=10*p;Y=1+s*h*.66;roll=s*p*3;break;
      case 1:orbit(.7+p*3,k+14*p,.3+p*4,3);break;
      case 2:orbit(7*(1-p)+.4,k-10*p,1.5+h*4,3);pitch=p*5;break;
      case 3:X=.51*sin(11*p);Z=1+9*u;Y=.2+2.9*h;break;
      case 4:orbit(3*(1-p),a,11*(1-p*p),6);roll=PI;break;
      case 5:orbit(2+5*q,k,.3+5*h*(.5+b),3);roll=-k*.15;break;
      case 6:orbit((1-p)*4,k+8*p,6*(1-p),3);break;
      case 7:orbit(3+h,a,.8+.57*cos(a*3));break;
      case 8:orbit(6*(1-p),k+3*p,5+h-4*p,4);scale=i%4?1:2;break;
      case 9:X=s*(1.1-.7*q);Z=u*10;Y=2*q;roll=.7*p;break;
      case 10:orbit(5*q,k,2.8*(1-q)+.5);pitch=p*PI;break;
      case 11:orbit(4.7,k+p,6*(1-p)+.5+sin(k*4),3);roll=k-p*4;break;
      case 12:orbit(2.2*h,k,1.6,3);Y+=sin(k)*2*h;Z=3;break;
      case 13:X=s*2;Z=3+5*b;Y=7*(1-p)+.3;roll=p*8;break;
      case 14:orbit(5+h,k+p,3+sin(a)*4,6);Z=6;scale=1.5;break;
      case 15:X=s*(.4+1.3*h);Y=.22+1.5*q;Z=10*u;roll=-s*.54;break;
      case 16:orbit(3.4,k+p,.21+2.6*q);roll=-.2*sin(k);break;
      case 17:orbit(1+6*b,k,.2+4*h,3);roll=-s*h;scale=.8+b;break;
      case 18:X=s*3*sin(p*tau);Y=1+h;Z=7*h;roll=8*p;break;
      case 19:orbit((1-p)*4,a,.3+2*p);roll=k-5*p;break;
      case 20:orbit(2+5*h,k+8*p,7*(1-p)+.5,4);pitch=sin(12*p+k);break;
      case 21:X=(u-.5)*7;Y=1+1.3*h;Z=9*p-2*Math.abs(u-.5);roll=-1.57+k*.14;break;
      case 22:orbit(4*(1-p),k-5*p,2,3);Z=3;Y+=sin(k-5*p)*3*(1-p);break;
      case 23:orbit(4+h,k+6*p,3+3*cos(k+6*p),5);roll+=1.57;break;
      case 24:X=s*(3-6*p);Z=10*p;Y=1+h;roll=-s*1.34;break;
      case 25:orbit(1+3*h,k-4*p,3*p,3);pitch=3*p;break;
      case 26:orbit(7*(1-p),k+3*h,1+3*h,3);roll+=p*7;break;
      case 27:X=sin(k);Y=4*h;Z=2+3*(i%3);roll=4*p;break;
      case 28:orbit(5*q,k,1+2*h);scale=.8;break;
      case 29:orbit(6*q,k,3+5*h+sin(k*7),3);roll=k+6*p;break;
      case 30:X=7*(u-.5);Y=.36+2*h;Z=10*p;pitch=p*5;break;
      case 31:X=s*2.8*h;Y=.6+.56*h;Z=10*(1-p);roll=s*.34;break;
      case 32:X=11*(u-.5);Y=.4+h*(3+cos(k*3));Z=10*p;scale=1.58;pitch=4*p;break;
      case 33:X=.2*sin(k);Y=7*(1-p);Z=6;roll=p*4;break;
      case 34:orbit(2+.41*sin(a),k,4*p);roll=0;break;
      case 35:orbit(4,k,5*h,3);roll=0;scale=i%4?1:2;break;
      case 36:X=s*.97*sin(14*p);Y=1+sin(k);Z=10*p;roll=s*.7;break;
      case 37:orbit(3.6,k,1+2*h);roll=s*.31;break;
      case 38:orbit(6*(1-p),k+4*p,8*(1-p),3);roll=.4*s;scale=1.6;break;
      case 39:X=s*.75;Y=.3+2*h;Z=2+8*u;roll=s*p*3;break;
      case 40:orbit(6*q,k,.34+.73*h);pitch=PI*.5;break;
      case 41:orbit(5,k+1.3*p,.2+4*q,3);pitch=p*PI;scale=1.26;break;
      case 42:X=s*(2-4*p);Y=1+1.6*h;Z=9*p;roll=s*.9;break;
      case 43:orbit(3*(1-p),k+9*p,.33+3*p);roll=-.4;break;
      case 44:X=6*s*b;Z=10*p-2*b;Y=1.7+4*h+b*sin(11*p)*2;roll=-s*1.28;scale=1.54;break;
      case 45:X=s*(2-4*p);Y=.3+3*p;Z=8*p;roll=s*PI*p;break;
      case 46:orbit(5*(1-p),k-9*p,1+.9*cos(k),3);pitch=5*p;break;
      case 47:orbit(7*(1-p),k+8*p,3+4*(1-p)*sin(2*a),5);roll=-9*p;pitch=k;break;
     }
     dummy.position.set(X,Y,-Z);dummy.rotation.set(pitch,.45*sin(k+p*4),roll);
     dummy.scale.setScalar(.0001+scale*size*pow(h,.55));dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)
    }
    return clamp((1-t)*8)
   },n)
  }
  currents(fx,id,slot,o,front);
  choreography();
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
