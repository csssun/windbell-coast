import assert from 'node:assert/strict'
import {elements,combination,strike,initialize,lootMaterial,upgrade,plan,regionMaterial} from './dist/resonance.js'
import {regions} from './dist/errands.js'
assert.equal(elements.length,16)
for(const a of new Set(elements))for(const b of new Set(elements)){
 if(a===b)assert.equal(combination(a,b),null)
 else{
  assert.deepEqual(combination(a,b),combination(b,a))
  assert.ok(combination(a,b)[1]>1)
 }
}
const mob={}
strike(mob,'火',0)
assert.equal(strike(mob,null,2).factor,1)
assert.equal(strike(mob,'冰',5).factor,2)
assert.equal(strike(mob,'冰',5.1).factor,1)
assert.equal(strike(mob,'火',11.2).factor,1)
assert.equal(strike(mob,'风',12).name,'回旋')
assert.equal(strike(mob,null,13).factor,1.2)
assert.equal(strike(mob,'水',16).factor,1)
assert.ok(strike(mob,'木',17).heal)
strike(mob,'水',18)
strike(mob,'冰',19)
assert.equal(mob.slow,22)
const data={levels:[10,0,...Array(14).fill(40)],xp:1000000}
initialize(data)
for(const [i,[,x,z]] of regions.entries()){
 lootMaterial(data,{home:{x,z},type:2})
 assert.equal(data.stock[regionMaterial(i)],3)
}
assert.equal(data.stock[9],regions.length)
assert.ok(upgrade(data,0))
assert.equal(data.levels[0],11)
assert.equal(data.stock[7],0)
assert.equal(data.stock[9],regions.length-1)
const saved=structuredClone(data)
assert.ok(!upgrade(data,0,true))
assert.ok(!upgrade(data,1))
assert.deepEqual(saved,data)
data.stock.fill(1000)
for(let j=0;j<5;j++){
 assert.ok(upgrade(data,0,true))
 initialize(data)
 assert.equal(data.mastery[0],j+1)
}
assert.ok(!upgrade(data,0,true))
for(let j=2;j<16;j++){
 assert.ok(plan(data,j).items.length)
 for(let n=0;n<10;n++)assert.ok(upgrade(data,j))
 assert.ok(!upgrade(data,j))
}
console.log('Element pairs, timers, material drops, upgrade costs and caps passed')
