import * as T from 'three'

// A CPU fallback for environments without WebGL 2. Uses the actual scene
// graph, perspective projection, a reciprocal depth buffer and a baked sun map.
export function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),view=new T.Matrix4(),project=new T.Matrix4(),model=new T.Matrix4(),instance=new T.Matrix4(),normal=new T.Matrix3(),frustum=new T.Frustum(),sphere=new T.Sphere(),eye=new T.Vector3(),info={render:{triangles:0}}
 const lastView=new T.Matrix4(),player=new T.Vector3(),focus=new T.Vector3(),lightCache=new WeakMap()
 let activeScene=null,indoor=false
 const warmLights=[],fixedGlass=[]
 let roomLights=new WeakMap()
 let hasPlayer=false,staticColor,staticDepth,staticCount=0,wasStatic=false,pass=0
 const S=1024,shadow=new Float32Array(S*S),cast=new WeakSet(),geometryCache=new WeakMap()
 let w,h,image,dst,depth,cam,sky,clock,count,points=new Float32Array(0),zNear,fogDensity=.000065,transparent=[]
 let cssWidth=0,cssHeight=0,motion=false
 function setSize(width,height,moving=false){
  cssWidth=width;cssHeight=height;motion=moving
  const scale=Math.min(1,1100/width,760/height)*(moving?.64:1)
  w=canvas.width=Math.max(2,Math.round(width*scale))
  h=canvas.height=Math.max(2,Math.round(height*scale))
  canvas.style.width=width+'px';canvas.style.height=height+'px'
  image=ctx.createImageData(w,h);dst=new Uint32Array(image.data.buffer);depth=new Float32Array(w*h);staticDepth=new Float32Array(w*h);staticColor=new Uint32Array(w*h);wasStatic=false
 }
 shadow.fill(-10000)
 function store(g){
  let data=geometryCache.get(g)
  const attr=g.attributes.position,norm=g.attributes.normal,col=g.attributes.color
  const version=(attr.data??attr).version
  const rebuild=data&&(data.attr!==attr||data.pos!==attr.array||data.norm!==norm||data.col!==col||data.ind!==g.index?.array)
  if(data&&version!==data.version){
   data.version=version
   if(g.boundingSphere)g.computeBoundingSphere()
  }
  if(!data||rebuild||data.copied){
   const floats=a=>{
    if(!a)return null
    if(a.itemSize===3&&!a.normalized&&!a.isInterleavedBufferAttribute)return a.array
    const f=new Float32Array(a.count*3)
    for(let i=0;i<a.count;i++){f[3*i]=a.getX(i);f[3*i+1]=a.getY(i);f[3*i+2]=a.getZ(i)}
    return f
   }
   data={a:floats(attr),c:floats(col),n:floats(norm),ind:g.index?.array,bend:g.attributes.bend?.array,attr,norm,col,version,pos:attr.array}
   data.copied=[attr,col,norm].some(a=>a&&(a.itemSize!==3||a.normalized||a.isInterleavedBufferAttribute)&&(a.data??a).usage!==T.StaticDrawUsage)
   geometryCache.set(g,data)
   if(!g.boundingSphere||rebuild)g.computeBoundingSphere()
  }
  return data
 }
 let fineDetail=false,width,height,buffer,shading,side,alpha,additive,writeDepth
 // Only traveler meshes have a UV atlas here. A small shared cache avoids
 // retaining the full decoded RGBA image of every visited texture.
 let imageMap=null,uvMap=null
 const maps=new Map()
 function readTile(map){
   const img=map?.image
   if(!img)return null
   if(maps.has(img))return maps.get(img)
   const n=1024
   let pixels
   if(img.data&&img.data.length===4*n*n)pixels=img.data
   else if(typeof document!=='undefined'){
     const el=document.createElement('canvas');el.width=el.height=n
     const brush=el.getContext('2d');brush.drawImage(img,0,0,n,n)
     pixels=brush.getImageData(0,0,n,n).data
   } else return null
   if(maps.size>2)maps.delete(maps.keys().next().value)
   maps.set(img,pixels)
   return pixels
 }
 function raster(i,j,k){
  const W=width,H=height,buf=buffer,dbuf=dst,wd=writeDepth,lit=shading,blend=alpha<1||additive
  const p=points,x=p[i],y=p[i+1],u=p[j],v=p[j+1],a=p[k],b=p[k+1]
  if((x<0&&u<0&&a<0)||(x>=width&&u>=width&&a>=width)||(y<0&&v<0&&b<0)||(y>=height&&v>=height&&b>=height))return
  const det=(u-x)*(b-y)-(a-x)*(v-y)
  if((side===0&&det>=0)||(side===1&&det<0)||Math.abs(det)<(fineDetail?1e-8:.008))return
  const left=Math.max(0,Math.ceil(Math.min(x,u,a))),right=Math.min(width-1,Math.floor(Math.max(x,u,a))),top=Math.max(0,Math.ceil(Math.min(y,v,b))),bottom=Math.min(height-1,Math.floor(Math.max(y,v,b)))
  if(right<left||bottom<top)return
  if(!fineDetail&&Math.abs(det)<.15&&lit)return
  const A=(b-y)/det,B=(x-a)/det,C=(y-v)/det,D=(u-x)/det
  const z=p[i+2],dz=p[j+2]-z,ez=p[k+2]-z
  const red=p[i+3],green=p[i+4],blue=p[i+5],dr=p[j+3]-red,dg=p[j+4]-green,db=p[j+5]-blue,er=p[k+3]-red,eg=p[k+4]-green,eb=p[k+5]-blue
  count++
  const thin=(right-left)*(bottom-top)>220&&Math.abs(det)<(right-left)*(bottom-top)*.5
  for(let row=top;row<=bottom;row++){
   let l=A*(left-x)+B*(row-y),m=C*(left-x)+D*(row-y),offset=row*W+left
   let first=left,last=right
   if(thin){
    let sl=0,sr=right-left
    if(A<0)sr=Math.min(sr,(-.00003-l)/A);else if(A>0)sl=Math.max(sl,(-.00003-l)/A)
    if(C<0)sr=Math.min(sr,(-.00003-m)/C);else if(C>0)sl=Math.max(sl,(-.00003-m)/C)
    if(A+C>0)sr=Math.min(sr,(1.00003-m-l)/(A+C));else if(A+C<0)sl=Math.max(sl,(1.00003-m-l)/(A+C))
    sl=Math.ceil(sl);l+=A*sl;m+=C*sl;offset+=sl;first+=sl;last=left+sr
   }
   for(let col=first;col<=last;col++,l+=A,m+=C,offset++){
    if(l<-.00003||m<-.00003||l+m>1.00003)continue
    const d=z+dz*l+ez*m
    if(d<=buf[offset])continue
    if(wd)buf[offset]=d
    if(!lit)continue
    let r=red+l*dr+m*er,g=green+l*dg+m*eg,b=blue+l*db+m*eb
    if(imageMap&&Math.max(i,j,k)<uvMap.count*6){
     const t=(1-l-m)*z/d,fu=l*p[j+2]/d,fv=m*p[k+2]/d
     const U=uvMap.getX(i/6)*t+uvMap.getX(j/6)*fu+uvMap.getX(k/6)*fv
     const V=uvMap.getY(i/6)*t+uvMap.getY(j/6)*fu+uvMap.getY(k/6)*fv
     const a=4*((Math.min(1023,Math.max(0,V*1024))|0)*1024+(Math.min(1023,Math.max(0,U*1024))|0))
     r*=imageMap[a]/255;g*=imageMap[a+1]/255;b*=imageMap[a+2]/255
    }
    if(blend){
     const before=dbuf[offset],mix=additive?1:1-alpha
     r=Math.min(255,r*alpha+(before&255)*mix)
     g=Math.min(255,g*alpha+((before>>8)&255)*mix)
     b=Math.min(255,b*alpha+((before>>16)&255)*mix)
    }
    dbuf[offset]=0xff000000|(b<<16)|(g<<8)|r
   }
  }
 }
 const tri=[0,0,0],poly=[0,0,0,0]
 // Clip edges crossing the near plane in camera space before dividing by w.
 function clip(i,j,k,tail){
  tri[0]=i;tri[1]=j;tri[2]=k;let n=0
  for(let q=0;q<3;q++){
   const a=tri[q],b=tri[(q+1)%3],da=1/points[a+2],db=1/points[b+2]
   if(da>=zNear)poly[n++]=a
   if((da>=zNear)===(db>=zNear))continue
   let t=(zNear-da)/(db-da)
   for(let c=0;c<2;c++)points[tail+c]=((1-t)*da*points[a+c]+t*db*points[b+c])/zNear
   points[tail+2]=1/zNear
   for(let c=3;c<6;c++)points[tail+c]=(1-t)*points[a+c]+t*points[b+c]
   poly[n++]=tail;tail+=6
  }
  if(n>=3)raster(poly[0],poly[1],poly[2])
  if(n===4)raster(poly[0],poly[2],poly[3])
 }
 function draw(o,mat,matrix,idx,bake,start,end){
  const g=o.geometry,{a,c,n,ind,bend}=geometryCache.get(g),p=points,e=matrix.elements
  uvMap=g.attributes.uv
  imageMap=!bake&&o.isSkinnedMesh&&uvMap?readTile(mat.map):null
  const col=mat.color,icolor=o.instanceColor?.array,em=mat.emissive
  let cr=col?.r??1,cg=col?.g??1,cb=col?.b??1
  if(icolor){cr*=icolor[idx*3];cg*=icolor[idx*3+1];cb*=icolor[idx*3+2]}
  // Tiny radial polygons meet at the pupil. Culling them exposes the sclera.
  fineDetail=!bake&&(o.isSkinnedMesh||o.name==='iris'||o.name==='eyelid'||o.name==='features'||o.name==='face'||o.name==='lips')
  shading=!bake;width=bake?S:w;height=bake?S:h;buffer=bake?shadow:depth
  side=bake?2:mat.side;writeDepth=bake||mat.depthWrite;alpha=mat.opacity??1;additive=mat.blending===T.AdditiveBlending
  const needLight=n&&!mat.isMeshBasicMaterial,colors=mat.vertexColors&&c
  if(!bake){normal.getNormalMatrix(matrix);project.multiplyMatrices(view,matrix)}
  const ne=normal.elements,m=project.elements
  const sway=bend?.length ? .5*Math.sin(clock*2.42-e[12]*.69-e[14]*.48) : 0
  // Static geometry is relit only on first view. Fog still varies by distance.
  let cached=null,first=false
  if(pass===1&&!bake&&!Array.isArray(o.material)){
   const cache=indoor?roomLights:lightCache
   let group=cache.get(o)
   if(!group)cache.set(o,group=[])
   if(!group[idx]){group[idx]=new Uint8Array(a.length);first=true}
   cached=group[idx]
  }
  if(cached&&!first){
   for(let i=0,k=0;i<a.length;i+=3,k+=6){
    const x=a[i],y=a[i+1],z=a[i+2]
    const d=m[3]*x+m[7]*y+m[11]*z+m[15]||1e-8
    p[k]=w*.5*(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/d)
    p[k+1]=h*.5*(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/d)
    p[k+2]=1/d
    const fog=Math.min(.99,(d*d*fogDensity)/(1+.82*d*d*fogDensity))
    p[k+3]=cached[i]+(179-cached[i])*fog
    p[k+4]=cached[i+1]+(220-cached[i+1])*fog
    p[k+5]=cached[i+2]+(249-cached[i+2])*fog
   }
  }else
  for(let i=0,k=0;i<a.length;i+=3,k+=6){
   const x=a[i]+(bend?sway*bend[i/3]:0),y=a[i+1],z=a[i+2]
   const X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14]
   let U=S*.5+(X+.643*Y)*4,V=S*.5+(Z-.457*Y)*4
   if(bake){p[k]=U;p[k+1]=V;p[k+2]=Y;continue}
   const d=m[3]*x+m[7]*y+m[11]*z+m[15]||1e-8
   p[k]=w*.5*(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/d)
   p[k+1]=h*.5*(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/d)
   p[k+2]=1/d
   let light=1,bias=0
   if(needLight){
    const l=n[i],f=n[i+1],r=n[i+2],nx=ne[0]*l+ne[3]*f+ne[6]*r,ny=ne[1]*l+ne[4]*f+ne[7]*r,nz=ne[2]*l+ne[5]*f+ne[8]*r
    const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-8)
    let sun=Math.max(0,(-.502*nx+.781*ny+.357*nz)*inv)
    if(!indoor&&U>0&&U<S-1&&V>0&&V<S-1&&sun>.01){
     let u=U|0,v=V|0,q=v*S+u,s=Y+.26
     U-=u;V-=v
     sun*=1-.91*((1-V)*((1-U)*(s<shadow[q])+U*(s<shadow[q+1]))+V*((1-U)*(s<shadow[q+S])+U*(s<shadow[q+S+1])))
    }
    light=.425+.12*ny*inv+.765*sun
    bias=.09-.15*sun
    if(indoor){
     // Warm direct lamp lighting with an attenuated, cooler window fill.
     let lamps=0
     for(let j=0;j<warmLights.length;j++){
      const source=warmLights[j],dx=source.x-X,dy=source.y-Y,dz=source.z-Z
      const len2=dx*dx+dy*dy+dz*dz+.1
      const angle=Math.max(0,(dx*nx+dy*ny+dz*nz)*inv/Math.sqrt(len2))
      lamps+=source.power*(.15+.85*angle)/(1+.23*len2)
     }
     const warm=Math.min(.83,lamps)
     light=.45+.11*ny*inv+.37*sun+warm
     bias=-.05-.27*warm
    }
   }
   const fog=Math.min(.99,(d*d*fogDensity)/(1+.82*d*d*fogDensity)),scale=255*(1-fog)
   const r=cr*(colors?colors[i]:1)*(light-bias)+(em?em.r*mat.emissiveIntensity:0)
   const g=cg*(colors?colors[i+1]:1)*light+(em?em.g*mat.emissiveIntensity:0)
   const b=cb*(colors?colors[i+2]:1)*(light+bias)+(em?em.b*mat.emissiveIntensity:0)
   if(first){
    cached[i]=Math.min(255,255*Math.sqrt(Math.max(0,r)))
    cached[i+1]=Math.min(255,255*Math.sqrt(Math.max(0,g)))
    cached[i+2]=Math.min(255,255*Math.sqrt(Math.max(0,b)))
   }
   p[k+3]=Math.min(255,scale*Math.sqrt(Math.max(0,r))+179*fog)
   p[k+4]=Math.min(255,scale*Math.sqrt(Math.max(0,g))+220*fog)
   p[k+5]=Math.min(255,scale*Math.sqrt(Math.max(0,b))+249*fog)
  }
  const limit=1/zNear
  for(let t=start;t<end;t+=3){
   let i=ind?ind[t]*6:t*6,j=ind?ind[t+1]*6:i+6,k=ind?ind[t+2]*6:i+12
   if(!bake){
    const x=p[i+2],y=p[j+2],z=p[k+2]
    if(x<=0||y<=0||z<=0||x>limit||y>limit||z>limit){
     if((x>0&&x<=limit)||(y>0&&y<=limit)||(z>0&&z<=limit))clip(i,j,k,a.length*2)
     continue
    }
   }
   raster(i,j,k)
  }
 }
 // Skin the software-rendered traveler in mesh-local space. Reuse scratch
 // arrays without overwriting the bind geometry or changing the WebGL path.
 const palette=[],boneTransform=new T.Matrix4()
 function deform(o,geo){
  const {skinIndex:index,skinWeight:weight}=o.geometry.attributes
  const {bones,boneInverses}=o.skeleton
  for(let i=0;i<bones.length;i++){
   const matrix=palette[i]??=new T.Matrix4()
   boneTransform.multiplyMatrices(bones[i].matrixWorld,boneInverses[i])
   matrix.multiplyMatrices(o.bindMatrixInverse,boneTransform).multiply(o.bindMatrix)
  }
  const src=geo.rest??=geo.a,ns=geo.restNormals??=geo.n
  if(geo.a===src)geo.a=new Float32Array(src.length)
  if(ns&&geo.n===ns)geo.n=new Float32Array(ns.length)
  const dst=geo.a,dn=geo.n
  for(let i=0,j=0;i<index.count;i++,j+=3){
   let x=src[j],y=src[j+1],z=src[j+2]
   if(o.morphTargetInfluences){
     const targets=o.geometry.morphAttributes.position
     for(let m=0;m<targets.length;m++){
       const amount=o.morphTargetInfluences[m]
       if(!amount)continue
       const a=targets[m]
       x+=amount*a.getX(i);y+=amount*a.getY(i);z+=amount*a.getZ(i)
     }
   }
   const nx=ns?.[j],ny=ns?.[j+1],nz=ns?.[j+2]
   let X=0,Y=0,Z=0,A=0,B=0,C=0
   for(let k=0;k<4;k++){
    const w=weight.getComponent(i,k)
    if(!w)continue
    const m=palette[index.getComponent(i,k)].elements
    X+=w*(m[0]*x+m[4]*y+m[8]*z+m[12])
    Y+=w*(m[1]*x+m[5]*y+m[9]*z+m[13])
    Z+=w*(m[2]*x+m[6]*y+m[10]*z+m[14])
    if(ns){
     A+=w*(m[0]*nx+m[4]*ny+m[8]*nz)
     B+=w*(m[1]*nx+m[5]*ny+m[9]*nz)
     C+=w*(m[2]*nx+m[6]*ny+m[10]*nz)
    }
   }
   dst[j]=X;dst[j+1]=Y;dst[j+2]=Z
   if(ns){dn[j]=A;dn[j+1]=B;dn[j+2]=C}
  }
 }
 function paint(o,bake,limit){
  if(!o.isMesh||o.userData.water||!o.geometry.attributes.position)return
  if(bake){if(cast.has(o))return;cast.add(o)}
  const g=o.geometry,geo=store(g),multi=Array.isArray(o.material),len=geo.ind?.length??geo.a.length/3
  if(points.length<geo.a.length*2+24)points=new Float32Array(geo.a.length*2+24)
  for(let idx=0;idx<(o.isInstancedMesh?o.count:1);idx++){
   let matrix=o.matrixWorld
   if(o.isInstancedMesh){o.getMatrixAt(idx,instance);matrix=model.multiplyMatrices(o.matrixWorld,instance)}
   sphere.copy(g.boundingSphere).applyMatrix4(matrix)
   const distance=sphere.center.distanceTo(eye)
   if(!bake&&(distance>limit+sphere.radius||!frustum.intersectsSphere(sphere)||sphere.radius<distance*.0006))continue
   if(o.isSkinnedMesh)deform(o,geo)
   const parts=multi?g.groups.length:1
   for(let i=0;i<parts;i++){
    const part=multi?g.groups[i]:null,mat=multi?o.material[part.materialIndex]:o.material
    if(!mat||!mat.visible||mat.opacity<.015)continue
    const start=part?part.start:g.drawRange.start,end=Math.min(len,start+(part?part.count:g.drawRange.count))
    if(mat.transparent&&!bake)transparent.push({o,mat,matrix:o.isInstancedMesh?matrix.clone():matrix,idx,start,end,distance})
    else draw(o,mat,matrix,idx,bake,start,end)
   }
  }
 }
 function traverse(o,bake,casts,limit){
  if(!o.visible||o.userData.cpuSkip)return
  if(pass===2&&o.userData.fixed&&o.parent===activeScene)return
  if(pass===2&&o.userData.player){hasPlayer=true;player.setFromMatrixPosition(o.matrixWorld)}
  limit=o.userData.cpuDistance??limit
  casts=casts||o.userData.cpuShadow
  if(!bake||casts)paint(o,bake,limit)
  for(const child of o.children)traverse(child,bake,casts,limit)
 }
 // Solve each view ray against the ocean plane; submerged geometry in the
 // depth buffer supplies the water column and the thin moving foam line.
 function background(){
  const m=cam.matrixWorld.elements,dx=2/(cam.projectionMatrix.elements[0]*w),dy=2/(cam.projectionMatrix.elements[5]*h)
  const clouds=sky?.data,W=sky?.width,H=sky?.height,time=clock*.75
  for(let y=0,k=0;y<h;y++){
   let ry=(h*.5-y)*dy
   const rx=-w*.5*dx
   let X=m[0]*rx+m[4]*ry-m[8],Y=m[1]*rx+m[5]*ry-m[9],Z=m[2]*rx+m[6]*ry-m[10]
   for(let x=0;x<w;x++,k++,X+=m[0]*dx,Y+=m[1]*dx,Z+=m[2]*dx){
    let d=depth[k]
    if(Y<0&&eye.y>0&&-Y>eye.y*d){
     let t=-eye.y/Y,u=eye.x+X*t,v=eye.z+Z*t
     const axis=u*.44+v*.68
     let warp=Math.cos(.38*v-.31*u+time*.68)+.7*Math.sin(.91*u+.13*v-time*.93)
     let ripple=Math.sin(1.2*u+2.7*v+time+warp*1.9)+.51*Math.cos(4.1*u-2*v+time+warp*3.7)+.24*Math.sin(axis*7-time*2.15+warp)
     ripple*=.79+.27*warp
     ripple*=Math.min(1,19/t)
     let foam=.095+.045*ripple+.025*Math.sin(axis*1.9-time*1.5)
     let shore=d?Math.max(0,(1/d-t)*-Y):90
     const shallow=Math.max(0,1-shore*.34),fresnel=Math.max(0,Math.min(1,Math.max(0,1+Y)**4+.09*ripple))
     const flecks=Math.min(90,Math.max(0,ripple-1.26)*100)
     const edge=Math.max(0,Math.min(1,(foam-shore)*22))*98
     // Search the depth buffer at the projection of the reflected
     // view ray. Distant geometry contributes a soft surface reflection.
     let sheen=0,echo=0
     if(t>4&&Y<-.012&&pass===2){
      const ry=Y*1.55+warp*.022+.014*ripple,div=1+m[9]*ry
      const u1=(x+w*.5*(div-1)-m[1]*ry/dx)/div|0
      const v1=(y+h*.5*(div-1)+m[5]*ry/dy)/div|0
      if(u1>=0&&u1<w&&v1>=0&&v1<h){
       const q=v1*w+u1
       if(staticDepth[q]>.0001&&staticDepth[q]<1/t){
        const fade=Math.min(1,(t-4)*.11,u1*.035,v1*.04,(w-u1)*.035,(h-v1)*.04)
        sheen=fade*Math.min(.34,.55/(1+Math.abs(Y)*6));echo=staticColor[q]
       }
      }
     }
     const r=16+shallow*42+fresnel*147+flecks+edge
     const g=136+shallow*85+fresnel*74+flecks+edge
     const b=187+shallow*26+fresnel*59+flecks+edge
     depth[k]=1/t
     dst[k]=0xff000000|(Math.min(255,b*(1-sheen)+sheen*(echo>>16&255))<<16)|(Math.min(255,g*(1-sheen)+sheen*(echo>>8&255))<<8)|Math.min(255,r*(1-sheen)+sheen*(echo&255))
    }else if(d===0){
     const sy=Math.max(0,Y/Math.sqrt(X*X+Y*Y+Z*Z))
     if(clouds){
      let x1=((Math.atan2(-X,Z)*.15915494+1+clock*.00062)%1*W)|0,y1=Math.max(0,Math.min(H-1,(.5-Math.asin(sy)*.31830989)*H|0)),q=(y1*W+x1)*4
      dst[k]=0xff000000|(clouds[q+2]<<16)|(clouds[q+1]<<8)|clouds[q]
     }else{
      const a=Math.min(1,sy*1.9)
      dst[k]=0xfffb0000|((232-62*a)<<8)|(183-124*a)
     }
    }
   }
  }
 }
 // Tileable mineral grain with sunlit chips, sampled in world coordinates.
 const grain=new Float32Array(512*512)
 {
  let seed=13591
  const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
  for(let n of [512,128,32,8]){
   const field=Float32Array.from({length:n*n},()=>random()-.5)
   for(let j=0;j<512;j++)for(let i=0;i<512;i++){
    const x=i*n/512,z=j*n/512,a=x|0,b=z|0,p=x-a,q=z-b
    const e=(a+1)%n,f=(b+1)%n
    grain[j*512+i]+=(n>64?.105:.09)*((field[b*n+a]*(1-p)+field[b*n+e]*p)*(1-q)+(field[f*n+a]*(1-p)+field[f*n+e]*p)*q)
   }
  }
  for(let i=0;i<1300;i++){
   const x=random()*512|0,y=random()*512|0,r=1+3*random()**3
   for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
    if(u*u+v*v*1.67>r*r)continue
    grain[((y+v&511)<<9)+(x+u&511)]+=u-v*.7>r*.42?-.19:.145
   }
  }
 }
 function grainPass(){
  const m=cam.matrixWorld.elements,dx=2/(cam.projectionMatrix.elements[0]*w),dy=2/(cam.projectionMatrix.elements[5]*h)
  for(let y=0,k=0;y<h;y++){
   const ry=(h*.5-y)*dy,ox=m[4]*ry-m[8],oz=m[6]*ry-m[10]
   for(let x=0;x<w;x++,k++){
    const d=depth[k]
    if(d<.04)continue
    const rx=(x-w*.5)*dx,X=eye.x+(m[0]*rx+ox)/d,Z=eye.z+(m[2]*rx+oz)/d
    const tone=grain[((Math.floor(Z*57)&511)<<9)+(Math.floor(X*57)&511)]
    const light=1+tone*Math.min(1,(d-.04)*10)
    const c=dst[k]
    dst[k]=0xff000000|(Math.min(255,(c>>16&255)*light)<<16)|(Math.min(255,(c>>8&255)*light)<<8)|Math.min(255,(c&255)*light)
   }
  }
 }
 function footprint(npc=false){
  focus.copy(player).project(cam)
  const m=cam.matrixWorld.elements,dx=2/(cam.projectionMatrix.elements[0]*w),dy=2/(cam.projectionMatrix.elements[5]*h)
  const hw=Math.ceil(h*1.6/Math.max(.5,eye.distanceTo(player))),xc=(w*.5*(1+focus.x))|0,yc=(h*.5*(1-focus.y))|0
  for(let y=Math.max(0,yc-hw);y<Math.min(h,yc+hw);y++){
   let ry=(h*.5-y)*dy
   for(let x=Math.max(0,xc-hw);x<Math.min(w,xc+hw);x++){
    const k=y*w+x,d=depth[k]
    if(d===0)continue
    const rx=(x-w*.5)*dx
    const Y=eye.y+(m[1]*rx+m[5]*ry-m[9])/d-player.y
    if(Math.abs(Y)>.75)continue
    const X=eye.x+(m[0]*rx+m[4]*ry-m[8])/d-player.x+.643*Y
    const Z=eye.z+(m[2]*rx+m[6]*ry-m[10])/d-player.z-.457*Y
    const u=X*.815-Z*.58,v=X*.58+Z*.815
    const contact=Math.max(0,1-5*(X*X+Z*Z))
    const body=Math.max(0,1-1.47*(u-.62)*(u-.62)-10*v*v)
    const shade=(npc||indoor) ? .39*contact+.09*body : .35*contact+.39*Math.min(1,body*2)
    if(shade>0){
     const c=dst[k]
     dst[k]=0xff000000|(((c>>16&255)*(1-.68*shade))<<16)|(((c>>8&255)*(1-.92*shade))<<8)|((c&255)*(1-shade))
    }
   }
  }
 }
 function render(scene,camera){
  cam=camera;clock=performance.now()/1000;zNear=cam.near;sky=scene.userData.cpuCloud
  scene.updateMatrixWorld();cam.updateMatrixWorld()
  eye.setFromMatrixPosition(cam.matrixWorld)
  view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(view)
  fogDensity=(scene.fog?.density??.008)**2
  transparent.length=0;hasPlayer=false
  // Never carry the previous room's framebuffer into a new scene, even
  // when portal entry and exit share the same view matrix.
  if(activeScene!==scene||indoor!==!!scene.userData.indoor){
   activeScene=scene;indoor=!!scene.userData.indoor
   wasStatic=false;fixedGlass.length=0;warmLights.length=0;roomLights=new WeakMap()
   if(motion)setSize(cssWidth,cssHeight,false)
   if(indoor){
    scene.traverseVisible(o=>{
     if(o.isPointLight&&o.intensity>0&&warmLights.length<5){
      const p=new T.Vector3().setFromMatrixPosition(o.matrixWorld)
      p.power=Math.min(1.15,.48+.05*o.intensity);warmLights.push(p)
     }
    })
    if(!warmLights.length)warmLights.push({x:0,y:3.35,z:0,power:1.15})
   }
  }
  if(indoor)fogDensity=0
  // Lower the internal pixel budget during camera movement, retaining full
  // scene geometry. Restore full resolution on the first stationary frame.
  if(scene.userData.portrait){if(motion)setSize(cssWidth,cssHeight,false)}
  else if(wasStatic&&motion===lastView.equals(view))setSize(cssWidth,cssHeight,!motion)
  if(!wasStatic||!lastView.equals(view)){
   depth.fill(0);pass=0
   if(indoor)dst.fill(0xffbcdeff)
   else traverse(scene,true,false,Infinity)
   count=0;pass=1
   for(const obj of scene.children)if(obj.userData.fixed&&obj.name==='Terrain'){traverse(obj,false,false,Infinity);if(!indoor)grainPass()}
   for(const obj of scene.children)if(obj.userData.fixed&&obj.name!=='Terrain')traverse(obj,false,false,Infinity)
   fixedGlass.length=0
   for(const item of transparent)fixedGlass.push(item)
   lastView.copy(view);staticCount=count
   staticColor.set(dst);staticDepth.set(depth);wasStatic=true
  }else{dst.set(staticColor);depth.set(staticDepth);count=staticCount;for(const item of fixedGlass)transparent.push(item)}
  pass=2
  for(const obj of scene.children)if(obj.userData.player){hasPlayer=true;player.setFromMatrixPosition(obj.matrixWorld)}
  if(hasPlayer)footprint()
  for(const obj of scene.children)if(obj.visible&&obj.userData.npc){
   player.setFromMatrixPosition(obj.matrixWorld)
   if(eye.distanceToSquared(player)<18*18&&frustum.containsPoint(player))footprint(true)
  }
  traverse(scene,false,false,Infinity)
  if(!indoor)background()
  transparent.sort((a,b)=>b.distance-a.distance)
  for(const item of transparent)draw(item.o,item.mat,item.matrix,item.idx,false,item.start,item.end)
  ctx.putImageData(image,0,0)
  info.render.triangles=count
 }
 return {setSize,setPixelRatio(){},render,info,shadowMap:{}}
}
