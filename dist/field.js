import * as T from './three.js'
import {regions} from './errands.js'
import {materials,regionMaterial} from './resonance.js'
import {makeFieldArt,shatter} from './field-art.js'

const plants='铃兰 雪莲 蜜棘 月伞菇 红枫苗 熔岩玫瑰 晶簇花 风羽草 珊瑚珠 晨雾茶 金麦穗 日轮花'.split(' ')
const ores='潮纹石 冰镜矿 赤金矿脉 萤石 枫脂岩 黑曜岩 紫晶簇 云母矿 珊瑚石 青玉岩 蜜蜡石 极光矿'.split(' ')
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const coast=[[5,34],[-5,31],[8,27],[-16,42],[-28,21],[-7,49],[-30,40],[-41,24],[-55,16]]
const centers=[['风铃海岸',-22,5],...regions]
export function initField(data){
 data.field??={}
 data.ore??=0
 data.seals??=0
}
export function collect(data,node,now,score){
 if(now<node.readyAt)return ''
 const m=regionMaterial(node.area-1)
 const record=data.field[node.id]??={}
 let extra='',n=1
 if(node.kind==='game'){
  if(!Number.isFinite(score)||score<0)return ''
  const first=!record.cleared
  const seals=first?3:1
  data.seals+=seals
  node.best=record.best=Math.max(record.best||0,score)
  record.cleared=true
  extra=(first?'首胜 · ':'')+'回响印 +'+seals+'　'
 }else if(node.kind==='ore'){
  data.ore+=2
  extra='辉矿 +2　'
 }else n=2
 data.stock[m]+=n
 node.readyAt=record.readyAt=now+(node.kind==='plant'?90000:120000)
 return extra+materials[m]+' +'+n
}
// Pick a flat, empty site with room to approach on foot. IDs never depend on
// graphics settings, and visible models and atlas pins use the same position.
export function fieldSites(land,spots,adv,boxes,enemies,gameNames,data){
 const nodes=[]
 const fixed=[...spots.map(([,x,z])=>({x,z})),...boxes.map(b=>b.p),...[...adv.locations.values()].filter(a=>a.inside<0).map(a=>a.p)]
 for(const [area,[,a,b]] of centers.entries()){
  const hub=area===0?spots[0]:spots[area<=3?6+area:13+2*(area-4)]
  const refs=area===0?coast:[[6,-3],[-6,-6],[9,3],...[0,1,2,3,4,5].map(j=>{
   const t=j*Math.PI/3+area*1.41,r=j%2?46:53
   return [a+Math.sin(t)*r-hub[1],b+Math.cos(t)*r-hub[2]]
  })].map(([x,z])=>[x+hub[1],z+hub[2]])
  for(const [index,[cx,cz]] of refs.entries()){
   const kind=index===0?'game':index%2?'ore':'plant'
   const id=area+'-'+index,record=data.field[id]||{}
   let p
   for(let i=0;i<1600;i++){
    const r=.53*Math.sqrt(i),x=cx+r*Math.cos(i*2.4),z=cz+r*Math.sin(i*2.4)
    const y=land.floorY(x,z),q=new T.Vector3(x,y,z)
    if(y<.65||land.blocked(x,z,-50,1.2)||fixed.some(v=>distance(q,v)<3.2))continue
    if(enemies.some(e=>distance(q,e.home)<(kind==='game'?11:3)))continue
    if(nodes.some(n=>distance(q,n.p)<5.5))continue
    const flat=[[1,0],[-1,0],[0,1],[0,-1]].every(([u,v])=>Math.abs(land.floorY(x+u,z+v)-y)<.52)
    if(flat){p=q;break}
   }
   if(!p)throw Error('No accessible field site '+id)
   const name=kind==='game'?gameNames[area%3]:kind==='ore'?ores[area]:plants[area]
   const item=(kind==='game'?'回响印 / ':kind==='ore'?'辉矿 / ':'')+materials[regionMaterial(area-1)]
   nodes.push({id,area,kind,name,item,p,hp:1,hit:0,best:record.best||0,readyAt:record.readyAt||0})
  }
 }
 return nodes
}
export function createField({scene,cpu,land,spots,adv,boxes,enemies,gameNames,data,save,note,chime}){
 initField(data)
 const nodes=fieldSites(land,spots,adv,boxes,enemies,gameNames,data)
 const effects=[],nearby=[]
 function available(n){return n.kind==='game'||Date.now()>=n.readyAt}
 function update(t,dt,pos){
  nearby.length=0
  for(const n of nodes){
   const d=distance(pos,n.p)
   const visible=d<(cpu?35:62)&&available(n)
   if(!visible){if(n.art)n.art.visible=false;continue}
   if(!n.art){
    n.art=makeFieldArt(n.kind,n.area,cpu)
    n.art.position.copy(n.p)
    scene.add(n.art)
   }
   n.art.visible=true
   n.hit=Math.max(0,n.hit-4*dt)
   n.art.userData.animate?.(t,n.hp,n.hit)
   if(d<16)nearby.push(n)
  }
  for(let j=effects.length-1;j>=0;j--)if(!effects[j](dt))effects.splice(j,1)
 }
 function strike(n,power=1){
  if(!available(n)||n.kind==='game'||n.hit>.48)return false
  n.hit=1
  if(n.kind==='ore'&&(n.hp-=power*.5)>0){
   chime(330,.15);note(n.name+'　裂开了 · 再击一次')
   return true
  }
  n.hp=1
  const result=collect(data,n,Date.now())
  if(!result)return false
  if(n.art)n.art.visible=false
  effects.push(shatter(scene,n.p,n.area,n.kind))
  if(field.target===n)field.target=null
  save();note(result);chime(740,.26);chime(990,.23,.08)
  return true
 }
 function impact(x,z,r,slot,pos){
  let landed=false
  for(const n of nearby){
   if(n.kind!=='ore'||Math.abs(n.p.y-pos.y)>3.2||Math.hypot(x-n.p.x,z-n.p.z)>r+.6)continue
   if(strike(n,slot===3?1:2))landed=true
  }
  return landed
 }
 function nearest(pos){
  return nearby.filter(n=>available(n)&&distance(n.p,pos)<2.85&&Math.abs(pos.y-n.p.y)<2)
   .sort((a,b)=>distance(a.p,pos)-distance(b.p,pos))[0]
 }
 function win(n,score){
  if(field.target===n)field.target=null
  const result=collect(data,n,Date.now(),score)
  n.best=Math.max(n.best,score)
  const record=data.field[n.id]??={}
  record.best=n.best
  save()
  return result||'本轮练习 · 奖励将在 '+Math.ceil((n.readyAt-Date.now())/1000)+' 秒后恢复'
 }
 function blocked(x,z,p){
  return nearby.some(n=>{
   if(n.kind==='plant'||p.y>n.p.y+1||!available(n))return false
   const d=Math.hypot(x-n.p.x,z-n.p.z)
   return d<(n.kind==='game'?1.05:.87)&&d<distance(p,n.p)
  })
 }
 const field={nodes,target:null,nearest,update,impact,strike,win,blocked}
 return field
}
