import {regions} from './errands.js'
import {regionMaterial,materials} from './resonance.js'
import {routes} from './roads.js'
import {relief,left,top,size} from './relief.js'

const areas=[['风铃海岸',-22,5],...regions]
const {abs,min,max,round,hypot}=Math
const namesAt=[[-18,-30],[8,-33],[24,-21],[-24,-29],[-26,-21],[26,-35],[29,-26],[-26,-32],[20,-22],[-14,-28],[-22,-28],[8,-30]]
const clamp=(a,b,c)=>max(b,min(c,a))
const markStyles={
 travel:['地标','#4fcfea','M0-9 7 0 0 9-7 0Z M0-4 -3 0 0 4 3 0Z'],
 quest:['任务','#ffcd54','M0-10 2.6-3 10 0 2.6 3 0 10-2.6 3-10 0-2.6-3Z'],
 chest:['宝箱','#ffb562','M-8-5H8V6H-8Z M-7-1H7V1H-7Z'],
 boss:['首领','#fe8173','M-8-7-3-4H3L8-7 7 3 0 8-7 3Z M-4 0-1 1-3 3Z M4 0 1 1 3 3Z'],
 mob:['魔物','#ed99c5','M0-8 7-3 6 5 0 8-6 5-7-3Z'],
 npc:['人物','#95ebbf','M0-8A4 4 0 1 0 .01-8M-7 7Q-6-4 0 1Q6-4 7 7Z'],
 site:['调查','#c7b2ff','M0-8 8-2 5 7H-5L-8-2Z M0-3-3 2H3Z'],
 ore:['矿脉','#9fdcff','M-3 3-4-4 0-9 4-4 3 3 0 8ZM-4 5-8-2-6-4-3 1ZM4 5 8-2 6-4 3 1Z'],
 plant:['特产','#95ef94','M-1 8Q-1-7 8-8 9 1 2 3L5-3Q0 1 1 8ZM-2 3Q-8 2-8-5-2-5-1 0Z'],
 game:['游艺','#ffce82','M0-9 3-3 9-1 4 3 5 9 0 6-5 9-4 3-9-1-3-3ZM0-4-3 1 0 4 3 1Z'],
 door:['商店','#ffeccc','M0-8 9-1H6V7H2V1H-2V7H-6V-1H-9Z']
}
const paths=Object.fromEntries(Object.entries(markStyles).map(([k,[,,path]])=>[k,new Path2D(path)]))
function symbol(g,k,x,y,r){
 g.save();g.translate(x,y);g.scale(r/11,r/11)
 g.fillStyle='#17344a';g.strokeStyle='#fff1c9';g.lineWidth=1.4
 g.beginPath();g.arc(0,0,11,0,Math.PI*2);g.fill();g.stroke()
 g.fillStyle=markStyles[k][1];g.fill(paths[k],'evenodd');g.restore()
}
function arrow(g,x,y,a,r){
 g.save();g.translate(x,y);g.rotate(-a);g.scale(r,r)
 g.beginPath();g.moveTo(0,-1.2);g.lineTo(.75,.85);g.lineTo(0,.54);g.lineTo(-.75,.85);g.closePath()
 g.strokeStyle='#fff';g.lineWidth=.24;g.stroke();g.fillStyle='#0f6ae6';g.fill();g.restore()
}
function nearest(x,z){
 let best=Infinity,index=0
 areas.forEach(([,u,v],i)=>{
  const d=(u-x)**2+(v-z)**2
  if(d<best){best=d;index=i}
 })
 return index
}
function label(g,name,x,y,px){
 g.font='bold '+px+'px "Songti SC","SimSun",serif'
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 g.strokeStyle='#16394dcc';g.lineWidth=px*.23;g.strokeText(name,x,y)
 g.fillStyle='#fff8e1';g.fillText(name,x,y)
 return g.measureText(name).width/2
}
export function atlas({ground,road,land,spots,data,adv,boxes,enemies,species,position,heading,field={nodes:[]}}){
 const {chart,detail}=relief({areas,ground,road,land,routes})
 const toggles=new Set(['travel','quest'])
 function status(node){
  const left=Math.max(0,Math.ceil((node.readyAt-Date.now())/1000))
  const time=left?Math.floor(left/60)+'分'+left%60+'秒':''
  if(node.kind==='game')return (node.best?'最佳 '+node.best+' 分':'尚未通关')+(time?' · 奖励 '+time+' 后恢复':'')
  return time?time+' 后刷新':node.kind==='ore'?'可开采':'可采集'
 }
 function unavailable(p){return p.node&&p.kind!=='game'&&p.node.readyAt>Date.now()}
 const travel=spots.map(([name,x,z],n)=>({name,x,z,n,kind:'travel',region:nearest(x,z)}))
 function mapPos(){return adv.room<0?position:adv.locations.get('d'+adv.room).out}
 function mini(el){
  const g=el.getContext('2d'),s=4.35,p=mapPos()
  g.save();g.translate(el.width/2-p.x*s,el.height/2-p.z*s)
  g.drawImage(chart,left*s,top*s,size*s,size*s)
  for(const b of boxes)if(!data.looted.includes(b.i)&&abs(b.p.x-p.x)<45&&abs(b.p.z-p.z)<45)symbol(g,'chest',s*b.p.x,s*b.p.z,9)
  for(const e of enemies)if(e.hp>0&&abs(e.p.x-p.x)<45&&abs(e.p.z-p.z)<45)symbol(g,e.type===2?'boss':'mob',s*e.p.x,s*e.p.z,e.type===2?12:8)
  for(const a of travel)if(abs(a.x-p.x)<45&&abs(a.z-p.z)<45)symbol(g,'travel',s*a.x,s*a.z,11)
  const now=Date.now()
  for(const node of field.nodes){
   if(node===field.target||node.kind!=='game'&&node.readyAt>now)continue
   const {x,z}=node.p
   if(abs(x-p.x)<45&&abs(z-p.z)<45)symbol(g,node.kind,x*s,z*s,node.kind==='game'?12:9)
  }
  adv.symbols(g,s,false)
  if(field.target){
   const node=field.target,dx=(node.p.x-p.x)*s,dz=(node.p.z-p.z)*s
   const q=min(1,(el.width/2-22)/max(.01,hypot(dx,dz)))
   const x=p.x*s+dx*q,y=p.z*s+dz*q
   g.save();g.strokeStyle='#ffe0a7';g.setLineDash([5,5]);g.lineWidth=3
   g.beginPath();g.moveTo(p.x*s,p.z*s);g.lineTo(x,y);g.stroke();g.restore()
   symbol(g,node.kind,x,y,17)
  }
  arrow(g,p.x*s,p.z*s,heading(),19)
  g.restore()
 }
 function panel(){
  const filters=Object.entries(markStyles).map(([key,[name,color,path]])=>
   '<button data-layer="'+key+'" aria-pressed="'+toggles.has(key)+'"><svg viewBox="-12 -12 24 24"><circle r="11" fill="#17344a"/><path d="'+path+'" fill-rule="evenodd" fill="'+color+'"/></svg>'+name+'</button>').join('')
  return `<div class="gazette">
   <div class="mapWindow">
    <canvas id="chart" aria-label="晴岚纪世界地图，拖动平移，滚轮或双指缩放"></canvas>
    <div class="mapScale"><span></span><b></b></div>
    <div class="mapTools">
     <button data-atlas="all">全境</button><button data-atlas="here">我的位置</button><button data-atlas="quest">追踪任务</button>
    </div>
    <div class="mapZoom"><button data-atlas="plus" aria-label="放大">＋</button><button data-atlas="minus" aria-label="缩小">−</button></div>
    <div class="mapCompass">N<svg viewBox="-20 -20 40 40"><circle r="14" fill="none" stroke="currentColor"/><path d="M0-20 5 0 0 20-5 0Z" fill="#d9eafa"/><path d="M0-20 5 0H-5Z" fill="#ef9465"/></svg></div>
    <div class="mapTip" hidden></div>
   </div>
   <div class="mapIndex">
    <input type="search" autocomplete="off" placeholder="搜索地名、材料、人物或小游戏" aria-label="地图搜索">
    <div class="mapFilters">${filters}</div>
    <div class="mapResults"></div>
   </div>
  </div>`
 }
 function bind(){
  const root=document.querySelector('.gazette'),el=root.querySelector('#chart'),g=el.getContext('2d')
  const result=root.querySelector('.mapResults'),input=root.querySelector('input'),tip=root.querySelector('.mapTip')
  const here=mapPos(),target=adv.relevant(adv.story.s.track,true)
  const pins=[]
  for(const node of field.nodes){
   const {kind,name,item,p,area}=node
   const pin={kind,name,item,node,region:area,x:p.x,z:p.z}
   if(kind==='game')pins.unshift(pin);else pins.push(pin)
  }
  pins.push(...travel)
  for(const e of enemies)if(e.hp>0)pins.push({kind:e.type===2?'boss':'mob',name:species[e.kind]+' · Lv.'+e.level,x:e.p.x,z:e.p.z})
  for(const b of boxes)if(!data.looted.includes(b.i))pins.push({kind:'chest',name:b.pass?b.pass.name+' · 行旅宝箱':['铜纹宝箱','银辉宝箱','星耀宝箱'][b.type],item:b.pass?[b.pass.from,b.pass.to].map(r=>materials[regionMaterial(r)]).join(' / '):null,x:b.p.x,z:b.p.z})
  for(const a of adv.locations.values()){
   const marker=a.inside===-1?a:adv.locations.get('d'+a.inside)
   const kind={n:'npc',l:'site',b:'site',d:'door'}[a.key[0]]
   if(kind)pins.push({kind,name:a.title,x:marker.p.x,z:marker.p.z,door:marker.key[0]==='d'?+marker.key.slice(1):null,n:+a.key.slice(1)})
  }
  if(target)pins.push({kind:'quest',name:target.title,x:target.p.x,z:target.p.z,door:target.key[0]==='d'?+target.key.slice(1):null})
  else root.querySelector('[data-atlas="quest"]').disabled=true
  const distance=p=>round(hypot(here.x-p.x,here.z-p.z))
  const atlasAreas=areas.map(([name,x,z],region)=>({name,x,z,region,kind:'region',item:materials[regionMaterial(region-1)]}))
  const byDistance=[...pins].sort((a,b)=>distance(a)-distance(b))
  const entries=[...atlasAreas,...byDistance]
  const closest=p=>travel.reduce((a,b)=>hypot(a.x-p.x,a.z-p.z)<hypot(b.x-p.x,b.z-p.z)?a:b)
  let width,height,base,s,cx,cz,active=null,selected=null
  const hit=[]
  function render(){
   tip.hidden=true;hit.length=0
   cx=clamp(cx,left,left+size);cz=clamp(cz,top,top+size)
   const X=x=>width/2+(x-cx)*s,Y=z=>height/2+(z-cz)*s
   g.fillStyle='#1a4564';g.fillRect(0,0,width,height)
   g.drawImage(chart,X(left),Y(top),size*s,size*s)
   detail(g,cx,cz,width,height,s)
   const wide=s<1.38
   for(const p of atlasAreas){
    const [dx,dz]=namesAt[p.region]
    const x=X(p.x+dx),y=Y(p.z+dz)
    if(selected&&hypot(selected.x-p.x,selected.z-p.z)*s<90)continue
    if(x<-90||x>width+90||y<0||y>height||s>3.5)continue
    const r=label(g,p.name,x,y,clamp(13+(s-.4)*9,13,22))
    hit.push({x,y,r,h:12,p})
   }
   const occupied=[]
   const labels=hit.slice()
   const tracking=field.target&&pins.find(p=>p.node===field.target)
   const ordered=tracking?[tracking,...pins.filter(p=>p!==tracking)]:pins
   for(const p of ordered){
    if(p===selected||(!toggles.has(p.kind)&&!(p.node&&p.node===field.target)))continue
    if(selected&&hypot(p.x-selected.x,p.z-selected.z)*s<40)continue
    if(wide&&p.kind==='travel'&&p!==travel.find(q=>q.region===p.region))continue
    const x=X(p.x),y=Y(p.z)
    if(x<-15||x>width+15||y<-15||y>height+15)continue
    const r=wide?7:p.kind==='quest'?14:p.kind==='travel'?12:9
    if(p.kind!=='quest'){
     if(p!==tracking&&labels.some(t=>abs(t.x-x)<t.r+r&&abs(t.y-y)<t.h+r))continue
     if(occupied.some(([u,v,size])=>hypot(x-u,y-v)<r+size+1))continue
    }
    occupied.push([x,y,r])
    if(unavailable(p))g.globalAlpha=.42
    symbol(g,p.kind,x,y,r)
    g.globalAlpha=1
    if(p.node&&p.node===field.target){
     g.strokeStyle='#ffefb1';g.lineWidth=2;g.beginPath();g.arc(x,y,r+3,0,Math.PI*2);g.stroke()
    }
    hit.push({x,y,h:r+3,r:r+3,p})
    if(s>2.4&&p.kind==='travel'){
     const w=label(g,p.name,x,y-23,14)
     hit.push({x,y:y-23,r:w,h:9,p});labels.push(hit.at(-1))
    }
   }
   if(selected){
    const x=X(selected.x),y=Y(selected.z)
    g.strokeStyle='#fff4aa';g.lineWidth=2;g.beginPath();g.arc(x,y,20,0,Math.PI*2);g.stroke()
    symbol(g,selected.kind,x,y,15)
    label(g,selected.name,x,y-35,16)
    hit.push({x,y,h:20,r:20,p:selected})
   }
   arrow(g,X(here.x),Y(here.z),heading(),13)
   const meters=[200,100,50,25,10,5].find(n=>n*s<110)||5
   root.querySelector('.mapScale span').style.width=meters*s+'px'
   root.querySelector('.mapScale b').textContent=meters+' m'
  }
  function center(x,z,span){
   cx=x;cz=z;s=clamp(min(width,height)/span,base,14);render()
  }
  const row=(p,note)=>'<button data-point="'+entries.indexOf(p)+'"><span>'+p.name+'</span><small>'+note+'</small></button>'
  function current(p){
   return '<span data-cool="'+entries.indexOf(p)+'">'+status(p.node)+'</span>'
  }
  function fieldRow(p){
   return '<button data-point="'+entries.indexOf(p)+'" class="fieldRow"><span><b style="color:'+markStyles[p.kind][1]+'">'+p.name+'</b><small>'+areas[p.region][0]+' · '+current(p)+'</small></span><small>'+distance(p)+' m</small></button>'
  }
  function list(){
   const term=input.value.trim()
   if(term){
    const matches=entries.filter(p=>p.name.includes(term)||p.item?.includes(term)||(p.kind==='boss'&&'星核'.includes(term))||markStyles[p.kind]?.[0].includes(term)||(p.kind==='game'&&'小游戏'.includes(term)))
    result.innerHTML='<h3>匹配结果 · '+matches.length+'</h3>'+matches.map(p=>p.node?fieldRow(p):row(p,p.item||distance(p)+' m')).join('')
   }else if(active===null){
    const localFields=byDistance.filter(p=>p.node&&toggles.has(p.kind))
    const tracking=pins.find(p=>p.node&&p.node===field.target)
    result.innerHTML=(tracking?'<h3>正在引路</h3>'+fieldRow(tracking):'')+'<h3>十二境　·　选择区域</h3>'+atlasAreas.map(p=>row(p,p.item)).join('')+(localFields.length?'<h3>附近采集与游艺</h3>'+localFields.slice(0,8).map(fieldRow).join(''):'')
   }else{
    const a=atlasAreas[active],local=travel.filter(p=>p.region===active)
    const nearby=[]
    for(const {from,to} of routes){
     if(from+1===active||to+1===active){
      const b=atlasAreas[from+1===active?to+1:from+1]
      if(b&&!nearby.includes(b))nearby.push(b)
     }
    }
    const visits=local.filter(p=>data.visits.includes(p.n)).length
    let info=''
    if(selected){
     const dest=closest(selected)
     info='<div class="mapSelection"><b>'+selected.name+'</b> · '+distance(selected)+' m'
     if(selected.node){
      const tracking=field.target===selected.node
      info+='<p>'+a.name+' · '+current(selected)+'</p><p>'+selected.item+'</p>'
      info+=tracking?'<button data-atlas="cancel">取消引路</button>':'<button data-atlas="guide" data-do="close">从当前位置引路</button>'
     }
     if(selected.door!=null)info+='<button data-do="doorway" data-n="'+selected.door+'">传送至门前</button>'
     else info+='<button data-atlas="land" data-do="travel"  data-n="'+dest.n+'">传送至'+dest.name+(selected.node?'并引路':'')+'</button>'
     info+='</div>'
    }
    result.innerHTML=info+'<h3>'+a.name+' · '+visits+'/'+local.length+'</h3><p>本地材料　'+a.item+' × '+data.stock[regionMaterial(active-1)]+'</p>'+
     local.map(p=>'<button data-do="travel" data-n="'+p.n+'"><span>'+(data.visits.includes(p.n)?'✦':'◇')+' '+p.name+'</span><small>传送 · '+distance(p)+' m</small></button>').join('')+
     (active===0?pins.filter(p=>p.kind==='door').map(p=>'<button data-do="doorway" data-n="'+p.n+'">'+p.name+'<small>门前</small></button>').join(''):'')+
     '<h3>采集与游艺</h3>'+byDistance.filter(p=>p.node&&p.region===active).map(fieldRow).join('')+
     (nearby.length?'<h3>相邻路网</h3>'+nearby.map(p=>row(p,'查看')).join(''):'')
   }
   result.scrollTop=0
  }
  function focus(p){
   input.value=''
   selected=p&&p.kind!=='region'?p:null
   active=p?p.region??nearest(p.x,p.z):null
   list()
   if(!p)center(-120,-102,1040)
   else center(p.x,p.z,selected?138:244)
  }
  function resize(){
   const ratio=min(2,devicePixelRatio),last=base
   width=el.clientWidth;height=el.clientHeight
   el.width=round(width*ratio);el.height=round(height*ratio)
   g.setTransform(ratio,0,0,ratio,0,0)
   base=min(width,height)/1040
   if(last){s=clamp(s*base/last,base,14);render()}else focus(null)
  }
  function zoom(f,x=width/2,y=height/2){
   const next=clamp(s*f,base,14)
   cx+=(x-width/2)*(1/s-1/next);cz+=(y-height/2)*(1/s-1/next)
   s=next;render()
  }
  input.oninput=list
  input.onkeydown=e=>{
   e.stopPropagation()
   if(e.key==='Escape'){input.value='';input.blur();list()}
   if(e.key==='Enter'&&!e.isComposing)result.querySelector('[data-point]')?.click()
  }
  root.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.point!=null)return focus(entries[+b.dataset.point])
   if(b.dataset.layer){
    const key=b.dataset.layer
    if(toggles.has(key))toggles.delete(key);else toggles.add(key)
    b.setAttribute('aria-pressed',toggles.has(key))
    if(selected?.kind===key&&!toggles.has(key))selected=null
    list()
    render()
   }
   switch(b.dataset.atlas){
    case 'cancel':field.target=null;list();render();return
    case 'land':case 'guide':if(selected?.node)field.target=selected.node;return
    case 'all':return focus(null)
    case 'here':focus(atlasAreas[nearest(here.x,here.z)]);return center(here.x,here.z,188)
    case 'quest':return focus(pins.find(p=>p.kind==='quest'))
    case 'plus':return zoom(1.5)
    case 'minus':return zoom(1/1.5)
   }
  }
  // Keep the terrain point under the cursor fixed while zooming.
  const local=e=>{const r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  const pick=(x,y)=>hit.findLast(h=>abs(x-h.x)<=h.r&&abs(y-h.y)<=h.h)?.p
  const pointers=new Map()
  let moved=0
  el.onwheel=e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-200,200)*.002),...local(e))}
  el.onpointerdown=e=>{
   el.setPointerCapture(e.pointerId)
   pointers.set(e.pointerId,local(e))
   moved=pointers.size>1?10:0
  }
  el.onpointermove=e=>{
   const [x,y]=local(e),prev=pointers.get(e.pointerId)
   if(!prev){
    const p=pick(x,y)
    el.style.cursor=p?'pointer':'grab';tip.hidden=!p
    if(p){
     tip.textContent=p.name+' · '+distance(p)+' m'+(p.node?' · '+status(p.node):'')
     tip.style.left=clamp(x+12,0,width-tip.offsetWidth)+'px'
     tip.style.top=max(0,y-40)+'px'
    }
    return
   }
   const dx=x-prev[0],dy=y-prev[1]
   moved+=hypot(dx,dy)
   pointers.set(e.pointerId,[x,y])
   if(pointers.size===2){
    const [u,v]=[...pointers.values()].find(q=>q!==pointers.get(e.pointerId))
    zoom(hypot(x-u,y-v)/max(1,hypot(prev[0]-u,prev[1]-v)),u,v)
   }else{
    cx-=dx/s;cz-=dy/s;render()
   }
  }
  el.onpointerleave=()=>tip.hidden=true
  el.onpointercancel=e=>pointers.delete(e.pointerId)
  el.onpointerup=e=>{
   pointers.delete(e.pointerId)
   if(moved>=6)return
   const [x,y]=local(e),p=pick(x,y)
   if(p)focus(p)
   else if(s<1.38)focus(atlasAreas[nearest(cx+(x-width/2)/s,cz+(y-height/2)/s)])
  }
  resize()
  const observer=new ResizeObserver(()=>{
   if(!el.isConnected)observer.disconnect()
   else if(width!==el.clientWidth||height!==el.clientHeight)resize()
  })
  observer.observe(el)
  // Update only timers, retaining the scroll position and focused button.
  let cooling=field.nodes.filter(n=>n.readyAt>Date.now())
  if(cooling.length){
   const tick=setInterval(()=>{
    if(!el.isConnected){clearInterval(tick);return}
    for(const text of result.querySelectorAll('[data-cool]')){
     const next=status(entries[text.dataset.cool].node)
     if(text.textContent!==next)text.textContent=next
    }
    const remaining=cooling.filter(n=>n.readyAt>Date.now())
    if(cooling.length!==remaining.length)render()
    cooling=remaining
    if(!cooling.length)clearInterval(tick)
   },1000)
  }
 }
 return {mini,panel,bind}
}
