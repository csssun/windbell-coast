import {forgePanel} from './reliquary.js'
import {materials,sources,destinations,plan,elements} from './resonance.js'
import {charms,talentStep,talentCap,charmCap,talentCost,charmCost,cooldownFactor} from './attunement.js'

const percent=value=>(value>0?'+':'')+value+'%'
const pips=(level,cap)=>'<span class="rankMarks" aria-hidden="true">'+'◆'.repeat(level)+'◇'.repeat(cap-level)+'</span>'

export function training({data,i,tab,name,skills,health,boost,action,guide,portrait}){
 const lv=data.levels[i],worn=data.worn[i],rank=data.mastery[i]
 const tabs=['角色培养','独立天赋','护符工坊','专属武器']
 const pattern=worn<0?'未佩戴':charms[worn].name+' '+data.patterns[worn]+'阶'
 function cost(offer,label,event,n){
  if(!offer)return '<span class="rankMax">已满阶</span>'
  const needs=offer.items.map(([id,count])=>{
   const have=data.stock[id]
   return action('travel',materials[id]+' '+have+'/'+count+' · '+sources[id]+' ↗',destinations[id],have<count?'needed':'')
  }).join('')
  return '<div class="forgeCost">'+action(event,label+' · '+offer.xp+' 阅历'+(data.xp<offer.xp?'（差 '+(offer.xp-data.xp)+'）':''),n,'gold',!offer.ready)+needs+'</div>'
 }
 function overview(){
  const next=plan(data,i),mastery=plan(data,i,true)
  const levelText=next?.items.length?'突破至 Lv.'+(lv+1):'升级至 Lv.'+(lv+1)
  return '<div class="growthRow"><b>生命 '+health+'　基础伤害 ×'+boost.toFixed(2)+'</b>'+
   '<p>每 10 级突破一次，最高 50 级。</p>'+(next?cost(next,levelText,'level',i):'已满级')+'</div>'+
   '<div class="growthRow"><b>技能精研 '+rank+'/5</b>'+pips(rank,5)+
   '<p>三种元素技能伤害 '+percent(rank*10)+(mastery?' → '+percent((rank+1)*10):'')+'</p>'+
   cost(mastery,'精研','master',i)+'</div>'+guide(i)
 }
 function talents(){
  return '<p>每阶提高对应招式伤害 '+talentStep+'%，与精研和护符乘算。</p>'+[3,0,1,2].map(slot=>{
   const ability=skills[slot],rank=data.talents[i][slot]
   const time=ability?Number((ability.cd*cooldownFactor(data,i,slot)).toFixed(2))+' 秒':'物理'
   return '<div class="growthRow"><b>'+'ERQJ'[slot]+' · '+(ability?.name??'普通攻击')+'　'+time+'</b>'+pips(rank,talentCap)+
    '<p>'+(ability?.desc??'长按 J 连续攻击')+'　伤害 '+percent(rank*talentStep)+(rank<talentCap?' → '+percent((rank+1)*talentStep):'')+'</p>'+
    cost(talentCost(data,i,slot),'升至 '+(rank+1)+' 阶','talent',slot)+'</div>'
  }).join('')
 }
 function forge(){
  return '<p>锻造与升阶对全队生效。每人佩戴一枚，多人可选同款。空位自动装备。</p>'+
   charms.map(({name,effect,bonus},j)=>{
    const rank=data.patterns[j],active=worn===j
    return '<div class="growthRow'+(active?' worn':'')+'"><b>'+name+' · '+(active?'已佩戴':rank?rank+' 阶':'未锻造')+'</b>'+pips(rank,charmCap)+
     '<p>'+effect+' '+percent(rank*bonus)+(rank<charmCap?' → '+percent((rank+1)*bonus):'')+'</p>'+
     (rank?action('wear',active?'卸下':'佩戴',j,'wearPattern'):'')+
     cost(charmCost(data,j),rank?'升至 '+(rank+1)+' 阶':'锻造','forge',j)+'</div>'
   }).join('')
 }
 const current=data.team.includes(i)
 const equip=action('equip',i===name.active?'当前出战':current?'切换出战':'替换'+name.lead,i,'',i===name.active)
 const heading='<aside style="'+portrait+'"></aside><h2>'+name.hero+'　<small>'+elements[i]+'系　'+name.rarity+(lv?'　Lv.'+lv:'　未获得')+'</small></h2>'
 const preview=action('preview','技能试演',i)
 if(!lv)return heading+'<div class="row">'+action('star','前往祈星','','gold')+preview+'</div>'+guide(i)+
  skills.map((s,n)=>'<div class="spell"><b>'+'ERQ'[n]+' · '+s.name+'</b>　'+s.cd+' 秒<p>'+s.desc+'</p></div>').join('')
 return heading+'<p class="growthStats">阅历 '+data.xp+'　护符 · '+pattern+'</p>'+
  '<div class="row">'+equip+preview+'</div>'+
  '<div class="growthTabs">'+tabs.map((title,j)=>action('training',title,j,tab===j?'active':'')).join('')+'</div>'+
  '<small>材料显示持有量 / 消耗量，点击前往产地。</small>'+
  [overview,talents,forge,()=>forgePanel(data,i,action,cost,skills)][tab]()
}
