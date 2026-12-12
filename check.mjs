import assert from 'node:assert/strict'
import {chronicle,tales} from './dist/chronicle.js'
import {skills} from './dist/magic.js'
let data={looted:[],money:0,xp:0}
let saves=0,save=()=>saves++
let a=chronicle(data,save)
assert.equal(skills.length,16)
assert.equal(new Set(skills.flat().map(k=>k.name)).size,48)
assert.ok(!a.advance(0,'n2'))
for(let [i,q] of tales.slice(0,5).entries()){
 for(let [k,,,,guard] of q.steps){
  if(guard==='chests'){
   assert.equal(a.route(i),'treasure')
   assert.ok(!a.advance(i,k));data.looted=[0,1,2]
  }
  if(guard==='forest'){
   assert.ok(!a.advance(i,k));a.kill({i:5});assert.ok(!a.advance(i,k));a.kill({i:4})
  }
  assert.equal(a.route(i),k)
  if(k==='boss')assert.ok(a.kill({i:6}))
  else assert.ok(a.advance(i,k))
  data=JSON.parse(JSON.stringify(data));a=chronicle(data,save)
 }
 assert.ok(a.done(i))
 const n=data.money
 for(let [k] of q.steps)assert.ok(!a.advance(i,k))
 assert.equal(n,data.money)
}
assert.equal(data.money,2480);assert.equal(data.xp,1920)
console.log('Passed quest sequence, reloads, gating and one-time rewards, 48 unique abilities',saves)
