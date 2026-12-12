import * as T from 'three'
// Geometry is flat shaded. The middle-length edge of a triangulated rectangular
// board follows the long side, while its longest edge is the face diagonal.
const grainShader=`
varying vec3 craft;
float chip(vec2 p){
 vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1079,.1337));
 h+=dot(h,h.yxz+31.32);
 return fract((h.x+h.y)*h.z);
}
float mottle(vec2 p){
 vec2 cell=floor(p), f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(chip(cell),chip(cell+vec2(1.,0.)),f.x),
 mix(chip(cell+vec2(0.,1.)),chip(cell+1.),f.x),f.y)-.5;
}
`
const colorShader=`
#include <color_fragment>
vec2 cm=craft.xy;
float category=craft.z;
float footprint=length(fwidth(cm));
float micro=1.-smoothstep(.008,.045,footprint);
float broad=1.-smoothstep(.06,.28,footprint);
float relief=0.;
if(category<.5){
 // Limewash, sand and hand-cut stone
 relief=broad*(.145*mottle(cm*2.8)+.11*mottle(cm*8.7))+.2*micro*mottle(cm*84.);
}else if(category<1.5){
 // Grain follows individual braces and rafters.
 vec2 board=vec2(cm.x,cm.y+.016*mottle(cm*vec2(3.,6.))+.003*sin(cm.x*13.));
 float grain=mottle(board*vec2(1.4,55.));
 relief=broad*(.2*mottle(board*vec2(.8,11.))+.28*grain);
 relief+=micro*(.2*mottle(board*vec2(7.,159.))-.11*pow(.5+.5*sin(board.y*276.+grain*6.),5.));
}else if(category<2.5){
 // Firing variation and surface streaks on terracotta.
 relief=.19*broad*mottle(cm*vec2(6.,3.))+.11*micro*mottle(cm*vec2(87.,45.));
}else if(category<3.5){
 relief=.08*micro*(cos(cm.x*410.)+cos(cm.y*410.))+.13*broad*mottle(cm*vec2(4.,1.3));
}else{
 // Sky tint and a glancing highlight on the panes.
 #ifndef FLAT_SHADED
 float rim=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
 diffuseColor.rgb+=vec3(.045,.12,.14)*rim*rim;
 #endif
}
diffuseColor.rgb*=1.+relief;
`
function shader(s){
 s.vertexShader='attribute vec3 artisan; varying vec3 craft;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncraft=artisan;')
 s.fragmentShader=grainShader+s.fragmentShader.replace('#include <color_fragment>',colorShader).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=category>3.5?.19:clamp(roughnessFactor+relief*.33,.48,.95);')
}
export function finish(scene,cpu){
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3(),bc=new T.Vector3(),face=new T.Vector3()
 const along=new T.Vector3(),across=new T.Vector3()
 scene.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,{position:p,color:t,normal:n}=g.attributes
  const uv=cpu?null:new Float32Array(p.count*3),idx=g.index.array
  const sails=o.name==='Blades',gate=o.name==='Gate',house=o.name==='House'
  if(!cpu){
   for(let f=0;f<idx.length;f+=3){
    let i=idx[f],j=idx[f+1],k=idx[f+2]
    a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,j);c.fromBufferAttribute(p,k)
    ab.subVectors(b,a);bc.subVectors(c,b);ac.subVectors(c,a)
    let u=ab.lengthSq(),v=bc.lengthSq(),w=ac.lengthSq()
    along.copy((u-v)*(u-w)<=0?ab:(v-u)*(v-w)<=0?bc:ac).normalize()
    if(along.x+along.y+along.z<0)along.negate()
    face.fromBufferAttribute(n,i);across.crossVectors(along,face).normalize()
    uv[3*i]=along.dot(a);uv[3*j]=along.dot(b);uv[3*k]=along.dot(c)
    uv[3*i+1]=across.dot(a);uv[3*j+1]=across.dot(b);uv[3*k+1]=across.dot(c)
   }
  }
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=t.getX(i),green=t.getY(i),blue=t.getZ(i)
   let kind=0
   if((sails&&r>.5)||(gate&&r<.04&&blue>.29))kind=3
   else if(r>.45&&green<.2)kind=2
   else if(r>green*2.25&&r<.44)kind=1
   else if(blue>.1&&blue<.21&&r<.033&&green<.11)kind=4
   if(uv)uv[3*i+2]=kind
   // Contact darkening, rain variation and shadow beneath projecting floors.
   let ao=sails?1:.62+.38*Math.min(1,Math.max(y,0)/1.13)
   if(house&&y>1)ao*=1-.32*Math.exp(-Math.min(Math.abs(y-2.9),Math.abs(y-5.65))*4.7)
   if(gate&&Math.abs(x)<2.6&&y>2.75)ao*=.84+.13*Math.min(1,Math.abs(z)/1.49)
   const streak=Math.sin(17.12*x+9.53*y+4.52*z)*Math.cos(6.2*x-5.7*y+11.4*z)
   ao*=1+(kind===1?.15:.083)*streak
   if(kind===4){
    const sky=house?(y>5.9?y-6.23:y>3?y-3.68:y-.94):y*.095
    r+=sky*.026;green+=sky*.112;blue+=sky*.19
   }
   if(kind===1){r*=1.12;green*=1.095}
   t.setXYZ(i,Math.min(1,Math.max(0,r*ao)),Math.min(1,Math.max(0,green*ao)),Math.min(1,Math.max(0,blue*ao)))
  }
  t.needsUpdate=true
  if(!cpu){
   g.setAttribute('artisan',new T.BufferAttribute(uv,3))
   o.material.onBeforeCompile=shader
   o.material.customProgramCacheKey=()=> 'coast-craft-v1'
   o.material.needsUpdate=true
  }
 })
}
