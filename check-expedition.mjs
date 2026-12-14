import assert from 'node:assert/strict'
import {chronicle,tales,localities,relics,people,places} from './dist/chronicle.js'
import {regions,outposts} from './dist/errands.js'
const campaign=tales.map((t,i)=>t.main?i:null).filter(i=>i!=null)
assert.deepEqual(campaign,[0,5,6,7,14,15,16,17,18,29,30,31,32])
assert.equal(people.length,67)
assert.equal(relics.length,36)
assert.equal(outposts.length,22)
assert.equal(tales.length,73)
let saves=0
const save=()=>saves++
const fresh={money:0,xp:0,looted:[]}
const locked=chronicle(fresh,save)
for(const i of campaign.slice(1)){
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
 for(const [j,[k,,,,gate,part]] of q.steps.entries()){
  if(part?.sites){
   // Choose the last destination first, re-enter the journal and confirm
   // that earlier pins, duplicate scans and the other ending are blocked.
   const chosen=part.sites.slice().reverse().slice(0,part.need)
   for(const [key,label,text,verb] of chosen){
    assert.ok(places[localities[key]]&&label&&text&&verb)
    assert.ok(story.entries(key).includes(i))
    story.track(i,key);reload()
    assert.equal(story.route(i),key)
    assert.ok(story.goal(i).includes(label))
    assert.equal(story.detail(i,key)[2],text)
    assert.ok(story.advance(i,key))
    reload()
    assert.ok(!story.advance(i,key))
    assert.ok(!story.entries(key).includes(i))
   }
   assert.deepEqual(story.record(i,j),chosen.map(v=>v[0]))
   assert.equal(story.s.steps[i],j+1)
   for(const [key] of part.sites)assert.ok(!story.advance(i,key))
   continue
  }
  if(part?.question){
   assert.ok(!story.advance(i,k))
   assert.ok(!story.solve(i,k,(part.answer+1)%part.choices.length))
   assert.ok(!story.solve(i,'n0',part.answer))
   assert.ok(!story.solved(i))
   assert.ok(story.solve(i,k,part.answer))
   reload()
   assert.ok(story.solved(i))
   assert.ok(!story.solve(i,k,part.answer))
  }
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
// A returning player can start the sequel without being paid twice.
const legacy={looted:[],money:10,xp:12,story:{track:18,steps:tales.slice(0,29).map(q=>q.steps.length),hunts:Array(8).fill(2)}}
const migrated=chronicle(legacy,save)
assert.equal(migrated.s.track,29)
assert.equal(migrated.route(),'n0')
assert.deepEqual(migrated.s.hunts.slice(8),[0,0,0])
assert.equal(migrated.advance(18,'n0'),'')
assert.equal(legacy.money,10)
assert.equal(legacy.xp,12)
// Two investigations at the same spot require separate interactions.
assert.ok(migrated.advance(29,'n0'))
assert.ok(migrated.advance(29,'n2'))
assert.ok(migrated.advance(29,'n22'))
assert.ok(migrated.advance(33,'n22'))
assert.deepEqual(migrated.entries('l27'),[33,29])
assert.ok(migrated.advance(29,'l27'))
assert.deepEqual(migrated.entries('l27'),[33])
assert.equal(migrated.record(33,1).length,0)
assert.ok(migrated.advance(35,'n23'))
assert.ok(migrated.advance(35,'n27'))
assert.equal(migrated.advance(35,'n9'),'')
assert.deepEqual(migrated.record(35,1),['n27'])
console.log('Expedition complete: 13 chapters, 60 side quests, hunts, puzzles, alternate routes, migration and reloads',saves)
