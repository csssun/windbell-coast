// Ultimate cut-ins. Curves, orbiting sparks and camera are evaluated in 3D.
// The portrait is a static, masked plate from the game's own atlas.
const {sin,cos,PI,pow,exp,min,max,abs}=Math,turn=2*PI
const sat=x=>max(0,min(x,1))
const ease=x=>1-pow(1-sat(x),4)
const gold='#ffdda0'
const choreo=[
 // backdrop, accent, camera roll, yaw, lines, flare orientation
 ['#073e4a','#50ffdc',-.41,.71,6,-.29],
 ['#561524','#ff8e42', .29,-.45,7,-.82],
 ['#211652','#ce9aff',-.26,-.72,6,.15],
 ['#0d3367','#99eaff', .37,.52,6,-.56],
 ['#6c3b11','#ffd651',-.09,.24,12,.02],
 ['#123f33','#baff79', .42,-.54,8,-.4],
 ['#632047','#ff96c6',-.25,-.38,10,.26],
 ['#0f1c52','#739aff', .30,.68,5,-.71],
 ['#0c514c','#7effbd',-.18,.32,9,.42],
 ['#642339','#ff9862', .11,-.37,13,-.15],
 ['#092c5d','#47d7ff',-.36,.61,8,.1],
 ['#393664','#fff6ac', .06,-.27,4,-.28],
 ['#28104f','#bfa3ff',-.41,-.28,7,-.62],
 ['#62361f','#ffc36e', .18,.77,9,.41],
 ['#5c102d','#ff6654',-.23,.46,12,-.4],
 ['#210b48','#d66dff', .37,-.57,9,-.22]
]
const fxStyle=`
#cut { animation:none;backdrop-filter:none;pointer-events:none;background:#060e22;isolation:isolate;contain:strict }
#cut .vision,#cut .illustration,#cut .flaring,#cut .overlay {position:absolute;inset:0;overflow:hidden}
#cut .vision {background:radial-gradient(ellipse 55% 85% at 28% 36%,var(--dusk),transparent),linear-gradient(140deg,#030817,#0b1629 73%,var(--dusk))}
#cut .illustration {left:auto;width:max(69vw,100vh);height:max(69vw,100vh);top:48%;transform:translateY(-50%);right:calc(26vw - max(34.5vw,50vh));background-size:200% 200%;background-repeat:no-repeat;mask-image:linear-gradient(103deg,transparent 7%,black 42%,black 80%,transparent 100%)}
#cut .overlay {background:linear-gradient(90deg,#040a1a50,transparent 59%),linear-gradient(0deg,#04071ce8,transparent 32%,transparent 77%,#04071c6b);box-shadow:inset 0 0 9vmin #02081877}
#cut .flaring {width:100%;height:100%;mix-blend-mode:screen}
#cut .caption {position:absolute;top:57%;left:8%;letter-spacing:.16em;color:white;text-align:left;filter:drop-shadow(0 5px 14px #010516);font-family:"STKaiti","Kaiti SC","Songti SC","SimSun",serif}
#cut .who {font-size:clamp(14px,1.42vw,33px);color:#fff4d0;text-shadow:0 1px 8px #000,0 2px 3px #000;letter-spacing:.4em;display:flex;align-items:center;gap:.75em}
#cut .who:before {content:"";width:2.8em;height:1px;background:linear-gradient(90deg,transparent,#ffe7a9)}
#cut .headline {font-size:clamp(29px,min(6.15vw,11.25vh),148px);line-height:1.3;letter-spacing:.07em;font-weight:800;margin:.08em 0 .16em;color:#fffef2;text-shadow:0 0 .36em var(--element),0 .03em .03em #132938;white-space:nowrap}
#cut .filigree {height:1px;background:linear-gradient(90deg,var(--element),#ffe2a5 27%,transparent);width:111%;position:relative;transform-origin:left}
#cut .filigree:after {content:"";position:absolute;top:-.24em;left:0;width:.48em;height:.48em;transform:rotate(45deg);background:#fffacf;box-shadow:0 0 .84em var(--element)}
#cut .rim {position:absolute;inset:0;border-block:4vh solid #040814;box-shadow:inset 0 1px #ffe8bb80,inset 0 -1px #ffe8bb80;pointer-events:none}
@media (max-aspect-ratio:1/1){
 #cut .illustration{width:119vw;height:119vw;top:36%;right:-14vw;mask-image:linear-gradient(0deg,transparent 0%,black 32%,black 83%,transparent)}
 #cut .caption {top:68%;left:8%}
 #cut .headline{font-size:10vw}
 #cut .vision {background:radial-gradient(ellipse 81% 75% at 36% 56%,var(--dusk),transparent),#05081e}
}
`

function strokePoint(id,i,n,u,t){
 const a=turn*i/n,w=turn*u,b=a+2*t,r=.15+.89*u,h=sin(u*PI)
 switch(id){
 case 0:{ // wind: ascending triple helix
  const q=w*1.35+b,d=.37+u*.57
  return [d*cos(q),.82-u*1.6+.16*sin(2*q),d*sin(q)]}
 case 1:{ // falling meteors; shards arc out of the crater
  const p=u+.12*i/n
  return [cos(a)*.64+(.61-p)*.86,1.66*p*p-1.15,sin(a)*r]}
 case 2:{ // six-pointed constellation and its bow strings
  const p=a+PI*.66, k=a-PI/2
  return [cos(k)*(1-u)+cos(k+turn/3)*u,sin(k)*(1-u)+sin(k+turn/3)*u,.34*sin(p+t+h)]}
 case 3:{ // each crystal has three serrated spurs
  const p=a+t*.25,v=.1*Math.max(0,sin(w*3))*sin(w)
  return [r*cos(p)-v*sin(p),r*sin(p)+v*cos(p),.14*cos(w*3)+.15*sin(a)]}
 case 4:{ // flares lift off the sun
  const q=a+.66*u+t*.35,d=.54+.54*h*h
  return [d*cos(q),d*sin(q),.46*sin(w+t)]}
 case 5:{ // vine tips curling in on their own spiral
  const d=.5*(1-u),v=w*1.4+t
  return [.68*cos(a)+d*cos(v+a),.68*sin(a)+d*sin(v+a),d*sin(v)]}
 case 6:{ // petals in two layers
  const d=.14+h*(i%2?.58:.89),q=a+.67*(u-.5)+t*.26
  return [d*cos(q),d*sin(q),.31*sin(w+a)]}
 case 7:{ // overlapping crescents
  const q=(u-.5)*4.25+t*.2,d=1-i*.11
  return [d*cos(q)-.28,d*sin(q),.32*sin(a+q)]}
 case 8:{ // leaflets folding onto the central vein
  const q=a+.23*sin(w)+.51*t,d=.17+h*.83
  return [d*cos(q),d*sin(q),.37*sin(w+t+a)]}
 case 9:{ // fireworks with quadratic falloff
  const d=.15+u*(.84+.18*sin(i*52))
  return [cos(a)*d,sin(a)*d+.41*u*u-.15,d*sin(3*a)]}
 case 10:{ // rolling wave crests
  const p=w*.9+t+i*.16
  return [u*2.36-1.18,.55*sin(p)+.077*(i-4),.48*cos(p)+.4*sin(a)]}
 case 11:{ // nested cathedral arches
  const d=1-i*.17,k=(u-.5)*PI
  return [d*sin(k)*.78,d*(1.61*(2*u-1)**4-.81*cos(k))+.02,.37*sin(a+t)]}
 case 12:{ // forked plasma
  const q=.091*sin(53*u+i*29+Math.floor(t*13))+.056*sin(87*u+i)
  return [r*cos(a)-q*sin(a),r*sin(a)+q*cos(a),.39*sin(2*a+t)]}
 case 13:{ // angular basalt crown
  const p=a+.35*u+.45*t,d=.52+.48*(1-abs(2*u-1))
  return [d*cos(p),1-1.78*d+.18*sin(p),d*sin(p)]}
 case 14:{ // spread wings
  const k=(i>>1)/6
  return [(i%2?1:-1)*(.04+u*(1.24-.49*k)),.25-.57*h-u*(.49-1.18*k)+.18*u*sin(4*t),.42*sin(3*u+k)]}
 default:{ // entangled orbits collapse
  const q=w*1.5+b,d=(1-.84*u)
  return [d*cos(q),d*sin(q)*sin(a+t),d*sin(q)*cos(a+t)]}
 }
}
function flare(ctx,x,y,r,hue,alpha=1){
 ctx.globalAlpha=sat(alpha)
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#ffffff');g.addColorStop(.12,hue+'db');g.addColorStop(.39,hue+'52');g.addColorStop(1,hue+'00')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
const active=new WeakMap()
export function burst(container,id,name,skill,color){
 active.get(container)?.()
 const [dusk,hue,roll,yaw,n,dir]=choreo[id]
 function add(tag,cls,parent=container,text=''){
  const node=document.createElement(tag)
  node.className=cls;node.textContent=text;parent.append(node);return node
 }
 container.replaceChildren()
 const style=add('style','',container,fxStyle)
 container.style.setProperty('--dusk',dusk)
 container.style.setProperty('--element',color||hue)
 add('div','vision')
 const photo=add('div','illustration')
 photo.style.backgroundImage='url(faces'+(id>>2||'')+'.webp)'
 photo.style.backgroundPosition=(id%2*100)+'% '+(id%4>1?100:0)+'%'
 add('div','overlay')
 const c=add('canvas','flaring'),ctx=c.getContext('2d')
 const label=add('div','caption')
 add('div','who',label,name+'　✧　奥义')
 const title=add('div','headline',label,skill.name||skill)
 const line=add('div','filigree',label)
 const edge=add('div','rim')
 const W=container.clientWidth||innerWidth,H=container.clientHeight||innerHeight
 const density=min(devicePixelRatio||1,1640/max(W,H))
 c.width=Math.round(W*density);c.height=Math.round(H*density)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 let frame,start=performance.now(),timer
 function cleanup(){
  cancelAnimationFrame(frame);clearTimeout(timer);active.delete(container)
  if(style.parentElement===container){container.replaceChildren();container.style.opacity=''}
 }
 active.set(container,cleanup)
 timer=setTimeout(cleanup,1610)
 function draw(now){
  if(container.hidden||!container.isConnected)return cleanup()
  const f=sat((now-start)/1600),t=reduce?.5:f
  const open=ease(t*4),rise=ease((t-.103)*4),strike=sat((t-.78)/.22)
  const alpha=1-sat((f-.905)/.095)
  container.style.opacity=String(alpha)
  const wipe=(1-open)*100
  const cut=roll>0?1:-1
  photo.style.clipPath='polygon('+wipe+'% 0,100% 0,100% 100%,'+max(0,wipe-21)+'% 100%)'
  label.style.opacity=String(rise)
  label.style.transform='translateX('+((rise-1)*8)+'vw)'
  title.style.letterSpacing=(.07+(1-rise)*.17)+'em'
  line.style.transform='scaleX('+ease((t-.18)*3)+')'
  edge.style.borderBlockWidth=(4+wipe*.27)+'vh'
  if(ctx){
   const tall=W<H,sz=min(W,H)*(tall?.41:.337)
   const x=W*(tall?.50:.277)+(open-1)*sz*.32*cut,y=H*(tall?.70:.406)
   const bank=roll*(1.9-open*.95)+cut*t*.17
   const angle=yaw*(.3+1.37*(1-rise))+.3*sin(3*t)
   const C=cos(angle),S=sin(angle),B=cos(bank),D=sin(bank)
   const radius=sz*(.4+.61*open+strike*strike*1.35)
   ctx.setTransform(density,0,0,density,0,0)
   ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round'
   flare(ctx,x,y,sz*1.6,hue,.35)
   function project(a,b,d){
    const k=radius*3.4/max(1.3,3.4+a*S-d*C),u=(a*C+d*S)*k,v=b*k
    return [x+u*B-v*D,y+u*D+v*B]
   }
   // Three nested strokes create a luminous filament and a moving white core.
   for(let i=0;i<n;i++){
    const a=i*turn/n,p=sat((t-.018*(i%3))*3.8)
    const q=(t*1.45+i*.318)%1
    ctx.beginPath()
    for(let j=0;j<=52;j++){
     const xy=project(...strokePoint(id,i,n,j*p/52,t))
     if(j)ctx.lineTo(...xy);else ctx.moveTo(...xy)
    }
    for(let j=0;j<3;j++){
     ctx.globalAlpha=[.063,.23,.82][j]*p
     ctx.strokeStyle=j===2?(i%3===0?gold:'#fafaff'):hue
     ctx.lineWidth=max(.72,sz*[.036,.01,.0025][j])
     ctx.stroke()
    }
    const [u,v]=project(...strokePoint(id,i,n,q*p,t))
    flare(ctx,u,v,sz*(.066+.032*sin(a+5*t)),hue,p*.95)
   }
   // Sparks recede at different depths, then race toward the lens on release.
   for(let i=0;i<154;i++){
    const a=i*2.39996+t*roll,phi=(i*.618+t*.57)%1
    const r=(.19+phi*1.75)*(1+strike)
    const [u,v]=project(cos(a)*r,sin(a)*r,1.39*sin(i*217+t))
    const size=sz*(.003+.011*pow(.5+.5*sin(78*i),5))
    ctx.globalAlpha=sat(sin(phi*PI)*(.67+.24*sin(i+17*t)))
    ctx.fillStyle=i%4===0?gold:hue
    ctx.save();ctx.translate(u,v);ctx.rotate(a+bank)
    if(i%7===0){
     ctx.scale(size*2,size*2);ctx.beginPath()
     for(let j=0;j<8;j++){const z=j%2?.22:1;ctx.lineTo(z*cos(j*PI/4),z*sin(j*PI/4))}ctx.fill()
    }else ctx.fillRect(0,-size*.19,size*(1+strike*8),size*.38)
    ctx.restore()
   }
   ctx.save();ctx.translate(x,y);ctx.rotate(dir)
   const release=exp(-((t-.867)**2)*410),pulse=exp(-((t-.17)**2)*550)
   flare(ctx,0,0,sz*(.21+release*2.3),hue,.67+.28*pulse)
   ctx.scale(1,.022+.108*release)
   flare(ctx,0,0,W*1.5,hue,.33+.53*release+.45*pulse)
   ctx.restore()
   const glow=ctx.createLinearGradient(0,H*.78,0,H*.45)
   glow.addColorStop(0,'transparent');glow.addColorStop(1,hue)
   ctx.globalAlpha=.4*release;ctx.fillStyle=glow;ctx.fillRect(0,0,W,H)
  }
  if(f<1)frame=requestAnimationFrame(draw)
 }
 draw(start)
}
