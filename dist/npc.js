import * as T from 'three'
const {sin,cos,PI}=Math,tau=PI*2,brass=0xf0b959,cream=0xffefd0,ink=0x201827,leather=0x693828
// hair, iris, blouse, jacket, trim, skin
const wardrobe=[
 [0xf77a9c,0x247f98,0xffefd8,0x185176,0xe64d45,0xffddc8],
 [0x43262a,0xb6622a,0xffedcd,0x6d2b2e,0x33706e,0xe3a080],
 [0xeaae58,0x4b8665,0xfff0ce,0x493759,0x9d4751,0xffd3b4],
 [0x129a98,0xa5551e,0xfff8dd,0x137590,0xcc5030,0xffc3a3],
 [0x232940,0x2d81ae,0xfff5de,0x203870,0xcf4e3e,0xd1956e],
 [0xcbc4b9,0x5d5b4b,0xf2d58e,0x4f7155,0x944425,0xf1b18b]
]
const cube=new T.BoxGeometry(),jewel=new T.OctahedronGeometry(),spheres=new Map(),mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73})
const shade=(c,s)=>new T.Color(c).multiplyScalar(s)
export function makeNPC(i=0){
 const [hair,iris,shirt,coat,trim,skin]=wardrobe[i]
 const lady=i===0||i===2||i===3,apron=i===1||i===3||i===5,w=lady?.183:i===1?.228:.202
 let points=[],normals=[],colors=[],indices=[]
 const root=new T.Group()
 function node(parent,x,y,z){
  let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function add(g,c,x=0,y=0,z=0,l=1,h=1,d=1,rz=0,ry=0,rx=0){
  let q=g.clone().scale(l,h,d).rotateZ(rz).rotateY(ry).rotateX(rx).translate(x,y,z)
  const start=points.length/3,b=new T.Color(c)
  points.push(...q.attributes.position.array);normals.push(...q.attributes.normal.array)
  for(let j=0;j<q.attributes.position.count;j++){colors.push(b.r,b.g,b.b);if(!q.index)indices.push(start+j)}
  if(q.index)for(let ix of q.index.array)indices.push(start+ix)
  q.dispose()
 }
 function oval(c,x,y,z,l,h,d,rz=0,ry=0,n=8,m=5){
  const k=n*100+m
  if(!spheres.has(k))spheres.set(k,new T.SphereGeometry(1,n,m))
  add(spheres.get(k),c,x,y,z,l,h,d,rz,ry)
 }
 function cord(c,r,path,k=5){
  add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),k,r,4),c)
 }
 function lathe(c,profile,x=0,z=0,n=16,pleat=0){
  let p=[],idx=[]
  profile.forEach(([y,w,h=w,dz=0,dx=0],j)=>{
   for(let u=0;u<n;u++){
    const t=tau*u/n,fold=pleat*(u%2?1:-1),a=j*n+u,b=j*n+(u+1)%n
    p.push((w+fold)*sin(t)+dx+x,y,(h+fold)*cos(t)+z+dz)
    if(j)idx.push(a-n,b-n,b,b,a,a-n)
   }
  })
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();add(g,c)
 }
 function flush(target){
  let g=new T.BufferGeometry()
  for(let [n,arr] of [['position',points],['normal',normals],['color',colors]])g.setAttribute(n,new T.Float32BufferAttribute(arr,3))
  g.setIndex(indices);let m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true
  target.add(m);points=[];normals=[];colors=[];indices=[]
  return m
 }
 const torso=node(root,0,0,0),head=node(torso,0,1.438,0),arms=[]
 // Lower half, layered skirts and leather boots.
 for(let s of [-1,1]){
  const x=s*.099
  lathe(lady?cream:shade(coat,.39),[[.225,.057],[.414,.074],[.484,.069],[.7,.094],[.849,.1,.106],[.937,.092,.108]],x)
  lathe(leather,[[.058,.053],[.159,.05],[.319,.072],[.366,.075]],x)
  lathe(shade(leather,1.7),[[.299,.074],[.351,.081],[.366,.078]],x)
  lathe(brass,[[.339,.08],[.354,.081]],x)
  lathe(ink,[[.007,.078,.141,.042],[.032,.079,.139,.042]],x)
  lathe(leather,[[.031,.076,.136,.042],[.076,.074,.131,.041],[.102,.063,.107,.02],[.142,.049,.057]],x)
  add(cube,brass,x,.129,.076,.059,.027,.021)
 }
 const hem=i===2?.23:i===3?.481:.593,edge=i===2?.306:.29
 if(lady){
  lathe(coat,[[hem,edge,.248],[hem+.08,edge-.008,.239],[.842,.204,.158],[1,.162,.128]],0,0,36,.008)
  lathe(trim,[[hem-.021,edge+.004,.252],[hem+.045,edge+.005,.254]],0,0,36,.009)
  lathe(brass,[[hem+.05,edge+.005,.254],[hem+.061,edge+.005,.254]],0,0,36,.009)
 }else{
  lathe(shade(coat,.39),[[.786,.163,.115],[.89,.199,.134],[1.09,.166,.116]])
 }
 flush(root)
 // Torso and work clothes.
 const waist=lady?.139:w*.83,depth=lady?.117:.152
 lathe(i===4?shirt:coat,[[.91,waist+.029,depth+.017],[1.025,waist,depth],[1.137,waist+.005,depth+.002],[1.238,w-.013,.144,.014],[1.317,w,.126],[1.366,w-.006,.104],[1.407,.056,.055]],0,0,24)
 lathe(skin,[[1.355,.063],[1.514,.061]])
 lathe(shirt,[[1.356,.099,.086],[1.405,.084,.079],[1.422,.079,.077]])
 lathe(leather,[[.962,waist+.024,depth+.016],[1.009,waist+.016,depth+.009]])
 if(!apron)add(cube,brass,0,.985,depth+.017,.089,.052,.019)
 if(!apron)add(cube,leather,0,.985,depth+.031,.067,.033,.016)
 for(let s of [-1,1]){
  cord(shirt,.023,[[s*.132,1.375,.052],[s*.111,1.317,.112],[s*.072,1.268,.15],[0,1.211,.158]])
  cord(brass,.005,[[s*.144,1.374,.052],[s*.128,1.312,.117],[s*.084,1.263,.156],[0,1.199,.162]])
  oval(trim,s*.034,1.353,.132,.052,.022,.024,s*.34)
 }
 add(jewel,brass,0,1.355,.158,.027,.036,.016)
 if(apron){
  // Bib and skirt follow the underlying curvature.
  const cloth=i===1?cream:i===3?0xf3be7e:0x824529
  for(let s of [-1,1])cord(cloth,.018,[[s*.125,1.37,.078],[s*.102,1.31,.13],[s*.094,1.21,.159]])
  let lo=i===3?.567:.641
  function panel(c,rows){
   let p=[],f=[]
   for(let j=0;j<rows.length;j++){
    const [y,w,z,slope]=rows[j]
    for(let k=0;k<=14;k++){
     let u=(k-7)/7,index=15*j+k
     p.push(u*w,y,z-slope*u*u)
     if(j*k)f.push(index-16,index-15,index,index,index-1,index-16)
    }
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(f);g.computeVertexNormals();add(g,c)
  }
  panel(cloth,[[.966,.141,.19,.052],[1.127,.114,.179,.029],[1.236,.114,.177,.025]])
  panel(cloth,[[lo,.195,.245,.051],[.849,.18,.212,.062],[.989,.158,.192,.05]])
  panel(trim,[[lo+.027,.194,.247,.051],[lo+.051,.193,.244,.05]])
  panel(trim,[[.958,.172,.195,.049],[.996,.166,.194,.05]])
  for(let s of [-1,1])oval(brass,.098*s,1.214,.161,.009,.009,.007)
  add(cube,shade(cloth,.77),.028,.847,.222,.176,.113,.013)
  add(cube,trim,.028,.9,.231,.175,.012,.011)
  if(i===3)for(let k=0;k<10;k++)oval([trim,coat,cream][k%3],.09*sin(k*3.42),1.05+.119*cos(k*1.42),.19-.021*sin(k*3.42)**2,.008+.007*sin(k),.015,.004,k*.65,0,6,4)
  if(i===5)for(let k=0;k<3;k++)oval([0x95cc48,0x75af31,0x6b8d17][k],.046*k,.953,.221,.018,.081,.014,.58-.55*k)
 }
 if(i===4){
  for(let j=0;j<4;j++){let y=1.041+j*.044;lathe(coat,[[y,.185,.161],[y+.019,.185,.161]])}
  lathe(coat,[[1.305,.213,.154],[1.385,.166,.109],[1.404,.093,.084]])
  add(cube,trim,0,1.275,.18,.065,.17,.02,.183)
 }
 if(i===2||i===0){
  for(let j=0;j<4;j++)oval(brass,0,1.16-j*.044,.15,.012,.012,.012)
  if(i===0){
   cord(leather,.022,[[-.149,1.365,.084],[-.068,1.294,.17],[.061,1.142,.158],[.166,.967,.152],[.197,.86,.17]])
   add(cube,leather,.155,.824,.202,.241,.188,.082,-.136,.21)
   add(cube,0xb46430,.155,.86,.245,.252,.103,.031,-.136,.21)
   add(cube,brass,.162,.818,.269,.046,.055,.019,-.136,.21)
  }else{
   for(let n=0;n<2;n++)cord(brass,.004,[[-.125,1.302,.139],[0,1.174-n*.053,.174],[.125,1.302,.139]],11)
   add(jewel,0x39bfb4,0,1.119,.177,.023,.041,.012)
   add(cube,leather,.132,.868,.164,.16,.223,.067,-.21,.34)
   add(cube,brass,.142,.869,.202,.12,.177,.012,-.21,.34)
   add(cube,trim,.146,.87,.21,.107,.16,.012,-.21,.34)
  }
 }
 flush(torso)
 for(let s of [-1,1]){
  const upper=node(torso,s*w,1.326,0),fore=node(upper,0,-.284,0)
  oval(shirt,0,-.046,0,.079,.115,.082,0,0,12,7)
  lathe(shirt,[[-.295,.05],[-.17,.068],[-.078,.072]])
  lathe(coat,[[-.191,.071],[-.136,.077]])
  lathe(brass,[[-.182,.073],[-.169,.074]])
  flush(upper)
  lathe(skin,[[-.223,.039],[-.121,.053],[-.04,.055],[.016,.05]])
  lathe(shirt,[[-.096,.059],[-.042,.071],[.026,.056]])
  lathe(trim,[[-.096,.061],[-.072,.068]])
  oval(skin,0,-.246,.005,.04,.062,.046)
  for(let k=0;k<4;k++)oval(skin,-s*.008,-.287,.031-k*.021,.013,.035+.012*sin(k),.012,-s*.22,0,6,4)
  oval(skin,-s*.023,-.247,.041,.021,.034,.019)
  flush(fore);arms.push({s,upper,fore})
 }
 // Face, drawn lashes and highlights. Real geometry keeps the eyes legible in profile.
 lathe(skin,[[.012,.008,.017,.085],[.029,.067,.066,.064],[.072,.112,.111,.04],[.125,.143,.146,.015],[.165,.151,.162,.004],[.212,.155,.162],[.283,.145,.151],[.337,.121,.117],[.38,.061,.062],[.395,.001]],0,0,32)
 for(let s of [-1,1]){
  const x=s*.064
  oval(skin,s*.146,.13,.008,.026,.044,.021)
  if(lady)oval(brass,s*.158,.083,.025,.011,.023,.012)
  oval(0xfff9ed,x,.157,.154,.048,.027,.012,s*.09,s*.38,14,7)
  oval(ink,x,.156,.16,.023,.028,.011,s*.06,s*.38,12,7)
  oval(iris,x,.153,.164,.019,.023,.01,s*.06,s*.38,12,7)
  oval(shade(iris,1.75),x,.145,.17,.015,.012,.006,0,s*.38)
  oval(ink,x,.16,.174,.011,.017,.006)
  oval(0xffffff,x-.007,.17,.18,.007,.007,.004)
  oval(0xfffaf2,x+.009,.148,.18,.003,.003,.002)
  cord(ink,lady?.0057:.0048,[[s*.022,.168,.167],[s*.046,.182,.17],[s*.076,.184,.162],[s*.101,.176,.143],[s*.119,.18,.128]],9)
  cord(shade(hair,.36),i===5?.009:lady?.004:.006,[[s*.032,.206,.162],[s*.077,lady?.221:.229,.148],[s*.115,.208,.115]])
  if(i===1||i===5)oval(hair,s*.029,.088,.157,.042,.014,.011,-s*.34)
  if(i===2||i===5){
   add(new T.TorusGeometry(.055,.0037,5,22),i===2?0x6c3723:brass,x,.155,.19,1,.855,1,0,.19*s)
   cord(leather,.0034,[[s*.118,.158,.18],[s*.139,.176,.112],[s*.156,.157,.013]])
  }
 }
 if(i===2||i===5)cord(leather,.003,[[-.012,.153,.2],[0,.16,.21],[.012,.153,.20]])
 oval(shade(skin,.91),0,.114,.16,.009,.012,.008)
 cord(0x9a4b49,.0023,[[-.026,.076,.151],[0,.072,.154],[.026,.076,.151]])
 if(i===5){
  oval(hair,0,.034,.085,.096,.061,.068,0,0,13,6)
  for(let j=-2;j<=2;j++)oval(hair,j*.021,.008,.103,.026,.063,.026,.15*j)
 }
 // Shaped fringe, temple locks and tied-up hair.
 oval(hair,0,.266,-.016,.174,.153,.187,0,0,24,12)
 oval(hair,0,.2,-.072,.169,.184,.149,0,0,18,10)
 for(let n=-3;n<=3;n++){
  const x=n*.039,b=n*.014,z=.186-.0054*n*n,shift=(i===2?.029:-.025)
  const y=.201+.017*cos(n*4+i)+(i===5||i===2?.046:0)
  lathe(shade(hair,.94+.11*cos(n*2)),[[y,.002,.002,z-.014,x+shift],[y+.061,.033,.025,z,x],[.319,.044,.024,z-.035,x-shift*.46],[.377,.038,.021,z-.093,.69*x],[.409,.008,.014,z-.165,.39*x]],0,0,9)
 }
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   let a=1.07+j*.34,X=s*sin(a),Z=cos(a),end=(lady?.028:.093)+.022*cos(j*2.2)
   if(i===0||i===3)end-=j*.04
   lathe(shade(hair,.86+.08*j),[[end,.001,.001,.178*Z,.166*X],[end+.073,.036,.038,.168*Z,.164*X],[.224,.046,.044,.158*Z,.158*X],[.313,.043,.037,.148*Z,.138*X],[.391,.027,.031,.073*Z,.084*X]],0,0,9)
  }
  if(i===3){
   oval(hair,s*.163,.295,-.101,.082,.092,.094,0,0,12,8)
   for(let j=0;j<5;j++)oval(cream,s*.167+.029*sin(j*tau/5),.293+.028*cos(j*tau/5),-.009,.015,.018,.013)
   oval(brass,s*.167,.293,.004,.018,.018,.014)
  }
  if(i===0){
   oval(trim,s*.146,.167,-.133,.039,.047,.05)
   lathe(hair,[[-.185,.002,.001,-.229,s*.203],[-.068,.052,.031,-.187,s*.222],[.045,.063,.056,-.159,s*.197],[.159,.041,.046,-.155,s*.151]],0,0,12)
  }
 }
 if(i===2){
  oval(hair,0,.31,-.195,.127,.108,.106,0,0,15,9)
  add(cube,brass,0,.323,-.193,.391,.014,.014,.27)
  oval(trim,.199,.379,-.199,.024,.026,.019)
 }
 if(i===0||i===4){
  const c=i===0?coat:shirt
  lathe(c,[[.292,.189,.223],[.323,.197,.218],[.359,.21,.225],[.415,.197,.201],[.448,.157,.148],[.463,.004,.004]],0,0,24)
  lathe(i===0?trim:coat,[[.29,.197,.227],[.337,.206,.229]],0,0,24)
  lathe(brass,[[.298,.198,.229],[.305,.202,.23]],0,0,24)
  if(i===0)oval(coat,0,.291,.18,.164,.018,.117,0,0,18,6)
  add(jewel,brass,0,.347,.234,.041,.048,.017)
  add(jewel,cream,0,.347,.248,.022,.029,.01)
 }
 if(i===5){
  lathe(0xd59542,[[.281,.322,.318],[.298,.329,.322],[.332,.199,.2],[.428,.179,.179],[.457,.11,.12],[.46,.001,.001]],0,0,26)
  lathe(coat,[[.335,.203,.208],[.371,.199,.201]],0,0,26)
  for(let j=0;j<3;j++)oval([0x6da443,0x9dd65a,0x4a8538][j],.146+.023*j,.38,.146,.021,.064,.012,j*.5-.75)
 }
 flush(head)
 oval(0x883c3b,0,0,0,.021,.012,.004)
 const lips=flush(head);lips.position.set(0,.072,.154)
 let speaking=0,last=0
 root.userData.talk=(t,active=false)=>{
  speaking+=((active?1:0)-speaking)*Math.min(1,Math.max(.01,t-last)*6);last=t
  const b=t*2.3+i*.96
  torso.position.y=.006*sin(b)
  torso.rotation.y=.031*sin(.67*b)
  head.rotation.set(.029*sin(b)+speaking*.064*sin(t*6),.112*sin(b*.46)*(1-speaking),speaking*.055*sin(t*3))
  lips.scale.y=.08+speaking*(.54+.45*sin(t*17))
  for(let {s,upper,fore} of arms){
   let gesture=s===-1?speaking:.18*speaking
   upper.rotation.z=s*((lady?.248:.18)+.029*sin(b)+gesture*.24)
   upper.rotation.x=.048*sin(b+s)-gesture*(.47+.12*sin(4*t))
   fore.rotation.x=-.229+.053*sin(b)-gesture*(1.08+.23*sin(5*t))
   fore.rotation.z=-s*gesture*.33
  }
 }
 root.userData.talk(0);return root
}
