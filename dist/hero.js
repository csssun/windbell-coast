import * as T from 'three'

const {sin,cos,PI,abs,max,min}=Math, tau=PI*2
const shade=(color,s)=>new T.Color(color).multiplyScalar(s)
const blend=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t)
const gold=0xfabd52,light=0xfff7bd,bronze=0x9d4b22,black=0x151428,white=0xfffaf5
// hair, accent, lining, jewel, garment, style, cut
const colors=[
 [0xf6f6ff,0x008e95,0x142956,0x68fffc,0xfffdf9,0,0],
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

export function makeHero(slot=0){
 const id=[0,1,4,5,2,3,6,7,8,9,12,13,10,11,14,15][slot]
 const [hair,accent,dark,gem,cloth,style,cut]=colors[id]||colors[0]
 const male=cut===1,skin=id===10?0x7168bc:id===2?0xbb6b3d:[9,11].includes(id)?0xdb916d:0xffdcc8,root=new T.Group()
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
 const filigree=[3,7,10,12,15].includes(slot)?0xbcd8fc:0xeab76e
 const [neckline,fastener,coatTone,inset,lapel,hemDepth]=[
 [0,1,cloth,accent,dark,.19],[1,3,dark,accent,brocade,.14],[2,0,brocade,cloth,accent,.16],[3,2,dark,cloth,accent,.24],
 [4,1,cloth,dark,accent,.2],[2,3,cloth,accent,dark,.26],[0,0,accent,cloth,dark,.16],[1,2,brocade,dark,accent,.22],
 [2,1,dark,cloth,accent,.22],[3,3,accent,dark,brocade,.13],[4,0,brocade,cloth,dark,.19],[0,2,cloth,dark,accent,.25],
 [1,1,accent,dark,cloth,.2],[4,3,brocade,accent,dark,.145],[3,0,dark,accent,cloth,.175],[2,2,dark,accent,brocade,.24]
 ][slot]
 const section=new T.CatmullRomCurve3([[.15,.119,0],[.143,.113,0],[.126,.1,0],[.122,.096,0],[.13,.108,-.004],[.145,.122,-.01],[.158,.129,-.013],[.162,.122,-.012],[.182*width,.103,-.004],[.168*width,.084,0],[.063,.057,0]].map(v=>new T.Vector3(...v)))
 function bodice(a,t,offset=0){
   const p=section.getPoint(t),wave=.0023*cos(16*a+.75*sin(PI*t))*sin(PI*t)
   return [sin(a)*(p.x+wave+offset),.963+t*.443,p.z-cos(a)*(p.y+wave+offset)]
 }
 grid(112,56,coatTone,(u,t)=>{
   const a=tau*(u-.5),s=abs(a),v=neckline===4?.12*cos(3*a):0
   const chest=neckline===0?.78-.21*cos(2*a):neckline===1?.77+.17*sin(a):neckline===2?.71+.16*abs(sin(a)):neckline===3?.67+.24*cos(a):.73+v
   const border=hemDepth+.065*cos(6*a)+.065*sin(a*2)
   const color=t<border?dark:s<.35+.16*sin(t*7)?inset:t>chest?lapel:coatTone
   return [...bodice(a,t),abs(t-border)<.009||abs(t-chest)<.009?filigree:shade(color,.89+.11*cos(16*a+.75*sin(PI*t)))]
 },true)
 shape([[1.379,.068,.059],[1.428,.046,.045],[1.501,.051,.049]],skin,38)
 shape([[1.394,.078,.068],[1.408,.062,.059],[1.419+neckline*.005,.054,.053]],dark,44)
 band(1.414+neckline*.005,.057,.056,filigree,.008)
 for(const s of [-1,1]){
   const trimAt=t=>s*(.18+.58*t+.13*sin(t*PI*2)+bias*2)+.19*sin(PI*t)*cos(slot)
   grid(12,38,lapel,(u,t,i)=>{
     const a=trimAt(t)+(u-.5)*(.065+.36*t*t+(.04*neckline)*sin(PI*t))
     return [...bodice(a,.105+t*.849,.004+.005*sin(PI*u)),i===1||i===11?filigree:i===4?accent:lapel]
   },true)
   for(let j=0;j<3;j++){
    const sign=fastener===2&&j%2? -s:s
    const angles=[.47,.82,1.22]
    const start=.1+j*.069
    const path=Array.from({length:17},(_,i)=>bodice(sign*(.11+angles[j]*i/16),start+.062*sin(PI*i/16)+.04*i/16,.008))
    cord(path,.0019,filigree,5,20)
    const [x,y,z]=path[8];oval(x,y,z,.004,.007,.004,j===0?gem:light,0,8,5)
   }
   for(let j=0;j<2;j++){
    const path=Array.from({length:21},(_,i)=>bodice(s*(.03+i*.061),.687+.051*j+(.206-j*.033)*(i/20)**1.7,.011))
    cord(path,.0021,j?filigree:light,6,22)
   }
   if(fastener===0||fastener===3){
    plume([0,1.297,-.15],[s*.107,1.35,-.096],.042,lapel,-1,.012*s)
    plume([0,1.292,-.153],[s*.064,1.199,-.126],.019,inset,-1,.013*s)
   }
 }
 if(fastener===2)for(let j=0;j<5;j++){
   const [x,y,z]=bodice(0,.31+.075*j,.005)
   oval(x,y,z,.007,.007,.006,filigree,0,12,7)
 }
 if(fastener===1)for(let j=0;j<6;j++){
  const a=tau*j/6
  plume([0,1.286,-.155],[sin(a)*.061,1.286+cos(a)*.059,-.144],.012,j%2?filigree:accent,-1,.004)
 }
 star(0,1.288,-.154,.044,-1,filigree,fastener+4)
 cabochon(0,1.288,-.168,.017,-1,gem,8)
 band(.998,.158,.13,filigree,.009)
 band(1.012,.151,.123,dark,.016)
 cabochon(0,1.011,-.133,.018,-1)
 // Separate shoulder mantles, folded ties and curved sailor collars.
 if([2,3,5,7,11,15].includes(slot)){
  const gapAt=[2,5,11].includes(slot)?.48:1.09
  const length=[2,7,15].includes(slot)?.17:.11
  grid(112,24,cloth,(u,v,i,j)=>{
    const a=gapAt+(tau-2*gapAt)*u,h=1-v
    const radius=.058+.245*sin(h*1.48)**.76
    const wave=.009*sin(a*11)*h
    const y=1.409-h*(length-.042*cos(a)+wave+.09*bias*sin(a))
    return [(radius+wave)*sin(a),y,-cos(a)*(.064+.12*sin(h*1.41)+wave),i===0||i===112||j===1||j===4?filigree:j<5?dark:shade(slot===11||slot===3?cloth:accent,.83+.16*sin(a*11))]
  },true)
  for(const s of [-1,1])cabochon(.095*s,1.368,-.109,.014,-1)
 }else if([0,4,6,8,10,12,14].includes(slot)){
   for(const s of [-1,1]){
    const length=[0,4,10].includes(slot)?.095:.062
    for(let i=0;i<(slot===14?5:3);i++){
     const end=[s*(.198+length+.017*sin(i*1.8)),1.409-.028*i+.021*cos(slot),-.029+.017*i]
     plume([s*.13,1.358,-.065],end,i===0?.028:.022,i===0?accent:i===1?cloth:lapel,-1,.014*s)
     cord([[s*.134,1.36,-.067],[s*.21,1.37-.014*i,-.073],end],.0019,filigree)
    }
    cabochon(.151*s,1.355,-.074,.016,-1)
   }
 }else{
   const sign=slot===9?-1:1
   for(let i=0;i<3;i++){
    grid(46,18,brocade,(u,v,k,j)=>{
     const a=tau*u,w=.091+.047*sin(PI*v)+.018*i
     return [w*sin(a),1.346+.093*v+.014*i-.049*cos(a),-(w*.79)*cos(a),j===1?filigree:shade(i===0?dark:accent,.67+.31*sin(v*PI))]
    })
   }
   for(let j=0;j<2;j++)plume([sign*.104,1.402,.082],[sign*(.288+j*.092),1.292-.099*j,.251],.049,accent,1,-sign*.069)
 }
 emit(torso,'coat').position.y=-1.083

 // Hand-cut gores: fall, half sweep, scallops, split, lining, side drop, pleat depth.
 const [fall,flare,gores,gap,lining,dropSide,pleat]=[
   [.331,.272,7,0,cloth,.035,.013],[.266,.211,4,.71,dark,.083,.006],
   [.384,.313,9,0,brocade,.025,.024],[.36,.224,6,1.2,cloth,.067,.004],
   [.348,.238,5,.76,cloth,.11,.009],[.24,.213,5,1.14,accent,.06,.013],
   [.34,.298,11,0,cloth,.066,.016],[.463,.227,4,.96,dark,.091,.005],
   [.337,.281,7,0,dark,.086,.017],[.277,.221,4,.91,brocade,.068,.007],
   [.373,.274,6,0,cloth,.08,.012],[.337,.233,6,.59,cloth,.085,.007],
   [.354,.291,8,0,dark,.097,.021],[.226,.203,5,.65,brocade,.045,.006],
   [.331,.256,9,.67,accent,.065,.013],[.344,.253,5,1.03,accent,.12,.01]
 ][slot]
 const metal=[3,7,10,12,15].includes(slot)?0xceebff:gold
 const trousers=[3,11].includes(slot)?cloth:slot===9?brocade:dark
 if(male||gap)shape([[.79,.143,.086],[.814,.159,.105],[.856,.168,.118],[.911,.172,.124],[1.01,.151,.123]],trousers,40)
 function drape(a,h,layer=0,d=0){
   const side=-sin(a),back=-cos(a),t=PI-gap
   const phase=gores*(a-PI)/t*PI
   const flute=cos(phase+h*.22)
   const biasHem=[.027,-.08,.008,.034,-.085,.01,.034,-.02,.071,.089,-.033,.025,.016,0,-.11,.071][slot]
   const cascade=[.047,.141,.026,.104,.115,.028,.063,.174,.041,.051,.102,.093,.079,.028,.12,.152][slot]
   const length=fall+dropSide*side*side+cascade*back+biasHem*side+.13*bias*side
     +.016*(sin(phase*.5)**2)+.021*cos(phase)*(slot%3===0?1:.36)
   const edge=layer===0?.009:layer===1?-.008:-.028
   const y=1.006-h*(length+edge)
   const fullness=[.03,.039,.071,.025,.014,.019,.087,.042,.033,.011,.058,.028,.078,.016,.036,.068][slot]
   const w=.154+.041*sin(h*PI*.88)+(flare+fullness-.17)*h**1.55
     +h**1.42*pleat*flute+d+.005*layer
   return [side*w,y,back*(w*.79+.005+.006*sin(h*PI))]
 }
 // Petticoat and contrasting scalloped edge.
 const bottom=(a,h,l,c)=>{
    const shadow=.84+.13*cos(gores*(a-PI)*PI/(PI-gap)+h*.22)
    return [...drape(a,h,l),shade(c,shadow)]
 }
 for(let l=0;l<2;l++)grid(gores*18,21,lining,(u,v,i,j)=>{
    const a=gap+u*(tau-2*gap),base=l?lining:dark
    return bottom(a,1-v,l,j===1?(l?metal:brocade):j===2?dark:blend(base,dark,v*.38))
 })
 // Curved, edged panels with inlaid damask, alternating open and pointed cuts.
 for(let k=0;k<gores;k++){
   const middle=(k-(gores-1)*.5)*2*(PI-gap)/gores+PI
   const main=k===Math.floor(gores/2)?[cloth,dark,accent,brocade][slot%4]:
     (k%2?accent:brocade)
   const coord=(x,h,d=0)=>{
     const pinch=slot%3===1?.068:.16
     const a=middle+x*(PI-gap)/gores*(1-pinch*h**3)
     return drape(a,h*(1-(.05+slot%4*.028)*x*x),2,d)
   }
   grid(16,24,main,(u,v,i,j)=>{
     const x=2*u-1,h=1-v
     const mid=blend(main,lining,.06+.19*h)
     const col=shade(mid,.75+.19*cos(x*PI)+.11*cos(3*x*PI+h))
     return [...coord(x,h),j===0||i===0||i===16?metal:j===1?dark:j===3?blend(main,gem,.25):col]
   })
   const embroidery=(p,c,r)=>cord(p.map(([x,y])=>coord(x,y,.0027)),r,c,4,14)
   for(let s of [-1,1]){
     embroidery([[0,.923],[s*.35,.889],[s*.66,.923],[s*.87,.91]],light,.0015)
     const leaf=[
       [[0,.88],[.29,.787],[.51,.778],[.38,.699],[0,.526]],
       [[0,.87],[.48,.704],[.46,.576],[.27,.633],[0,.79]],
       [[0,.879],[.33,.856],[.48,.731],[.28,.695],[0,.768]],
       [[0,.88],[.36,.725],[.76,.71],[.42,.667],[0,.48]]
     ][slot%4]
     embroidery(leaf.map(([x,y])=>[s*x,y]),metal,.0019)
   }
   oval(...coord(0,.729,.005),.006,.015,.005,gem,0,8,5,middle)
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
  [1,.064,.039,0,3,1], [3,.276,.008,2,2,2],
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
   const boot=slot===11?blend(white,cloth,.65):blend(dark,accent,slot%3===0?.39:.13)
   const trim=slot===3||slot===10||slot===12?0xddeaff:gold
   const crop=hose!==3,hem=male?-.265:gap?-.195:-.132,wide=male?1.06:1
   // Offset the outer thigh, patella and calf independently of the leg axis.
   const thighRows=[[-.417,.042,.041,0],[-.399,.049,.052,0],[-.368,.052,.052,-.003],[-.335,.052,.054,-.004],[-.284,.056,.062,-.006],[-.23,.065,.071,-.008],[-.169,.071,.081,-.006],[-.113,.078,.086,.001],[-.074,.079,.089,.008],[-.021,.074,.091,.009],[.04,.056,.076,0]]
   shape(thighRows.filter(row=>!crop||row[0]<hem+.046).map(([y,w,d,z])=>[y,w*wide,d*wide,hosiery,z,s*.004*sin(y*10)]),hosiery,26)
   if(crop){
     const r=male?.071:.083,breeches=trousers
     shape([[hem,r,r+.011,breeches,-.004],[hem+.009,r+.001,r+.012,trim,-.004],[hem+.015,r+.002,r+.012,breeches,-.004],[-.108,.086,.097],[-.06,.087,.106],[.037,.086,.103]],breeches,28)
     if(!male){
       const top=-.194-.021*(slot%4)+(slot===8?s*.033:0)
       const w=.072+.158*(top+.19)
       grid(48,6,accent,(u,v,i,j)=>{
         const a=u*tau,rad=w+.005*v,y=top+.022*v+.009*cos(8*a)*v-.012*cos(a)
         return [rad*sin(a),y,(rad+.009)*cos(a)-.007,j===0||j===5?trim:j===2?accent:dark]
       })
       cabochon(0,top+.024,-w-.019,.009,-1)
     }
   }
   emit(thigh,'thigh')
   let shin=joint(thigh,0,-.397,0,side+'Knee')
   oval(0,0,0,.049*wide,.051,.051*wide,hosiery,0,24,15)
   const profile=[[0,.031,.036,0],[.036,.033,.035,.003],[.087,.031,.033,.006],[.142,.035,.04,.008],[.187,.042,.049,.011],[.239,.051,.059,.014],[.276,.053,.059,.012],[.318,.047,.05,.007],[.354,.046,.047,0],[.379,.048,.049,0]]
   function calfAt(h){
    const n=profile.findIndex(p=>p[0]>=h),[y,w,d,z]=profile[max(1,n)-1],[Y,W,D,Z]=profile[max(1,n)],t=(h-y)/(Y-y)
    return [(w+(W-w)*t)*wide,(d+(D-d)*t)*wide,z+(Z-z)*t]
   }
   shape(profile.map(([h,w,d,z])=>[h-.372,w*wide,d*wide,hosiery,z]),hosiery,28)
   const sock=male&&hose!==3,high=sock?.334:shaft
   if(sock)shape(profile.filter(([h])=>h<high).concat([[high,...calfAt(high)]]).map(([h,w,d,z])=>[h-.372,w+.006,d+.006,dark,z]),dark,26)
   if(sock)band(-.051,.056,.058,trim,.008,.006)
   grid(36,24,boot,(u,v,i,j)=>{
     const a=u*tau,peak=.018*cos(a+PI)*v**5,hh=v*shaft+peak,[w,d,z]=calfAt(hh)
     const edge=.008+.006*v**10+.002*cos(6*a)*sin(PI*v)**2+(sock?.005:0)
     const stitch=j===23||j===20&&shaft>.13||i===16||i===20
     return [(w+edge)*sin(a),hh-.372,z+(d+edge)*cos(a),stitch?trim:j>=21?accent:shade(boot,.85+.15*cos(a*4))]
   })
   const crest=shaft+.004,[cw,cd,cz]=calfAt(crest)
   cabochon(0,crest-.372,cz-cd-(sock?.018:.014),.011,-1)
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
   const hr=male?.029:.013
   shape([[-.093,.001,.001,black],[-.093,hr,hr,black],[-.089,hr,hr,trim],[-.085+rise*.57,hr,hr,boot],[-.082+rise,.029,.028,boot]],boot,20,0,.015)
   for(const f of [-1,1]){
     cord([[f*.031,-.049,-.121],[f*.032,-.037,-.088],[f*.023,-.019,-.053],[f*.022,.006,-.031]],.0023,trim,6,10)
     if(!male)plume([0,-.036,-.102],[f*.037,-.019,-.073],.01,accent,-1,f*.004)
   }
   cabochon(0,-.034,-.102,.008,-1)
   emit(foot,'boot')
   legs.push({thigh,shin,foot,s})
   const clavicle=joint(torso,s*.054,.257,0,side+'Clavicle')
   const arm=joint(clavicle,s*(.189*width-.054),-.009,0,side+'Shoulder')
   const sleeveTone=slot%3===0?cloth:brocade,elbow=cap===2||cap===3?dark:skin
   oval(0,0,0,.057,.056,.062,cap===0?skin:sleeveTone,0,24,14)
   shape([[-.296,.032,.033],[-.275,.036,.038],[-.244,.038,.041],[-.189,.043,.046],[-.135,.047,.049],[-.052,.051,.054],[.017,.053,.055]],elbow,24)
   const depth=[.108,.155,.197,.255,.089][cap]
   grid(48,18,sleeveTone,(u,v,i,j)=>{
    const a=u*tau,t=1-v,flute=.5+.5*cos(12*a)
    const bulge=[.005,.031,.01,.019,.018][cap]*sin(PI*v)**.82
    const r=.053+.009*v-.01*t*(cap===3?1:0)+bulge*(.82+.18*flute)
    const y=.006-t*depth+(cap===0?.027*sin(a)*s:.012*cos(a))*t**3
    return [r*sin(a),y,r*cos(a),j===1||j===3?trim:j<3?accent:shade(sleeveTone,.79+.21*flute)]
   })
   if(cap===2||cap===4)for(let k=0;k<3;k++){
     plume([s*.015,.031,-.033],[s*(.087-.009*k),-.017-k*.031,-.051],.016,k===1?accent:dark,-1,s*.009)
   }
   if(cap!==0)cabochon(0,-.021,-.067,.011,-1)
   emit(arm,'sleeve')
   const fore=joint(arm,0,-.278,0,side+'Elbow')
   oval(0,0,0,.036,.037,.038,elbow,0,20,14)
   const glove=mitt===0?skin:mitt===2?brocade:dark
   shape([[-.26,.026,.027,glove],[-.236,.027,.03,glove],[-.198,.028,.03,glove],[-.142,.032,.035,glove],[-.082,.039,.043,elbow],[-.052,.041,.044,elbow],[.007,.036,.038,elbow]],elbow,24)
   grid(48,20,accent,(u,v,i,j)=>{
     const a=u*tau,f=1-v,gather=.5+.5*cos(10*a)
     const bell=cuff===1||cuff===3,fold=(bell?.037*f*f:cuff===0?.022*sin(PI*v)**.7:.005)*(.86+.14*gather)
     const w=.036+.011*v+fold,hang=bell?.049*f*f*(1+cos(a)):.009*cos(a)
     const y=-.032-f*(bell?.144:.184)-hang
     const dye=cuff===3?cloth:cuff===0?sleeveTone:dark
     return [w*sin(a),y,w*cos(a)+.01*f, j===1||j===4||i===22||i===26?trim:j<4?accent:shade(dye,.73+.26*gather)]
   })
   if(cuff===2||cuff===4)for(const f of [-1,1])plume([0,-.19,-.037],[f*.033,-.066,-.039],.011,accent,-1,.003)
   cabochon(0,-.069,-.049,.011,-1)
   band(-.244,.031,.033,trim,.008)
   oval(0,-.246,0,.027,.028,.03,glove)
   emit(fore,'gauntlet')
   const wrist=joint(fore,0,-.246,0,side+'Wrist'), fingers=joint(wrist,0,-.073,0,side+'Knuckles')
   const warm=shade(glove,.9),nail=blend(warm,white,mitt?.065:.38)
   shape([[-.085,.015,.035,warm],[-.078,.019,.04],[-.065,.023,.043],[-.05,.026,.042],[-.035,.028,.04],[-.018,.029,.032],[.012,.03,.031]],glove,22)
   oval(-s*.015,-.049,-.017,.018,.032,.02,glove,-s*.24)
   band(-.032,.033,.041,gold,.01)
   oval(s*.024,-.051,0,.007,.032,.037,dark)
   oval(s*.03,-.05,0,.006,.021,.017,gold,0,14,8)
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
 // A smooth jaw, cheek and brow profile shared by the skin and facial details.
 const chin=[0,1,.25,.8,.4,.95,.05,.7,.1,.25,1,.85,.3,.55,.15,.65][slot]
 const contour=new T.CatmullRomCurve3([
   [.001,.014,-.072],[.024,.018,-.095],[.046+.01*chin,.028,-.121],
   [.076+.011*chin,.052,-.141],[.122+.003*chin,.091,-.152],[.139,.126,-.159],
   [.148,.177,-.164],[.147,.257,-.16],[.133,.312,-.139],[.103,.36,-.116],
   [.054,.38,-.084],[.001,.39,-.016]
 ].map(v=>new T.Vector3(...v)))
 const profiles=Array.from({length:67},(_,i)=>contour.getPoint(i/66))
 const gauss=(x,y)=>Math.exp(-x*x-y*y)
 function relief(x,y){
   return .004*gauss(abs(x)/.033-2,(y-.115)/.025)-.002*gauss(abs(x)/.042-1.5,(y-.16)/.025)
         +.003*gauss(x/.014,(y-.126)/.026)+.0018*gauss(x/.028,(y-.076)/.012)
 }
 function skull(y){
   let b=1
   let end=profiles.length-1;while(b<end){const k=(b+end)>>1;if(profiles[k].y<y)b=k+1;else end=k}
   const a=profiles[b-1],t=(y-a.y)/(profiles[b].y-a.y)
   return a.clone().lerp(profiles[b],t)
 }
 const mid=y=>-.071*max(0,1-(y-.015)/.135)**1.45
 function front(x,y){
   const q=skull(y),z=mid(y)
   return z+(q.z-z)*Math.sqrt(max(.01,1-(x/q.x)**2))-relief(x,y)
 }
 grid(112,66,skin,(u,v,i,j)=>{
   const q=profiles[j],y=q.y,x=q.x*sin(tau*u),z=mid(y),c=cos(tau*u)
   const blush=gauss((abs(x)-.078)/.032,(y-.119)/.017)
   const shadow=gauss((abs(x)-.061)/.043,(y-.183)/.015)
   const surface=z+(q.z-z)*c-(c>0?relief(x,y):0)
   return [x,y,surface,c>0?blend(blend(skin,0xe56773,.39*blush),0x72364a,.24*shadow):skin]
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
 const eye=new T.Color([0x147c89,0x99283c,0x6841aa,0x126395,0xba6715,0x24805e,0xaf3268,0x2b4288,0x28876f,0xb54719,0x406aca,0xa96732,0x5333a3,0x884536,0xc03327,0x793d85][slot]),eyeBones=[]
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
   const cant=[.006,.013,-.002,.015,.009,.004,-.003,.014,.002,.009,.001,.008,.012,.012,.011,.006][slot]
   const breadth=[.044,.047,.043,.046,.046,.044,.045,.048,.043,.045,.046,.046,.047,.043,.046,.047][slot]
   const aperture=[.026,.021,.027,.019,.023,.022,.026,.018,.027,.021,.025,.023,.022,.019,.024,.021][slot]
   const center=.061+.0025*sin(slot*1.6),X=s*center,Z=-.149,y=.161
   function almond(t){
    const f=max(0,sin(PI*t)),base=y+cant*(t-.5)
    return [s*(center+(2*t-1)*breadth),base+aperture*f**.64,base-aperture*.86*f**.79]
   }
   paintEye(.002,()=>grid(48,10,white,(t,v)=>{
    let [x,hi,lo]=almond(t)
    return [x,lo+v*(hi-lo),Z-.015*sin(t*PI),blend(0xfffaf8,0x937c97,.46*v**4)]
   },s<0))
   paintEye(.003,()=>grid(32,3,dark,(t,v)=>{
    let [x,,lo]=almond(.21+.79*t)
    return [x,lo-.0022*v*sin(t*PI),Z,blend(skin,0x53182e,.28+.62*t)]
   },s>0))
   const liner=blend(black,hair,.036)
   paintEye(.007,()=>grid(56,5,liner,(u,v)=>{
    const t=u*1.16,[x,hi]=almond(min(t,1)),tail=max(t-1,0)/.16
    const w=(male?.0066:.0095)*sin(u*PI)**.54*(.41+1.34*u)
    return [x+s*tail*.016,hi+(v-.22)*w+tail*.014,Z,blend(liner,0x5a2d46,max(0,.65-v)*.51)]
   },s<0))
   for(let j=0;j<(male?1:3);j++)paintEye(.0074,()=>grid(9,2,liner,(t,h)=>{
     const [x,hi]=almond(.72+j*.09)
     return [x+s*(.011*t+.004*h*(1-t)),hi+.004+.013*t*t-.002*j*t,Z]
   },s>0))
   paintEye(.001,()=>grid(30,2,skin,(t,h)=>{
    const [x,hi]=almond(.11+.67*t)
    return [x,hi+.012+.0018*h*sin(PI*t),Z,blend(skin,0x813f52,.48*sin(PI*t))]
   },s<0))
   emit(lid,'eyelid').position.y=-.161
   const irisW=aperture*.86,irisH=aperture*.94

   const spokes=15+(slot%5)*2
   paintEye(.0046,()=>grid(96,18,eye,(u,r)=>{
     const a=u*tau,h=cos(a),b=sin(a)
     const fiber=.57+.25*cos(spokes*a+2*r)+.18*sin(37*a-r*3)
     const sheen=max(0,-h)*(.42+.58*fiber)
     const base=blend(eye,gem,min(1,.24+.72*sheen+.13*fiber))
     const edge=max(0,min(1,(r-.81)*6))
     const rim=blend(base,black,max(edge,.68*max(0,h)))
     const pupil=min(1,max(0,(.44+.045*cos(2*a)+.017*sin(11*a)-r)*18))
     return [X+irisW*r*b,y+irisH*r*h,Z-.015*(1-r*r),blend(rim,black,pupil)]
   },true))
   paintEye(.0058,()=>oval(X-.006,y+.008,Z-.019,.0054,.006,.004,white,0,20,12))
   paintEye(.006,()=>oval(X+.006,y-.005,Z-.019,.0024,.0022,.002,white))
   paintEye(.0062,()=>cord([[X-.009,y-irisH*.58,Z],[X,y-irisH*.73,Z],[X+.009,y-irisH*.58,Z]],.0011,blend(gem,white,.63),6,16))
   paintEye(.0062,()=>oval(X+.009,y+.005,Z,.0018,.0018,.002,white,0,10,6))
   for(let t of [-1,1])paintEye(.0061,()=>oval(X+t*.013,.153,Z,.001,.002,.001,blend(gem,white,.55),t*.63,8,6))
   emit(iris,'iris').position.y=-.161
   paintEye(.0016,()=>grid(28,4,shade(hair,.24),(t,h)=>{
     const arch=.201+(male?.013:.008)*sin(2.55*t)+cant*t+.004*cos(slot)*t
     return [s*(.029+.074*t),arch+(h-.5)*(male?.011:.007)*Math.sqrt(1-t),-.149-.006*sin(h*PI)]
   },s>0))
 }
 // Nose bridge, tip and soft lower-lip highlight.
 grid(24,26,skin,(u,v)=>{
   const y=.1+.047*v,x=(u-.5)*.027
   const amp=sin(v*PI)**.65*gauss(x/.0068,0)
   const tip=gauss(x/.007,(y-.111)/.006)
   return [x,y,front(x,y)-.0003-.0028*amp-.004*tip,blend(skin,0xbc675e,.23*gauss(x/.007,(y-.105)/.003))]
 },true)
 oval(0,.112,-.166,.0026,.0016,.001,blend(skin,white,.38),0,12,5)
 const jaw=joint(head,0,.076,front(0,.076)-.001,'mouth')
 const smile=[.007,.002,.006,-.003,.003,.004,.009,-.002,.006,.008,.002,.003,-.002,0,.007,.001][slot]
 paintEye(.0016,()=>cord([[-.024,.075+smile,-.15],[-.01,.076,-.152],[.001,.075,-.153],[.011,.076,-.152],[.024,.075+smile,-.15]],.00155,blend(skin,0x7c2637,.72),8,24))
 paintEye(.0013,()=>oval(0,.0705,-.151,.012,.0023,.0021,blend(skin,0xf96c65,.33),0,18,7))
 paintEye(.002,()=>oval(-.002,.071,-.149,.005,.0008,.001,blend(skin,white,.44),0,12,5))
 emit(head,'features')
 oval(0,0,0,.021,.012,.003,0x6c2432,0,18,9)
 oval(0,-.005,-.001,.014,.005,.003,0xe68984,0,12,7)
 emit(jaw,'lips')
 // Sweep a fluted section along the lock, with a continuous seam and a
 // moving highlight band. Only tilt where the strand falls down the head.
 let lockIndex=0
 function lock(points,w,d,angle,base,tip,headHair=false,fold=false){
   const p=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
   const N=fold?22:headHair?w<.01?8:21:16,M=fold?26:headHair?points.length*4+2:18
   const verts=p.getPoints(M),phase=lockIndex++*2.39996
   const first=P.length/3,begin=I.length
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
       const glint=v-.28-.034*sin(a*2+phase)-.025*sin(phase)
       const gleam=Math.exp(-glint*glint*410)*(.5+.5*edge)*(.8+.2*ripple)
       c.multiplyScalar((.68+.32*edge)*(1+.112*ripple+.23*gleam))
       c.lerp(new T.Color(0xfff7ec),gleam*.13)
       return [x+offset.x,y+offset.y,z+offset.z,c]
     }
     if(fold)b+=.008*cos(a*6)
     if(fold&&(abs(sin(a))>.95||j===M-2||j===2||j===M-5&&abs(sin(a))<.6))c=new T.Color(gold)
     return [x+cos(t)*f+sin(t)*b,y,z-sin(t)*f+cos(t)*b,c]
   },true)
   if(headHair)for(let i=begin;i<I.length;i++)if((I[i]-first)%(N+1)===N)I[i]-=N
 }
 // Crown patterns follow the roster rather than the pigment index.
 {
 const [line,parting,nape,rear,drop,curl,trim]=[
   ['wind',-.022,.21,'loose',.93,.065,'wing'],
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
 const hue=blend(hair,gem,slot===0?.64:.32)
 const tint=blend(hair,white,.065)
 const rootTone=blend(shade(hair,.8),dark,.11)
 const strand=(p,w,d,r=0,c=hair,end=hue)=>lock(p,w,d,r,c,end,true)
 // Scalp with a soft shadow at the root, concealed by the outer layers.
 oval(0,.263,.014,.169,.154,.185,rootTone,0,42,30)
 oval(0,.195,.062,.168,.177,.143,rootTone,0,42,28)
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
    const out=rear==='crop'?1.28:rear==='bob'?.84:.96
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
    if(!short&&k<2&&[0,2,4,7,8,10,12,14,15].includes(slot))h-=.122+(k?.047:.14)
    const path=[[parting*.63,.402,-.029],[s*(.066+.014*k),.366,-.123+.025*k],
     [x,.278,-.121+.028*k],[x+s*.016,.189,-.107+.026*k],
     [x+s*.019,.104,-.09+.025*k]]
    if(h<0)path.push([x+s*.014,.013,-.101+.018*k],[x+s*(.03+.017*f),h*.6,-.168])
    path.push([x+s*(.009+.034*f),h,h<0?-.212:-.099+.029*k])
    strand(path,.032+.006*sin(slot+k),.021,-s*.72,k%2?hair:tint)
    if(!k||k===3)strand(path.map(([u,y,v],i)=>[u+.013*s+.008*sin(i),y+.009,v-.016]),.0048,.003,-s*.5,tint,gem)
   }
   const count=s*parting>0?3:5
   for(let j=0;j<count;j++){
    const q=j/(count-1),u=s*(.009+q*.119),x=u+.018*sin(slot+j)
    const edge=abs(u),f=sin(slot*1.7+j*3.42+s)
    const y= j===0?.193+.028*f:.219+.016*f-.093*q**5
    const path=[[parting*.76,.401,-.036],
      [parting*.86+.32*u,.391-.025*q,-.099+.01*q],
      [parting*.52+.65*u,.338-.016*q,-.162+.026*q],
      [parting*.18+.94*u,.282,-.184+.027*q*q],
      [x,y,-.181+.048*q*q]]
    strand(path,.031+q*.007,.016,-s*.43,j%2?hair:shade(hair,.95),blend(hair,hue,.4))
    if(j===1||j===count-1)strand(path.map(([u,y,v],i)=>[u+.012*s,y+.007,v-.016]),.0048,.003,-s*.25,tint)
   }
 }
 // Flyaway and separated whorls.
 if(slot%3!==2){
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
 for(const s of ['fork','wing','pair','shell'].includes(trim)?[-1,1]:[parting>0?1:-1]){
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
 const crown=emit(head,'head')

 // Waterfall panels swept behind the walking envelope.
 const [high,fallBack,spread,sashes,notch,curl]=[
   [0,.73,.37,2,.15,.08],[1,.81,.31,3,.1,-.09],
   [1,.87,.395,1,.16,.04],[0,.74,.296,2,.05,.11],
   [1,1.09,.36,2,.23,-.055],[1,.568,.35,1,.05,-.024],
   [0,.52,.371,4,.068,.03],[1,1.075,.335,1,.055,-.13],
   [0,.6,.38,3,.13,.095],[0,.451,.29,2,.075,-.119],
   [0,.774,.365,3,.11,.063],[1,1.094,.359,3,.065,.088],
   [0,.723,.38,2,.228,-.07],[1,.623,.295,2,.023,.041],
   [0,.77,.426,5,.109,.055],[1,1.14,.401,2,.1,-.033]
 ][slot]
 const hasCape=!!high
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
     const z=(high?.048:.089)+.22*sin(angle*.51)+.036*(1-pos*pos)*min(1,t*7)
       +.031*t+.019*sin(13*pos+t*4)*(.25+t)+d
     return [x,y,z]
   }
   grid(40,46,main,(u,v,i,j)=>{
     const x=u*2-1,t=1-v
     const shadeDeep=blend(dark,main,.06+.94*sin(t*PI*.74))
     const base=blend(shadeDeep,gem,.19*t**4)
     const c=shade(base,.8+.21*cos((x/sashes+offset)*13+t*4))
     return [...ribbon(x,t),i===0||i===40||j===0?metal:j===1||i===1||i===39?dark:
       j===3||i===3||i===37?blend(accent,gem,.43):c]
   })
   const embroider=(path,r,c)=>cord(path.map(([u,v])=>ribbon(u,v,.004)),r,c,5,28)
   for(let s of [-1,1]){
     embroider([[0,.935],[.31*s,.88],[.73*s,.821],[.81*s,.38],[.89*s,.18]],.0024,metal)
     embroider([[0,.841],[.43*s,.73],[.19*s,.645],[.08*s,.701],[.31*s,.79]],.0017,light)
   }
   const blossom=4+(slot+n)%5
   embroider(Array.from({length:55},(_,i)=>{
     const a=tau*i/54,r=.351+.164*cos(blossom*a)
     return [r*sin(a),.53+.243*r*cos(a)]
   }),.0024,metal)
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
 const stature=[.97,1.035,.943,1.018,1,.974,.963,1.032,.951,.992,.994,1.02,.988,1.05,.992,1.014][slot]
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
 const headSize=[.757,.718,.795,.708,.725,.774,.752,.704,.793,.741,.753,.726,.71,.72,.735,.735][slot]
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
     lid.scale.y=blink;lid.position.y=.157+.004*blink
     iris.rotation.y=.034*attention+.011*watch*sin(t*4)+.012*rest*sin(t*.84+slot)*cos(t*.8)
     iris.position.y=-.002*ponder+.0012*release
   }
   jaw.scale.y=.06+talk*(.58+.34*sin(t*22))+.42*release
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
 root.userData.animate(0)
 return root
}

