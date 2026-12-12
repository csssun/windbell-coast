import * as T from 'three'

// Cloud-shaped ginkgo, flowering cherries and tidal fern beds.
export function grove(scene,cpu,ground){
 const {PI,sin,cos,sqrt,min,max,abs}=Math,TA=2*PI,V=(...a)=>new T.Vector3(...a)
 const vec=(a,r,y=0)=>V(cos(a)*r,y,sin(a)*r),C=c=>new T.Color(c)
 const clamp=x=>max(0,min(1,x)),up=V(0,1,0),clock={value:0}
 let seed=62357
 const r=(a=0,b=1)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647
 const palettes=[
  [0x903e27,0xe48122,0xffc735,0xffef94],
  [0x8f375f,0xe2748c,0xffbdd0,0xffeee6],
  [0x0b5750,0x259960,0x88cc58,0xe7f680]
 ].map(row=>row.map(C))
 function ramp(type,l){
  const t=clamp(l)*2.999,i=Math.floor(t),p=palettes[type]
  return p[i].clone().lerp(p[i+1],t-i)
 }
 const bark=[0x2a1922,0x533029,0x7d5141,0xa37755].map(C)
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 material.onBeforeCompile=s=>{
   s.uniforms.groveTime=clock
   s.vertexShader='uniform float groveTime;attribute float bend;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    float p=dot(position,vec3(.36,.17,.41))-groveTime*1.95;
    float w=sin(p)+.34*sin(p*2.37+position.y)+.14*sin(7.*p);
    transformed+=bend*vec3(w,.32*cos(p*2.4),.28*sin(p*1.6));
    vColor.rgb*=1.+.33*bend*w;
   `)
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))
 }
 let positions=[],colors=[],normals=[],weights=[],faces=[]
 function vert(p,c,n,b=0){
   positions.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);normals.push(n.x,n.y,n.z)
   return weights.push(b)-1
 }
 function flush(name,dist){
   const g=new T.BufferGeometry()
   for(const [key,array] of [['position',positions],['color',colors],['normal',normals],['bend',weights]])g.setAttribute(key,new T.Float32BufferAttribute(array,key==='bend'?1:3))
   g.setIndex(faces);g.computeBoundingSphere()
   const obj=new T.Mesh(g,material)
   obj.name='Grove | '+name;obj.userData.fixed=true;obj.userData.cpuDistance=dist
   obj.userData.cpuShadow=dist>45;obj.receiveShadow=true;obj.castShadow=dist>45
   scene.add(obj)
   positions=[];colors=[];normals=[];weights=[];faces=[]
 }
 // Parallel-transport sections give the bark ridges a continuous twist.
 function limb(path,radii,n=9,detail=2){
   const sides=cpu?max(4,Math.floor(n*.52)):n
   const count=(path.length-1)*(cpu?1:detail)
   const curve=new T.CatmullRomCurve3(path,false,'catmullrom',.47)
   const pts=curve.getPoints(count),axis=V(1,0,.25),phase=r(0,TA)
   const strips=Array.from({length:sides},()=>r(.76,1.15))
   for(let i=0;i<=count;i++){
     const t=i/count,h=t*(path.length-1),j=min(path.length-2,Math.floor(h))
     const radius=radii[j]+(h-j)*(radii[j+1]-radii[j])
     const dir=pts[min(count,i+1)].clone().sub(pts[max(0,i-1)]).normalize()
     const b=dir.clone().cross(axis).normalize();axis.crossVectors(b,dir).normalize()
     const start=weights.length
     for(let k=0;k<sides;k++){
       const a=TA*k/sides+phase+t*.74
       const normal=axis.clone().multiplyScalar(cos(a)).addScaledVector(b,sin(a))
       const f=.54+.21*cos(a*7+1.6*t)+.17*sin(a*17-5*t)+.07*cos(a*33)
       const tone=bark[0].clone().lerp(bark[2],clamp(f*.72+.18*normal.y+.05)).multiplyScalar(strips[k]*(.82+.18*t))
       const v=vert(pts[i].clone().addScaledVector(normal,radius*(.83+f*.31)),tone,normal)
       if(i>0){
         const u=start+(k+1)%sides
         faces.push(v-sides,u-sides,v,v,u-sides,u)
       }
     }
   }
   return pts
 }
 // A lobed mass holds each tier, then petioles radiate across its surface.
 function cloud(p,w,h,type,l,small=false){
   const q=r(0,TA),aspect=r(.75,1.14),scale=type===0?1:.51
   const m=cpu?7:10,n=cpu?12:19,bend=.086*scale
   function surface(a,y){
     const rr=sqrt(max(0,1-y*y)),c=cos(a),s=sin(a)
     const f=1+rr*(.109*sin(5*a+q+y)+.076*cos(9*a+4*y)+.062*sin(7*y+q))
     const normal=V(rr*c,y*.9+.43,rr*s).normalize()
     const pos=V(w*c*f*rr,h*(y*f+.131*sin(a*4+q)*rr),w*s*f*rr*aspect).add(p)
     const value=l+.285*y+.05*sin(5*a+q+y)*rr-.055*c*rr
     return {normal,pos,value}
   }
   for(let j=0;j<=m;j++){
     const row=weights.length
     for(let i=0;i<n;i++){
       const a=i/n*TA+.17*j,y=-cos(j*PI/m),{normal,pos,value}=surface(a,y)
       const u=vert(pos,ramp(type,value+r(-.105,.068)),normal,bend)
       if(j>0){
         const v=row+(i+1)%n
         if(j>1)faces.push(u-n,u,v-n)
         if(j<m)faces.push(u,v,v-n)
       }
     }
   }
   const count=cpu?(type===0?(small?24:66):16):Math.floor((small?38:77)*min(1.55,w/scale*.55))
   for(let i=0;i<count;i++){
     const a=i*2.39996+q,y=r(-.94,1),{normal,pos,value}=surface(a,y)
     const center=pos.clone().addScaledVector(normal,-scale*.044)
     const shade=r(-.09,.11),num=cpu?3:4
     for(let j=0;j<num;j++){
       const az=a+(j/(num-1)-.5)*2.63+r(-.35,.35),sz=scale*r(.17,.438)
       const d=vec(az,sz,sz*(.39+y*.56+r(-.79,.58))),across=vec(az+PI*.5,sz*.42)
       const t=clamp(value+shade+r(-.09,.14)),tip=ramp(type,t+.15),base=ramp(type,t-.065)
       const mid=center.clone().addScaledVector(d,.68),end=center.clone().add(d)
       const u=vert(center,base,normal,bend)
       vert(mid.clone().sub(across),ramp(type,t),normal,bend*1.27)
       vert(end,tip,normal,bend*1.54)
       vert(mid.clone().add(across),tip,normal,bend*1.27)
       faces.push(u,u+2,u+1,u,u+3,u+2)
     }
   }
 }
 function tree(x,y,z,scale,type){
   const big=type===0
   const point=(a,b,c)=>V(x+a*scale,y+b*scale,z+c*scale)
   const origin=point(0,0,0)
   for(let i=0;i<(big?13:7);i++){
     const a=i*2.4,w=r(1.45,3.4)*scale
     const base=origin.clone()
     limb([base.clone().add(vec(a+.24,.47*scale,1.75*scale)),base.clone().add(vec(a,.97*scale,.39*scale)),base.clone().add(vec(a-.15,w*.68,.16*scale)),base.clone().add(vec(a,w,-.14*scale))],[.37,.38,.18,.038].map(k=>k*scale),11)
   }
   const trunk=limb([[0,-.5,0],[0,.29,.06],[.25,1.65,.16],[.56,3.4,.23],[.48,5.7,.93],[.05,7.4,1.39],[.4,9.2,1.97],[1.57,12.6,1.83],[1.68,15.5,.42],[1.1,18,-.82],[.5,20,-1]].map(v=>point(...v)),[1.88,1.54,1.11,.93,1.03,.99,.75,.64,.52,.36,.13].map(k=>k*scale),46,4)
   // The large lateral reaches climb above the pavilion before crossing its roof.
   const scaffolds=[
     [.44,[2,9,3],[3,10,6],[2,11,8],[-1,12.2,9.6]],
     [.56,[-2,12,3],[-4,13,4],[-6.4,13.4,5],[-8.8,15.4,5.8]],
     [.65,[4,13,1],[7,14,-.7],[8,14.5,-3],[9.2,16,-4]],
     [.69,[2.6,15.5,-2],[3.1,17.3,-4.9],[4,18,-5.5],[4.1,19.3,-8.6]],
     [.73,[-.6,16.1,1],[-2.4,17,2],[-6.4,17.7,1.5],[-8.2,19,-.2]],
     [.78,[2.2,16.6,2],[2.6,17,5],[3.4,18,6],[5.2,18.7,7.5]],
     [.83,[-1.3,18.4,-2.3],[-3.6,18.8,-3.4],[-5.5,19.5,-6],[-7.7,20,-7.3]],
     [.87,[3.4,18.4,-2],[4.6,20,-3],[5.7,20.8,-2],[6.5,21.5,-.5]],
     [.88,[.42,19.5,1],[-1.1,20,3],[-2.3,20.1,4],[-4.4,20.6,6]],
     [.92,[.3,20,-2],[-.4,20.9,-3],[-1,21.8,-4],[-1.3,22,-5]],
     [.97,[.37,20,-.8],[.5,21,.2],[1,21.8,1],[1.6,22.4,1.67]]
   ]
   const nodes=[]
   for(const [k,[fraction,...controls]] of scaffolds.entries()){
     if(!big&&k%3===1)continue
     const path=[trunk[Math.round(fraction*(trunk.length-1))],...controls.map(v=>point(...v))]
     const thick=scale*(.77-.039*k)
     const main=limb(path,[1,.85,.62,.39,.089].map(v=>v*thick),17,3)
     for(let i=0;i<4;i++){
       if(cpu&&i===0)continue
       const start=main[Math.round((.23+i*.19)*(main.length-1))],end=main[Math.round((.62+i*.123)*(main.length-1))]
       const a=Math.atan2(end.z-start.z,end.x-start.x)+(i%2?1:-1)*1.22
       const tip=end.clone().add(vec(a,scale*r(1.3,3.3),scale*r(.22,1.35)))
       const mid=start.clone().lerp(tip,.54).add(vec(a+.2,scale*.59,-.29*scale))
       limb([start,mid,tip],[.48*thick,.26*thick,.036*scale],10)
       const l=.36+.015*k+.033*i+r(-.055,.047)
       nodes.push([tip,scale*r(2.02,3.2),scale*r(1.04,1.93),type,l])
       if(!cpu||big)for(let j=0;j<(big&&!cpu?2:1);j++){
         const b=a+j*2.8-.72
         const shoot=tip.clone().add(vec(b,scale*r(1.44,2.78),scale*r(-.79,.94)))
         limb([mid,mid.clone().lerp(shoot,.66).add(vec(b,scale*.36)),shoot],[.18*thick,.085*thick,.014*scale],6)
         nodes.push([shoot,scale*r(1.08,1.77),scale*r(.71,1.39),type,l+r(-.09,.08),true])
       }
     }
   }
   for(const n of nodes)cloud(...n)
   // Keep the crowns over their banks without obstructing either bridge approach.
   if(!big)for(let i=2;i<positions.length;i+=3){
     const dz=positions[i]-z
     const extent=type===1?2.01:3.34
     if((type===1?dz:-dz)>0)positions[i]=z+extent*Math.tanh(dz/extent)
   }
   flush(['Sunlit ginkgo','Crabapple blossoms','Jade parasol'][type],big?180:65)
 }
 tree(54,2,38,1,0)
 tree(21.7,ground(21.7,25.7)-.12,25.7,.242,1)
 tree(21.9,ground(21.9,37.7)-.15,37.7,.295,2)
 // Ferns and starflowers, planted on the actual slope.
 function blade(p,d,w,a,color,flex=.04){
   const j=vert(p,color.clone().multiplyScalar(.51),up)
   const m=p.clone().addScaledVector(d,.55),b=vec(a+PI*.5,w)
   m.y+=w*.46
   vert(m.clone().sub(b),color,up,flex*.61)
   vert(p.clone().add(d),color.clone().multiplyScalar(1.23),up,flex)
   vert(m.clone().add(b),color,up,flex*.61)
   faces.push(j,j+2,j+1,j,j+3,j+2)
 }
 for(let i=0;i<(cpu?25:178);i++){
   const z=i%2?r(22,27.34):r(34.66,42),x=r(17.6,24),y=ground(x,z)
   if(y<.35)continue
   const p=V(x,y-.044,z),s=r(.29,.74)
   for(let j=0;j<7;j++){
     const a=j*2.4+i,dy=r(.37,.83),d=vec(a,s*r(.28,.75),s*dy)
     blade(p,d,s*.047,a,ramp(2,r(.2,.77)))
     if(i%3===0&&!cpu)for(let k=1;k<=6;k++)for(let side of [-1,1]){
       const angle=a+side*.86
       blade(p.clone().addScaledVector(d,k/7),vec(angle,s*(.31-k*.029),.034),s*.038,angle,ramp(2,.33+k*.059))
     }
   }
   if(i%3)for(let j=0;j<3;j++){
     const a=j*2.3+i,d=vec(a,.13,s*r(.65,1)),bud=p.clone().add(d)
     blade(p,d,.01,a,ramp(2,.52))
     for(let k=0;k<6;k++){
       const angle=k*TA/6+a
       blade(bud,vec(angle,.087,.035),.027,angle,ramp(i%4===1?0:1,.82+r(-.13,.12)))
     }
   }
 }
 flush('Ferns and starflowers',45)
 const leaf=new T.BufferGeometry()
 leaf.setAttribute('position',new T.Float32BufferAttribute([-.07,0,0,0,.02,-.16,.07,0,0,0,0,.12],3))
 leaf.setIndex([0,1,2,2,3,0]);leaf.computeVertexNormals()
 const count=cpu?31:195,dummy=new T.Object3D()
 const drift=new T.InstancedMesh(leaf,new T.MeshBasicMaterial({side:T.DoubleSide}),count)
 drift.name='Grove | Ginkgo rain';drift.frustumCulled=false
 scene.add(drift)
 const paths=Array.from({length:count},(_,i)=>{
   drift.setColorAt(i,ramp(0,r(.36,1)));return [r(0,TA),r(.048,.1),r(0,1),r(7,13.5),r(.29,.91)]
 })
 return t=>{
   clock.value=t
   paths.forEach(([a,v,phase,rad,size],i)=>{
    const u=(phase+t*v)%1
    dummy.position.set(54+rad*cos(a)-3*u+1.1*sin(a+3.6*t*v*TA),21-18.92*u,37+rad*sin(a)+.66*sin(i+t*2))
    dummy.rotation.set(t*2.7+i,t*.83+i,a+1.37*sin(i+t*2.2))
    dummy.scale.setScalar(size*min(1,u*10,(1-u)*17));dummy.updateMatrix()
    drift.setMatrixAt(i,dummy.matrix)
   })
   drift.instanceMatrix.needsUpdate=true
 }
}
