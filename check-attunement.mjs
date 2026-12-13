import assert from 'node:assert/strict'
import {charms,talentCap,charmCap,initTraining,talentCost,charmCost,raiseTalent,forgeCharm,wearCharm,talentFactor,cooldownFactor} from './dist/attunement.js'
import {materials,sources,destinations,regionMaterial,initialize,lootMaterial} from './dist/resonance.js'
import {regions} from './dist/errands.js'
import {places} from './dist/chronicle.js'
import {createBattle} from './dist/combos.js'

let data={levels:[10,1,0,1,...Array(12).fill(0)],xp:2500,mastery:[3],stock:[2,0,0,0,0,0,0,0,0,7]}
function reload(){
 data=JSON.parse(JSON.stringify(data))
 initialize(data);initTraining(data)
}
function blocked(fn){
 const snapshot=structuredClone(data)
 assert.equal(fn(),false)
 assert.deepEqual(data,snapshot)
}
reload()
assert.equal(data.mastery[0],3)
assert.equal(data.stock[9],7)
assert.equal(data.stock[10],0)
assert.equal(talentFactor(data,0,3),1)
assert.equal(cooldownFactor(data,0,1),1)
assert.equal(data.worn[0],-1)
assert.equal(materials.length,destinations.length)
assert.equal(materials.length,sources.length)
for(const [r,[name,x,z]] of regions.entries()){
 const id=regionMaterial(r)
 assert.equal(sources[id],name)
 assert.equal(places[destinations[id]],name)
 const before=data.stock[id]
 lootMaterial(data,{home:{x,z},type:1})
 assert.equal(data.stock[id],before+2)
}
assert.equal(data.stock[9],7)
for(const j of [0,1,2]){
 blocked(()=>forgeCharm(data,0,j))
 blocked(()=>wearCharm(data,0,j))
}
assert.ok(raiseTalent(data,0,3))
assert.equal(data.xp,2400)
assert.equal(data.stock[0],0)
reload()
assert.equal(talentFactor(data,0,3),1.08)
assert.equal(talentFactor(data,1,3),1)
assert.equal(talentFactor(data,0,2),1)
blocked(()=>raiseTalent(data,0,3))
data.stock.fill(100)
data.xp=0
blocked(()=>raiseTalent(data,0,0))
blocked(()=>forgeCharm(data,0,0))
data.xp=100000
blocked(()=>raiseTalent(data,2,0))
blocked(()=>forgeCharm(data,2,0))
blocked(()=>raiseTalent(data,0,4))
blocked(()=>wearCharm(data,0,-1))
for(let j=0;j<charms.length;j++){
 for(let rank=1;rank<=charmCap;rank++){
  const {xp,items}=charmCost(data,j),before=structuredClone(data)
  assert.ok(forgeCharm(data,0,j))
  reload()
  assert.equal(data.patterns[j],rank)
  assert.equal(data.xp,before.xp-xp)
  for(const [m,n] of items)assert.equal(data.stock[m],before.stock[m]-n)
 }
 blocked(()=>forgeCharm(data,0,j))
 assert.equal(data.worn[0],0)
}
assert.equal(talentFactor(data,0,1),1)
assert.equal(Math.round(talentFactor(data,0,1,{name:'回旋'})*100),136)
assert.equal(Math.round(talentFactor(data,0,3,{name:'碎冰'})*10000),14688)
assert.ok(wearCharm(data,1,0))
assert.equal(data.worn[0],0)
const enemy={hp:1000,p:{x:0,y:0,z:0}}
const noop=()=>{}
const battle=createBattle([enemy],{power:(...args)=>talentFactor(data,...args),onDamage:noop,onDefeat:noop,onReaction:noop})
battle.hit(0,0,1,100,3,0,0)
battle.hit(0,0,1,100,1,0,1)
assert.equal(enemy.hp,628)
assert.ok(wearCharm(data,0,1))
assert.equal(talentFactor(data,0,1,{name:'回旋'}),1)
assert.equal(Math.round(cooldownFactor(data,0,0)*100),82)
assert.equal(cooldownFactor(data,0,3),1)
assert.ok(wearCharm(data,0,2))
assert.equal(cooldownFactor(data,0,0),1)
assert.equal(talentFactor(data,0,3),1.08*1.48)
assert.ok(wearCharm(data,0,2))
assert.equal(data.worn[0],-1)
for(let slot=0;slot<4;slot++){
 while(data.talents[0][slot]<talentCap){
  const {xp,items}=talentCost(data,0,slot),before=structuredClone(data)
  assert.ok(raiseTalent(data,0,slot))
  reload()
  assert.equal(data.xp,before.xp-xp)
  for(const [m,n] of items)assert.equal(data.stock[m],before.stock[m]-n)
 }
 assert.equal(talentFactor(data,0,slot),1.32)
 blocked(()=>raiseTalent(data,0,slot))
}
console.log('All talent slots, charm crafting, shared patterns, combat, material destinations and old saves passed')
