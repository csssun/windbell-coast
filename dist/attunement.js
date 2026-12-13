// Talent indices match cast slots (E, R, Q, J). A crafted charm can be worn by
// many travelers. Each traveler selects exactly one active pattern, or none.
export const charms=[
 {name:'鸣潮佩',effect:'触发反应时的伤害',bonus:12,material:10,base:8},
 {name:'流羽扣',effect:'战技与奥义冷却',bonus:-6,material:11,base:7},
 {name:'磐心印',effect:'普通攻击伤害',bonus:16,material:12,base:2}
]
export const talentCap=4,charmCap=3,talentStep=8
const talentItems=[[4,1],[3,5],[6,2],[0,8]]
export function initTraining(data){
 data.talents??=[]
 data.worn??=[]
 data.patterns??=[]
 for(let i=0;i<data.levels.length;i++){
  data.talents[i]??=[0,0,0,0]
  data.worn[i]??=-1
 }
 for(let j=0;j<charms.length;j++)data.patterns[j]??=0
}
function offer(data,xp,items){
 return {xp,items,ready:data.xp>=xp&&items.every(([m,count])=>data.stock[m]>=count)}
}
export function talentCost(data,i,slot){
 if(!data.levels[i]||!Number.isInteger(slot)||slot<0||slot>3)return null
 const rank=data.talents[i][slot]
 if(rank>=talentCap)return null
 // The first basic-attack talent is attainable before leaving the coast.
 const [base,extra]=talentItems[slot]
 const items=[[base,2+rank]]
 if(rank>0)items.push([extra,rank+1])
 if(rank>=2)items.push([9,rank-1])
 return offer(data,(slot===2?200:100)*(rank+1),items)
}
export function charmCost(data,j){
 const pattern=charms[j],rank=data.patterns[j]
 if(!pattern||!Number.isInteger(j)||rank>=charmCap)return null
 const items=[[pattern.material,3+rank*2],[pattern.base,2+rank]]
 if(rank)items.push([9,rank])
 return offer(data,300*(rank+1),items)
}
function spend(data,cost){
 if(!cost?.ready)return false
 data.xp-=cost.xp
 for(const [m,count] of cost.items)data.stock[m]-=count
 return true
}
export function raiseTalent(data,i,slot){
 if(!spend(data,talentCost(data,i,slot)))return false
 data.talents[i][slot]++
 return true
}
export function forgeCharm(data,i,j){
 if(!data.levels[i]||!spend(data,charmCost(data,j)))return false
 data.patterns[j]++
 if(data.worn[i]===-1)data.worn[i]=j
 return true
}
export function wearCharm(data,i,j){
 if(!data.levels[i]||!Number.isInteger(j)||!charms[j]||!data.patterns[j])return false
 data.worn[i]=data.worn[i]===j?-1:j
 return true
}
function charmBonus(data,i,j){
 return data.worn[i]===j?charms[j].bonus*data.patterns[j]:0
}
export function talentFactor(data,i,slot,reaction){
 const talent=1+(data.talents[i][slot]??0)*talentStep/100
 const bonus=(slot===3?charmBonus(data,i,2):0)+(reaction?.name?charmBonus(data,i,0):0)
 return talent*(1+bonus/100)
}
export function cooldownFactor(data,i,slot){
 return slot===3?1:1+charmBonus(data,i,1)/100
}
