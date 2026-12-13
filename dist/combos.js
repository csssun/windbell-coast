import {elements,combination,strike} from './resonance.js'

// A reaction can hit several targets, but only the original skill applies a new
// reaction. Resolve every primary before spreading elements to avoid dependence
// on the order of monsters in the save.
export function createBattle(enemies,{power,maximum,heal,onDamage,onDefeat,onReaction}){
 let guard=0,expires=0
 function damage(e,amount,caster,element,label,secondary,reaction){
  if(e.hp<=0)return
  const value=Math.max(1,Math.round(amount))
  e.hp=Math.max(0,e.hp-value)
  e.hurt=.28
  onDamage(e,value,caster,element,label,secondary,reaction)
  if(!e.hp){
   e.burn=null
   e.aura=null
   e.until=e.fragile=e.slow=e.frozen=e.brittle=0
   onDefeat(e,caster)
  }
 }
 function nearby(origin,visited,radius){
  return enemies.filter(e=>e.hp>0&&!visited.has(e)&&distance(origin,e)<=radius)
 }
 function distance(a,b){
  return Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z,a.p.y-b.p.y)
 }
 function trigger({e,reaction,base},caster,element,t){
  const {name,effect,active}=reaction
  const links=[]
  if(effect==='治疗')heal(Math.round(maximum(caster)*.06),caster)
  if(effect==='护盾'){
   guard=Math.max(shield(t),Math.round(maximum(caster)*.18))
   expires=t+8
  }
  if(effect==='灼烧'&&e.hp>0){
   e.burn={next:t+1,left:4,damage:base*.35,caster}
  }
  if(effect==='引爆'||effect==='扩散'){
   const spread=effect==='扩散',a=element==='风'?active:element
   for(const other of nearby(e,new Set([e]),spread?8:6)){
    if(spread&&!(other.until>t)){other.aura=a;other.until=t+6}
    damage(other,base*(spread?.45:.85),caster,a,effect,true)
   }
  }
  if(effect==='连锁'){
   let origin=e
   const visited=new Set([e])
   for(let step=0;step<3;step++){
    const next=nearby(origin,visited,10).sort((a,b)=>distance(origin,a)-distance(origin,b))[0]
    if(!next)break
    links.push([origin.p,next.p])
    visited.add(next)
    damage(next,base*.8**(step+1),caster,'雷',effect,true)
    origin=next
   }
  }
  onReaction(e,name,effect,element,links)
 }
 function hit(x,z,r,dmg,caster,slot,t){
  const element=slot===3?null:elements[caster],reactions=[]
  let landed=false
  for(const e of enemies){
   if(e.hp<=0||Math.hypot(x-e.p.x,z-e.p.z)>=r+.54)continue
   landed=true
   const reaction=strike(e,element,t)
   const base=dmg*power(caster,slot,reaction)
   damage(e,base*reaction.factor,caster,element,reaction.name,false,reaction)
   if(reaction.name)reactions.push({e,reaction,base:dmg*power(caster,slot,{})})
  }
  for(const event of reactions)trigger(event,caster,element,t)
  return landed
 }
 function tick(e,t){
  const burn=e.burn
  if(!burn)return
  while(e.hp>0&&burn.left&&t>=burn.next){
   burn.left--;burn.next++
   damage(e,burn.damage,burn.caster,'火','灼烧',true)
  }
  if(!burn.left||!e.hp)e.burn=null
 }
 function shield(t){return t<expires?guard:0}
 function absorb(n,t){
  const blocked=Math.min(n,shield(t))
  guard-=blocked
  return n-blocked
 }
 return {hit,tick,shield,absorb}
}

export const effects={
 '引爆':'6 米内其他目标受到基础伤害的 85%。',
 '扩散':'目标易伤 4 秒，后续承伤 +20%。8 米内其他目标受到 45% 伤害，未附着的目标沾染另一元素。',
 '连锁':'跳向 10 米内最近的新目标，最多 3 次，每跳保留 80% 伤害。',
 '灼烧':'每秒追加 35% 基础伤害，持续 4 秒，再次触发刷新。',
 '冻结':'打断非首领并定身 1.8 秒。所有目标减速 62%，3 秒内普攻可碎冰，造成 2.5 倍伤害并解冻。',
 '易伤':'后续承伤 +20%，持续 4 秒。',
 '护盾':'全队共享施法者生命上限 18% 的护盾，持续 8 秒，不叠加。目标减速 62% 持续 3 秒。',
 '治疗':'为触发者回复 6% 最大生命。'
}

export function marks(e,t){
 const aura=e.until>t?e.aura+Math.ceil(e.until-t)+'s ':''
 const ice=e.frozen>t?'冻结 ':e.brittle>t?'可碎冰 ':e.slow>t?'迟缓 ':''
 return aura+ice+(e.fragile>t?'易伤 ':'')+(e.burn?'灼烧 ×'+e.burn.left:'')
}

// Suggest a currently usable skill against the same target the cast will aim at.
export function suggest(e,t,id,team,cool){
 if(!e)return null
 if(e.brittle>t)return {text:'J 普攻 · 碎冰 ×2.5',element:'冰'}
 if(!(e.until>t))return null
 let best=null
 for(const [n,hero] of team.entries()){
  const b=elements[hero],recipe=combination(e.aura,b)
  if(!recipe)continue
  const k=cool[hero].findIndex((cd,k)=>k<3&&cd<=0)
  if(k<0)continue
  const [name,mult]=recipe
  if(!best||mult>best.mult){
   const swap=hero===id?'':(n+1)+' → '
   best={text:swap+'ERQ'[k]+'　'+e.aura+' + '+b+' · '+name+' ×'+mult,element:b,mult}
  }
 }
 return best
}
