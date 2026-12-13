import {refine} from './atelier.js'
import {profilesMM} from './profiles.js'
import * as T from './three.js'

const {sin,cos,PI,abs,max,min}=Math, tau=PI*2
const shade=(color,s)=>new T.Color(color).multiplyScalar(s)
const blend=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t)
const gold=0xfabd52,light=0xfff7bd,bronze=0x9d4b22,black=0x151428,white=0xfffaf5
// hair, accent, lining, jewel, garment, style, cut
const colors=[
 [0x9abdea,0x315695,0x151934,0x83c9f0,0x273957,0,0],
 [0xc52826,0xbf1c29,0x211725,0xff6731,0x493447,1,1],
 [0xffc050,0xf4ac30,0x2a152e,0xffef91,0xffeec3,2,0],
 [0x163f36,0x165535,0x0c2323,0xd4fc5b,0xf3f3ce,1,1],
 [0xbb7cec,0x9139d7,0x240a61,0xf9b2ff,0xe2cffa,4,0],
 [0xcfe3ff,0x3962b8,0x192452,0x51e5ff,0xffffff,0,1],
 [0xf58aaa,0xe74375,0x951346,0xffe5c5,0xffdce6,3,0],
 [0x131a32,0x294471,0x0c1034,0x50c9ff,0x122851,0,1],
 [0x69ba97,0x30ae83,0x115437,0x9bffe6,0xf9f8e9,1,0],
 [0xbc421e,0xae2621,0x371929,0xffae29,0x803323,1,1],
 [0xaaa6ff,0x4641a3,0x1e165b,0x8f99ff,0x827cd0,0,0],
 [0x5f352e,0x881e2a,0x211d25,0xf8ab57,0x463338,1,1],
 [0x1a4aaf,0x2145dc,0x122061,0x9af2ff,0xdfefff,0,0],
 [0xffedc7,0xf6ce73,0x7b543e,0xfffbda,0xfffafa,2,1],
 [0xe32127,0xee271b,0x85161f,0xffa20a,0xffd036,0,0],
 [0xc19cd8,0x5c278d,0x231333,0xe386ff,0x844b91,4,1]
]

export function makeHero(slot=0,baseMesh=false){
 const id=[0,1,4,5,2,3,6,7,8,9,12,13,10,11,14,15][slot]
 const [hair,accent,dark,gem,cloth,style,cut]=colors[id]||colors[0]
 const male=cut===1,skin=id===10?0x7168bc:id===2?0xbb6b3d:[9,11].includes(id)?0xdb916d:0xffe3d6,root=new T.Group()
 root.name='hero'+slot
 const bones=[]
 const hip=joint(root,0,.862,0,'hips')
 const spine=joint(hip,0,.131,0,'lumbar')
 const torso=joint(spine,0,.09,0,'thorax')
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.59})
 let P=[],I=[],C=[]
 function joint(parent,x,y,z,name) {
   const m=new T.Bone(); m.name=name;m.position.set(x,y,z);parent.add(m);bones.push(m);return m
 }
 function emit(object,tag) {
   if(!baseMesh)refine(P,tag,slot)
   let geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(P,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(C,3))
   geometry.setIndex(I)
   geometry.computeVertexNormals()
   let mesh=new T.Mesh(geometry,material)
   mesh.castShadow=mesh.receiveShadow=true; mesh.name=tag;object.add(mesh)
   P=[];I=[];C=[]
   return mesh
 }
 function grid(n,m,color,f,reverse=false) {
   const start=P.length/3
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      let [x,y,z,c=color]=f(i/n,j/m,i,j)
      P.push(x,y,z);let rgb=new T.Color(c);C.push(rgb.r,rgb.g,rgb.b)
      if(i*j){let a=start+j*(n+1)+i,b=a-n-1
      reverse?I.push(b-1,a-1,a,b-1,a,b):I.push(b-1,a,a-1,b-1,b,a)}
   }
 }
 // elliptical horizontal sections
 function shape(yRows,col=dark,n=20,x=0,z=0) {
   grid(n,yRows.length-1,col,(u,v,i,j)=>{
      let [y,w,d=w,c=col,dz=0,dx=0]=yRows[j],a=u*tau
      return [x+w*sin(a)+dx,y,z+d*cos(a)+dz,c]
   })
 }
 function oval(x,y,z,w,h,d,c,turn=0,n=14,m=10,twist=0) {
   grid(n,m,c,(u,v)=>{
      let a=u*tau,b=(v-.5)*PI,X=w*cos(b)*sin(a),Y=h*sin(b),Z=d*cos(b)*cos(a)
      let xx=X*cos(turn)-Y*sin(turn)
      return [x+xx*cos(twist)+Z*sin(twist),y+X*sin(turn)+Y*cos(turn),z+Z*cos(twist)-xx*sin(twist)]
   })
 }
 function cord(points,r,c,n=5,m=10){
   let curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   const {normals,binormals}=curve.computeFrenetFrames(m,false),rows=curve.getSpacedPoints(m)
   grid(n,m,c,(u,v,i,j)=>rows[j].clone().addScaledVector(normals[j],cos(u*tau)*r).addScaledVector(binormals[j],sin(u*tau)*r).toArray())
 }
 function star(x,y,z,r,d=1,c=gold,k=4,turn=0){
   grid(2*k,2,c,(u,v,i,j)=>{
      let a=tau*u+turn,l=(i%2?.35:1)*r*sin(PI*v)
      return [x+sin(a)*l,y+cos(a)*l,z+d*(v-.5)*r*.51,j===2?light:j===0?bronze:c]
   },d>0)
   oval(x,y,z+d*.21*r,r*.2,r*.2,r*.14,gem,0,8,5)
 }
 function band(y,w,d,c=gold,h=.018,z=0){
   shape([[y,w*.982,d*.982,bronze],[y+.004,w,d,c],[y+h*.82,w,d,light],[y+h,w*.983,d*.983,c]],c,24,0,z)
 }
 // Cut gemstones with a raised bezel and alternating facets.
 function cabochon(x,y,z,r,depth,tone=gem,facets=8){
  for(let k=0;k<facets;k++){
   grid(1,4,tone,(u,v,i,j)=>{
    const a=tau*(u+k)/facets,w=r*[1,1.04,.88,.55,.001][j]
    const sheen=.69+.28*cos(3*a)+.23*sin(2*a)
    return [x+w*sin(a),y+1.36*w*cos(a),z+depth*r*[0,.12,.125,.39,.44][j],
      [bronze,gold,light,shade(tone,sheen),blend(tone,white,.52)][j]]
   },depth>0)
  }
 }
 // Atelier cuts in roster order. Hem, sweep, rear train, pleats, sleeve, and signature asymmetry.
 const [length,sweepR,train,folds,sleeve,bias]=[
   [.685,.336,.12,14,0,.02],[.781,.289,.14,7,1,.075],
   [.631,.362,.204,10,2,0],[.746,.281,.245,8,3,-.064],
   [.702,.322,.27,18,4,0],[.772,.28,.129,11,1,.064],
   [.64,.357,.093,12,3,.037],[.709,.304,.15,6,4,-.049],
   [.713,.341,.171,15,2,.059],[.775,.279,.062,8,0,-.026],
   [.625,.366,.168,16,3,-.034],[.774,.287,.286,10,1,.071],
   [.692,.307,.12,9,4,.048],[.801,.263,.105,8,1,0],
   [.698,.352,.223,12,0,-.079],[.731,.331,.26,8,3,0]
 ][slot]
 const brocade=blend(dark,accent,.38)
 // Curved and tapered leaves. The keel catches light independently of the blades.
 function plume(base,tip,w,tone,face=1,arc=0){
   let [x,y,z]=base,[X,Y,Z]=tip
   const dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1
   grid(8,14,tone,(u,v,i,j)=>{
     const t=2*u-1,swell=Math.pow(max(0,sin(PI*v)),.69)*(1.15-.42*v)
     const q=w*t*swell+arc*sin(v*PI),ridge=w*(.39-.33*abs(t))*swell
     const tint=i===4||i===0||i===8?gold:i<4?blend(tone,white,.08):shade(tone,.72)
     return [x+dx*v+q*dy/l,y+dy*v-q*dx/l,z+(Z-z)*v+face*ridge,j===14?light:tint]
   },face<0)
 }
 function loop(x,y,z,rx,ry,r,c,angle=0,face=1){
   cord(Array.from({length:25},(_,i)=>{
    let a=i*tau/24,p=rx*cos(a),q=ry*sin(a)
    return [x+p*cos(angle)-q*sin(angle),y+p*sin(angle)+q*cos(angle),z+face*.002*cos(2*a)]
   }),r,c,6,32)
 }
 const width=[.96,1.11,.94,1.08,.98,1.01,.95,1.09,.96,1.05,.98,1.075,.99,1.16,.965,1.065][slot]
 {
  // Each set pairs a fitted underlayer with its own shoulder and collar pattern.
  const gilt=[3,7,10,12,15].includes(slot)?0xc6d8f4:0xe7bc79
  const [base,panel,edge,open,style,sign,neckHeight,festival]=[
   [0x141734,0x234993,0x19244e,1,0,-1,.041,0],
   [dark,accent,cloth,0,1,1,.021,1],
   [brocade,accent,cloth,0,2,-1,.018,2],
   [cloth,brocade,accent,0,3,-1,.035,3],
   [dark,cloth,accent,2,4,1,.028,4],
   [cloth,accent,dark,0,2,1,.012,0],
   [brocade,cloth,accent,3,5,-1,.012,4],
   [dark,accent,brocade,0,3,1,.045,1],
   [dark,brocade,cloth,2,5,-1,.021,0],
   [brocade,dark,accent,0,1,-1,.014,2],
   [0x141d4c,accent,cloth,1,4,1,.036,3],
   [cloth,accent,dark,0,3,-1,.014,4],
   [dark,accent,cloth,3,0,1,.043,2],
   [brocade,dark,accent,0,1,1,.041,3],
   [dark,accent,cloth,2,4,-1,.029,1],
   [dark,brocade,accent,0,2,1,.037,3]
  ][slot]
  const jewel=slot===0?0x67d5ff:gem
  const satiny=slot===0?0x2a58aa:accent
  const section=new T.CatmullRomCurve3([[.15,.119,0],[.144,.112,0],[.128,.096,0],
    [male?.129:.118,.092,-.001],[male?.138:.123,.096,-.001],[.141,.108,-.006],
    [.158,male?.113:.122,male?-.006:-.012],[.161,.117,-.011],[.179*width,.101,-.003],
    [.173*width,.079,0],[.061,.052,0]].map(v=>new T.Vector3(...v)))
  const contour=Array.from({length:201},(_,i)=>section.getPoint(i/200))
  const wave=(a,t)=>.54*sin(17*a+7*t)+.29*sin(29*a-11*t)+.17*sin(46*a-3*t)
  function bodice(a,t,d=0){
   const p=200*min(.999999,max(t,0)),i=Math.floor(p),l=contour[i],r=contour[i+1],k=p-i
   const side=abs(sin(a)),front=max(0,cos(a))
   // Diagonal tension from the belt and the underarm. All facings use the same surface.
   const pull=sin(67*t-11*side+sign*sin(a)*3)*Math.exp(-((t-.39)**2)*48)
   const clavicle=.0036*front**3*sin(PI*min(1,side*1.53))*Math.exp(-((t-.893+.042*side)**2)*1400)
   const crease=(.003*wave(a,t)+.0038*pull)*sin(t*PI)**2+clavicle
   const x=(r.x-l.x)*k+l.x,z=(r.y-l.y)*k+l.y,shift=(r.z-l.z)*k+l.z
   const arch=male?0:.009*Math.exp(-(((t-.66)*9)**2+((abs(sin(a))-.44)*4)**2))
   return [sin(a)*(x+d+crease),.963+t*.443,shift-cos(a)*(z+arch+d+crease)]
  }
  function neck(a){
   const f=abs(sin(a)),b=max(0,-cos(a))
   if(open===1)return .996-.303*f**1.65-.19*b**8
   if(open===2)return .993-.28*f**1.45*(.61+.39*sin(a)*sign)-.04*b
   if(open===3)return .825-.102*f*f-.056*cos(4*a)
   return 1
  }
  function brocatelle(color,a,t){
   const damask=cos(a*19+.97*sin(43*t+1.8*cos(6*a)))*cos(49*t+1.35*sin(19*a))
   const dye=.86+.12*cos(3*a+2*t)+.106*wave(a,t)+.079*damask-.21*Math.exp(-((t-.51)**2)*290)
   return shade(color,dye)
  }
  grid(136,54,base,(u,v)=>{
   const a=(u-.5)*tau,t=v*neck(a),w=abs(sin(a))
   const center=blend(base,panel,.21*(1-w)*(.5+.5*cos(PI*v)))
   return [...bodice(a,t),brocatelle(center,a,t)]
  },true)
  if(open){
   grid(128,16,skin,(u,v)=>{
    const a=tau*(u-.5),t=neck(a)+(1-neck(a))*v
    return [...bodice(a,t,-.001*4*v*(1-v)),blend(skin,0xa9616e,.084+.095*(1-v)**3)]
   },true)
   grid(128,5,gilt,(u,v,i,j)=>{
    const a=tau*(u-.5)
    return [...bodice(a,neck(a)-.019*v,.002),j===1?gilt:j===2?light:base]
   })
  }
  shape([[1.386,.061,.052],[1.412,.048,.044],[1.433,.043,.041],[1.505,.051,.047]],skin,44)
  const collar=1.396+neckHeight
  shape([[1.387,.082,.074],[1.404,.064,.058],[collar,.054,.052],[collar+.004,.056,.053]],base,48)
  band(collar-.003,.057,.055,gilt,.005)
  // Waist wrap with folded edges.
  grid(100,14,edge,(u,v,i,j)=>{
   const a=tau*(u-.5),t=.073+.095*v+.067*abs(sin(a))+.029*sin(a*sign)
   const dye=j===1||j===13?gilt:j===3?base:brocatelle(edge,a,v)
   return [...bodice(a,t,.005+.006*sin(PI*v)+.002*sin(4*v*PI)),dye]
  },true)
  function seam(fn,diameter,color,n=23){
   cord(Array.from({length:n+1},(_,i)=>fn(i/n)),diameter,color,5,n)
  }
  // Curved princess seams, a folded lapel and a return facing.
  for(const s of [-1,1]){
   const offset=style===0?.22:style===1?.37:style===2?.13:style===3?.47:style===4?.29:.32
   const curve=(t,v)=>{
    const broad=style===1&&sign===s
    const x=offset+.19*sin(PI*t)+(.52-offset)*t+.13*cos(t*tau)
    const w=.024+.073*t+(broad?.34:.093)*sin(t*PI)
    const a=s*(x+w*v)+(style===1||style===4?sign*.53*(1-t)**1.55:0)
    return [a,.14+t*(min(.912,neck(a)-.035)-.14)]
   }
   grid(12,42,panel,(u,t,i)=>{
    const [a,v]=curve(t,2*u-1)
    const col=i===0||i===12?base:i===1?gilt:i===9?blend(panel,edge,.48):brocatelle(panel,a,v)
    return [...bodice(a,v,.004+.005*sin(PI*u)*sin(PI*t)),col]
   },s>0)
   if(style!==1)seam(t=>bodice(...curve(t,-1),.007),.00155,gilt,32)
   // Gold thread continuing around each side to the center-back seam.
   seam(t=>bodice(s*(1.16+1.98*t),.18+.29*t+.17*sin(PI*t),.005),.0017,blend(panel,gilt,.6))
   for(let j=0;j<2;j++){
    const off=sign*s>0?.14:.02
    const c=.29+j*.22+off,aa=.63+j*.08
    seam(t=>{
     const phase=PI*(.47+2.05*t),r=.257*(1-.87*t)
     return bodice(s*(aa+r*sin(phase)),c+r*.319*cos(phase),.011)
    },j?.00135:.00195,j?gilt:blend(gilt,panel,.24),28)
    seam(t=>bodice(s*(aa+.246-.19*t*t),c+.101*t,.011),.0012,gilt)
    oval(...bodice(s*(aa+.071),c+.1,.012),.0036,.0064,.0035,gilt,s*.4,8,5)
   }
   const throat=style===0?.704:style===3?.54:style===2?.648:.683
   for(let j=0;j<(festival===3?2:1);j++){
    const path=t=>{
     const a=s*t*.97
     return bodice(a,min(neck(a)-.03,throat+.144*t*t-.071*sin(t*PI)-.033*j),.012)
    }
    seam(path,j?.0013:.0022,gilt,28)
    for(let n=1;n<=4;n++)oval(...path(n*.19),.0027,.0041,.003,n===2?light:gilt,0,8,6)
   }
   if(style===2||style===3){
    const drop=slot===2?.163:slot===5?.083:slot===7?.184:.12
    const gap=style===3?.931:.51
    grid(58,20,edge,(u,v,i,j)=>{
      const a=s*(gap+(PI-gap)*u),h=1-v
      const rad=.053+(.234+.017*sin(a*11))*sin(h*1.5)**.78
      const y=1.414-h*(drop-.042*cos(a)+.012*cos(a*8)+.016*sin(a))
      const paint=j===1||i===1?gilt:j===4||i===4?panel:j<4||i<4?base:brocatelle(edge,a,v)
      return [rad*sin(a),y,-cos(a)*(.052+.135*sin(h*1.45)),paint]
    },s>0)
   }
  }
  if(style===1){
   const wrap=slot===1?satiny:slot===9?panel:edge
   grid(80,24,wrap,(u,v,i,j)=>{
    const a=tau*u,fold=sin(PI*v)*(.041+.017*sin(4*PI*v-2*a)),r=.099+fold+.016*cos(a)
    const y=1.35+.086*v-.05*cos(a)+.019*sin(2*a+2*v)
    return [r*sin(a),y,-r*cos(a),j===2?gilt:shade(wrap,.76+.21*sin(4*PI*v-2*a))]
   },true)
   plume([sign*.071,1.394,.088],[sign*.31,1.203,.234],.046,wrap,1,sign*.063)
  }
  if(style===5||style===2&&sign<0)for(let s of [-1,1]){
    plume([0,1.271,-.152],[s*.109,1.326,-.097],.041,edge,-1,s*.012)
    plume([0,1.279,-.154],[s*.068,1.158,-.123],.019,panel,-1,-s*.009)
  }
  if(style===3||style===1)for(let j=0;j<5;j++){
    const t=.227+.066*j
    oval(...bodice(0,t,.007),.005,.005,.004,gilt,0,11,6)
  }
  // Soutache: interlaced ribbons with a raised metallic edge and a silk core.
  for(const side of [-1,1]){
    const turns=2+slot%3, offset=.12*festival
    for(const twist of [-1,1])grid(6,72,panel,(u,t,i)=>{
      const wave=t*PI*turns+offset
      const a=side*(.91+.23*t+.107*twist*sin(wave)+.045*(u-.5))
      const h=.16+.48*t
      const d=.009+.002*twist*cos(wave)+.0016*sin(PI*u)
      return [...bodice(a,h,d),i===0||i===6?gilt:i===1?light:blend(edge,panel,.5)]
    })
    for(let j=1;j<=turns;j++){
      const t=(j-.5)/turns
      oval(...bodice(side*(.91+.23*t),.16+.48*t,.011),.004,.009,.004,j%2?jewel:gilt,-side*.32,10,6)
    }
  }
  const pivot=style===0?.704:style===3?.54:style===2?.648:.683
  const [x,y,z]=bodice(0,pivot,.015)
  if(festival===4||festival===2){
    for(let k=0;k<6;k++){
      const a=tau*k/6
      plume([x,y,z],[.046*sin(a),y+.046*cos(a),z+.009],.012,k%2?panel:gilt,-1,.006)
    }
  }else{
    loop(x,y,z,.028,.024,.0019,gilt,0,-1)
    for(const s of [-1,1]){
      plume([x,y,z],[s*.064,y+.021,z+.007],.009,gilt,-1,s*.005)
      plume([x,y,z],[s*.051,y-.022,z+.007],.007,panel,-1,-s*.005)
    }
  }
  cabochon(x,y,z-.006,.013,-1,jewel,9)
  cabochon(...bodice(0,.129,.014),.013,-1,jewel,6)
  if(style===0||style===4){
   const tip=1.383
   loop(0,tip,-.091,.018,.019,.002,gilt,0,-1)
   cabochon(0,tip,-.094,.009,-1,jewel,6)
   for(let s of [-1,1])cord([[s*.015,tip,-.092],[s*.029,1.356,-.109],[s*.018,y+.035,z+.012],[0,y+.022,z]],.0017,gilt,6,16)
  }
 }
 emit(torso,'coat').position.y=-1.083

 // Bias cuts measured along the front, side and rear seams.
 const [gap,trousers]=[[0,0x131931],[.79,dark],[0,dark],[1.04,cloth],[0,dark],[1.24,dark],[0,dark],[.97,dark],[0,dark],[1.43,brocade],[0,dark],[.63,cloth],[0,dark],[1.14,dark],[.38,dark],[1.02,dark]][slot]
 const metal=[3,7,10,12,15].includes(slot)?0xcbd8eb:0xe4c07f
 shape([[.781,.131,.087],[.81,.163,.11],[.867,.176,.123],[.91,.17,.12],[1.003,.146,.116]],trousers,52)
 {
 const [F,S,B,W,A,Pleats,tip,edge,L]=[
  [.29,.229,.282,.203,.041,4,.007,.006,0x10152a],
  [.113,.291,.476,.236,-.097,6,.034,.004,dark],
  [.335,.385,.39,.37,.014,16,.012,.021,cloth],
  [.132,.337,.512,.246,.052,5,.062,.009,accent],
  [.256,.326,.51,.249,-.068,7,.064,.007,brocade],
  [.15,.22,.306,.224,.028,7,.027,.009,cloth],
  [.31,.349,.453,.391,.026,10,.044,.016,cloth],
  [.179,.428,.63,.276,-.014,6,.044,.005,brocade],
  [.313,.381,.448,.321,.064,9,.075,.011,brocade],
  [.112,.19,.328,.221,.077,4,.062,.005,dark],
  [.287,.372,.511,.302,-.031,8,.042,.013,cloth],
  [.14,.364,.512,.284,.042,8,.025,.008,accent],
  [.319,.337,.401,.355,-.03,6,.063,.019,dark],
  [.142,.29,.354,.235,-.018,4,.002,.004,dark],
  [.208,.349,.477,.258,-.117,7,.082,.008,accent],
  [.132,.411,.602,.301,.076,5,.072,.008,brocade]
 ][slot]
 const ink=slot===0?0x121937:dark
 const weft=slot===0?0x325fa9:accent
 const tone=slot===0?0x78aadf:gem
 const canvas=(a,t,l=0,d=0)=>{
   const x=sin(a),z=-cos(a)
   const flute=Pleats*(a-PI)+t*.42*cos(a)
   const valley=sin(flute/2)**2
   const len=S+(z<0?F-S:B-S)*z*z+A*x+tip*(1-valley**.56)
   const h=t*(1.001-l*.097)
   const r=h*len
   const wave=edge*(1.1*cos(flute)+.26*cos(2*flute+.45))
   const spread= .157+.041*(1-Math.exp(-r*16))+(W-.193)*h**1.76+wave*h**1.5+d+l*.0065
   const swell=.0022*sin(31*r-3*x)*sin(a*4)
   const depth=spread*(.77+.04*abs(x))+.006+swell
   return [x*spread,1.008-r,z*depth]
 }
 const field=(a,h,layer,i,j)=>{
   const w=cos(Pleats*(a-PI)+h*.42*cos(a))
   const dye=layer?blend(ink,weft,.15+.85*h**1.33):blend(ink,L,.73*h)
   const rim=.12*max(0,sin(10*h+a*2))
   const fiber=.026*sin(32*a+12*h)
   const f=.86+(.19+.11*h)*w+.12*cos(Pleats*a*2+h)+rim+fiber
   const c=blend(shade(dye,f),tone,.097*h**6)
   return j===0?ink:j===1?metal:j===3&&!layer?ink:c
 }
 // Contoured lining, folded edge and multiple individually cut, bound tabs.
 const panels=[1,4,8,4,5,5,10,6,9,3,6,4,6,6,5,5][slot]
 for(let l=0;l<2;l++){
   const cut=l?panels:1
   for(let k=0;k<cut;k++){
    const side=(k+.5)/cut
    const a0=gap+side*(tau-2*gap)
    const place=(u,h,d=0)=>{
     const inset=l&&cut>1?.073*h**2:0
     const a=a0+(u-.5)*(tau-2*gap)/cut*(1-inset)+l*h*.086*sin(a0)
     const t=l&&cut>1?h*(1-(.042+.035*(slot%3))*(2*u-1)**2):h
     return canvas(a,t,l,d)
    }
    const n=l&&cut>1?22:152
    grid(n,32,L,(u,v,i,j)=>{
      const h=1-v,a=a0+(u-.5)*(tau-2*gap)/cut
      let c=field(a,h,l,i,j)
      if(l&&cut>1){
       if((i===0||i===n)&&slot%3!==1)c=metal
       else if((k+slot)%3===0)c=blend(c,slot%2?ink:L,.37)
      }
      return [...place(u,h),c]
    })
    if(!l)continue
    if(slot===0){
     // Cloud scrolls follow the diagonal silk, including the long side.
     const at=(a,t,d=.004)=>canvas(a,t,1,d)
     const stem=(pts,r,c)=>cord(pts.map(([a,t])=>at(a,t)),r,c,6,28)
     stem([[-.92,.17],[-.58,.29],[-.43,.48],[-.11,.59],[.25,.58],[.43,.709],[.32,.813],[.118,.791],[.118,.714],[.22,.702]],.0031,metal)
     stem([[-.49,.42],[-.17,.35],[.034,.427],[-.051,.507],[-.18,.474]],.00235,metal)
     stem([[.12,.58],[.316,.45],[.61,.38],[.795,.276],[.72,.186]],.0017,0x94b5de)
     stem([[.453,.608],[.627,.692],[.807,.672],[.856,.561],[.756,.532],[.683,.57]],.0023,metal)
     for(let j=0;j<4;j++){
      const a=-.32+j*.173,t=.667+.023*j
      stem([[a-.043,t-.07],[a,t],[a-.042,t+.085]],.00145,0x80a2c3)
     }
     for(let s of [-1,1]){
      const path=Array.from({length:33},(_,i)=>at(s*(.85+.4*(i/32)),.99-i/33))
      cord(path,.0024,metal,6,40)
     }
     for(let [a,t] of [[.19,.28],[.48,.41],[-.31,.77],[.578,.81]])star(...at(a,t,.006),.011,-1,light)
    }else{
     // Needlework: mirrored feather barbs, leaf tips and knots.
     const hem=(path,c,r)=>cord(path.map(([u,h])=>place(u,h,.0038)),r,c,5,23)
     const type=(slot+k%2)%4
     for(let s of [-1,1]){
      const path=arr=>arr.map(([x,t])=>[.5+x*s,t])
      hem(path([[0,.928],[.145,.885],[.39,.899],[.451,.721]]),metal,.0017)
      if(type===1)hem(path([[0,.84],[.34,.678],[.41,.38],[.3,.642],[0,.49]]),metal,.00165)
      if(type===2)hem(path([[0,.854],[.24,.733],[.32,.617],[.123,.623],[.09,.71],[.19,.67]]),light,.0016)
      if(type===3)hem(path([[0,.862],[.29,.828],[.42,.71],[.36,.59],[.22,.725],[0,.55]]),metal,.0016)
      if(!type)hem(path([[0,.871],[.26,.741],[.154,.552],[0,.427]]),metal,.0018)
     }
     oval(...place(.5,.735,.005),.005,.011,.005,tone,0,8,5,a0)
    }
   }
 }
 const anchor=slot===0?-1:slot%2?1:-1
 const bx=anchor*.145,by=.944,bz=-.111
 const petals=slot===0?6:4+slot%4
 const bud=(x,y,z,r)=>{
  for(let i=0;i<petals;i++){
    const a=tau*i/petals
    plume([x,y,z],[x+r*sin(a),y+r*cos(a),z-.006],r*.29,i%2===0?metal:light,-1,r*.097)
  }
  cabochon(x,y,z-.012,r*.274,-1,tone)
 }
 if(!male){
    bud(bx,by,bz,.045)
    bud(bx*.79,by-.047,bz-.028,.023)
    bud(bx*1.19,by+.037,bz+.035,.022)
    for(let k=0;k<2;k++){
      const necklace=Array.from({length:19},(_,i)=>canvas(anchor*(.25+i/18*.66),.24+(.11+.066*k)*sin(PI*i/18),1,.006))
      cord(necklace,.00165,metal,5,26)
      for(let i=2;i<=16;i+=4)oval(...necklace[i],.003,.004,.003,light,0,7,5)
    }
 }else{
    cabochon(bx,by,bz,.017,-1,tone,6)
    for(let i=0;i<2;i++)cord([[bx,by,bz],[bx*.53,.898-i*.035,-.148],[-bx*.57,.876-i*.03,-.147],[-bx,.932,bz]],.0021,metal,5,25)
 }
 }
 const skirtMesh=emit(hip,'skirt')
 skirtMesh.position.y=-.862
 const skirtPos=skirtMesh.geometry.attributes.position,skirtRest=skirtPos.array.slice()
 skirtPos.setUsage(T.DynamicDrawUsage)
 // A thigh-driven release in the pleats, weighted from the hip line.
 function drapeSkirt(t,move,lift){
   const dst=skirtPos.array
   const L=sin(legs[0].thigh.rotation.x),R=sin(legs[1].thigh.rotation.x)
   for(let i=0;i<dst.length;i+=3){
     const x=skirtRest[i],y=skirtRest[i+1],z=skirtRest[i+2]
     const f=max(0,.904-y)
     if(!f)continue
     const r=min(1,max(0,.5+x*5)),reach=max(0,(z<0?1:-1)*(L*(1-r)+R*r))
     const pressure=min(1,abs(z)*8)*reach
     dst[i]=x*(1+f*(.14*move+.23*lift))
     dst[i+1]=y+f*(pressure**2*.61+.105*lift)
     dst[i+2]=z+(z<0?-1:1)*f*pressure+.009*f*sin(t*3+x*11)
   }
   skirtPos.needsUpdate=true
 }


 const legs=[],arms=[]
 // Stocking shade, shaft height, heel rise, upper sleeve, cuff and glove.
 const [hose,shaft,rise,cap,cuff,mitt]=[
  [0,.042,.049,0,3,1], [3,.276,.008,2,2,2],
  [1,.035,.05,1,1,0], [2,.307,.015,3,0,1],
  [0,.103,.044,4,4,0], [0,.25,.013,1,0,2],
  [2,.044,.035,1,3,0], [3,.321,.015,2,1,1],
  [0,.164,.029,4,0,2], [2,.192,.008,0,2,2],
  [1,.06,.047,3,4,1], [2,.288,.012,2,3,0],
  [1,.124,.047,0,4,1], [3,.302,.006,2,2,2],
  [0,.252,.041,4,2,1], [3,.212,.018,3,1,1]
 ][slot]
 for(let s of [-1,1]){
   const side=s<0?'left':'right',thigh=joint(hip,s*.087,0,0,side+'Hip')
   const hosiery=[skin,blend(black,dark,.54),blend(white,cloth,.19),dark][hose]
   const cloud=slot===0, opera=cloud||slot===12||slot===4
   const boot=cloud?0x19182b:slot===11?blend(white,cloth,.65):blend(dark,accent,slot%3===0?.39:.13)
   const trim=slot===3||slot===10||slot===12?0xddeaff:cloud?0xb49254:0xe2bc79
   const crop=hose!==3,hem=cloud?-.161:male?-.265:gap?-.195:-.132,wide=male?1.06:1
   // Offset the outer thigh, patella and calf independently of the leg axis.
   const thighRows=[[-.417,.042,.041,0],[-.399,.049,.052,0],[-.368,.052,.052,-.003],[-.335,.052,.054,-.004],[-.284,.056,.062,-.006],[-.23,.065,.071,-.008],[-.169,.071,.081,-.006],[-.113,.078,.086,.001],[-.074,.079,.089,.008],[-.021,.074,.091,.009],[.04,.056,.076,0]]
   // Cubic cross sections retain different muscle origins on the
   // lateral and medial surfaces. The same interpolant supports embroidery.
   const sample=(rows,h)=>{
    const end=rows.length-1
    let i=0
    while(i<end-1&&rows[i+1][0]<h)i++
    const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(end,i+2)]
    const len=c[0]-b[0],q=min(1,max(0,(h-b[0])/len))
    return b.map((v,k)=>v+(c[k]-v)*q*q*(3-2*q)+
      q*(1-q)*len*((1-q)*(c[k]-a[k])/(c[0]-a[0])-q*(d[k]-v)/(d[0]-b[0])))
   }
   function femur(y,a,d=0){
    const [,w,r,z]=sample(thighRows,y)
    const turn=s*.005*sin(y*11.5),swelling=.003*sin(a*s+.5)*cos((y+.2)*21)
    const quad=.004*max(0,-cos(a+s*.47))**5*Math.exp(-((y+.236)**2)*125)
    const knee=.0036*max(0,-cos(a))**8*Math.exp(-((y+.382)**2)*950)
    return [turn+(w*wide+d+swelling+quad)*sin(a),y,z+(r*wide+d+quad+knee)*cos(a)]
   }
   const shadeLeg=(a,t,knee)=>{
      const edge=.745+.23*(1-cos(a))*.5+.08*sin(a*2)
      const bright=max(0,cos(a-s*.47-PI))**15
      const tint=hose===0?blend(skin,0xe78377,.16*knee+.07*t):hosiery
      return blend(shade(tint,edge*(1-.17*t)),white,(hose===0?.063:hose===2?.13:.027)*bright)
   }
   grid(36,34,hosiery,(u,v)=>{
     const a=tau*u,y=-.421+(crop?hem+.446:.461)*v
     return [...femur(y,a),shadeLeg(a,v**4,Math.exp(-((y+.389)**2)/.002))]
   })
   if(crop){
     const r=male?.071:.083,breeches=trousers
     grid(42,16,breeches,(u,v,i,j)=>{
       const a=tau*u,y=hem+(.037-hem)*v
       const ease=1-(1-v)**2.45
       const piping=j===1||j===2||i===(s<0?31:11)
       return [(r+(.086-r)*ease)*sin(a),y,-.004*(1-ease)+(r+.012+(.092-r)*ease)*cos(a),
       piping?(j===2?shade(trim,.69):trim):shade(breeches,.81+.19*sin(tau*u*5+.5*sin(v*PI)))]
     })
     if(!male){
       const top=cloud?-.214:-.209-.018*(slot%4)+(slot===8?s*.026:0)
       const lace=cloud?0xf1ecf0:hose===1?accent:dark
       const laceY=(a,v)=>top+.027*v+.009*cos((cloud?6:8)*a)*v-.011*cos(a)
       grid(72,8,lace,(u,v,i,j)=>{
         const a=u*tau
         return [...femur(laceY(a,v),a,.0035),j===0||j===8?trim:j===2?shade(lace,.64):lace]
       })
       for(let j=0;j<6;j++){
         const mid=tau*j/6
         cord(Array.from({length:14},(_,k)=>{
           const q=k/13,a=mid+(q-.5)*1.05
           return femur(laceY(a,0)-.018*sin(PI*q),a,.004)
         }),.0016,cloud?0xe7dabd:trim,5,14)
       }
       const bead=femur(top+.022,PI,.006)
       cabochon(...bead,.009,-1)
       if(cloud&&s===-1){
        const path=[[.07,-.201],[.39,-.218],[.58,-.25],[.43,-.284],[.18,-.264],[.32,-.251],[.41,-.261]]
        cord(path.map(([p,y])=>femur(y,PI+p,.003)),.0026,trim,6,26)
        cord([[-.38,-.207],[-.26,-.243],[.17,-.265],[.19,-.299]].map(([p,y])=>femur(y,PI+p,.004)),.0017,trim,6,18)
        star(...femur(-.299,PI+.19,.005),.014,-1,trim)
       }
     }
   }
   emit(thigh,'thigh')
   let shin=joint(thigh,0,-.397,0,side+'Knee')
   oval(0,0,0,.049*wide,.051,.051*wide,hosiery,0,24,15)
   const profile=[[0,.031,.036,0],[.036,.033,.035,.003],[.087,.031,.033,.006],[.142,.035,.04,.008],[.187,.042,.049,.011],[.239,.051,.059,.014],[.276,.053,.059,.012],[.318,.047,.05,.007],[.354,.046,.047,0],[.379,.048,.049,0]]
   function calfAt(h){
    const [,w,d,z]=sample(profile,h)
    return [w*wide,d*wide,z]
   }
   grid(36,34,hosiery,(u,v)=>{
    const a=tau*u,h=v*.38,[w,d,z]=calfAt(h)
    const sideCurve=s*.004*sin(PI*v)*sin(tau*v)
    return [sideCurve+sin(a)*w,h-.372,z+cos(a)*d,shadeLeg(a,(1-v)**5,v**8)]
   })
   const sock=male&&hose!==3,high=sock?.334:shaft
   if(sock)shape(profile.filter(([h])=>h<high).concat([[high,...calfAt(high)]]).map(([h,w,d,z])=>[h-.372,w+.006,d+.006,dark,z]),dark,26)
   if(sock)band(-.051,.056,.058,trim,.008,.006)
   grid(36,24,boot,(u,v,i,j)=>{
     const a=u*tau,peak=(cloud?.004:.018)*cos(a+PI)*v**5,hh=v*shaft+peak,[w,d,z]=calfAt(hh)
     const edge=.008+.006*v**10+.002*cos(6*a)*sin(PI*v)**2+(sock?.005:0)
     const stitch=cloud?j===23:j===23||j===20&&shaft>.13||i===16||i===20
     return [(w+edge)*sin(a),hh-.372,z+(d+edge)*cos(a),stitch?trim:j>=21?(cloud?black:accent):shade(boot,.85+.15*cos(a*4))]
   })
   const crest=shaft+.004,[cw,cd,cz]=calfAt(crest)
   cabochon(0,crest-.372,cz-cd-(sock?.018:.014),.011,-1)
   if(cloud){
    for(let k=-1;k<=1;k++){
     plume([.023*s,-.353,.019],[s*(.047+k*.016),-.321+.014*(1-abs(k)),.05-.023*k],.015,k?accent:0x355c9a,1,.009)
    }
    cabochon(.042*s,-.344,.015,.012,1,gem,6)
   }
   if(shaft>.14)for(let f of [-1,1]){
    cord(Array.from({length:10},(_,k)=>{
      const h=.019+(shaft-.03)*k/9,a=f*(.54+.48*sin(k*PI/9)),[w,d,z]=calfAt(h),r=sock?.014:.01
      return [(w+r)*sin(a),h-.372,z-(d+r)*cos(a)]
    }),.0019,trim,5,12)
   }
   oval(0,-.372,0,.034,.037,.036,boot)
   emit(shin,'calf')
   const foot=joint(shin,0,-.372,0,side+'Ankle')
   // Last sections in heel-to-toe order. The sole rises through the instep.
   const last=[[.049,.002,.002],[.041,.024,.031],[.024,.035,.065],[0,.039,.095],[-.03,.036,.083],[-.056,.035,.068],[-.091,.043,.053],[-.117,.044,.044],[-.142,.036,.037],[-.158,male?.029:.019,.03],[-.169,.002,.018]]
   grid(32,last.length-1,boot,(u,v,i,j)=>{
     const [z,w,h]=last[j],a=u*tau,y=(1+cos(a))/2,lift=rise*(1-(t=>t*t*(3-2*t))(min(1,max(0,(-z+.01)/.108))))
     return [sin(a)*w*wide,-.093+lift+y*h,z,y<.08?black:y<.14?trim:j>7?blend(boot,accent,.31):boot]
   })
   const hr=male?.029:cloud?.009:.013
   shape([[-.093,.001,.001,black],[-.093,hr,hr,black],[-.089,hr,hr,trim],[-.085+rise*.57,hr,hr,boot],[-.082+rise,.029,.028,boot]],boot,20,0,.015)
   for(const f of [-1,1]){
     cord([[f*.031,-.049,-.121],[f*.032,-.037,-.088],[f*.023,-.019,-.053],[f*.022,.006,-.031]],.0023,trim,6,10)
     if(!male&&!cloud)plume([0,-.036,-.102],[f*.037,-.019,-.073],.01,accent,-1,f*.004)
   }
   cabochon(0,-.034,-.102,.008,-1)
   for(let j=0;j<(male?3:2);j++){
    const z=-.055-.014*j,y=-.015-.011*j
    cord([[-.029,y-.021,z+.01],[0,y+.005,z],[.029,y-.021,z+.01]],.0023,cloud?0x2c3558:accent,6,18)
   }
   for(let f of [-1,1]){
    cord([[f*.039,-.081,-.124],[f*.045,-.083,-.098],[f*.036,-.077+.31*rise,-.061],[f*.04,-.083+rise,.003]],.0016,trim,5,18)
   }
   emit(foot,'boot')
   legs.push({thigh,shin,foot,s})
   const clavicle=joint(torso,s*.054,.257,0,side+'Clavicle')
   const arm=joint(clavicle,s*(.189*width-.054),-.009,0,side+'Shoulder')
   const sleeveTone=slot%3===0?cloth:brocade
   const glove=cloud?0x211c2b:mitt===0?skin:mitt===2?brocade:dark
   const elbow=opera?glove:cap===2||cap===3?dark:skin
   // Shoulder cap and biceps form one continuous mesh.
   const upperRows=[[-.299,.029,.029,0],[-.275,.034,.036,.001],[-.24,.034,.037,.004],[-.196,.038,.042,.001],[-.152,.042,.045,-.002],[-.084,.047,.05,0],[-.04,.05,.053,0],[0,.054,.055,0],[.022,.048,.048,0],[.045,.031,.033,0],[.056,.001,.001,0]]
   const gloveTop=cloud?-.078:slot===4?-.119:-.092
   grid(32,45,elbow,(u,v)=>{
    const y=-.299+v*.355,a=u*tau,[,w,d,z]=sample(upperRows,y)
    const dye=opera?(y>gloveTop?skin:glove):y>-.068?(cap===0?skin:sleeveTone):elbow
    const muscle=.003*max(0,-cos(a+s*.32))**4*Math.exp(-((y+.166)**2)*290)
    return [(w+muscle)*sin(a),y,(d+muscle)*cos(a)+z,shade(dye,.89-.09*cos(a)+.06*sin(3*a))]
   })
   const depth=[.108,.155,.197,.255,.089][cap]
   if(opera){
    grid(44,10,accent,(u,v,i,j)=>{
      const a=u*tau,y=gloveTop-.031+.048*v+.012*sin(a*s)*v-.006*cos(6*a)*v
      const [,w,d,z]=sample(upperRows,y)
      return [(w+.006)*sin(a),y,(d+.006)*cos(a)+z,j===0||j===8?trim:j===3?accent:dark]
    })
    for(const f of [-1,1]){
      plume([0,gloveTop-.015,-.057],[f*.041,gloveTop+.002,-.038],.013,accent,-1,.009*f)
      cord([[0,gloveTop-.021,-.057],[f*.026,gloveTop-.045,-.043],[f*.022,gloveTop-.075,-.042],[0,gloveTop-.105,-.044]],.0014,trim,5,22)
    }
    cabochon(0,gloveTop-.015,-.063,.009,-1)
   }else
   grid(48,18,sleeveTone,(u,v,i,j)=>{
    const a=u*tau,t=1-v,flute=.5+.5*cos(12*a)
    const bulge=[.005,.031,.01,.019,.018][cap]*sin(PI*v)**.82
    const r=.053+.009*v-.01*t*(cap===3?1:0)+bulge*(.82+.18*flute)
    const y=.006-t*depth+(cap===0?.027*sin(a)*s:.012*cos(a))*t**3
    return [r*sin(a),y,r*cos(a),j===1||j===3?trim:j<3?accent:shade(sleeveTone,.79+.21*flute)]
   })
   if(!opera&&(cap===2||cap===4))for(let k=0;k<3;k++){
     plume([s*.015,.031,-.033],[s*(.087-.009*k),-.017-k*.031,-.051],.016,k===1?accent:dark,-1,s*.009)
   }
   if(!opera&&cap!==0)cabochon(0,-.021,-.067,.011,-1)
   emit(arm,'sleeve')
   const fore=joint(arm,0,-.278,0,side+'Elbow')
   oval(0,0,0,.036,.037,.038,elbow,0,20,14)
   shape([[-.26,.026,.027,glove],[-.236,.027,.03,glove],[-.198,.028,.03,glove],[-.142,.032,.035,glove],[-.082,.039,.043,elbow],[-.052,.041,.044,elbow],[.007,.036,.038,elbow]],elbow,24)
   if(opera){
    for(const f of [-1,1]){
      cord([[0,-.217,-.034],[f*.014,-.196,-.029],[f*.023,-.154,-.028],[f*.021,-.123,-.032],[0,-.11,-.042]],.0016,blend(glove,trim,.32),5,20)
    }
    band(-.214,.032,.035,accent,.012)
    cabochon(0,-.202,-.036,.008,-1)
   }else grid(48,20,accent,(u,v,i,j)=>{
     const a=u*tau,f=1-v,gather=.5+.5*cos(10*a)
     const bell=cuff===1||cuff===3,fold=(bell?.037*f*f:cuff===0?.022*sin(PI*v)**.7:.005)*(.86+.14*gather)
     const w=.036+.011*v+fold,hang=bell?.049*f*f*(1+cos(a)):.009*cos(a)
     const y=-.032-f*(bell?.144:.184)-hang
     const dye=cuff===3?cloth:cuff===0?sleeveTone:dark
     return [w*sin(a),y,w*cos(a)+.01*f, j===1||j===4||i===22||i===26?trim:j<4?accent:shade(dye,.73+.26*gather)]
   })
   if(!opera&&(cuff===2||cuff===4))for(const f of [-1,1])plume([0,-.19,-.037],[f*.033,-.066,-.039],.011,accent,-1,.003)
   if(!opera)cabochon(0,-.069,-.049,.011,-1)
   band(-.244,.031,.033,trim,.008)
   oval(0,-.246,0,.027,.028,.03,glove)
   emit(fore,'gauntlet')
   const wrist=joint(fore,0,-.246,0,side+'Wrist'), fingers=joint(wrist,0,-.073,0,side+'Knuckles')
   const warm=shade(glove,.9),nail=blend(warm,white,mitt?.065:.38)
   shape([[-.085,.015,.035,warm],[-.078,.019,.04],[-.065,.023,.043],[-.05,.026,.042],[-.035,.028,.04],[-.018,.029,.032],[.012,.03,.031]],glove,22)
   oval(-s*.015,-.049,-.017,.018,.032,.02,glove,-s*.24)
   band(-.029,.031,.04,trim,.006)
   oval(s*.024,-.051,0,.007,.032,.037,dark)
   oval(s*.03,-.05,0,.006,.021,.017,trim,0,14,8)
   oval(s*.034,-.05,0,.005,.016,.012,gem,0,12,7)
   for(let f of [-1,1])cord([[s*.026,-.03,f*.016],[s*.032,-.045,f*.028],[s*.029,-.061,f*.023],[s*.026,-.075,f*.013]],.0019,gold,5,8)
   shape([[-.104,.001,.001,warm,-.041,-s*.037],[-.101,.008,.008,warm,-.042,-s*.037],
     [-.095,.011,.011,glove,-.044,-s*.036],[-.087,.011,.012,glove,-.047,-s*.032],
     [-.08,.012,.012,warm,-.048,-s*.029],[-.067,.012,.013,glove,-.047,-s*.023],
     [-.053,.015,.016,glove,-.037,-s*.019],[-.034,.013,.013,glove,-.021,-s*.01]],glove,12)
   oval(-s*.035,-.092,-.055,.007,.009,.002,nail,-s*.31,10,6)
   emit(wrist,'palm')
   for(let i=0;i<4;i++){
     const z=-.031+i*.021,l=[.072,.078,.068,.055][i],r=i===3?.009:.0102
     const bend=-s*(.017+.003*i)
     // Paired interphalangeal folds and rounded pads, narrowing toward the tips.
     const profile=[[-.117,.99,0],[.08,1.04,0],[.29,.93,.043],[.39,1,.095],
       [.425,.96,.112,warm],[.47,1,.147],[.62,.87,.27],[.71,.92,.38],
       [.75,.9,.445,warm],[.79,.92,.52],[.93,.84,.82],[1,.62,1,warm],
       [1.041,.36,1.075,warm],[1.057,.001,1.1,warm]]
     shape(profile.reverse().map(([t,w,k,c])=>[-t*l,w*r,w*r,c,z*(1+.2*t),bend*k]),glove,12)
     oval(bend*.821+s*r*.77,-l*.903,z*1.18,.00165,.0067,r*.61,nail,-s*.63,10,6)
     if(i===1){
       band(-.022,.0118,.0118,gold,.008,z*1.04)
       oval(s*.011,-.018,z*1.04,.003,.004,.004,gem,0,8,5)
     }
   }
   emit(fingers,'fingers')
   arms.push({clavicle,arm,fore,wrist,fingers,s})
 }




 // facial structure and painted iris layers
 const neck=joint(torso,0,.319,0,'neck'),head=joint(neck,0,.039,0,'head')
 // Jaw, malar and forehead sections were drawn as individual Bezier profiles in Blender.
 const profiles=profilesMM[slot].map(a=>new T.Vector3(...a).multiplyScalar(.001))
 // Inner proportions in mm. Lid rise, half width, height, spacing, vertical offset,
 // upperArc/lowerArc curves, brow height, arch, slope, thickness, limbus aspect.
 const [angle,span,opening,spacing,lift,upperArc,lowerArc,ridge,curve,slope,weight,aspect]=[
   [ 8,45,22,60, 0,.57,.87,206, 6,  4,5,.88],
   [18,47,18,62,-1,.76,1.1,192, 7, 16,11,1],
   [-6,42,28,61,-3,.46,.57,207,13,-10,5,.92],
   [10,44,16,57, 4,.78,1.2,199, 3,  5,7,.97],
   [21,46,21,63, 1,.58,.99,199,12, 12,6,.79],
   [-5,45,22,59, 0,.65,.89,208, 4, -9,7,.94],
   [-9,45,25,64,-5,.48,.64,202,11, -6,6,.9],
   [ 4,48,15,60, 5,.92,.78,197, 3, -1,9,1.1],
   [ 3,42,29,58,-5,.45,.48,200,14, -4,7,.84],
   [15,45,22,63,-3,.62,.75,193,12, 10,10,.86],
   [-7,42,22,56, 2,.62,1.1,210, 4,-11,4,.86],
   [ 0,43,21,61,-4,.5,.84,198,11, -4,10,.98],
   [23,45,18,58, 4,.68,1.2,196, 5, 17,6,.78],
   [ 8,44,16,66, 0,.86,.98,189, 6,  7,13,1.14],
   [17,47,23,61,-2,.47,.89,197,11, 11,7,.83],
   [-3,47,17,59, 4,.69,.9,203, 8, -6,6,1.04]
 ][slot]
 // Malar height, cheek volume, socket, nasal bridge, projection, tip level,
 // alar radius, lip width / height / volume, smile and unilateral expression.
 const [cheekY,volume,socket,bridge,tip,tipY,alar,lipW,lipY,lipVol,smirk,asym]=[
   [114,4,2,4,7,112,10,19,77,2.2,1, .3],
   [124,3,4,7,11,108,14,25,71,2,2,2],
   [107,7,1,3,6,113,10,18,81,2.9,6,0],
   [132,4,4,8,9,107,10,19,73,1.6,-4,-1],
   [121,6,3,6,8,110,11,24,75,3,4,1.6],
   [117,4,2,4,8,111,12,21,78,2.7,3,-.3],
   [103,8,1,3,5,113,12,23,80,3.4,8,.6],
   [128,2,5,9,11,105,12,21,71,1.8,-2,0],
   [110,6,2,2,6,115,9,17,82,2.4,3,-.5],
   [118,5,3,6,9,110,14,27,75,2.5,7,-2.3],
   [123,3,3,5,7,111,10,18,78,2.2,0,-.5],
   [108,6,2,5,9,109,13,24,74,3.2,4,1.3],
   [129,5,4,7,10,108,10,21,73,2.1,-3,0],
   [121,3,5,9,12,105,16,27,70,3,0,-.3],
   [115,6,3,5,8,112,11,24,77,3.2,6,2],
   [127,4,4,7,8,109,11,22,73,2,2,-1.7]
 ][slot]
 const eyeY=.161+lift*.001,mouthY=lipY*.001,noseY=tipY*.001
 const gauss=(x,y)=>Math.exp(-x*x-y*y)
 function relief(x,y){
   const u=abs(x)*1000,v=y*1000
   const cheek=volume*gauss((u-76)/36,(v-cheekY)/26)
   const orbit=-socket*gauss((u-spacing)/42,(v-eyeY*1000)/24)
     +weight*.31*gauss((u-55)/46,(v-ridge)/15)
   const nose=bridge*gauss(u/(alar+3),(v-tipY-14)/28)+tip*gauss(u/alar,(v-tipY)/8)
     +tip*.19*gauss((u-alar*.85)/5,(v-tipY+4)/5)
     -.9*gauss(u/4,(v-tipY+11)/8)
   const lips=lipVol*(gauss(u/lipW,(v-lipY+3)/4.8)+.78*gauss((u-5)/(lipW*.72),(v-lipY-4)/4))
     -1.25*gauss(u/16,(v-lipY+12)/4)+2*gauss(u/23,(v-lipY+23)/11)
   const philtrum=-.62*gauss(u/2.6,(v-lipY-8)/5)
   const lidRoll=1.65*gauss((u-spacing)/31,(v-eyeY*1000+opening+3)/5)
   return (nose*.93+cheek+orbit+lips+philtrum+lidRoll)*.001
 }
 function skull(y){
   let b=1
   let end=profiles.length-1;while(b<end){const k=(b+end)>>1;if(profiles[k].y<y)b=k+1;else end=k}
   const a=profiles[b-1],t=(y-a.y)/(profiles[b].y-a.y)
   return a.clone().lerp(profiles[b],t)
 }
 const mid=y=>-.09*max(0,1-(y-.015)/.135)**1.45
 function front(x,y){
   const q=skull(y),z=mid(y)
   return z+(q.z-z)*Math.sqrt(max(.01,1-(x/q.x)**2))-relief(x,y)
 }
 grid(192,112,skin,(u,v,i,j)=>{
   const q=profiles[j],y=q.y,x=q.x*sin(tau*u),z=mid(y),c=cos(tau*u)
   const blush=gauss((abs(x)-.078)/.032,(y-cheekY*.001)/.017)
   const shadow=gauss((abs(x)-.061)/.043,(y-eyeY-.022)/.015)
   const surface=z+(q.z-z)*c-(c>0?relief(x,y):0)
   const sideTone=.23*max(0,1-c)**2+.12*gauss(x/.08,(y-.035)/.019)
   const fringe=.32*min(1,max(0,(y-.181+.009*cos(93*x))/.044))
   const rosy=blend(skin,0xf47889,(.23+volume*.026)*blush+.16*gauss(x/.018,(y-noseY)/.01))
   const powder=blend(rosy,0x864265,.29*shadow+fringe)
   return [x,y,surface,blend(skin,blend(powder,0x8b3c54,min(.36,sideTone)),min(1,max(0,(c+.12)*2.5)))]
 },true)
 // Conform painted eyes and lashes to the cheek curvature instead of
 // letting an exposed spherical eyeball protrude beyond the profile.
 function paintEye(depth,paint){
   const start=P.length
   paint()
   for(let i=start;i<P.length;i+=3){
     const surface=front(P[i],P[i+1])
     P[i+2]=surface-depth+(P[i+2]+.149)*.042
   }
 }
 const eye=new T.Color([0x813458,0x99283c,0x6841aa,0x126395,0xba6715,0x24805e,0xaf3268,0x2b4288,0x28876f,0xb54719,0x406aca,0xa96732,0x5333a3,0x884536,0xc03327,0x793d85][slot]),eyeBones=[]
 for(let s of [-1,1]){
   oval(s*.146,.133,.001,.029,.046,.022,skin,-s*.19)
   if([3,5,10,12].includes(id))oval(s*.171,.167,.026,.022,.082,.019,skin,-s*.98)
   oval(s*.161,.094,-.006,.013,.013,.013,gold)
   oval(s*.161,.055,-.006,.011,.027,.011,gem)
   oval(s*.153,.135,-.018,.015,.023,.007,blend(skin,0xb5787e,.21),-s*.26,10,7)
   cord([[s*.13,.112,-.038],[s*.144,.125,-.035],[s*.149,.153,-.031]],.0036,skin)
   const rose=blend(skin,0xe3777d,.21)
   for(let i=0;i<3;i++){
    let x=.071+i*.0057
    paintEye(.0008,()=>cord([[s*x,.116,-.149],[s*(x+.003),.122,-.149]],.00075,rose,6,5))
   }
   // Drop earrings with a chain following the jawline.
   for(let i=0;i<4;i++)oval(s*(.171+i*.002),.082-i*.011,-.019,.004,.006,.004,i%2?gold:light,0,7,5)
   cabochon(s*.178,.032,-.019,.012,-1,gem,6)
   emit(head,'face')
   const lid=joint(head,0,.161,0,s<0?'leftEye':'rightEye')
   const iris=joint(lid,0,0,0,s<0?'leftIris':'rightIris')
   eyeBones.push({lid,iris,s})
   const cant=angle*.001,breadth=span*.001,aperture=opening*.001
   const center=spacing*.001,X=s*center,Z=-.149,y=eyeY
   function almond(t){
    const f=max(0,sin(PI*t)),base=y+cant*(t-.5)
    return [s*(center+(2*t-1)*breadth),base+aperture*f**upperArc*(1.08-.19*t),base-aperture*.89*f**lowerArc]
   }
   paintEye(.002,()=>grid(48,10,white,(t,v)=>{
    let [x,hi,lo]=almond(t)
    return [x,lo+v*(hi-lo),Z-.015*sin(t*PI),blend(0xfffaf8,0x736484,.73*v**3)]
   },s<0))
   paintEye(.003,()=>grid(32,3,dark,(t,v)=>{
    let [x,,lo]=almond(.21+.79*t)
    return [x,lo-.0022*v*sin(t*PI),Z,blend(skin,0x53182e,.28+.62*t)]
   },s>0))
   // Waterline and tapering lower lashes, bound to the blinking lid.
   paintEye(.0036,()=>grid(36,2,white,(t,h)=>{
     const [x,,lo]=almond(.13+.72*t)
     return [x,lo+.0013*h*sin(PI*t),Z,blend(0xe58b87,white,.73*sin(PI*t))]
   },s<0))
   for(let k=0;k<3;k++)paintEye(.0038,()=>grid(7,1,0x562e41,(t,h)=>{
     const [x,,lo]=almond(.76+k*.067)
     return [x+s*(.004*t+.0018*h*(1-t)),lo-.004*t*(1-.15*k),Z]
   }))
   const liner=blend(0x1e162b,hair,.015)
   paintEye(.007,()=>grid(56,5,liner,(u,v)=>{
    const t=u*1.16,[x,hi]=almond(min(t,1)),tail=max(t-1,0)/.16
    const w=(male?.0065:.0097)*sin(u*PI)**.57*(.42+1.22*u)
    return [x+s*tail*.016,hi+(v-.27)*w+tail*(.007+cant*.23)+.006*max(0,t-.63),Z,blend(liner,0x5a2d46,max(0,.65-v)*.51)]
   },s<0))
   for(let j=0;j<(male?1:3);j++)paintEye(.0074,()=>grid(9,2,liner,(t,h)=>{
     const [x,hi]=almond(.692+j*.099)
     return [x+s*(.013*t+.005*h*(1-t)),hi+.002+.012*t*t-.001*j*t,Z]
   },s>0))
   paintEye(.001,()=>grid(30,2,skin,(t,h)=>{
    const [x,hi]=almond(.11+.67*t)
    return [x,hi+.012+.0018*h*sin(PI*t),Z,blend(skin,0x813f52,.48*sin(PI*t))]
   },s<0))
   emit(lid,'eyelid').position.y=-.161
   // Under the upperArc lid the reflected sky falls away into indigo.
   const irisW=aperture*aspect,irisH=aperture*.94
   const glint=slot===0?0xff9067:gem
   const spokes=15+(slot%5)*2
   paintEye(.0046,()=>grid(104,25,eye,(u,r)=>{
     const a=u*tau,h=cos(a),b=sin(a)
     const fiber=.72+.19*cos(spokes*a+2*r)+.16*sin(37*a-r*3)
     const lit=max(0,-h*r)
     const tint=blend(eye,glint,min(.96,lit*1.37*fiber))
     const base=blend(tint,0x201431,.86*min(1,max(0,.26+h*r*1.45)))
     const edge=max(0,min(1,(r-.86)*7))
     const rim=blend(base,0x23142e,edge)
     const pupil=min(1,max(0,(.405+.055*cos(2*a)+.052*cos((4+slot%4)*a)-r)*18))
     return [X+irisW*r*b,y+.0009+irisH*r*h,Z-.013*(1-r*r),blend(rim,0x21152c,pupil)]
   },true))
   function gleam(x,v,w,h,c){
    paintEye(.006,()=>oval(X+x*irisW,y+v*irisH,Z-.014,w*irisW,h*irisH,.002,c,-.32,14,7))
   }
   // A bright four-point reflection with small satellites.
   paintEye(.0064,()=>grid(40,3,white,(u,r)=>{
     const a=tau*u,k=r*(.12+.19*max(0,cos(4*a))**5)
     return [X+irisW*(-.41+k*cos(a)),y+irisH*(.37+k*sin(a)),Z-.013]
   }))
   gleam(-.43,.39,.14,.13,white)
   gleam(-.16,.51,.083,.069,white)
   gleam(.51,-.35,.085,.102,white)
   for(let j=0;j<7;j++){
    const a=(j-3)*.28
    gleam(.667*sin(a),-.667*cos(a),.046,.093,blend(glint,white,.47))
   }
   paintEye(.0061,()=>grid(32,3,glint,(u,v)=>{
    const a=(u-.5)*1.9,r=.71+.052*sin(PI*u)*v
    return [X+irisW*r*sin(a),y-irisH*r*cos(a),Z,blend(glint,white,.33+.4*sin(PI*u))]
   }))

   emit(iris,'iris').position.y=-.161
   paintEye(.0016,()=>grid(28,4,blend(hair,0x311627,.58),(t,h)=>{
     const arch=.001*(ridge+curve*sin(2.78*t)+slope*t+asym*s*(1-t))
     return [s*(center-.035+.075*t),arch+(h-.5)*weight*.001*max(0,sin(PI*t**.72))**.53,-.149-.006*sin(h*PI)]
   },s>0))
 }
 // The nose bridge and lip planes are continuous with the facial mesh.
 paintEye(.0008,()=>oval(-.001,noseY+.002,-.149,.0021,.0013,.001,blend(skin,white,.46),0,12,5))
 for(let s of [-1,1])paintEye(.0009,()=>grid(16,4,skin,(u,v)=>{
    const x=s*(.003+alar*.00059*u)
    return [x,noseY-.0064+.0015*u+(v-.5)*.0014*sin(PI*u),-.149,blend(skin,0x732846,.38*sin(PI*u))]
 }))
 const jaw=joint(head,0,mouthY,front(0,mouthY)-.001,'mouth')
 const lipLine=k=>mouthY+.001*(smirk*k*k+asym*k+.54*cos(PI*k*2))
 const rouge=blend(skin,male?0xbb5451:0xdd4472,male?.43:.58)
 paintEye(.0015,()=>grid(56,14,skin,(u,v)=>{
    const k=u*2-1,edge=sin(PI*u)**.68, cupid=1-.38*gauss(k/.18,0)
    return [k*lipW*.001,lipLine(k)+(v-.5)*edge*lipVol*.0045*(v>.5?cupid:1),-.149,blend(skin,rouge,.85*edge*sin(PI*v))]
 }))
 paintEye(.0026,()=>grid(56,4,skin,(u,v)=>{
   const k=u*2-1
   return [k*lipW*.001,lipLine(k)+(v-.5)*.0025*sin(PI*u)**.48,-.149,blend(0x742435,skin,.09+.42*gauss(k/.26,0))]
 }))
 paintEye(.0023,()=>oval(-.003,mouthY-.0037,-.149,.004,.00078,.001,blend(skin,white,.7),0,12,5))
 // Scattered freckles across cheekbones, or a single beauty mark.
 if([2,8,9,11].includes(slot))for(let i=0;i<23;i++){
    const x=(.038+.052*(.5+.5*cos(i*1.54+slot)))*(i%2?-1:1),r=.0006+.0009*abs(sin(i*12.4+slot))
    paintEye(.001,()=>oval(x,.116+.009*sin(i*9.23),-.149,r,r,.0004,blend(skin,0x7b3823,.32+.26*abs(sin(i*3.2))),0,8,4))
 }
 if([4,7,10,15].includes(slot))paintEye(.0011,()=>oval(slot%2?-.086:.082,.124-.003*(slot%3),-.149,.002,.0022,.001,0x62343c,0,12,5))
 emit(head,'features')
 oval(0,0,0,lipW*.00098,.012,.003,0x6c2432,0,18,9)
 oval(0,-.005,-.001,.014,.005,.003,0xe68984,0,12,7)
 emit(jaw,'lips')
 // Sweep a fluted section along the lock, with a continuous seam and a
 // moving highlight band. Only tilt where the strand falls down the head.
 let lockIndex=0
 function lock(points,w,d,angle,base,tip,headHair=false,fold=false){
   const p=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
   const N=fold?22:headHair?w<.01?8:24:16,M=fold?26:headHair?min(42,points.length*4+4):18
   const verts=p.getPoints(M),phase=lockIndex++*2.39996
   const first=P.length/3,begin=I.length,sky=new T.Color(0xf1f7ff),ink=new T.Color(0x252544)
   const axes=verts.map((v,j)=>{
     const dir=verts[min(M,j+1)].clone().sub(verts[max(0,j-1)]).normalize()
     const down=new T.Vector3(0,-1,0)
     return new T.Quaternion().setFromUnitVectors(down,down.clone().lerp(dir,.73*min(1,max(0,.5-dir.y))).normalize())
   })
   grid(N,M,base,(u,v,i,j)=>{
     let a=tau*u,t=angle+v*.37,l=(.68+.51*sin(v*PI))*(1-Math.pow(v,3))+.003
     let f=l*w*sin(a),b=l*d*cos(a)
     let {x,y,z}=verts[j]
     let c=blend(base,tip,Math.pow(v,2.7))
     if(headHair){
       const ripple=cos(a*7+.83*sin(phase+v*5)+phase)
       const edge=.5+.5*cos(2*a)
       b*=1+.065*ripple
       f*=1+.028*ripple
       const offset=new T.Vector3(cos(t)*f+sin(t)*b,0,-sin(t)*f+cos(t)*b).applyQuaternion(axes[j])
       // Place a broken specular band at crown level, independent of the length of the hair.
       const glint=points[0][1]>.37?(y+offset.y-.321+.014*sin(phase)+.009*cos(4*a+phase))*3:
         v-.3-.045*sin(a*2+phase)-.025*sin(phase)
       const gleam=Math.exp(-glint*glint*410)*(.5+.5*edge)*(.8+.2*ripple)
       const ray=abs(sin(a)),groove=.5+.5*sin(a*9+phase+1.3*v)
       const darkEdge=ray>.98?.41:ray>.86?.68:.92+.08*groove
       const violet=(.5+.5*cos(phase*2.3))*.14
       const lowlight=.22*max(0,(v-.47)/.53)
       c.lerp(ink,violet+lowlight)
       c.multiplyScalar(darkEdge*(.75+.24*edge)*(1+.09*ripple+.32*gleam))
       const shard=gleam*(groove>.68?.31:.064)
       c.lerp(sky,shard)

       return [x+offset.x,y+offset.y,z+offset.z,c]
     }
     if(fold)b+=.008*cos(a*6)
     if(fold&&(abs(sin(a))>.95||j===M-2||j===2||j===M-5&&abs(sin(a))<.6))c=new T.Color(gold)
     return [x+cos(t)*f+sin(t)*b,y,z-sin(t)*f+cos(t)*b,c]
   },true)
   // Draw tapering filaments on the two faces of the swept lock.
   // Use ring vertices so that secondary strands inherit the lock's twist.
   if(headHair && w>.016 && points.length>=4){
     for(const side of [0,N/2])for(const lane of [-1,0,1]){
       const col=lane===0?blend(base,white,.24):shade(base,.42)
       const idx=(side+N+lane*3+Math.round(sin(phase)))%N
       grid(1,M,col,(u,v,i,j)=>{
         const at=k=>3*(first+j*(N+1)+(idx+k+N)%N)
         const width=(lane?.00063:.00116)*max(0,sin(PI*v))**.67
         const out=verts[j].clone().fromArray(P,at(0)).sub(verts[j]).normalize()
         const tangent=new T.Vector3().fromArray(P,at(1)).sub(new T.Vector3().fromArray(P,at(-1))).normalize()
         const lift=.0003+.006*max(0,sin(PI*v))**2*v*(lane===1?1:.06)
         const p=new T.Vector3().fromArray(P,at(0)).addScaledVector(out,lift).addScaledVector(tangent,(2*u-1)*width)
         return [p.x,p.y,p.z,blend(col,tip,v**4)]
       })
     }
   }
   if(headHair)for(let i=begin;i<begin+N*M*6;i++)if((I[i]-first)%(N+1)===N)I[i]-=N
 }
 // Crown patterns follow the roster rather than the pigment index.
 {
 const [line,parting,nape,rear,drop,curl,trim]=[
   ['wind',-.033,.176,'coils',0,.065,'pearl'],
   ['ember',.056,.27,'high',.71,.082,'pin'],
   ['astral',-.054,.29,'twins',1.07,.075,'orbit'],
   ['winter',.087,.31,'bob',0,.012,'frost'],
   ['sun',-.014,.33,'loose',1.21,.039,'diadem'],
   ['leaf',-.074,.215,'braids',.57,.039,'beret'],
   ['bloom',.016,.28,'knots',.56,.088,'rose'],
   ['ink',.062,.29,'low',.74,.042,'pin'],
   ['mint',-.081,.37,'plait',.95,.07,'rose'],
   ['spark',-.015,.207,'crop',0,.081,'pair'],
   ['tide',.046,.35,'loose',1.07,.126,'shell'],
   ['dawn',.024,.235,'plait',.8,.015,'diadem'],
   ['storm',-.048,.32,'twins',1.28,.039,'fork'],
   ['cairn',.089,.223,'knot',0,.025,'pair'],
   ['bird',-.068,.237,'high',1.22,.087,'wing'],
   ['dusk',.04,.26,'loose',.82,.026,'orbit']
 ][slot]
 const hue=blend(hair,slot===0?0x5477c2:gem,slot===0?.72:.19)
 const tint=blend(hair,white,.065)
 const rootTone=blend(shade(hair,.8),dark,.11)
 const strand=(p,w,d,r=0,c=hair,end=hue)=>lock(p,w,d,r,c,end,true)
 // Scalp with a soft shadow at the root, concealed by the outer layers.
 grid(80,32,rootTone,(u,v)=>{
   const a=tau*u,front=max(0,-cos(a)),sweep=sin(3*a+slot)*.12+.048*cos(8*a+slot)
   const b=(2.67-1.59*front*front+sweep)*v
   const bend=a+.14*sin(PI*v)*sin(2*a+parting*7)
   const fluting=.003*sin(bend*18)
   return [(.171+fluting)*sin(b)*sin(bend),.21+.198*cos(b),.014+(.19+fluting)*sin(b)*cos(bend),shade(rootTone,.64+.21*cos(PI*v)+.12*sin(18*bend))]
 },true)
 const flowing=rear==='loose'
 for(let k=-9;k<=9;k++){
   const a=k*.175,x=sin(a),z=cos(a),bend=sin(k*3.8+slot),edge=abs(x)
   const L=flowing?drop*(1-.28*edge**2+.085*bend):nape+.035*bend
   const path=[[parting*.35+.024*x,.392,.009],[.075*x,.397,.013+.098*z],
      [.155*x,.316,.029+.156*z],[.171*x,.207,.038+.177*z]]
   if(flowing){
    path.push([.18*x,.102,.092+.162*z],
      [.198*x+curl*.23,.14-L*.4,.216+.128*z],
      [.247*x-curl*.34,.14-L*.74,.291+.113*z],
      [.268*x+curl*bend,.141-L,.36+.146*z+.062*bend])
   }else{
    const out=rear==='crop'?1.28:rear==='coils'?.76:rear==='bob'?.84:.96
    path.push([.181*x,.194-.56*L,.051+.159*z],
      [.185*x*out+.018*bend,.195-L,.075+.131*z+.033*bend])
   }
   strand(path,k%2?.046:.055,.027,a,k%2?hair:shade(hair,.91),k%4?hue:blend(hue,gem,.18))
   if(k%3===0)strand(path.map(([u,y,v],i)=>[u+.029*x,y+.009*sin(i*2.4),v+.026*z]),.007,.006,a,tint)
 }
 // Offset the parting and vary the sweep, the curved tips and the face frame.
 for(const s of [-1,1]){
   const short=rear==='crop'||(male&&s*parting>0)
   for(let k=0;k<5;k++){
    const x=s*(.135+.011*k),f=sin(k*4.3+slot+s)
    let h=(short?.104:.036)+k*.009+.031*f
    if(!short&&k<2&&[2,4,7,8,10,12,14,15].includes(slot))h-=.122+(k?.047:.14)
    const path=[[parting*.63,.402,-.029],[s*(.066+.014*k),.366,-.123+.025*k],
     [x,.278,-.121+.028*k],[x+s*.016,.189,-.107+.026*k],
     [x+s*.019,.104,-.09+.025*k]]
    if(rear==='coils'){
      if(k<=1){
       path[3]=[x+s*.018,.203,-.127+.012*k]
       path[4]=[x+s*.006,.131,-.125+.013*k]
       path.push([s*(.127+.011*k),.078,-.114+.017*k],[s*(.149+.018*k),.036,-.105],[s*(.158+.025*k),.008,-.127],[s*(.12+.025*k),-.038,-.159],[s*(.139+.022*k),-.096+.023*k,-.19],[s*(.117+.017*k),-.148+.033*k,-.196])
      }else{
       path[4]=[s*(.179+.003*k),.121,.006*k]
       path.push([s*(.165+.008*f),.09,.066],[s*(.14+.028*f),.077,.091],[s*(.123+.014*k),.113,.106])
      }
      strand(path,k<2?.026:.035,.021,-s*.79,hair,hue)
      strand(path.map(([u,y,v],i)=>[u+s*.013*cos(i),y,v-.018]),.004,.003,-s*.41,tint,hue)
      continue
    }
    if(h<0)path.push([x+s*.014,.013,-.101+.018*k],[x+s*(.03+.017*f),h*.6,-.168])
    path.push([x+s*(.009+.034*f),h,h<0?-.212:-.099+.029*k])
    strand(path,.032+.006*sin(slot+k),.021,-s*.72,k%2?hair:tint)
    if(!k||k===3)strand(path.map(([u,y,v],i)=>[u+.013*s+.008*sin(i),y+.009,v-.016]),.0048,.003,-s*.5,tint,gem)
   }
   // Loose temple locks separate from the silhouette and curve back at the ends.
   for(let j=0;j<4;j++){
     const f=sin(slot*1.7+j*2.3+s),x=.185+j*.004
     strand([[s*.096,.35,-.081],[s*.166,.282,-.072+j*.016],
       [s*(x+.014*f),.18,-.068+j*.017],[s*(x+.017),.112+.016*f,-.051+j*.017],
       [s*(x+.009*f),.045+.034*f+(short?.045:0),-.081+j*.019]],
       .0015+j*.00046,.001,-s*.42,j%2?tint:hair,hue)
   }
   const count=s*parting>0?4:6
   for(let j=0;j<count;j++){
    const q=j/(count-1),u=s*(.013+q*.121),x=u+.011*sin(slot+j)+parting*.16
    const edge=abs(u),f=sin(slot*1.7+j*3.42+s)
    const y=j===0?.192+.019*f:.217+.013*f-.087*q**6
    const offset=(parting<0?1:-1)*(.016+.013*cos(slot*3.36))
    const depth=.009*sin(j*2.23+s)-.004
    const path=[[parting*.76,.401,-.036],
      [parting*.86+.32*u,.391-.025*q,-.099+.01*q],
      [parting*.56+.61*u+offset*.31,.344-.016*q,-.163+.025*q+depth],
      [parting*.34+.87*u+offset*.86,.29,-.184+.027*q*q+depth],
      [x-.006*s+offset*.7,.241-.04*q**4,-.183+.031*q*q+depth],
      [x,y,-.179+.043*q*q+depth]]
    strand(path,.034+q*.008,.019,-s*.43,j%2?hair:shade(hair,.95),blend(hair,hue,.4))
    if(j===1||j===count-1)strand(path.map(([u,y,v],i)=>[u+.012*s+.004*cos(i*2),y+.007,v-.019]),.0035,.002,-s*.25,tint)
    if(j%2===0){
      const trace=path.slice(1).map(([x,y,z],i)=>[x+.023*s*sin((i+1)*PI/5),y,z-.014])
      cord(trace,.00094,shade(hair,.32),4,24)
    }
   }
 }
 // Flyaway and separated whorls.
 if(slot%3!==2&&slot!==0){
  const s=parting<0?-1:1
  strand([[0,.383,.021],[s*.042,.437,.018],[s*.121,.456+.012*cos(slot),.021],[s*.153,.411,.01],[s*.128,.397,-.015]],.008,.005,0,tint)
 }
 if(rear==='crop')for(let i=0;i<8;i++){
   const s=i%2?1:-1
   strand([[s*.023,.368,.06],[s*.115,.39,.08],[s*(.151+.013*i),.369-.025*i,.149],[s*(.181+.011*i),.446-.031*i,.211]],.037,.026,s*.61)
 }
 function ribbon(x,y,z,s){
  for(const d of [-1,1]){
    plume([x,y,z],[x+.073*d,y+.035,z+.023],.033,accent,1,.008*d)
    plume([x,y,z],[x+.047*d,y-.127,z+.038],.017,d<0?dark:accent,1,.014*d)
  }
  cabochon(x,y,z+.015,.018,1)
 }
 const twin=rear==='twins',double=rear==='braids',braided=rear==='plait'||double
 if(braided){
  for(const s of double?[-1,1]:[line==='mint'?1:0]){
    const chain=(v,a)=>{
     let t=v*tau*(double?3.5:5)+a,r=.031*(1-.48*v)
     return [s*(.147+.072*v)+sin(t)*r+.043*sin(v*5)*v,
       .155-drop*v,(double?.084:.204)+.204*v+.012*sin(v*5)+r*.64*sin(t*2)]
    }
    for(let k=0;k<3;k++){
     const path=Array.from({length:36},(_,j)=>chain(j/35,k*tau/3))
     cord(path,.021,k===0?hue:k===1?hair:shade(hair,.77),9,96)
    }
    const [x,y,z]=chain(1,0)
    for(let k=-1;k<=1;k++)strand([[x,y+.035,z],[x+.016*k,y-.046,z+.017],[x+.048*k,y-.134+.022*k,z+.05]],.023,.023)
    ribbon(x,y,z+.018,s)
  }
 }
 if(twin||rear==='high'||rear==='low'||rear==='knots'||rear==='knot'){
  const knot=rear==='knot'||rear==='knots'
  for(let s of twin||rear==='knots'?[-1,1]:[0]){
   const y=rear==='low'?.128:line==='storm'?.318:.355
   const x=s*.159,z=s?.109:y>.3?.158:.185
   if(knot){
    oval(x,y,z,.091,.083,.08,hair,0,26,20)
    for(let k=0;k<7;k++){
     const a=k*PI/7
     strand(Array.from({length:9},(_,j)=>{
      const b=j*PI/8
      return [x+.085*cos(b)*cos(a),y+.086*cos(b)*sin(a),z+.084*sin(b)]
     }),.014,.012,a)
    }
   }
   if(drop>0){
    for(let k=-5;k<=5;k++){
     const q=k/5,f=sin(k*3.4+slot),L=drop*(.96+.121*f)
     const path=[[x*.81,y-.018,z-.04],[x,y,z],[x+s*.066+.055*q,y+.027+.034*f,z+.079],
      [x+s*.117+.089*q,y-L*.17,z+.149+.04*f],
      [x+s*.096+.103*q+curl*.27,y-L*.48,z+.227+.041*f],
      [x+s*.074+.094*q-curl*.51,y-L*.76,z+.241+.052*f],
      [x+s*.134+.151*q+curl*f,y-L,z+.333+.053*f]]
     strand(path,k%3?.036:.017,.029,q*.48,k%2?hair:shade(hair,.91),k%3?hue:gem)
    }
   }
   if(twin||knot)ribbon(x,y,z+.076,s)
   else band(y-.005,.064,.06,gold,.024,z+.018)
  }
 }
 // Twelve shell petals wrap around a low woven chignon.
 if(rear==='coils'){
   oval(0,.15,.222,.096,.094,.091,rootTone,0,30,18)
   for(let i=0;i<12;i++){
     const a=tau*i/12
     const spiral=Array.from({length:9},(_,j)=>{
       const t=j/8,b=a+t*2.51,r=.009+.091*sin(t*PI*.71)
       return [sin(b)*r,.15+cos(b)*r,.32-.144*t**1.72]
     })
     strand(spiral,.023,.017,a,hair,i%3?hue:tint)
   }
   for(const s of [-1,1])for(let k=0;k<3;k++){
    const ring=Array.from({length:17},(_,j)=>{
     const t=j/16,b=t*PI*2.64+k*.78
     const r=.019+.013*sin(t*PI)
     return [s*(.074+r*sin(b)+.011*k),.127-.272*t+.026*k,.213+r*cos(b)+.07*t]
    })
    strand(ring,k===0?.018:.012,.013,s*.41,k===1?tint:hair,hue)
   }
   // Pearl comb mounted on an asymmetric gold crescent.
   const comb=Array.from({length:19},(_,j)=>{
    const a=(j/18-.5)*1.84
    return [.159+.036*cos(a)-.019*sin(a),.275+.078*sin(a),-.118-.037*sin(a)]
   })
   cord(comb,.0034,gold,6,32)
   for(let j=0;j<19;j+=3)oval(...comb[j],.006,.006,.006,white,0,10,7)
   for(let i=0;i<3;i++){
    const x=.172-.032*i,y=.273+.032*i,z=-.161-.014*i
    for(let j=0;j<5;j++){
     const a=tau*j/5+i,w=i?.026:.036
     plume([x,y,z],[x+w*cos(a),y+w*sin(a),z-.012],w*.34,j%2?0xfffefa:0xffdf9a,-1,w*.11)
    }
    cabochon(x,y,z-.011,i?.007:.01,-1,0x3958aa)
   }
   for(let i=0;i<2;i++){
    const x=.149+.017*i
    cord([[x,.28,-.168],[x+.011,.235,-.173],[x+.006,.16+.038*i,-.168]],.0018,light)
    cabochon(x+.006,.147+.038*i,-.168,.009,-1,gem)
   }
   for(let j=0;j<3;j++){
     const path=[[-.11,.35,.032],[-.088,.412,.041],[.012,.447,.015],[.097,.405,-.028],[.084,.362,-.061]]
     strand(path.map(([x,y,z],i)=>[x+.013*j,y+.007*j,z+.023*j]),.011,.008,.47,j?tint:hair,hue)
   }
 }
 // Enamel, hairpins and fitted millinery.
 if(trim==='beret'){
   oval(-.024,.371,.018,.204,.079,.213,accent,.14,44,20)
   band(.337,.175,.182,gold,.009)
 }
 if(trim==='diadem'||trim==='orbit'){
   const halo=trim==='orbit'
   for(let j=0;j<2;j++){
    const h=halo?.476:.345
    cord(Array.from({length:49},(_,i)=>{
     const a=tau*i/48
     return [.198*sin(a),h+.013*j+.032*cos(a*(halo?1:8))*(j?-1:1),.015+.224*cos(a)]
    }),.0035,j?gold:light,6,72)
   }
   for(let i=-2;i<=2;i++)star(.198*sin(i*.38),halo?.47:.364+.014*cos(i*3),.015-.224*cos(i*.38),i?.017:.033,-1,gold,4)
 }
 if(trim!=='pearl')for(const s of ['fork','wing','pair','shell'].includes(trim)?[-1,1]:[parting>0?1:-1]){
   const y=trim==='beret'?.343:.272+.018*sin(slot)
   const x=.157*s,z=-.113
   if(trim==='rose'||trim==='beret'||trim==='shell'){
    const n=trim==='shell'?7:6
    for(let k=0;k<n;k++){
     const a=k*tau/n
     plume([x,y,z],[x+.048*cos(a),y+.046*sin(a),z-.008],.016,k%2?cloth:light,-1,.006)
    }
   }else{
    const n=trim==='fork'?2:trim==='wing'?4:trim==='pair'?2:3
    for(let k=0;k<n;k++){
     const a=(trim==='pin'?1.07:.48)+k*.26,r=trim==='wing'?.123-.012*k:trim==='fork'?.117:.064
     plume([x,y,z],[x+s*r*sin(a),y+r*cos(a),z+.066],trim==='pair'?.007:.015,k%2?accent:dark,-1,.004*s)
    }
   }
   cabochon(x,y,z-.015,.016,-1)
   if(!male||trim==='frost'){
    const tip=[x+s*.036,y-.095,z+.055]
    cord([[x,y,z],[x+s*.031,y-.04,z+.012],tip],.0022,gold,5,15)
    star(...tip,.019,-1,gem)
   }
 }
 }
 if(slot===0){
   // A pair of blue-black lacquer combs with vermilion inlay.
   for(const s of [-1,1]){
    const arc=new T.CatmullRomCurve3([[s*.067,.373,-.012],[s*.122,.415,-.033],[s*.176,.407,-.046],[s*.207,.359,-.071],[s*.251,.346,-.083],[s*.264,.362,-.08]].map(p=>new T.Vector3(...p)))
    grid(26,38,dark,(u,t,i,j)=>{
     const p=arc.getPoint(t),d=arc.getTangent(t),r=.034*(1-t)**.53+.006*sin(t*PI),a=u*tau
     return [p.x-d.y*r*cos(a),p.y+d.x*r*cos(a),p.z+.8*r*sin(a),j===4||i===18||i===22?gold:i>18&&i<22?0xad2b42:shade(0x231b34,.64+.5*cos(a*5))]
    })
    for(let j=0;j<6;j++)oval(s*(.095+.007*j),.386+.007*j,-.065,.004,.006,.006,light,0,8,5)
   }
 }
 const crown=emit(head,'head')

 // Pointed silk tails, progressively darker toward their attachment.
 const [high,fallBack,spread,sashes,notch,curl]=[
   [0,.719,.304,2,.18,.0],[1,.806,.326,3,.152,-.086],
   [1,.885,.401,1,.16,.051],[0,.745,.32,2,.08,.12],
   [1,1.09,.392,2,.238,-.044],[1,.572,.35,1,.053,-.028],
   [0,.56,.421,4,.084,.03],[1,1.09,.349,1,.062,.012],
   [0,.6,.398,3,.112,.088],[0,.47,.323,2,.091,-.098],
   [0,.77,.371,2,.159,.032],[1,1.08,.374,3,.065,.088],
   [0,.722,.408,2,.228,-.048],[1,.61,.337,2,.15,.06],
   [0,.792,.433,5,.126,-.035],[1,1.14,.432,2,.237,-.066]
 ][slot]
 const hasCape=!!high
 if(slot===0){
   // Asymmetric pointed pennants and overlapping, shorter peplum petals.
   for(let s of [-1,1])for(let layer=0;layer<3;layer++){
     const point=(u,t,d=0)=>{
       const tip=.031+.969*(1-t**2.6)
       const breadth=[.126,.112,.093][layer]*tip
       const split=.076+.11*t+.027*layer
       const r=t*(fallBack-.127*layer+.047*s)
       const x=s*(split+u*breadth+.045*sin(t*PI)+.053*t*t)
       const z=.084+.227*(1-Math.exp(-5*t))-.066*u+.035*layer*t+.044*t+.021*cos(4*u+t*4)*sin(t*PI)+d
       return [x,1.012-r+.055*u*t,z]
     }
     grid(36,46,dark,(u,v,i,j)=>{
       const x=2*u-1,t=1-v
       const tone=blend(0x0e132b,layer===2?0x416ec3:0x2f569f,.13+.82*t)
       const shadow=.73+.26*cos(x*5+3*t)+.09*cos(x*9-4*t)
       const c=shade(tone,shadow+.24*t)
       return [...point(x,t),i===0||i===36?0x7b97d4:i===2||i===34?0x121937:j===1?metal:c]
     },s===1)
     const sew=(line,tone,r)=>cord(line.map(([x,t])=>point(x,t,.004)),r,tone,5,26)
     sew([[-.82,.171],[-.79,.56],[-.43,.818],[0,.946],[.52,.742],[.82,.353]],layer===2?metal:0x85b3db,.0018)
     if(layer===2){
       sew([[-.22,.839],[-.11,.56],[.29,.42],[.57,.493],[.18,.645],[.03,.537],[.19,.481]],0x86abd9,.0021)
       for(let k=0;k<4;k++)star(...point(-.49+.24*k,.361+.084*k,.006),.007,1,light)
     }
   }
   for(const s of [-1,1]){
    plume([0,1.011,.14],[s*.211,1.032,.187],.044,0x17203a,1,.019*s)
    plume([0,.989,.149],[s*.116,.836,.283],.035,0x273253,1,.016*s)
    cord([[0,1.03,.163],[s*.083,1.03,.181],[s*.19,1.03,.185]],.0021,metal)
   }
   shape([[.958,.184,.148],[.99,.165,.134],[1.023,.151,.121]],0x131931,48)
   for(let i=0;i<8;i++){
     const a=i*tau/8
     plume([0,1.004,.177],[.045*sin(a),1.004+.048*cos(a),.19],.012,i%2?metal:light)
   }
   cabochon(0,1.004,.205,.014,1,0x71c8ed)
 }else{
 for(let n=0;n<sashes;n++){
   const offset=(2*n+1-sashes)/sashes
   const main=n%2?accent:slot%3===0?cloth:brocade
   const fallLength=fallBack-.12*abs(offset)+bias*offset
   const ribbon=(u,t,d=0)=>{
     const angle=PI*t
     const pos=offset*(1+t*.135)+u*(.99-.13*t-.23*t**3)/sashes
     const x=pos*((high?.153:.123)+(spread-(high?.153:.123))*t**1.3)
       +curl*sin(angle)*t
     const y=(high?1.362:1.036)-t*(fallLength-notch*abs(u)**(slot%3+1)+.045*sin(3*PI*pos))
     const z=(high?.048:.089)+.26*sin(angle*.56)+.036*(1-pos*pos)*min(1,t*7)
       +.031*t+.019*sin(13*pos+t*4)*(.25+t)+d
     return [x,y,z]
   }
   grid(40,46,main,(u,v,i,j)=>{
     const x=u*2-1,t=1-v
     const shadeDeep=blend(dark,main,.06+.94*sin(t*PI*.74))
     const base=blend(shadeDeep,gem,.16*t**4)
     const c=shade(base,.76+.23*cos((x/sashes+offset)*13+t*4)+.115*sin(x*13+t*2)+.12*t)
     return [...ribbon(x,t),i===0||i===40||j===0?metal:j===1||i===1||i===39?dark:
       j===3||i===3||i===37?blend(accent,gem,.43):c]
   })
   const embroider=(path,r,c)=>cord(path.map(([u,v])=>ribbon(u,v,.004)),r,c,5,28)
   for(let s of [-1,1]){
     embroider([[0,.935],[.31*s,.88],[.73*s,.821],[.81*s,.38],[.89*s,.18]],.0019,metal)
     embroider([[0,.841],[.43*s,.73],[.19*s,.645],[.08*s,.701],[.31*s,.79]],.0017,light)
   }
   const blossom=4+(slot+n)%5
   embroider(Array.from({length:55},(_,i)=>{
     const a=tau*i/54,r=.351+.164*cos(blossom*a)
     return [r*sin(a),.53+.243*r*cos(a)]
   }),.0019,metal)
   cabochon(...ribbon(0,.53,.01),.017,1)
   star(...ribbon(0,.9,.008),.019,1,gem)
 }
 if(!hasCape)for(const s of [-1,1]){
   grid(20,28,accent,(u,v,i,j)=>{
     const x=2*u-1,k=sin(v*PI)
     return [s*(.021+.175*k+.012*x),1.014+.057*sin(tau*v)+x*(.017+.046*k),
       .133+.056*k+.026*sin(tau*v)+.007*cos(x*6),i===1||i===19?metal:shade(accent,.75+.24*cos(x*5))]
   })
 }
 cabochon(0,high?1.31:1.016,high?.119:.154,.034,1)
 }
 const coat=emit(hasCape?torso:hip,'tails')
 coat.position.y=hasCape?-1.083:-.862


 // Hair and cloth deform in object space for both render paths. The
 // anchoring rows stay fixed. Angular impulse travels toward the tips.
 function clothWind(mesh,threshold,depth){
   const pos=mesh.geometry.attributes.position
   const orig=pos.array.slice(),elts=[]
   pos.setUsage(T.DynamicDrawUsage)
   for(let i=0;i<orig.length;i+=3){
      const y=orig[i+1],z=orig[i+2]
      if(y<threshold&&z>0)elts.push(i)
   }
   return (t,speed,kick,sway,lift)=>{
      for(let i of elts){
         const d=threshold-orig[i+1],f=min(1,d/depth),p=t*3.2-d*6+orig[i]*4
         pos.array[i]=orig[i]+f*(.032*sin(p)+.039*sin(p*.72)+.041*speed+sway*(.23+.77*f))
         pos.array[i+2]=orig[i+2]+f*(.019*cos(p)+speed*.17+.093*kick+.072*lift)
         pos.array[i+1]=orig[i+1]+f*(.013*sin(p*1.4)+speed*.093+.088*kick+.156*lift)
      }
      pos.needsUpdate=true
   }
 }
 const ribbons=clothWind(coat,hasCape?1.296:.982,.8),mane=clothWind(crown,.091,.55)
 const sat=(x,lo=0,hi=1)=>max(lo,min(hi,x)),ease=x=>sat(x)**2*(3-2*sat(x))
 const mix=(a,b,x)=>a+(b-a)*sat(x)
 // The same lengths drive the meshes, joint origins and foot solver.
 const stature=[.991,1.035,.943,1.018,1,.974,.963,1.032,.951,.992,.994,1.02,.988,1.05,.992,1.014][slot]
 const lengthFactor=[1.15,1.17,1.12,1.2,1.19,1.13,1.16,1.21,1.12,1.16,1.18,1.17,1.21,1.15,1.18,1.16][slot]
 const upper=.397*lengthFactor,lower=.372*lengthFactor,sole=.093
 const added=upper+lower-.769
 root.scale.set(stature*(male?.94:.901),stature,stature*.91)
 hip.position.y+=added
 for(const {thigh,shin,foot} of legs){
   shin.position.y=-upper
   foot.position.y=-lower
   for(const bone of [thigh,shin])for(const obj of bone.children)if(obj.isMesh)obj.scale.y=lengthFactor
 }
 const headSize=[.796,.718,.795,.708,.725,.774,.752,.704,.793,.741,.753,.726,.71,.72,.735,.735][slot]
 head.scale.set(headSize*(1+.028*sin(slot*3)),headSize,headSize)
 for(const {arm,fore,wrist} of arms){
   fore.position.y*=1.059
   wrist.position.y*=1.059
   for(const bone of [arm,fore])for(const obj of bone.children)if(obj.isMesh)obj.scale.y*=1.059
 }


 let cycle=0,prev=0,landing=1,landingStrength=0,air=0,wasAir=false,lastVy=0
 let lean=0,terrain=0,attention=0,drift=0,driftV=0,velocity=0,combo=1,prevAttack=0
 const ankleBasis=new T.Quaternion(),anklePose=new T.Euler()
 const rig=new T.Skeleton(bones)
 root.updateMatrixWorld(true);rig.calculateInverses()
 root.userData.skeleton=rig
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
   hip.position.y=added+.854-move*(.043+.019*body+.012*sprint)-bend+.002*breath*rest+.021*air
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
     thigh.rotation.set(a,0,roll,'ZXY')
     shin.rotation.x=-k
     ankleBasis.multiplyQuaternions(thigh.quaternion,shin.quaternion).invert()
     foot.quaternion.setFromEuler(anklePose.set(pitch,-s*.075,0)).premultiply(ankleBasis)
   }
   spine.rotation.x=-move*(.098+.058*sprint)-impact*.19-.084*prep-.027*float
   spine.rotation.y=.22*twist-.062*step*move+.039*sin(natural*.51)*rest
   spine.rotation.z=.065*lean-.04*cos(gait)*move-.031*watch
   torso.rotation.x=-.034*move+.021*breath+.11*prep-.134*release+.13*ultimate*cast
   torso.rotation.y=.78*twist-.121*step*move+.073*talk*gestureTime
   torso.rotation.z=.047*lean+.09*hand*cast
   torso.position.y=.09+.005*breath+.0018*body*move
   const facing=attention-.32*ponder+.21*watch*sin(natural*.61)+.15*lean-.67*(torso.rotation.y+spine.rotation.y)
   neck.rotation.y=.42*facing
   neck.rotation.x=-(spine.rotation.x+torso.rotation.x)*.64
   head.rotation.y=.58*facing+.045*sin(t*1.27)
   head.rotation.z=-.047*lean+.042*sin(natural*.55)*rest-.073*talk
   head.rotation.x=-.23*ponder+.031*sin(t*2.3)+.134*terrain+.064*talk*gestureTime-.09*prep+.085*ultimate*release-.064*impact
   const flicker=(t+.73*id+.15*sin(t*.92))%4.29
   const blink=((male?.913:.992)-.066*prep-.043*impact)*(1-.96*ease((flicker-2.87)/.057)*(1-ease((flicker-2.927)/.116)))
   for(const {lid,iris} of eyeBones){
     lid.scale.y=blink;lid.position.y=eyeY-.004+(.165-eyeY)*blink
     iris.rotation.y=.017*attention+.007*watch*sin(t*4)+.006*rest*sin(t*.84+slot)*cos(t*.8)
     iris.position.y=-.002*ponder+.0012*release
   }
   jaw.scale.y=.06+talk*(.58+.34*sin(t*22))+.42*release
   jaw.visible=talk>.04||release>.075
   for(const {clavicle,arm,fore,wrist,fingers,s} of arms){
     const lead=s===hand,weight=lead?1:.34
     const swing=move*s*step*(.61+.19*sprint)
     const thinking=s===1?ponder:0,speaking=talk*(s>0?1:.31),reach=release*(ultimate?1:weight)
     const arc=ultimate?.87:sweep?.68:.25
     clavicle.rotation.z=s*(.07*breath+.21*reach+.09*air)
     clavicle.rotation.y=s*(.081*swing+.29*reach-.16*prep*weight)
     arm.rotation.x=swing*(1-cast)-.13*move+.025*sin(natural+s)+.21*speaking+.48*thinking
       +air*(s*.21+.22*rise)-.52*prep*weight+reach*(ultimate?1.95:1.51)-.29*impact
     arm.rotation.z=s*(.235+.029*sin(natural+s)+.68*air+.18*drop+.13*impact+.19*speaking+.41*prep+arc*reach)
     arm.rotation.y=s*(-.071+reach*.16-.34*prep+.18*air+.35*thinking)
     fore.rotation.x=.15+.81*move*(1-cast)+.89*prep*weight+.24*reach+.89*speaking+1.52*thinking+.32*rise+.18*impact
     fore.rotation.z=-s*(.095+.07*move+.23*speaking)
     wrist.rotation.y=s*(.21*move-.45*reach-.51*speaking-1.21*thinking)
     wrist.rotation.z=s*(.034*sin(natural+s)+.42*reach+.17*speaking*gestureTime)
     wrist.rotation.x=.065*swing-.14*prep+.059*speaking-.27*thinking
     fingers.rotation.z=-s*sat(.122+.49*move+.59*prep-.26*release-.24*air-.21*speaking-.54*thinking,0,.88)
   }
   for(let n=0;n<4;n++){
     driftV+=dt*.25*(92*(-.121*lean-.076*twist-drift)-12*driftV)
     drift+=driftV*dt*.25
   }
   const lift=sat(drop+.17*air+impact*.32)
   drapeSkirt(t,move,lift)
   ribbons(t,move,cast+float,drift,lift)
   mane(t,move,cast+float,drift*.71-.08*facing,lift*.81)
 }
 if(!baseMesh)root.userData.animate(0)
 return root
}

