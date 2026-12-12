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
 // Bias-cut front mantle. Its edge is fitted to the coat's changing depth.
 if([0,1,3,5,6,7,9,11,12,13,14,15].includes(slot)){
  const side=bias<0?-1:1
  const rows=[[1.397,.097,.101],[1.35,.129,.145],[1.29,.079,.171],[1.23,.03,.167],[1.163,-.044,.132],[1.09,-.095,.094],[1.029,-.117,.088]]
  grid(14,6,accent,(u,v,i,j)=>{
   const [y,x,z]=rows[j],t=2*u-1,w=(male?.048:.035)*(.83+.24*cos(v*PI)),p=x+t*w
   return [side*p,y+.012*t,-z+.69*(p*p-x*x)-.003*cos(3*PI*u),
     i===1||i===13?gold:i===3?light:i===7?gem:shade(slot===14||slot===0?dark:accent,.7+.2*cos(5*PI*u))]
  },side<0)
 }
 if([0,4,6,8,10,12,14].includes(slot)){
  for(let sign of [-1,1]){
   for(let j=0;j<3;j++)plume([0,1.322,-.179],[sign*(.105+.018*j),1.276+.051*j,-.141+j*.011],.023,j===1?gem:accent,-1,-sign*.012)
  }
 }else if([2,7,11,15].includes(slot)) {
  for(let sign of [-1,1]){
   cord([[0,1.339,-.189],[sign*.074,1.297,-.16],[sign*.143,1.309,-.111],[sign*.187,1.363,-.079]],.004,gold)
   for(let i=0;i<6;i++)oval(sign*(.024+i*.021),1.307-.019*sin(i*PI/5),-.191+.013*i,.006,.009,.006,i%2?gem:light,0,7,6)
  }
 }
 cabochon(0,1.322,-.192,.024,-1)

 // Raised brocade with a scalloped gold selvedge around the waist.
 for(let side of [-1,1]){
  grid(48,14,dark,(u,v,i,j)=>{
   const a=side*(.16+u*2.83),fold=sin(u*PI*(6+slot%3)),edge=.008*fold*fold
   const y=1.005+.081*v+edge*(2*v-1)
   const r=.003*cos(12*PI*u+2*v)+.002*sin(v*PI)
   const dye=j===1||j===13||i===1||i===47?gold:j===3||j===11?accent:shade(dark,.84+.22*fold)
   return [( .159-.018*v+r)*sin(a),y,-(.131-.013*v+r)*cos(a),dye]
  },side>0)
  for(let j=0;j<4;j++){
   const a=.37+j*.29,x=side*.155*sin(a),z=-.13*cos(a)
   oval(x,1.045,z,.006,.011,.006,j%2?gold:gem,side*.16,9,7)
  }
  // Lower chains follow the back of the waist, clear of the elbow.
  cord(Array.from({length:15},(_,i)=>{
   const t=i/14,a=t*1.49
   return [side*(.154+.012*sin(t*PI))*sin(a),1.079-.058*sin(t*PI),.132*cos(a)]
  }),.0028,gold,6,24)
 }
 const petals=4+slot%5
 for(let i=0;i<petals;i++){
  const a=tau*i/petals+slot*.12
  plume([0,1.049,.136],[sin(a)*.058,1.049+cos(a)*.053,.139],.012,i%2?accent:gem,1,.005)
 }
 cabochon(0,1.049,.151,.019,1)
 loop(0,1.044,-.143,.032,.033,.0027,gold,0,-1)
 emit(torso,'coat').position.y=-1.083
 // layered short coat / dress
 const hem=length
 function cutPoint(a,f,local,delta,extra,layer){
   const back=(1+cos(a))*.5
   const wave=(.011+.005*sin(a*4+id))*cos(folds*a+f*.32)
   const edge=length+delta-train*back**2+bias*sin(a)+.024*abs(local)**2-.014*cos(a*6)
   const r=.154-.001*f+(sweepR+extra-.153+wave)*f**1.37+layer
   return [r*sin(a),1.007-f*(1.007-edge),r*.858*cos(a)]
 }
 function panel(start,stop,delta,extra,col,layer=0){
   const n=Math.ceil(120*(stop-start)/tau)
   grid(n,18,col,(u,v,i,j)=>{
     const a=start+(stop-start)*u,f=1-v,local=stop-start<tau?u*2-1:0
     const c=j===0||j===18||abs(local)>.99?gold:j===1?shade(col,.57):j===4?blend(col,gem,.25):shade(col,.94+.17*cos(folds*a+f*.32))
     return [...cutPoint(a,f,local,delta,extra,layer),c]
   })
 }
 if(!male)panel(0,tau,-.058,-.025,dark)
 if(!male)panel(0,tau,-.025,-.007,cloth,.002)
 for(let i=0;i<6;i++){
   if(male&&i===3)continue
   let mid=i*PI/3
   const hemBias=(slot%4===0?.027:slot%4===1?-.022:.008)*(i%2)
   const shadeID=[0,5,10,11,14].includes(slot)?i%3===0?cloth:accent:[2,3,6,9,12].includes(slot)?i%2?accent:dark:i%3===0?dark:accent
   panel(mid-.527,mid+.527,hemBias,0,shadeID,.008)
   const embroider=(u,v)=>cutPoint(mid+u,1-v,u/.527,hemBias,0,.013)
   for(let dir of [-1,1]){
    const paths=[
     [[0,.11],[.16,.226],[.1,.322],[0,.53]],
     [[0,.13],[.235,.323],[.076,.32],[0,.57]],
     [[0,.12],[.24,.257],[.126,.426],[.035,.323],[0,.271]],
     [[0,.102],[.183,.234],[.32,.417],[0,.328]]
    ]
    cord(paths[slot%4].map(([a,b])=>embroider(dir*a,b)),.0033,gold,5,15)
    cord([[0,.12],[.18,.096],[.31,.139],[.49,.105]].map(([a,b])=>embroider(dir*a,b)),.0032,light,5,12)
   }
   oval(...embroider(0,.208),.013,.024,.007,gem,0,9,6,mid)
 }
 if(male){oval(0,.862,0,.18,.113,.133,dark);band(.903,.18,.144,dark,.08);cabochon(0,.946,-.148,.019,-1)}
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
   // Rolled welt, closed outsole and a split tongue on the instep.
   const upper=slot%3===0?blend(dark,accent,.24):dark
   shape([[-.465,.0001,.0001,black,-.054],[-.465,.057,.113,black,-.054],
     [-.461,.061,.116,black,-.054],[-.451,.063,.118,black,-.054],
     [-.449,.064,.119,bronze,-.054],[-.445,.065,.12,gold,-.054],
     [-.442,.064,.119,light,-.054],[-.439,.062,.118,dark,-.054],
     [-.428,.063,.119,upper,-.054],[-.411,.062,.117,upper,-.054],
     [-.401,.061,.113,upper,-.051],[-.392,.059,.105,upper,-.045],
     [-.38,.053,.08,dark,-.026],[-.36,.051,.056,dark,-.006],
     [-.346,.049,.045,dark,0]],dark,36)
   grid(24,6,accent,(u,v)=>{
     const a=PI*(.66+u*.68)
     return [(.064-.003*v)*sin(a),-.439+.04*v-.009*v*cos(2*a),-.054+(.12-.006*v)*cos(a),v===1?gold:blend(dark,accent,.4)]
   })
   for(let f of [-1,1]){
     cord([[f*.052,-.424,-.119],[f*.041,-.401,-.119],[f*.034,-.388,-.112],[f*.025,-.366,-.064],[f*.028,-.356,-.045]],.0027,gold,6,12)
     for(let m=0;m<3;m++){
       const y=[-.39,-.38,-.37][m],z=[-.127,-.098,-.072][m],x=f*(.026-.003*m)
       oval(x,y,z,.005,.004,.005,gold,0,8,5)
       cord([[x,y,z],[0,y+.006,z+.002],[-x,y+.009,z+.019]],.0019,m===1?accent:light,5,5)
     }
   }
   cabochon(0,-.405,-.169,.012,-1)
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
   if(sleeve===2||sleeve===3){
    grid(40,14,accent,(u,v,i,j)=>{
      const a=tau*u,r=.064+.034*sin(PI*v)**.66+.006*cos(10*a)
      return [r*sin(a),-.164+v*.19,r*cos(a),j===0||j===2||j===12?gold:shade(sleeve===3?dark:cloth,.87+.11*cos(10*a))]
    })
    for(let j=0;j<5;j++)plume([0,.039,.033],[s*(.103-j*.012),-.05-j*.029,-.018],.031,j%2?accent:gem,-1)
   }else if(sleeve===1||sleeve===4){
    for(let n=0;n<3;n++){
     const y=.021-n*.047
     grid(28,5,dark,(u,v,i,j)=>{
       const a=u*PI-.11, r=.093-.014*v+.004*cos(a*6)
       return [s*(sin(a)*r+.014),y-.052*(1-v)+.035*cos(2*a),cos(a)*r,
         j===0||i===0||i===28?gold:j===1?bronze:n===1?accent:dark]
     },s<0)
    }
    for(let j=0;j<3;j++)plume([s*.025,.044,0],[s*(.106+.03*j),.146-.051*j,.019],.025,j===1?gem:gold,-1,s*.018)
   }else {
    for(let j=0;j<4;j++)plume([s*.029,.046,-.013],[s*(.147-.012*j),.078-.048*j,-.047],.037,j%2?accent:cloth,-1,-s*.022)
   }
   cabochon(0,.004,-.091,.022,-1)

   emit(arm,'sleeve')
   const fore=joint(arm,0,-.278,0,side+'Elbow')
   oval(0,0,0,.046,.05,.046,skin)
   shape([[-.262,.04],[-.213,.043],[-.13,.05],[-.056,.053],[.01,.047]],dark)
   shape([[-.217,.052],[-.159,.058],[-.061,.086],[-.041,.061]],accent)
   band(-.081,.084,.084);band(-.224,.055,.055)
   band(-.248,.044,.044,gold,.009)
   if(sleeve===3||sleeve===0){
    grid(40,15,accent,(u,v,i,j)=>{
      const a=tau*u,f=1-v,r=.059+.044*f*f+.004*cos(a*10)
      return [r*sin(a),-.035-f*(.171+.051*cos(a)),r*cos(a)+.027*f,j===1||j===4?gold:shade(sleeve===3?cloth:dark,.84+.14*cos(10*a))]
    })
   }else{
    for(let j=0;j<3;j++)plume([s*.041,-.216,.005],[s*(.104-.018*j),-.031-j*.016,-.039-.029*j],.027,j%2?accent:dark,-1,.009)
   }
   cabochon(0,-.119,-.084,.013,-1)

   emit(fore,'gauntlet')
   const wrist=joint(fore,0,-.246,0,side+'Wrist'), fingers=joint(wrist,0,-.073,0,side+'Knuckles')
   const warm=blend(skin,0xc65447,.108),nail=blend(warm,white,.38)
   shape([[-.085,.015,.035,warm],[-.078,.019,.04],[-.065,.023,.043],[-.05,.026,.042],[-.035,.028,.04],[-.018,.029,.032],[.012,.03,.031]],skin,22)
   oval(-s*.015,-.049,-.017,.018,.032,.02,skin,-s*.24)
   band(-.032,.033,.041,gold,.01)
   oval(s*.024,-.051,0,.007,.032,.037,dark)
   oval(s*.03,-.05,0,.006,.021,.017,gold,0,14,8)
   oval(s*.034,-.05,0,.005,.016,.012,gem,0,12,7)
   for(let f of [-1,1])cord([[s*.026,-.03,f*.016],[s*.032,-.045,f*.028],[s*.029,-.061,f*.023],[s*.026,-.075,f*.013]],.0019,gold,5,8)
   shape([[-.104,.001,.001,warm,-.041,-s*.037],[-.101,.008,.008,warm,-.042,-s*.037],
     [-.095,.011,.011,skin,-.044,-s*.036],[-.087,.011,.012,skin,-.047,-s*.032],
     [-.08,.012,.012,warm,-.048,-s*.029],[-.067,.012,.013,skin,-.047,-s*.023],
     [-.053,.015,.016,skin,-.037,-s*.019],[-.034,.013,.013,skin,-.021,-s*.01]],skin,12)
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
     shape(profile.reverse().map(([t,w,k,c])=>[-t*l,w*r,w*r,c,z*(1+.2*t),bend*k]),skin,12)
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
   [.081+.006*chin,.052,-.141],[.122+.003*chin,.091,-.152],[.139,.126,-.159],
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
   while(b<profiles.length-1&&profiles[b].y<y)b++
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
   return [x,y,surface,c>0?blend(blend(skin,0xe55b73,.28*blush),0x72364a,.24*shadow):skin]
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
    paintEye(.0008,()=>cord([[s*x,.116,-.149],[s*(x+.003),.122,-.149]],.00075,rose,6,5))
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
   // Limbal ring, illuminated radial fibers, a darker upper lid and a scalloped pupil.
   const irisW=male?.0205:.0228,irisH=male?.023:.025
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
   paintEye(.0058,()=>oval(X-.007,y+.009,Z-.019,.0054,.006,.004,white,0,20,12))
   paintEye(.006,()=>oval(X+.006,y-.005,Z-.019,.0024,.0022,.002,white))
   paintEye(.0062,()=>cord([[X-.011,.146,Z],[X,.143,Z],[X+.011,.146,Z]],.0011,blend(gem,white,.63),6,16))
   paintEye(.0062,()=>oval(X+.009,y+.005,Z,.0018,.0018,.002,white,0,10,6))
   for(let t of [-1,1])paintEye(.0061,()=>oval(X+t*.013,.153,Z,.001,.002,.001,blend(gem,white,.55),t*.63,8,6))
   emit(iris,'iris').position.y=-.161
   paintEye(.0016,()=>grid(28,4,shade(hair,.24),(t,h)=>{
     const arch=.207+(male?.012:.007)*sin(2.55*t)+chin*.006*t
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
 paintEye(.0016,()=>cord([[-.022,.075+smile,-.15],[-.01,.076,-.152],[.001,.075,-.153],[.011,.076,-.152],[.022,.075+smile,-.15]],.00155,blend(skin,0x742437,.79),8,24))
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

 // Short curled flyaways catch the rim light along the temples.
 for(const s of [-1,1])for(let i=0;i<3;i++){
   const drift=sin(slot*1.31+i*2+s)*.013
   lock([[s*.115,.335,-.078],[s*(.161+i*.007),.272,-.095+i*.026],
     [s*(.176+i*.006+drift),.168,-.094+i*.019],
     [s*(.157+i*.011),.082+drift,-.121+i*.024],
     [s*(.184+i*.012+drift),.047-.022*i+drift,-.103+i*.023]],
     .004+i*.0012,.0036,-s*.63,blend(hair,white,.05),streak,true)
 }
 // Side-swept fringe in three layers, with a contrasting thread near the part.
 const part=slot%3===1?-1:1
 for(let k=0;k<6;k++){
   const side=k<3?part:-part,j=k%3
   const end=side*(.046+j*.032)-part*.026
   lock([[part*.032,.406,-.064],[part*.016+side*.025,.372,-.137],[.013*part+side*(.033+j*.021),.307,-.17+.008*j],[end*.88,.261,-.184+.012*j],[end,.199+.014*j+.012*sin(slot+k),-.179+.011*j]],.024+.007*j,.012,-side*.31,hair,k===0?streak:blend(hair,gem,.22),true)
 }
 for(let s of [-1,1]){
   const t=slot%4*.021
   lock([[s*.108,.349,-.092],[s*.137,.268,-.133],[s*.134,.183,-.122],[s*(.118+t),.073,-.121],[s*(.142+t),.009-.034*(slot%3),-.154]],.016,.02,-s*.52,hair,streak,true)
 }
 if(style===1||id===14||id===8){
   for(let k=0;k<5;k++)lock([[0,.348,.058],[-.014,.39,.031],[part*(.045+k*.018),.433+.013*sin(k),.024],[part*(.097+.022*k),.409+.039*cos(k),.019]],.02,.017,.61,hair,streak,true)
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
 // Fine silhouette strands trace a second, lighter spiral over the mane.
 for(let k=-3;k<=3;k++){
   const a=k*.39,x=sin(a),z=cos(a),f=sin(slot*.73+k)
   const L=(style===1?.27:.53)*(male?.77:1)*(style===4?.81:1)
   lock([[.095*x,.355,.04+.13*z],[.18*x,.221,.051+.185*z],
     [.213*x+.015*f,.141-L*.19,.152+.115*z],
     [.217*x-.021*f,.145-L*.51,.198+.112*z],
     [.219*x+.037*f,.12-L*.75,.209+.117*z],
     [.235*x+.023*cos(k),.113-L+.052*f,.21+.159*z]],
     .008,.005,a,blend(hair,white,.043),streak,true)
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
 // Each traveler's crest has a distinct outline from the front and behind.
 function flower(x,y,z,r,c,d=1,n=5){
   for(let i=0;i<n;i++){
     let a=i*tau/n+.17
     oval(x+.53*r*sin(a),y+.53*r*cos(a),z,r*.29,r*.51,r*.14,i%2?c:blend(c,white,.33),-a,10,6)
   }
   cabochon(x,y,z+d*.009,r*.24,d,gold)
 }
 if(slot===0){
   for(let s of [-1,1])for(let k=0;k<4;k++)plume([s*.15,.189,.12],[s*(.305-.017*k),.392-.046*k,.144],.034,k%2?accent:gem,1,-s*.025)
   for(let i=0;i<3;i++)flower(-.128-i*.006,.278-i*.032,-.135,.031-i*.005,accent,-1)
 }else if(slot===1){
   for(let s of [-1,1]){
     plume([s*.116,.201,.08],[s*.249,.453,.126],.048,dark,-1,s*.041)
     plume([s*.153,.201,.076],[s*.253,.445,.128],.032,accent,1,s*.037)
     cabochon(s*.155,.25,-.108,.029,-1)
   }
 }else if(slot===2){
   for(let s of [-1,1]){
    cord([[s*.262,.303,-.102],[s*.26,.23,-.1],[s*.26,.129,-.1]],.0035,gold)
    star(.26*s,.122,-.103,.044,-1,gold,6);star(.26*s,.122,-.102,.044,1,gold,6)
   }
   for(let n=0;n<3;n++)loop(0,.27,.238,.194,.082,.0039,n===1?gem:gold,(n-1)*.63)
 }else if(slot===3){
   for(let i=0;i<5;i++)plume([-.155,.213,0],[-.19-.02*i,.481-.052*i,.125],.023,i%2?white:gem,1,-.024)
   star(-.144,.233,-.111,.045,-1,gem,6)
 }else if(slot===4){
   loop(0,.333,.229,.284,.28,.009,gold)
   loop(0,.333,.23,.253,.247,.004,light)
   for(let k=0;k<14;k++){let a=k*tau/14;star(.281*sin(a),.333+.28*cos(a),.236,.027)}
   cabochon(0,.294,-.223,.042,-1,gem)
 }else if(slot===5){
   for(let s of [-1,1]){
     cord([[s*.123,.236,0],[s*.219,.35,.076],[s*.22,.467,.076],[s*.186,.534,.068]],.015,bronze)
     cord([[s*.216,.354,.078],[s*.294,.424,.069],[s*.288,.483,.068]],.009,gold)
     for(let i=0;i<4;i++)plume([s*.16,.223,.03],[s*(.259-i*.018),.215+i*.052,.089],.034,i%2?accent:gem,1,.012)
   }
 }else if(slot===6){
   for(let s of [-1,1]){
    flower(s*.157,.271,-.083,.075,white,-1)
    flower(s*.175,.33,.193,.068,accent)
    for(let k=0;k<3;k++){
     const x=s*(.211+.018*k),y=.068-.052*k
     cord([[s*.156,.27,0],[x,.2,.052],[x,y,.046]],.0038,gold)
     flower(x,y,.046,.025,cloth)
    }
   }
 }else if(slot===7){
   for(let k=0;k<2;k++)cord(Array.from({length:21},(_,j)=>{let a=(.17+j*.083)*PI;return [-.083+.17*cos(a),.352+.17*sin(a),.202+k*.016]}),k?.01:.015,k?gem:gold,8,32)
   star(-.198,.445,.23,.054)
 }else if(slot===8){
   for(let s of [-1,1])for(let j=0;j<4;j++)plume([s*.08,.293,.046],[s*(.071+.061*j),.522-.027*j,.099],.045,j%2?accent:0xd3fb90,1,.037*s)
   flower(-.139,.251,-.115,.049,0xffefbe,-1,7)
 }else if(slot===9){
   for(let s of [-1,1]){
    loop(s*.083,.299,-.183,.062,.05,.012,bronze)
    loop(s*.083,.299,-.184,.053,.039,.007,gold)
    oval(s*.083,.299,-.181,.052,.046,.01,0x346792)
    oval(s*.072,.32,-.195,.015,.006,.006,light,.63)
   }
   band(.292,.198,.2,dark,.035)
 }else if(slot===10){
   for(let s of [-1,1])for(let i=0;i<5;i++)plume([s*.143,.193,.033],[s*(.29-.009*i),.388-.052*i,.163],.042,i%2?gem:cloth,1,s*.024)
   for(let s of [-1,1])lock([[s*.11,.29,.12],[s*.231,.244,.181],[s*.282,.019,.146],[s*.311,-.132,.189],[s*.247,-.411,.27]],.066,.052,s*.15,hair,gem,true)
 }else if(slot===11){
   for(let i=0;i<8;i++){
    let a=i*tau/8
    plume([.128*sin(a),.249+.128*cos(a),.241],[.297*sin(a),.249+.297*cos(a),.243],.023,i%2?light:gold)
   }
   loop(0,.249,.24,.199,.199,.008,gold)
 }else if(slot===12){
   for(let s of [-1,1]){
    const bolt=[[s*.124,.211,.073],[s*.251,.339,.104],[s*.186,.334,.121],[s*.256,.493,.118]]
    cord(bolt,.015,accent,6,13);cord(bolt.map(([x,y,z])=>[x,y,z+.012]),.009,gem)
   }
 }else if(slot===13){
   for(let s of [-1,1]){
    for(let i=0;i<3;i++)plume([s*.146,.18,.026],[s*(.237+.048*i),.437-.089*i,.137],.061,i%2?bronze:dark,1,.018)
    cabochon(s*.143,.24,-.113,.034,-1,gold)
   }
 }else if(slot===14){
   for(let s of [-1,1])for(let k=0;k<5;k++){
    plume([s*.151,.173,.038],[s*(.146+.048*k),.526-.056*k,.151],.04,k%2?accent:gold,1,s*.05)
    plume([s*.156,.181,.037],[s*(.14+.043*k),.479-.053*k,.115],.022,k%2?gold:accent,-1,s*.051)
   }
   star(0,.235,-.194,.037,-1)
 }else{
   for(let j=0;j<3;j++){
    loop(0,.426,.202,.299-j*.036,.074,.007,j===1?gem:gold,(j-1)*.43)
    star((j-1)*.24,.55-.07*cos(j),.202,.036,1,gem,4)
   }
 }

 const crown=emit(head,'head')
 const hasCape=[7,4,2,15,11].includes(id)
 if(!hasCape)for(let s of [-1,1]){
   let end=male?.417+s*bias:.267+.078*sin(id)+s*bias
   lock([[s*.096,1.039,.114],[s*.162,.892,.248],[s*.211,.723,.292],[s*.271,.491,.333],[s*(.271+.05*cos(slot*2)+.058*s),end,.356]],.106,.014,.1*s,dark,accent,false,true)
   lock([[s*.083,1.017,.141],[s*.142,.872,.295],[s*.189,.697,.343],[s*.248,.58,.386],[s*(.273+.05*cos(slot*2)+.058*s),end+.156,.407]],.054,.009,.2*s,accent,gem,false,true)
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
         let y=1.342-v*(.858+.129*k+.051*cos(slot*1.2)+bias*x+.032*cos((slot%4+2)*tau*u))
         let z=.112+.305*v+.076*k+.023*sin(u*22)*(.25+v)
         let base=shade(outer,.78+.18*Math.sin(u*22+1))
         let col=u<.05||u>.95||h<.057||abs(h-.122-.084*(1-k))<.021?gold:base
         return [x*(.164+(.203+.032*sin(slot*2))*v),y,z,col]
      })
      // Raised goldwork on the mantle, pinned to the same deformation as the cloth.
      function motif(x,v){
        const u=(1+x)/2,k=1-x*x
        return [x*(.164+(.203+.032*sin(slot*2))*v),1.342-v*(.858+.129*k+.051*cos(slot*1.2)+bias*x+.032*cos((slot%4+2)*tau*u)),.12+.305*v+.076*k+.023*sin(u*22)*(.25+v)]
      }
      for(let s of [-1,1]){
       for(let j=0;j<3;j++){
        let b=.32+j*.14
        cord([[0,b+.16],[.16,b+.10],[.31,b-.016],[.36,b-.088],[.12,b-.026],[0,b+.067]].map(([x,t])=>motif(s*(x*(.96+.26*sin(j*slot))+.115*sin(2*PI*t+slot)*x),t)),.0045,j===1?gem:gold,6,24)
       }
       cord([[0,.88],[.23,.763],[.56,.727],[.79,.556],[.85,.36]].map(([x,t])=>motif(x*s,t)),.0042,gold,6,28)
      }
      star(...motif(0,.32),.071,1,gold,4+slot%3)
      for(let j=0;j<2;j++)cord(Array.from({length:45},(_,q)=>{let a=q*tau/44,r=.385+.065*cos((3+slot%6)*a+.65*j);return motif(r*sin(a),.51+.36*r*cos(a))}),j?.0021:.0036,j?gem:light,5,48)
      cabochon(...motif(0,.32),.025,1)
    } else {
      for(let s of [-1,1]){
        lock([[s*.072,1.384,.143],[s*.189,1.255,.194],[s*.233,1.053,.236],[s*.224,.83,.256],[s*.187,.752,.332]],.09,.014,.12*s,outer,accent,false,true)
      }
    }
 }
 if(!hasCape){
   for(let s of [-1,1]){
    const angle=.47+.09*(slot%5)
    for(let i=0;i<3;i++){
     plume([s*.09,1.024,.169],[s*(.285+.063*i),.937-.119*i-angle*.09,.341+i*.043],.056, i===1?gem:accent,1,.008+s*.016)
    }
   }
   cabochon(0,.973,.198,.043,1)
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
     arm.rotation.z=s*(.355+.029*sin(natural+s)+.68*air+.18*drop+.13*impact+.19*speaking+.41*prep+arc*reach)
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

