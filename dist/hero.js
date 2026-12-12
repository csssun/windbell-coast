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
 // body
 const width=male?1.12:1
 shape([[.8,.06,.08],[.86,.16,.118],[.94,.161,.122],[1.06,.122,.098],[1.15,.129,.107],[1.23,.159,.139,cloth,-.017],[1.28,.16,.138,cloth,-.018],[1.34,.183*width,.109],[1.37,.172*width,.091],[1.403,.085,.064],[1.41,.051,.054]],cloth)
 shape([[1.36,.069,.065],[1.43,.054,.055],[1.51,.06,.058]],skin)
 shape([[1.363,.09,.082],[1.392,.075,.078],[1.434,.066,.065]],dark)
 band(1.417,.069,.069)
 shape([[.968,.153,.124],[1.09,.131,.111],[1.133,.134,.112]],dark)
 band(.981,.156,.126); band(1.1,.138,.117)
 for(let s of [-1,1]){
   cord([[s*.15,1.356,-.049],[s*.121,1.288,-.114],[s*.066,1.17,-.112],[s*.119,1.008,-.079]],.018,accent)
   cord([[s*.142,1.36,-.055],[s*.1,1.282,-.143],[s*.047,1.167,-.119],[s*.1,1.008,-.089]],.006,gold)
   oval(s*.158,1,.01,.028,.043,.053,gold)
   for(let k=0;k<2;k++)oval(s*(.068+k*.009),1.07-.039*k,-.101,.009,.009,.008,gold)
 }
 oval(0,1.31,-.153,.049,.058,.018,dark)
 star(0,1.317,-.171,.051,-1)
 star(0,1.044,-.128,.054,-1)

 // Individual collars, scarves, fur, and necklace shapes
 if(male){
   const fur=id===3||id===11||id===13, scarf=id===1||id===5||id===9
   if(fur){
     for(let i=0;i<26;i++){
        let a=i/26*tau
        oval(.171*sin(a),1.378+.032*cos(a),.126*cos(a),.052,.063+.023*sin(a*9),.053,shade(id===11?0xa58278:cloth,.89+.11*sin(i*4)),-sin(a)*.7,9,6)
     }
   } else {
     shape([[1.273,.142,.123],[1.343,.204,.15],[1.398,.172,.143],[1.431,.129,.115]],scarf?accent:dark)
     band(1.397,.171,.146)
     if(scarf){
       oval(.066,1.389,.02,.092,.058,.147,accent,-.71)
       oval(-.042,1.375,.019,.107,.071,.158,shade(accent,.89),.55)
     }
   }
   for(let s of [-1,1]){
     cord([[s*.204,1.348,.036],[s*.108,1.266,.113],[0,1.177,.127]],.006,gold)
     oval(s*.154,1.317,.08,.028,.026,.038,gold)
   }
   star(0,1.241,.128,.068)
 } else {
   for(let s of [-1,1]){
     cord([[s*.17,1.35,.05],[s*.138,1.276,.102],[s*.108,1.153,.09],[s*.076,1.071,.093]],.013,accent)
     for(let k=0;k<3;k++)cord([[s*.129,1.29-k*.055,.083],[0,1.219-k*.052,.126-k*.005],[s*-.127,1.29-k*.055,.083]],.0035,gold)
   }
   star(0,1.161,.127,.033)
 }
 for(let s of [-1,1]){
   // Lapel piping, collar chain and a line of pearled fastenings.
   cord([[s*.139,1.364,-.107],[s*.095,1.342,-.14],[s*.061,1.301,-.162],[s*.014,1.258,-.159]],.0032,gold,6,14)
   for(let i=0;i<6;i++){
    const q=i/5
    oval(s*(.124-.093*q),1.354-.081*q*q,-.134-.032*q,.006,.006,.006,i%3===0?gem:light,0,8,5)
   }
   cord([[s*.025,1.12,-.116],[s*.052,1.155,-.113],[s*.094,1.234,-.135],[s*.137,1.291,-.095]],.0032,gold)
 }
 cabochon(0,1.315,-.178,.02,-1)
 cabochon(0,1.044,-.137,.016,-1)
 emit(torso,'coat').position.y=-1.083
 // layered short coat / dress
 const hem=male?.743:.693-.023*(id%3)
 function panel(start,stop,bottom,wide,col,phase,layer=0){
   const n=Math.ceil(72*(stop-start)/tau)
   grid(n,13,col,(u,v)=>{
     let a=start+(stop-start)*u, wave=.012*cos(12*a+phase),f=(1-v)
     let r=(.153+v*.001)+(wide-.153+wave)*f**1.4+layer
     let y=1.007-f*(1.007-bottom+.018*cos(6*a)+.018*cos(a)-.025*abs(2*u-1))
     let c=v===0||v>.9||(u===0||u===1)&&stop-start<tau?gold:shade(col,.97+.14*cos(12*a))
     return [r*sin(a),y,r*.858*cos(a),c]
   })
 }
 if(!male)panel(0,tau,hem-.058,.319,dark,0)
 if(!male)panel(0,tau,hem-.025,.337,cloth,0,.002)
 for(let i=0;i<6;i++){
   if(male&&i===3)continue
   let mid=i*PI/3
   panel(mid-.53,mid+.53,hem+.015*(i%2),.344,i%3===0?dark:accent,0,.008)
   let x=sin(mid),z=cos(mid)
   // Embroidered leaf motif following each folded panel's surface.
   const embroider=(u,v)=>{
    const a=mid+u,f=1-v
    const w=.164+.001*v+(.191+.012*cos(12*a))*f**1.4
    return [w*sin(a),1.007-f*(1.007-hem-.015*(i%2)+.018*cos(6*a)+.018*cos(a)-.025*abs(u/.53)),w*.858*cos(a)]
   }
   for(let dir of [-1,1]){
    cord([[0,.091],[.14,.206],[.122,.294],[0,.436]].map(([a,b])=>embroider(dir*a,b)),.0033,gold,5,12)
    cord([[0,.12],[.18,.096],[.31,.139],[.49,.105]].map(([a,b])=>embroider(dir*a,b)),.0032,light,5,12)
   }
   oval(...embroider(0,.208),.013,.024,.007,gem,0,9,6,mid)
 }
 if(male)oval(0,.862,0,.18,.113,.133,dark)
 emit(hip,'skirt').position.y=-.862
 const legs=[],arms=[]
 for(let s of [-1,1]){
   const side=s<0?'left':'right',thigh=joint(hip,s*.087,0,0,side+'Hip')
   shape([[-.412,.061,.061,dark],[-.38,.062,.062,dark],[-.312,.067,.067,dark],[-.217,.078],[-.112,.085],[-.048,.082],[.016,.074],[.06,.058]],male?dark:skin)
   if(!male){
     shape([[-.399,.062],[-.333,.069],[-.239,.079],[-.211,.081]],dark)
     band(-.23,.082,.082)
   }
   emit(thigh,'thigh')
   let shin=joint(thigh,0,-.397,0,side+'Knee')
   oval(0,0,0,.062,.063,.062,dark)
   shape([[-.39,.047],[-.34,.042],[-.28,.044],[-.15,.064],[-.1,.065],[-.042,.056],[.009,.062]],dark)
   shape([[-.38,.054],[-.33,.05],[-.29,.051],[-.195,.063],[-.126,.071],[-.107,.075]],id%2?accent:dark)
   band(-.126,.077,.077);band(-.34,.053,.053)
   for(let f of [-1,1])cord([[0,-.318,.047],[f*.044,-.238,.04],[f*.036,-.16,.056],[0,-.114,.072]],.005,gold)
   star(0,-.143,.073,.025)
   oval(0,-.361,0,.052,.061,.055,dark)
   emit(shin,'calf')
   const foot=joint(shin,0,-.372,0,side+'Ankle')
   shape([[-.465,.058,.114,black,-.054],[-.46,.061,.114,black,-.054],[-.443,.064,.119,gold,-.054],[-.436,.063,.12,dark,-.054],[-.394,.062,.108,dark,-.044],[-.38,.053,.08,dark,-.026],[-.346,.049,.045,dark,0]],dark)
   oval(0,-.411,-.105,.052,.023,.062,dark)
   oval(0,-.4,-.097,.024,.011,.029,gold)
   cord([[-.046,-.398,-.102],[0,-.38,-.113],[.046,-.398,-.102]],.004,gold)
   emit(foot,'boot').position.y=.372
   legs.push({thigh,shin,foot,s})
   const clavicle=joint(torso,s*.054,.257,0,side+'Clavicle')
   const arm=joint(clavicle,s*(.189*width-.054),-.009,0,side+'Shoulder')
   oval(0,0,0,.066,.071,.076,cloth)
   shape([[-.29,.046],[-.254,.043],[-.213,.048,.053,skin,-.004],[-.164,.055,.057],[-.105,.055],[.025,.059]],skin)
   shape([[-.164,.061],[-.125,.07],[-.02,.071],[.018,.065]],cloth)
   band(-.163,.064,.064);band(-.116,.072,.072,accent,.024)
   oval(s*.022,.039,.005,.071,.035,.093,gold,-s*.25)
   oval(s*.025,.047,.005,.068,.034,.091,dark,-s*.25)
   emit(arm,'sleeve')
   const fore=joint(arm,0,-.278,0,side+'Elbow')
   oval(0,0,0,.046,.05,.046,skin)
   shape([[-.262,.04],[-.213,.043],[-.13,.05],[-.056,.053],[.01,.047]],dark)
   shape([[-.217,.052],[-.159,.058],[-.061,.086],[-.041,.061]],accent)
   band(-.081,.084,.084);band(-.224,.055,.055)
   band(-.248,.044,.044,gold,.009)
   emit(fore,'gauntlet')
   const wrist=joint(fore,0,-.246,0,side+'Wrist'), fingers=joint(wrist,0,-.073,0,side+'Knuckles')
   oval(0,-.024,0,.032,.048,.039,skin)
   shape([[-.084,.018,.038],[-.065,.024,.043],[-.035,.028,.041],[-.018,.029,.032],[.012,.03,.031]],skin,16)
   oval(s*.024,-.051,0,.007,.032,.037,dark)
   oval(s*.03,-.05,0,.006,.018,.016,gold,0,10,8)
   cord([[-s*.008,-.023,-.023],[-s*.021,-.055,-.045],[-s*.03,-.084,-.049],[-s*.036,-.094,-.042]],.013,skin,9,9)
   oval(-s*.036,-.094,-.042,.012,.011,.012,skin,0,8,6)
   emit(wrist,'palm')
   for(let i=0;i<4;i++){
     let z=-.031+i*.021,l=[.072,.078,.068,.055][i],r=i===3?.009:.0107
     const bend=-s*(.017+.003*i)
     cord([[0,.009,z],[0,-.021,z*1.08],[bend*.32,-l*.71,z*1.14],[bend,-l,z*1.2]],r,skin,8,8)
     oval(bend,-l,z*1.2,r,r,r,skin,0,8,5)
     if(i===1)oval(0,-.017,z,.012,.005,.012,gold,0,10,6)
   }
   emit(fingers,'fingers')
   arms.push({clavicle,arm,fore,wrist,fingers,s})
 }


 // facial structure and painted iris layers
 const neck=joint(torso,0,.319,0,'neck'),head=joint(neck,0,.039,0,'head')
 shape([[.015,.008,.012,skin,-.072],[.028,.049,.056,skin,-.065],[.052,.083,.091,skin,-.05],[.091,.123,.123,skin,-.029],[.126,.139,.146,skin,-.013],[.177,.148,.162,skin,-.002],[.257,.147,.16],[.312,.133,.139],[.36,.103,.116],[.38,.054,.084],[.39,.003,.003]],skin,72)
 // Conform painted eyes and lashes to the cheek curvature instead of
 // letting an exposed spherical eyeball protrude beyond the profile.
 function paintEye(depth,paint){
   const start=P.length
   paint()
   for(let i=start;i<P.length;i+=3){
     const x=P[i],y=P[i+1],f=min(1,max(0,(y-.126)/.051))
     const w=.139+.009*f,r=.146+.016*f,base=-.013+.011*f
     const surface=base-r*Math.sqrt(max(.01,1-(x/w)**2))
     P[i+2]=surface-depth+(P[i+2]+.149)*.042
   }
 }
 const eye=shade(accent,.6),eyeBones=[]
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
    cord([[s*x,.116,-.011-.143*Math.sqrt(1-(x/.135)**2)],[s*(x+.003),.123,-.015-.147*Math.sqrt(1-((x+.003)/.138)**2)]],.0012,rose,5,3)
   }
   // Drop earrings with a chain following the jawline.
   for(let i=0;i<4;i++)oval(s*(.171+i*.002),.082-i*.011,-.019,.004,.006,.004,i%2?gold:light,0,7,5)
   cabochon(s*.178,.032,-.019,.012,-1,gem,6)
   emit(head,'face')
   const lid=joint(head,0,.161,0,s<0?'leftEye':'rightEye')
   const iris=joint(lid,0,0,0,s<0?'leftIris':'rightIris')
   eyeBones.push({lid,iris,s})
   let X=s*.062,Z=-.149
   const y=.161
   paintEye(0.0018,()=>oval(X,y,Z,.045,.026,.01,white,s*.13,24,10,s*.47))
   paintEye(0.0034,()=>cord([[s*.044,.139,-.161],[s*.071,.137,-.157],[s*.092,.149,-.144]],.0017,blend(skin,0x571631,.7)))
   paintEye(0.0063,()=>cord([[s*.091,.183,-.145],[s*.111,.19,-.126],[s*.119,.2,-.111]],.0027,black))
   paintEye(0.0071,()=>cord([[s*.023,.171,-.161],[s*.054,.186,-.162],[s*.081,.186,-.151],[s*.102,.179,-.129],[s*.115,.184,-.113]],male?.004:.0055,black,6,14))
   for(let i=0;i<(male?1:3);i++){
    let x=.085+i*.007
    paintEye(.0078,()=>cord([[s*x,.182,Z],[s*(x+.008),.189-i*.001,Z],[s*(x+.012),.196-i*.002,Z]],.00185,black,5,5))
   }
   emit(lid,'eyelid').position.y=-.161
   paintEye(0.0033,()=>oval(X,y,Z-.004,.023,.027,.012,black,s*.09,18,10,s*.47))
   paintEye(0.004,()=>oval(X,y-.004,Z-.007,.019,.022,.011,eye,0,18,10,s*.47))
   paintEye(0.0048,()=>oval(X,y-.011,Z-.009,.016,.014,.01,gem,0,14,8,s*.47))
   paintEye(0.0056,()=>oval(X,y+.002,Z-.014,.009,.016,.007,black))
   paintEye(0.0064,()=>oval(X-.007,y+.009,Z-.019,.006,.006,.004,white))
   paintEye(0.0072,()=>oval(X+.006,y-.005,Z-.019,.0025,.0025,.002,white))
   paintEye(.0062,()=>cord([[X-.011,.146,Z],[X,.141,Z],[X+.011,.146,Z]],.0014,blend(gem,white,.52),6,10))
   paintEye(.0074,()=>oval(X+.009,y+.005,Z,.002,.002,.002,white,0,10,6))
   emit(iris,'iris').position.y=-.161
   cord([[s*.032,.207,-.161],[s*.081,male?.223:.215,-.144],[s*.1,.214,-.127]],male?.006:.004,shade(hair,.35))
 }
 // Nose bridge, tip and soft lower-lip highlight.
 shape([[.102,.003,.001,blend(skin,0xb96459,.13),-.154],[.107,.008,.005,skin,-.156],[.112,.007,.007,skin,-.158],[.13,.005,.002,skin,-.158],[.148,.003,.001,skin,-.16]],skin,24)
 oval(0,.071,-.148,.011,.0024,.0022,blend(skin,white,.35),0,12,5)
 const jaw=joint(head,0,.076,-.151,'mouth')
 cord([[-.023,.078,-.148],[0,.075,-.151],[.023,.078,-.148]],.0018,blend(skin,0x742437,.6))
 emit(head,'features')
 oval(0,0,0,.021,.012,.003,0x6c2432,0,18,9)
 oval(0,-.005,-.001,.014,.005,.003,0xe68984,0,12,7)
 emit(jaw,'lips')
 // directional tapered strands and patterned pennants
 function lock(points,w,d,angle,base,tip,headHair=false,fold=false){
   let p=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),N=fold?22:16,M=fold?26:18
   const verts=p.getPoints(M)
   grid(N,M,base,(u,v,i,j)=>{
     let a=tau*u,t=angle+v*.37,l=(.68+.51*sin(v*PI))*(1-Math.pow(v,3))+.003
     let f=l*w*sin(a),b=l*d*cos(a)
     let {x,y,z}=verts[j]
     if(headHair)b+=l*.0014*cos(a*7+.4*sin(v*PI))
     if(fold)b+=.008*cos(a*6)
     let c=blend(base,tip,Math.pow(v,2.7))
     if(headHair)c.multiplyScalar((.87+.13*cos(2*a))*(1+.32*Math.exp(-((v-.24)**2)*210)+.23*Math.cos(a*7)*Math.pow(cos(a),2)))
     if(fold&&(abs(sin(a))>.95||j===M-2||j===2||j===M-5&&abs(sin(a))<.6))c=new T.Color(gold)
     return [x+cos(t)*f+sin(t)*b,y,z-sin(t)*f+cos(t)*b,c]
   },true)
 }
 // scalp
 oval(0,.265,.014,.169,.153,.185,hair,0,32,20)
 oval(0,.195,.062,.169,.179,.141,hair,0,32,18)
 let streak=blend(hair,gem,id===0?.83:.5)
 for(let s of [-1,1]){
   for(let k=0;k<5;k++){
     let a=.05+k*.017
     lock([[s*(a-.04),.40-k*.008,-.038],[s*(.045+k*.019),.361,-.137+k*.015],[s*(.088+k*.017),.292,-.164+k*.015],[s*(.117+.014*k),.21,-.119+k*.017],[s*(.124+.021*k),k===0?.115:.033+.021*k,-.126+k*.03]],.036,.024,-s*.69,hair,streak,true)
   }
   if(style!==1){
    lock([[s*.153,.263,-.042],[s*.159,.104,-.086],[s*.154,-.02,-.089],[s*.174,-.105,-.165],[s*.127,-.232,-.179],[s*.159,-.317,-.185]],.033,.027,-s*.6,hair,streak,true)
   }
 }
 lock([[-.047,.382,-.079],[-.007,.337,-.156],[.019,.267,-.187],[-.013,.172,-.18]],.019,.017,.12,hair,hair,true)
 if(style===4){
   if(male){
     shape([[.293,.2,.199],[.302,.203,.205],[.316,.177,.183],[.471,.184,.185],[.481,.18,.184],[.486,.001,.001]],dark)
     band(.324,.182,.189,gold,.019);band(.352,.182,.189,accent,.032)
   } else {
     shape([[.285,.329,.333],[.302,.341,.342,gold],[.312,.176,.183],[.406,.151,.15],[.496,.078,.079,accent,0,-.023],[.54,.015,.015,dark,.005,-.088]],dark)
     band(.336,.178,.178,accent,.028)
   }
   star(.028,.356,-.192,.06,-1)
 }
 if(style===2){
   band(.275,.175,.202)
   for(let i=0;i<12;i++){
     let a=i*tau/12
     oval(.173*sin(a),.336,.198*cos(a),.022,.102+(i%2)*.04,.022,gold)
     oval(.181*sin(a),.341,.206*cos(a),.013,.065,.013,gem)
   }
 }
 for(let s of [-1,1]){
   if(style===3){
     oval(.147*s,.312,.102,.088,.093,.091,hair)
     oval(.153*s,.297,.138,.091,.08,.074,streak)
     star(.161*s,.281,.208,.062)
   }
   if(male){
     if(id===9)oval(s*.084,.299,-.151,.054,.046,.022,bronze,0,16,12,s*.4)
     if(id===10||id===3||id===5)star(.169*s,.178,.027,.031,1)
   }
 }

 // hair ornaments
 if([1,9,11,5,7,15].includes(id)){
   for(let k=-3;k<=3;k++){
     let x=k*.039
     lock([[x*.65,.32,-.08],[x,.365,-.149],[x-.046,.298,-.162+.003*k*k],[x-.056,.216-.029*sin(k),-.161+.004*k*k]],.034,.027,.19,hair,shade(hair,.81),true)
   }
 }
 if(id===3||id===8||id===6||id===12||id===14){
   for(let i=-6;i<=6;i++){
     let a=i*.199,x=sin(a)*.178,z=cos(a)*.192+.046
     for(let k=0;k<5;k++){
       let b=k*tau/5
       oval(x+.016*cos(b),.265+.016*sin(b)+.032*cos(a*2),z,.01,.014,.009,id===3||id===8?k%2?gold:0xc7eda1:cloth,b,6,5)
     }
     oval(x,.265+.032*cos(a*2),z,.01,.013,.013,gold,0,6,4)
   }
 }
 if(id===10||id===12||id===14||id===3||id===7){
   for(let s of [-1,1]){
     for(let j=0;j<3;j++){
       let l=(id===10||id===12)?-.1:.09
       oval(s*(.188+j*.011),.236+j*l*.37,.071,.025,.112,.029,j%2?gem:gold,-s*(1.23-j*.49),8,11)
       oval(s*(.184+j*.011),.236+j*l*.37,.082,.023,.097,.029,accent,-s*(1.23-j*.49),8,11)
     }
   }
 }
 // back mane
 for(let k=-8;k<=8;k++){
    let a=k*.19,x=sin(a),z=cos(a),L=style===1?.2+.13*abs(cos(k*4)):style===3?.65:.59+.177*cos(k*2.77)
    if(male&&style!==1)L*=.76
    if(style===4)L*=.83
    let outer=(k%2===0)
    lock([[.04*x,.39,.016+.064*z],[.147*x,.312,.038+.141*z],[.167*x,.195,.045+.176*z],[.171*x+.016*sin(k),.135-L*.24,.128+.102*z],[x*(style===1?.235:.19)+.028*sin(k*2),.116-L*.56,.159+.108*z],[x*.2+.067*cos(2*k),.151-L,.17+.144*z+.024*cos(k)]],outer?.043:.061,outer?.036:.023,a,outer?hair:shade(hair,.8),streak,true)
 }
 if(!male){
  // temple feather clasp
  if([0,2,4,6,8].includes(id))for(let k=0;k<3;k++){
    oval(.186+k*.011,.248-k*.019,.036+k*.035,.021,.099,.026,k%2?dark:accent,-.68-k*.18)
    cord([[.152,.177,.03+k*.02],[.235+k*.016,.305-k*.025,.04+k*.039]],.003,gold)
  }
  star(.176,.19,.079,.042)
  if(id===0||id===4||id===8)for(let s of [-1,1]){
   oval(s*.092,.15,.237,.056,.108,.028,dark,-s*1.16)
   oval(s*.094,.16,.249,.043,.088,.025,accent,-s*1.16)
   oval(s*.063,.144,.256,.024,.055,.021,shade(accent,.5),-s*1.16)
   lock([[s*.014,.151,.266],[s*.088,.058,.281],[s*.137,-.09,.293],[s*.219,-.188,.299],[s*.231,-.327,.328]],.032,.009,s*.27,accent,gem,false,true)
  }
  star(0,.148,.292,.074)
 }
 // The clasp carries the character's own enamel constellation and chains.
 const blades=4+slot%5,offset=.09+.11*(slot%3),cy=male?.206:.148
 for(let i=0;i<blades;i++){
   const a=tau*i/blades+offset
   oval(.046*sin(a),cy+.046*cos(a),.286,.012,.031,.007,i%2?gold:accent,-a,9,5)
 }
 cabochon(0,cy,.302,.024,1,gem,blades*2)
 for(let s of [-1,1]){
   cord([[s*.008,cy-.018,.293],[s*.085,cy-.061,.292],[s*.154,cy-.01,.224],[s*.17,cy+.049,.149]],.0038,gold,6,19)
   for(let j=0;j<5;j++){
    const q=j/4
    oval(s*(.036+.094*q),cy-.048-.014*sin(PI*q),.296-.032*q*q,.006,.007,.006,j%2?light:gem,0,8,6)
   }
 }
 const crown=emit(head,'head')
 const hasCape=[7,4,2,15,11].includes(id)
 if(!hasCape)for(let s of [-1,1]){
   let end=male?.417:.246+.059*sin(id)
   lock([[s*.096,1.039,.114],[s*.162,.892,.248],[s*.211,.723,.292],[s*.271,.491,.333],[s*.306,end,.356]],.106,.014,.1*s,dark,accent,false,true)
   lock([[s*.083,1.017,.141],[s*.142,.872,.295],[s*.189,.697,.343],[s*.248,.58,.386],[s*.271,end+.156,.407]],.054,.009,.2*s,accent,gem,false,true)
   oval(s*.108,1.027,.129,.051,.096,.031,accent,-s*1.05)
   cord([[s*.022,1.042,.148],[s*.172,.944,.221],[s*.245,.797,.278]],.005,gold)
   star(.251*s,.783,.302,.029)
 }
 star(0,1.026,.163,.065)

 // capes with edge embroidery
 if(male || id===4 || id===2){
    let long=hasCape
    let outer=[1,2,4,5,7,11].includes(id)?accent:cloth
    if(long){
      grid(60,38,outer,(u,h)=>{
         let x=2*u-1,v=1-h,k=1-Math.pow(x,2)
         let y=1.342-v*(.936+.122*k-.02*cos(23*u))
         let z=.112+.305*v+.076*k+.023*sin(u*22)*(.25+v)
         let base=shade(outer,.78+.18*Math.sin(u*22+1))
         let col=u<.05||u>.95||h<.057||abs(h-.122-.084*(1-k))<.021?gold:base
         return [x*(.164+.203*v),y,z,col]
      })
      // Raised goldwork on the mantle, pinned to the same deformation as the cloth.
      function motif(x,v){
        const u=(1+x)/2,k=1-x*x
        return [x*(.164+.203*v),1.342-v*(.936+.122*k-.02*cos(23*u)),.12+.305*v+.076*k+.023*sin(u*22)*(.25+v)]
      }
      for(let s of [-1,1]){
       for(let j=0;j<3;j++){
        let b=.31+j*.14
        cord([[0,b+.16],[.16,b+.10],[.31,b-.016],[.36,b-.088],[.12,b-.026],[0,b+.067]].map(([x,t])=>motif(s*x,t)),.0045,j===1?gem:gold,6,24)
       }
       cord([[0,.88],[.23,.763],[.56,.727],[.79,.556],[.85,.36]].map(([x,t])=>motif(x*s,t)),.0042,gold,6,28)
      }
      star(...motif(0,.32),.071,1,gold,4+slot%3)
      cabochon(...motif(0,.32),.025,1)
    } else {
      for(let s of [-1,1]){
        lock([[s*.072,1.384,.143],[s*.189,1.255,.194],[s*.233,1.053,.236],[s*.224,.83,.256],[s*.187,.752,.332]],.09,.014,.12*s,outer,accent,false,true)
      }
    }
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
 const ribbons=clothWind(coat,1.219,.889),mane=clothWind(crown,.091,.55)
 const sat=(x,lo=0,hi=1)=>max(lo,min(hi,x)),ease=x=>sat(x)**2*(3-2*sat(x))
 const mix=(a,b,x)=>a+(b-a)*sat(x)
 const upper=.397,lower=.372,sole=.093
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
   hip.position.y=.854-move*(.043+.019*body+.012*sprint)-bend+.002*breath*rest+.021*air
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
   const blink=1-.97*ease((flicker-2.87)/.057)*(1-ease((flicker-2.927)/.116))
   for(const {lid,iris} of eyeBones){
     lid.scale.y=blink;lid.position.y=.157+.004*blink
     iris.rotation.y=.034*attention+.011*watch*sin(t*4)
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
     arm.rotation.z=s*(.319+.029*sin(natural+s)+.68*air+.18*drop+.13*impact+.19*speaking+.41*prep+arc*reach)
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
   ribbons(t,move,cast+float,drift,lift)
   mane(t,move,cast+float,drift*.71-.08*facing,lift*.81)
 }
 root.userData.animate(0)
 return root
}

