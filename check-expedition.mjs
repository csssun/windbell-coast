import assert from 'node:assert/strict'
import {chronicle,tales,localities,relics,people,places} from './dist/chronicle.js'
import {regions,outposts} from './dist/errands.js'
const campaign=tales.map((t,i)=>t.main?i:null).filter(i=>i!=null)
assert.deepEqual(campaign,[0,5,6,7])
assert.equal(people.length,12)
assert.equal(relics.length,12)
assert.equal(outposts.length,6)
assert.equal(tales.length,14)
let saves=0
const save=()=>saves++
const fresh={money:0,xp:0,looted:[]}
const locked=chronicle(fresh,save)
for(const i of [5,6,7]){
 const key=tales[i].steps[0][0]
 locked.track(i)
 assert.equal(locked.s.track,0)
 assert.ok(!locked.entries(key).includes(i))
 assert.equal(locked.route(i),null)
 assert.equal(locked.advance(i,key),'')
}
let data={money:113,xp:194,looted:[0,1,2],story:{track:0,steps:[7,2,3,2,2],forest:2}}
let story=chronicle(data,save)
assert.equal(story.s.track,5)
assert.deepEqual(story.s.steps.slice(0,5),[7,2,3,2,2])
function reload(){data=structuredClone(data);story=chronicle(data,save)}
for(let i=5;i<tales.length;i++){
 const q=tales[i],money=data.money,xp=data.xp
 assert.ok(!story.locked(i))
 for(const [k,,,,gate] of q.steps){
  if(gate){
   const r=+gate.slice(4)
   const hit=r=>story.kill({home:{x:regions[r][1],z:regions[r][2]}})
   assert.equal(story.route(i),gate)
   assert.ok(!story.advance(i,k))
   hit((r+1)%3);assert.equal(story.s.hunts[r],0)
   hit(r);reload();assert.equal(story.s.hunts[r],1)
   assert.ok(!story.advance(i,k))
   hit(r);hit(r);reload();assert.equal(story.s.hunts[r],2)
  }
  assert.equal(story.route(i),k)
  assert.ok(places[localities[k]])
  assert.ok(story.entries(k).includes(i))
  assert.ok(story.advance(i,k))
  reload()
 }
 assert.ok(story.done(i))
 assert.equal(story.advance(i,q.steps.at(-1)[0]),'')
 assert.equal(data.money,money+q.money)
 assert.equal(data.xp,xp+q.xp)
}
assert.equal(story.route(),null)
console.log('Expedition complete: 3 new chapters, 6 side quests, regional hunts, migration, gating and reloads',saves)
