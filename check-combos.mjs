import assert from 'node:assert/strict'
import {createBattle,marks,suggest,effects} from './dist/combos.js'
import {initialize,lootMaterial,elements,combination} from './dist/resonance.js'
import {initTraining,talentFactor} from './dist/attunement.js'
import {comboEffects} from './dist/combo-effects.js'
import {Scene,Vector3} from './dist/three.js'
import {magic} from './dist/magic.js'
// Every distinct pair resolves in both orders and has a UI description.
const roster=[...new Set(elements)]
assert.equal(roster.length,10)
for(const [i,a] of roster.entries())for(const b of roster.slice(i+1)){
 const [name,mult,effect]=combination(a,b)
 assert.deepEqual(combination(a,b),combination(b,a))
 assert.ok(name&&mult>1&&(!effect||effects[effect]))
}
const scene=new Scene()
const pulses=comboEffects(scene)
function setup(...positions){
 const data={levels:Array(16).fill(1)}
 initialize(data)
 initTraining(data)
 const enemies=positions.map(x=>({p:new Vector3(x,0,0),hp:1000,type:0,attack:1}))
 const defeated=[],hits=[],heals=[]
 const battle=createBattle(enemies,{
  maximum:()=>1000,
  power:(caster,slot,reaction)=>talentFactor(data,caster,slot,reaction),
  onDefeat:(e,caster)=>{defeated.push(caster);lootMaterial(data,e)},
  onDamage:(e,value,caster,element,label,secondary)=>hits.push({e,value,caster,element,label,secondary}),
  heal:(amount,caster)=>heals.push([amount,caster]),
  onReaction:(e,name,effect,element,links)=>pulses.show(e.p,element==='火'?'#ff0000':'#eeeeee',effect,links)
 })
 const cast=(caster,t,slot=0,r=.25)=>battle.hit(0,0,r,100,caster,slot,t)
 return {data,enemies,defeated,hits,heals,battle,cast}
}
{
 const {enemies:[e,boss],cast,hits}=setup(0,1)
 boss.type=2
 cast(2,1,0,2)
 cast(3,2,0,2)
 assert.equal(e.attack,0)
 assert.equal(boss.attack,1)
 assert.equal(e.frozen,3.8)
 assert.equal(marks(e,2).trim(),'冻结')
 assert.equal(marks(boss,2).trim(),'可碎冰')
 cast(3,3,3,2)
 assert.equal(hits.at(-1).value,250)
 assert.equal(e.frozen,0)
 cast(3,3.5,3)
 assert.equal(hits.at(-1).value,100)
}
{
 const {cast,enemies:[e],heals,battle}=setup(0)
 cast(10,1)
 cast(5,2)
 assert.deepEqual(heals,[[60,5]])
 cast(1,3)
 cast(13,4)
 assert.equal(battle.absorb(120,5),0)
 assert.equal(battle.shield(5),60)
 assert.equal(battle.absorb(110,6),50)
 cast(13,7)
 cast(2,8)
 assert.equal(battle.shield(15),180)
 assert.equal(battle.shield(16),0)
 assert.equal(marks(e,19),'')
}
{
 const {data,cast,enemies:[e],hits,battle,defeated}=setup(0)
 e.hp=355
 e.type=2
 cast(1,1)
 cast(5,2)
 battle.tick(e,2.9)
 assert.equal(e.hp,85)
 battle.tick(e,3)
 assert.equal(e.hp,50)
 // Changing talents after the hit must not change delayed damage.
 data.talents[5][0]=4
 battle.tick(e,8)
 assert.equal(hits.at(-1).value,35)
 assert.equal(hits.at(-1).caster,5)
 assert.equal(hits.length,5)
 assert.equal(e.hp,0)
 assert.equal(e.burn,null)
 battle.tick(e,9)
 assert.equal(cast(0,9),false)
 assert.deepEqual(defeated,[5])
 assert.equal(data.stock[0],3)
 assert.equal(data.stock[9],1)
 e.hp=1000
 battle.tick(e,40)
 assert.equal(e.hp,1000)
}
{
 const {cast,enemies,hits}=setup(0,7,16,25,34,50)
 cast(10,1)
 cast(12,2)
 assert.deepEqual(hits.map(h=>h.value),[100,175,80,64,51])
 assert.equal(enemies[4].hp,1000)
}
{
 const {cast,enemies,hits,data,defeated}=setup(0,3,6,8)
 enemies[1].hp=80
 data.worn[12]=0
 data.patterns[0]=1
 cast(1,1)
 cast(12,2)
 assert.equal(hits[1].value,Math.round(185*1.12))
 assert.equal(hits[2].value,85)
 assert.deepEqual(defeated,[12])
 assert.equal(enemies[3].hp,1000)
}
{
 const {cast,enemies}=setup(0,4,5)
 enemies[2].aura='水'
 enemies[2].until=5
 cast(1,1)
 const team=[0,1,2,3],cool=team.map(()=>[0,0,0,0])
 assert.match(suggest(enemies[0],2,1,team,cool).text,/4 → E.*融雪/)
 cool[3]=[1,1,1,0]
 cool[2]=[1,1,1,0]
 assert.match(suggest(enemies[0],2,1,team,cool).text,/1 → E.*回旋/)
 cast(0,2)
 assert.equal(enemies[0].fragile,6)
 assert.equal(enemies[1].aura,'火')
 assert.equal(enemies[2].aura,'水')
 assert.equal(suggest(enemies[1],9,1,team,cool),null)
}
// Check that a basic projectile and delayed pulses retain the initiating slot
// and caster after another party member begins casting.
{
 const records=[]
 const fx=magic(scene,()=>0,(...args)=>{records.push(args.slice(-2).join('/'));return true},()=>{})
 const aim=new Vector3(0,0,1)
 fx.cast(0,1,new Vector3(),aim)
 fx.cast(3,3,new Vector3(),aim)
 for(let i=0;i<200;i++)fx.update(1/30)
 assert.deepEqual([...new Set(records)].sort(),['0/1','3/3'])
}
pulses.update(1)
assert.ok(scene.children.filter(o=>o.isMesh).every(m=>!m.visible))
console.log('Reaction control, shatter, shields, periodic and area damage, rewards, skill ownership and HUD hints passed')
