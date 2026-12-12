import * as T from 'three'

// The upper and lower colours are linear RGB. March the finite world-space
// cloud layer using a shadow integral baked along the dominant light direction.
const skyVertex=`
varying vec3 ray;
void main(){
  ray=position;
  vec4 p=projectionMatrix * vec4(mat3(viewMatrix)*ray,1.);
  gl_Position=p.xyww;
}`
const skyFragment=`
uniform highp sampler3D clouds;
uniform float time;
uniform vec3 sun;
varying vec3 ray;
void main(){
  vec3 d=normalize(ray);
  float up=max(.001,d.y),mu=clamp(dot(d,sun),0.,1.);
  vec3 sky=mix(vec3(.58,.815,.96),vec3(.024,.265,.64),1.-exp(-4.45*up));
  sky+=vec3(1.,.86,.61)*(.29*pow(mu,12.)+.8*pow(mu,220.)+2.*pow(mu,1400.)+4.*smoothstep(.99985,.99993,mu));
  vec3 radiance=vec3(0.);
  float throughput=1.;
  float base=47.-cameraPosition.y;
  if(d.y>0. && up*535.>base){
    float lower=max(0.,-base/108.), upper=min(1.,(535.*up-base)/108.);
    float offset=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    for(int j=0;j<52;++j){
      float u=(float(j)+.28+.44*offset)/52.;
      float layer=mix(lower,upper,u*sqrt(sqrt(u)));
      float dist=(108.*layer+base)/up;
      vec2 xz=cameraPosition.xz+d.xz*dist-vec2(.65,-.25)*time;
      xz+=vec2(sin(xz.y*.28+.32*time),cos(xz.x*.26+.17*time))*.42;
      vec2 sampleRG=textureLod(clouds,vec3(xz/432.,layer),0.).rg;
      float a=sampleRG.r*sqrt(sampleRG.r)*.74*clamp((535.-dist)/270.,0.,1.);
      vec3 cloud=vec3(.295,.49,.755)+vec3(.83,.7,.43)*(sampleRG.g+.44*layer);
      // A warm forward-scattering edge softens distant banks.
      cloud+=vec3(1.,.84,.66)*(.14+.29*pow(mu,9.))*smoothstep(.47,.94,sampleRG.g);
      cloud=mix(cloud,sky,.42*smoothstep(220.,490.,dist));
      radiance+=throughput*a*cloud;
      throughput*=1.-a;
      if(throughput<.015)break;
    }
  }
  vec3 highSky=radiance+sky*throughput;
  gl_FragColor=vec4(mix(highSky,vec3(.53,.78,.93),.66*exp(-17.*up)),1.);
  #include <colorspace_fragment>
}`

const seaVertex=`
varying vec3 world;
varying vec4 mirrored;
uniform float time;
uniform mat4 reflectedVP;
void main(){
  world=position;
  mirrored=reflectedVP*vec4(world,1.);
  world.y=.048*sin(dot(position.xz,vec2(.56,.32))+time*1.4)
         +.026*sin(dot(position.xz,vec2(-.38,.95))-time*1.85);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const seaFragment=`
uniform sampler2D bathy;
uniform sampler2D mirror;
uniform vec3 sun;
uniform float time;
varying vec3 world;
varying vec4 mirrored;
float depthAt(vec2 p){
  vec2 uv=p*(384./(320.*385.))+.5;
  float coast=max(abs(p.x),abs(p.y));
  return mix(texture2D(bathy,uv).r*16.-1.,15.,smoothstep(158.,160.,coast));
}
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float field(vec2 p){
  vec2 i=floor(p);
  vec2 f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
}
// Underwater stones are evaluated at the refracted bed coordinate. A jittered
// lattice gives soft edges, wet crevices and a sun-facing lip for each stone.
vec3 stoneBed(vec2 pos,float sand){
  vec2 p=pos*1.55;
  vec2 ip=floor(p),fp=fract(p);
  float nearest=8.,tone=0.,radius=0.;
  vec2 q=vec2(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec2 g=vec2(float(i),float(j));
    vec2 jitter=vec2(hash(ip+g),hash(ip+g+34.7));
    vec2 w=(fp-g-.18-.64*jitter)*vec2(.9,1.08);
    float r=dot(w,w);
    if(r<nearest){nearest=r;q=w;tone=jitter.x;radius=.14+jitter.y*.26;}
  }
  float edge=sqrt(nearest)/radius;
  vec3 rock=mix(vec3(.15,.23,.19),vec3(.59,.58,.41),tone);
  float light=clamp(.93+dot(q,vec2(-1.,.6))-.27*edge,.35,1.3);
  vec3 grit=vec3(.69,.726,.49)*sand*(.64+.36*smoothstep(.91,1.33,edge));
  return mix(rock*light,grit,smoothstep(.82,1.,edge));
}
float pierDistance(vec2 p){
  vec2 q=abs(p-vec2(48.,31.))-vec2(10.);
  return length(max(q,0.))+min(max(q.x,q.y),0.);
}
void main(){
  vec2 p=world.xz;
  vec3 V=cameraPosition-world;
  float dist=length(V);
  V=normalize(V);
  float rough=1.-smoothstep(10.,75.,dist);
  float quay=pierDistance(p);
  float wake=sin(6.3*quay-2.3*time+.6*sin(p.x+p.y*.4))*(1.-smoothstep(0.,4.,abs(quay)));
  vec2 tide=p+.085*vec2(sin(p.y*1.7+time),cos(p.x*.96-.62*time));
  float a=field(tide*vec2(1.35,4.3)+vec2(time*.35,-time*.72));
  float b=field(tide*vec2(3.6,2.1)+vec2(-time*.3,time*.8));
  float c=field(p*vec2(9.,17.)+vec2(-time,time*1.6));
  float r=cos(dot(p,vec2(.56,.32))+time*1.4);
  float s=cos(dot(p,vec2(-.38,.95))-time*1.85);
  vec2 slope=vec2(-.026*r+.01*s,-.015*r-.025*s)+
    ((vec2(a,b)-.5)*.125+(c-.5)*.044+vec2(.016,-.011)*wake)*rough;
  slope*=1.-.87*smoothstep(48.,146.,dist);
  vec3 N=normalize(vec3(slope.x,1.,slope.y));
  // A broad jade-coloured shelf runs underneath the pier foundation.
  float shelf=1.-smoothstep(.35,13.,max(0.,quay));
  float depth=max(0.,mix(depthAt(p),.85+.86*b,shelf)+world.y);

  // Follow the transmitted ray to the height field and refine the hit.
  vec3 through=refract(-V,N,.7502);
  vec2 travel=through.xz/max(.45,-through.y);
  vec2 below=p+depth*travel;
  float bottom=max(0.,mix(depthAt(below),1.3,1.-smoothstep(.35,13.,max(0.,pierDistance(below)))));
  vec2 bed=p+mix(depth,bottom,.6)*travel;
  float sand=.76+.32*field(bed*2.5);
  vec2 caustic=bed*4.5+vec2(a,b);
  float veins=sin(caustic.x+sin(caustic.y+time))+.72*cos(.89*caustic.y-.73*time);
  float prism=.24*pow(max(0.,1.-abs(veins)*1.85),3.)*rough;
  vec3 seabed=vec3(.71,.745,.51)*sand;
  if(depth<4. && dist<40.){
    float strength=(1.-smoothstep(2.8,4.,depth))*(1.-smoothstep(25.,40.,dist));
    seabed=mix(seabed,stoneBed(bed,sand),strength);
  }
  float net=sin(caustic.x*.71-.42*time+cos(caustic.y))-.85*sin(caustic.y*1.19+.59*time);
  seabed+=vec3(.54,.97,.74)*(prism+.20*pow(max(0.,1.-abs(net)*2.8),4.)*rough);
  float path=mix(depth,bottom,.36)/max(.45,-through.y);
  vec3 tint=mix(vec3(.025,.58,.287),vec3(.009,.39,.4),smoothstep(.45,3.2,path));
  tint=mix(tint,vec3(.012,.246,.425),smoothstep(3.,9.,path));
  tint*=.925+.13*field(bed*.23);
  vec3 transmission=mix(tint,seabed,exp(-path*vec3(1.52,.56,.83)));

  float shade=1.-smoothstep(.1,2.4,quay);
  transmission*=1.-.39*shade;
  vec2 screen=.5+.5*mirrored.xy/max(.01,mirrored.w);
  vec2 offset=N.xz*vec2(.086,.19)*(.7+rough);
  vec3 reflectColor=texture2D(mirror,clamp(screen+offset,.002,.998)).rgb;
  float inside=smoothstep(0.,.05,min(min(screen.x,screen.y),min(1.-screen.x,1.-screen.y)));
  reflectColor=mix(vec3(.28,.68,.87),reflectColor,inside);
  float fresnel=.125+.092*shelf+.66*pow(1.-clamp(dot(V,N),0.,1.),3.);
  vec3 col=mix(transmission,reflectColor,fresnel);
  col+=vec3(1.,.97,.85)*(1.4*pow(max(0.,dot(sun,reflect(-V,N))),165.)+
    1.3*rough*smoothstep(.77,.87,.41*a+.38*b+.21*c));

  float surf=depth+.21*a+.14*b+.075*sin(1.8*time+p.x);
  float lacing=.5+.5*cos(surf*15.+2.1*time+1.8*c);
  float foam=1.-smoothstep(.21,.36,surf);
  foam+=.78*pow(lacing,6.)*(1.-smoothstep(.23,.94,surf))*smoothstep(.2,.7,b);
  float fringe=1.-smoothstep(.06,.36,abs(quay)+.11*wake);
  foam+=fringe*smoothstep(.43,.76,.54*a+.46*c);
  col=mix(col,vec3(.86,.99,.94),min(.90,foam));
  col=mix(col,mix(vec3(.365,.66,.85),vec3(.55,.79,.94),smoothstep(400.,605.,dist)),1.-exp(-dist*dist*.000039));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`

export function atmosphere(scene,camera,renderer,height,cpu){
  if(scene.fog?.isFogExp2){
    scene.fog.color.setHex(0xb4dff2)
    scene.fog.density=.00865
  }
  if(cpu){
    const image=new Image()
    image.onload=()=>{
      const c=document.createElement('canvas')
      c.width=image.width;c.height=image.height
      const g=c.getContext('2d')
      g.drawImage(image,0,0)
      scene.userData.cpuCloud=g.getImageData(0,0,c.width,c.height)
    }
    image.src=new URL('./dome.jpg',import.meta.url).href
    return ()=>{}
  }
  const time={value:0}, sun={value:new T.Vector3(-45,70,32).normalize()}
  const clouds=new T.Data3DTexture(new Uint8Array(2),1,1,1)
  clouds.format=T.RGFormat
  clouds.minFilter=clouds.magFilter=T.LinearFilter
  clouds.wrapS=clouds.wrapT=T.RepeatWrapping
  clouds.needsUpdate=true
  const cloudUniform={value:clouds}
  fetch(new URL('./clouds.bin',import.meta.url)).then(r=>r.arrayBuffer()).then(buffer=>{
    if(buffer.byteLength!==144*144*36*2)return
    const volume=new T.Data3DTexture(new Uint8Array(buffer),144,144,36)
    volume.format=T.RGFormat
    volume.minFilter=volume.magFilter=T.LinearFilter
    volume.wrapS=volume.wrapT=T.RepeatWrapping
    volume.needsUpdate=true
    cloudUniform.value=volume
    clouds.dispose()
  }).catch(()=>{})
  const sky=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({
    uniforms:{time,sun,clouds:cloudUniform},depthWrite:false,side:T.BackSide,
    vertexShader:skyVertex,fragmentShader:skyFragment
  }))
  sky.name='Trade wind'
  sky.frustumCulled=false
  sky.renderOrder=9000
  scene.add(sky)

  const data=new Uint8Array(385*385)
  for(let z=0;z<385;z++)for(let x=0;x<385;x++){
    data[z*385+x]=Math.round(T.MathUtils.clamp((1-height(x*5/6-160,z*5/6-160))*255/16,0,255))
  }
  const bathy=new T.DataTexture(data,385,385,T.RedFormat)
  bathy.minFilter=bathy.magFilter=T.LinearFilter
  bathy.needsUpdate=true
  const target=new T.WebGLRenderTarget(640,360)
  // Match the viewport aspect ratio so hero reflections stay crisp on mobile.
  let savedAspect=0
  function resizeMirror(){
    const ratio=camera.aspect
    if(!ratio||Math.abs(ratio-savedAspect)<.01)return
    savedAspect=ratio
    const budget=renderer.getPixelRatio()<1?125000:310000
    const width=Math.round(Math.min(960,Math.sqrt(budget*ratio)))
    target.setSize(width,Math.round(Math.min(800,width/ratio)))
  }
  const reflectedVP=new T.Matrix4()
  const surface=new T.PlaneGeometry(384,384,320,320)
  surface.rotateX(-Math.PI/2)
  const pos=surface.attributes.position
  const spread=v=>v+Math.sign(v)*Math.max(Math.abs(v)-150,0)**2*.28
  for(let i=0;i<pos.count;i++)pos.setXYZ(i,spread(pos.getX(i)),0,spread(pos.getZ(i)))
  const sea=new T.Mesh(surface,new T.ShaderMaterial({
    uniforms:{time,sun,bathy:{value:bathy},mirror:{value:target.texture},reflectedVP:{value:reflectedVP}},
    vertexShader:seaVertex,fragmentShader:seaFragment
  }))
  sea.name='Sea'
  sea.renderOrder=8000
  scene.add(sea)

  // Mirror the camera across the mean surface. An oblique near plane
  // removes the submerged part of the world from the reflection.
  const eye=new T.PerspectiveCamera(),forward=new T.Vector3()
  const horizon=new T.Plane(),plane=new T.Vector4(),corner=new T.Vector4()
  // Screenspace sub-pixel grass is unnecessary in a low-resolution reflection.
  const grass=[]
  scene.traverse(o=>{if(o.isInstancedMesh && /^(Grass|Wildflower|Brush)/.test(o.name))grass.push(o)})
  let previous=-Infinity
  return t=>{
    time.value=t
    if(camera.position.y<=0 || (t>=previous && t-previous<1/22))return
    previous=t
    resizeMirror()
    eye.position.copy(camera.position)
    eye.position.y*=-1
    camera.getWorldDirection(forward)
    forward.y*=-1
    eye.up.set(0,1,0).applyQuaternion(camera.quaternion)
    eye.up.y*=-1
    eye.lookAt(forward.add(eye.position))
    eye.updateMatrixWorld()
    eye.projectionMatrix.copy(camera.projectionMatrix)
    reflectedVP.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
    horizon.setComponents(0,1,0,.015).applyMatrix4(eye.matrixWorldInverse)
    const n=horizon.normal
    plane.set(n.x,n.y,n.z,horizon.constant)
    const m=eye.projectionMatrix.elements
    corner.set(Math.sign(n.x)/m[0],Math.sign(n.y)/m[5],-1,(1+m[10])/m[14])
    const den=plane.dot(corner)
    if(den<=.001)return
    plane.multiplyScalar(2/den)
    m[2]=plane.x;m[6]=plane.y;m[10]=plane.z+1;m[14]=plane.w
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
    const current=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate
    const hidden=grass.filter(o=>o.visible)
    for(const o of hidden)o.visible=false
    sea.visible=false
    renderer.shadowMap.autoUpdate=false
    try{
      renderer.setRenderTarget(target)
      renderer.render(scene,eye)
    } finally {
      renderer.setRenderTarget(current)
      renderer.shadowMap.autoUpdate=shadows
      sea.visible=true
      for(const o of hidden)o.visible=true
    }
  }
}
