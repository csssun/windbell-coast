import * as T from 'three'

// Pier of the Turning Tide. Local +Z is the front of the shrine.
export function pavilion(scene,cpu=false){
 const {sin,cos,abs,PI,min,max}=Math
 const root=new T.Group()
 root.position.set(48,2,31);root.rotation.y=-PI/2
 root.name='Pavilion | Turning Tide';scene.add(root)
 const V=(...p)=>new T.Vector3(...p),up=V(0,1,0)
 const red=0xa73829,rust=0x78281e,beam=0x572c25,shade=0x352430,ink=0x1e2637,cedar=0xab5737,
  jade=0x268585,blue=0x26647a,deep=0x194458,pearl=0xe5efc9,stone=0x998f80,brass=0xc28841,gilt=0xf5ce74,
  glint=0xffdf94,rose=0xed6237,plaster=0xe7c490
 let seed=818
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 let P=[],N=[],C=[],I=[]
 const bank=new Map(),cast=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,side:T.DoubleSide})
 const tint=(c,r)=>new T.Color(c).multiplyScalar(r)
 function flush(name){
   const g=new T.BufferGeometry()
   for(const [key,v] of [['position',P],['normal',N],['color',C]])g.setAttribute(key,new T.Float32BufferAttribute(v,3))
   g.setIndex(I)
   const o=new T.Mesh(g,cast);o.name='Pavilion | '+name
   o.userData.fixed=true;o.userData.cpuDistance=95;o.receiveShadow=true;o.castShadow=true
   root.add(o)
   P=[];N=[];C=[];I=[]
 }
 let turn=0,ox=0,oz=0
 function point(x,y,z){
   return [x*cos(turn)+z*sin(turn)+ox,y,z*cos(turn)-x*sin(turn)+oz]
 }
 function solid(kind,x,y,z,w,h,d,c,q){
   if(!bank.has(kind))bank.set(kind,kind===0?new T.BoxGeometry():kind===-1?new T.SphereGeometry(1,cpu?6:12,cpu?4:8):new T.CylinderGeometry(1,1,1,kind))
   const g=bank.get(kind),p=g.attributes.position,n=g.attributes.normal,base=P.length/3
   const v=V(),normal=V(),a=new T.Quaternion().setFromAxisAngle(up,turn)
   if(q)a.multiply(q)
   const origin=V(...point(x,y,z))
   const dye=tint(c,.91+.15*rand())
   for(let j=0;j<p.count;j++){
     v.fromBufferAttribute(p,j);v.set(w*v.x,h*v.y,d*v.z);v.applyQuaternion(a).add(origin)
     normal.fromBufferAttribute(n,j);normal.set(normal.x/w,normal.y/h,normal.z/d).normalize().applyQuaternion(a)
     const value=(.905+.115*p.getY(j))*(1+.09*normal.y)
     P.push(v.x,v.y,v.z);N.push(normal.x,normal.y,normal.z);C.push(dye.r*value,dye.g*value,dye.b*value)
   }
   for(const id of g.index.array)I.push(base+id)
 }
 const box=(...a)=>solid(0,...a)
 const rod=(x,y,z,r,h,c,n=cpu?6:10)=>solid(n,x,y,z,r,h,r,c)
 function link(a,b,r,c,n=0){
   const mid=V(...a).lerp(V(...b),.5),dir=V(...b).sub(V(...a)),length=dir.length()
   if(length<1e-6)return
   solid(n,...mid.toArray(),r,length+.009,r,c,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
 }
 function lamp(x,y,z,L=1){
   rod(x,y-.18*L,z,.017*L,.41*L,beam,5)
   solid(-1,x,y-.597*L,z,.208*L,.295*L,.208*L,rose)
   for(const dy of [.352,.84])rod(x,y-dy*L,z,.137*L,.068*L,gilt)
   rod(x,y-.99*L,z,.034*L,.255*L,red)
   if(!cpu){
    for(let j=0;j<8;j++){
     const u=j*PI/4
     const xy=(dy,r)=>[x+sin(u)*r*L,y-dy*L,z+cos(u)*r*L]
     link(xy(.355,.124),xy(.597,.212),.015,glint)
     link(xy(.597,.212),xy(.84,.124),.015,glint)
    }
    rod(x,y-.594*L,z,.211*L,.026*L,gilt,14)
   }
 }
 // Four roofs share a profile. Valleys flatten near the drip edge,
 // and each corner rises along the hip rather than just at the tip.
 function roof(x,z,y,R,r,h,curve,tone=blue){
   ox=x;oz=z
   const line=(u,t,d=0)=>{
    const a=R+(r-R)*t
    return [u*a,y+h*(.24*t+.76*t*t)+curve*(1-t)**2*abs(u)**4+d,a]
   }
   for(let k=0;k<4;k++){
    turn=k*PI/2
    const cols=2*Math.ceil(R/(cpu?.47:.191)),rows=cpu?4:10
    function sheet(drop,reverse){
     const base=P.length/3
     for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
       const t=j/rows,u=2*i/cols-1
       const q=line(u,t,drop),a=V(...line(u+.001,t,drop)).sub(V(...q)),b=V(...line(u,t+.001,drop)).sub(V(...q))
       const n=a.cross(b).normalize().applyAxisAngle(up,turn).multiplyScalar(reverse?-1:1)
       const dye=tint(reverse?beam:tone,(.91+.15*sin(i*13.5)+.05*rand())*(1-.28*t+.21*cos(t*8)))
       P.push(...point(...q));C.push(dye.r,dye.g,dye.b);N.push(n.x,n.y,n.z)
       if(i&&j){
         const a=base+(cols+1)*j+i,b=a-cols-1
         if(!reverse)I.push(b-1,b,a,b-1,a,a-1)
         else I.push(b-1,a,b,b-1,a-1,a)
       }
     }
    }
    sheet(0,false);sheet(-.132,true)
    for(let i=0;i<cols;i++){
     const u=i*2/cols-1,v=(i+1)*2/cols-1
     link(line(u,0,-.093),line(v,0,-.093),.165,deep)
     link(line(u,0,-.16),line(v,0,-.16),.042,brass)
     if(!cpu){
       const end=line(u,0,-.053)
       link([end[0],end[1],end[2]-.03],[end[0],end[1],end[2]+.106],.061,tone,7)
       link([end[0],end[1],end[2]+.101],[end[0],end[1],end[2]+.119],.029,gilt,6)
       for(let j=0;j<rows;j++){
        const a=j/rows,b=(j+1)/rows
        link(line(u,a,.017),line(u,b,.017),.036,j<3?jade:tint(tone,1.69),5)
        if(j%2)link(line(u,a,.006),line(v,a,.006),.017,deep)
       }
     }
    }
    for(let j=0;j<rows;j++){
      const a=j/rows,b=(j+1)/rows
      link(line(1,a,.07),line(1,b,.07),.111,deep,6)
      if(!cpu)link(line(1,a,.152),line(1,b,.152),.026,gilt,6)
    }
    const edge=line(1,0,.075),m=[R+.19,edge[1]+.11,R+.19],end=[R+.27,edge[1]+.39,R+.27]
    link(edge,m,.105,deep,6);link(m,end,.064,brass,6)
    solid(-1,...end,.056,.076,.056,gilt)
    lamp(R-.21,edge[1]-.31,R-.21,R>3?.81:.54)
   }
   turn=ox=oz=0
   box(x,y+h-.065,z,2*r,.15,2*r,beam)
 }
 function rail(start,stop,z,y,n,deck=false){
   const step=(stop-start)/n,m=(start+stop)*.5,w=stop-start
   box(m,y+.886,z,w,.104,.135,deck?red:cedar)
   box(m,y+.225,z,w,.094,.093,deck?red:beam)
   if(!cpu)box(m,y+.938,z,w,.021,.138,brass)
   for(let i=0;i<=n;i++){
    const x=start+step*i
    box(x,y+.497,z,.119,1.018,.119,deck?rust:beam)
    box(x,y+.119,z,.205,.238,.205,deck?brass:stone)
    box(x,y+1.046,z,.167,.084,.167,deck?gilt:plaster)
    if(i===n||cpu)continue
    const mid=x+.5*step
    for(const f of [-1,1]){
     box(mid+f*step*.326,y+.55,z,.047,.593,.05,deck?red:cedar)
     link([mid,y+.261,z],[mid+f*.25,y+.55,z],.049,brass)
     link([mid,y+.838,z],[mid+f*.25,y+.55,z],.049,brass)
    }
   }
 }
 function floor(y,w,height,n,level){
   const step=2*w/n
   box(0,y+height*.49,0,w*2-.17,height*.98,w*2-.17,beam)
   for(let side=0;side<4;side++){
    turn=side*PI/2
    const top=y+height
    box(0,y+.21,w,2*w,.42,.18,stone)
    if(!cpu&&level===0)for(let j=0;j<2*n;j++)box(-w+(j+.5)*step*.5,y+.206,w+.067,step*.5-.024,.352,.147,tint(stone,.82+.28*rand()))
    box(0,y+.464,w,2*w,.093,.27,brass)
    box(0,top-.15,w,2*w+.32,.3,.355,red)
    box(0,top-.316,w,2*w+.28,.05,.36,brass)
    for(let j=0;j<=n;j++){
      const x=-w+j*step
      if(j<n){
       rod(x,y+height*.5,w,.137,height,red)
       for(const [dy,r,h,c] of [[.36,.21,.23,stone],[.545,.168,.122,brass],[height-.68,.166,.082,brass]])rod(x,y+dy,w,r,h,c)
      }
      // Stepped brackets alternate the corbel axis.
      for(let t=0;t<(cpu?2:4);t++){
        box(x,top-.55+.125*t,w+.07+.091*t,t%2?.58+.09*t:.21,.125,.29+.16*t,t%2?cedar:deep)
      }
      if(j===n)continue
      const mid=x+step*.5,door=level===0&&j===Math.floor(n/2)&&side===0
      const lo=door?y+.375:y+height*.34,hi=top-.708
      box(mid,(lo+hi)*.5,w,step-.212,hi-lo,.113,door?rust:(j+side+level)%3===1?0x6c9ca3:0xffce80)
      box(mid,(lo+y+.51)*.5,w-.016,step-.233,max(.02,lo-y-.51),.115,red)
      for(const dy of [lo,hi])box(mid,dy,w+.051,step-.11,.098,.169,cedar)
      for(let k=-1;k<2;k++)box(mid+k*step*.24,(lo+hi)*.5,w+.08,.048,hi-lo,.071,beam)
      for(const f of [.19,.73])box(mid,lo+f*(hi-lo),w+.08,step-.19,.057,.07,beam)
      if(!cpu){
        const center=(lo+hi)*.5
        box(mid,y+.843,w+.063,step-.454,.38,.04,beam)
        for(const f of [-1,1]){
          const p=mid+step*.24*f
          for(let g of [-1,1]){
           link([p,center+.35,w+.111],[p+g*.241,center,w+.111],.035,brass)
           link([p,center-.35,w+.111],[p+g*.241,center,w+.111],.035,brass)
          }
          if(door)solid(-1,mid+.122*f,center-.31,w+.149,.061,.061,.06,gilt)
        }
        for(let k=-3;k<=3;k++)box(mid+k*step*.11,hi-.127*(hi-lo),w+.09,.03,.241*(hi-lo),.04,beam)
      }
    }
    if(level===0&&side===0){
     box(0,y+.113,w+.54,4.17,.226,1.2,stone)
     box(0,y+.26,w+.364,3.89,.182,.804,plaster)
     for(let f of [-1,1])lamp(f*1.23,top-.333,w+.454,1.16)
     box(0,top-.432,w+.445,1.93,.54,.125,gilt)
     box(0,top-.43,w+.514,1.845,.453,.047,ink)
     for(let i=-2;i<=2;i++){
       const X=i*.32,Y=top-.43
       for(let s of [-1,1])for(let v of [-1,1])link([X,Y+.15*s,w+.548],[X+.128*v,Y,w+.548],.019,gilt)
     }
    }
   }
   turn=0
 }
 floor(0,4.662,4.05,5,0)
 roof(0,0,4.147,5.93,3.32,1.01,.56)
 flush('Hall of the Current')
 floor(5.15,3.361,3.001,4,1)
 box(0,5.164,0,8.61,.236,8.61,cedar)
 for(let i=0;i<4;i++){turn=i*PI/2;rail(-4.22,4.22,4.22,5.278,6,true)}
 roof(0,0,8.15,4.89,1.811,1.468,.723)
 floor(9.616,1.839,2.337,3,2)
 roof(0,0,12.002,3.168,.19,2.133,.799,jade)
 for(let j=0;j<4;j++)rod(0,14.16+j*.164,0,.314-j*.066,.163,j%2?deep:brass)
 solid(-1,0,14.96,0,.174,.292,.174,gilt)
 rod(0,15.28,0,.024,.64,brass)
 flush('Observatory')
 for(let i=0;i<4;i++){
  turn=i*PI/2
  if(!i){rail(-9.79,-3,9.79,0,4);rail(3,9.79,9.79,0,4)}
  else rail(-9.79,9.79,9.79,0,12)
 }
 turn=0
 for(const x of [-8.6,-6.6]){
  box(x,2.822,0,.17,.24,15.45,beam)
  for(let i=-2;i<=2;i++){
    const z=3.75*i
    rod(x,1.41,z,.114,2.82,red)
    rod(x,.137,z,.194,.274,stone)
    rod(x,2.516,z,.148,.105,brass)
    box(x,2.672,z,.36,.18,.446,cedar)
    if(x===-6.6){
     box(-7.6,2.871,z,2.337,.168,.255,red)
     lamp(-7.6,2.85,z,.59)
    }
  }
 }
 for(const z of [-7.5,-3.75,0,3.75,7.5])roof(-7.6,z,3.04,1.851,.095,z===0?1.818:1.15,.36,z===0?jade:blue)
 flush('Moon gallery and balustrades')
 for(const g of bank.values())g.dispose()
 return root
}
