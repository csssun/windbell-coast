import {regions,regionOf} from './errands.js'
export const elements='风火星冰光木木影木火水光雷岩火影'.split('')
export const colors={风:'#7affd7',火:'#ff996d',星:'#edbbff',冰:'#a9eeff',光:'#ffec87',木:'#bdff79',影:'#c4aeff',水:'#71caff',雷:'#e699ff',岩:'#ffc172'}
const recipes=[
 ['火冰','融雪',2],['火水','汽爆',1.9],['火雷','雷燃',1.85,'引爆'],['火木','燎野',1.7,'灼烧'],
 ['水冰','凝潮',1.45,'冻结'],['水雷','奔流',1.75,'连锁'],['水木','回春',1.4,'治疗'],
 ['冰雷','裂霜',1.45,'易伤'],['星冰','星霜',1.5,'冻结'],['星影','坠星',1.85,'引爆'],
 ['光影','日蚀',2],['星光','晨晖',1.5,'治疗'],['岩火','熔晶',1.7,'护盾'],['木雷','惊蛰',1.8,'连锁'],
 ['火星','星火',1.55,'引爆'],['火光','明烬',1.45,'灼烧'],['火影','暗焰',1.6,'灼烧'],
 ['星木','繁花',1.5,'治疗'],['星水','银河',1.6,'护盾'],['星雷','电陨',1.65,'连锁'],
 ['冰光','雪晖',1.6,'护盾'],['冰木','冬藏',1.5,'冻结'],['冰影','幽寒',1.55,'易伤'],
 ['光木','新芽',1.55,'治疗'],['光水','雨霁',1.55,'治疗'],['光雷','极昼',1.65,'引爆'],
 ['木影','蚀根',1.55,'易伤'],['影水','暗涌',1.55,'易伤'],['影雷','夜闪',1.6,'连锁']
]
const reactions=new Map()
for(const [pair,...effect] of recipes){
 reactions.set(pair,effect)
 reactions.set(pair[1]+pair[0],effect)
}
export function combination(a,b){
 if(!a||!b||a===b)return null
 const recipe=reactions.get(a+b)
 if(recipe)return recipe
 if(a==='风'||b==='风')return ['回旋',1.45,'扩散']
 if(a==='岩'||b==='岩')return ['岩缚',1.4,'护盾']
 return null
}
// Timers use simulation time so menus and cinematics never consume an aura.
export function strike(e,element,t){
 const active=e.until>t?e.aura:null
 const [name,mult=1,effect]=combination(active,element)||[]
 if(!element&&e.brittle>t){
  e.brittle=e.frozen=0
  return {name:'碎冰',factor:2.5*(e.fragile>t?1.2:1)}
 }
 const bonus=e.fragile>t?1.2:1
 if(element){
  e.aura=name?null:element
  e.until=name?0:t+6
 }
 if(effect==='易伤'||effect==='扩散')e.fragile=t+4
 if(effect==='护盾'||effect==='冻结')e.slow=t+3
 if(effect==='冻结'){
  e.brittle=t+3
  if(e.type!==2){
   e.frozen=t+1.8
   e.attack=0
   e.rest=2.15
  }
 }
 return {name,effect,active,factor:mult*bonus,heal:effect==='治疗'}
}
export const materials=['风铃砂','霜髓','赤金矿','萤露','枫珀','窑心炭','鸣晶','云羽','潮珠','星核','晨茶露','穗绒','日冕石']
// Stock index 9 is reserved for the original boss drop in all save versions.
export const regionMaterial=r=>r<8?r+1:r+2
export const sources=['风铃海岸',...regions.map(v=>v[0])]
sources.splice(9,0,'任意首领')
export const destinations=[0,7,8,9,13,15,17,19,21,4,23,25,27]
const affinity={风:7,火:5,星:6,冰:1,光:2,木:4,影:3,水:8,雷:6,岩:2}
export function initialize(data){
 data.stock??=[]
 data.mastery??=[]
 for(let j=0;j<materials.length;j++)data.stock[j]??=0
 for(let i=0;i<elements.length;i++)data.mastery[i]??=0
}
export function lootMaterial(data,e){
 const m=regionMaterial(regionOf(e)),amount=1+e.type
 data.stock[m]+=amount
 if(e.type===2)data.stock[9]++
 return materials[m]+' ×'+amount+(e.type===2?'　星核 ×1':'')
}
export function plan(data,i,skill=false){
 const lv=data.levels[i],rank=data.mastery[i],m=affinity[elements[i]]
 if(!lv||(skill?rank>=5:lv>=50))return null
 const stage=lv/10,items=[]
 if(skill){
  items.push([m,2+rank*2],[0,rank+1])
  if(rank>=2)items.push([9,rank-1])
 }else if(lv%10===0){
  items.push([m,stage*3],[9,stage])
 }
 const xp=skill?180*(rank+1):lv*45+35
 return {xp,items,ready:data.xp>=xp&&items.every(([j,n])=>data.stock[j]>=n)}
}
export function upgrade(data,i,skill=false){
 const p=plan(data,i,skill)
 if(!p?.ready)return false
 data.xp-=p.xp
 for(const [j,n] of p.items)data.stock[j]-=n
 if(skill)data.mastery[i]++
 else data.levels[i]++
 return true
}
