import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {registerHooks} from 'node:module'
import * as T from './dist/three.js'
import {fieldSites} from './dist/field.js'
import {gameNames} from './dist/festival.js'
import {makeFieldArt,shatter} from './dist/field-art.js'
import {routes,passBoxes} from './dist/roads.js'
import {newBoxes,newEnemies} from './dist/provinces.js'
import {ringBoxes,ringEnemies} from './dist/ring.js'

registerHooks({resolve(id,context,next){
 return next(id==='three'?new URL('./dist/three.js',import.meta.url).href:id,context)
}})
const {world,ground,spots}=await import('./dist/land.js')
const {adventure}=await import('./dist/adventure.js')
const {GLTFLoader}=await import('./dist/GLTFLoader.js')
// Load the same town collision meshes as the game, without an HTTP server.
globalThis.self=globalThis
globalThis.fetch=async url=>new Response(await readFile(fileURLToPath(url)))
globalThis.window={addEventListener(){}}
globalThis.document={body:{classList:{toggle(){}}},createElement:()=>({}),querySelector:()=>({append(){},addEventListener(){}})}
GLTFLoader.prototype.loadAsync=async function(file){
 const bytes=await readFile(new URL('./dist/'+file,import.meta.url))
 return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
}
// Use the inline legacy coordinates and the expansion lists, without starting main's render loop.
const main=await readFile(new URL('./dist/main.js',import.meta.url),'utf8')
function coords(name){
 const source=main.split('const '+name+'=[')[1].split(',...')[0]
 return JSON.parse('['+source.replace(/([,-])\./g,'$10.')+']')
}
const caches=[...coords('boxes'),...ringBoxes,...newBoxes,...passBoxes]
const spawns=[...coords('enemies'),...ringEnemies,...newEnemies]
for(const cpu of [true,false]){
 const scene=new T.Scene(),land=await world(scene,cpu)
 function ready(x,z,rad=.5){
  for(let i=0;i<160;i++){
   const a=x+.035*i*Math.sin(i*2.4),b=z+.035*i*Math.cos(i*2.4)
   if(ground(a,b)>.45&&!land.blocked(a,b,-50,rad))return new T.Vector3(a,land.floorY(a,b),b)
  }
  return new T.Vector3(x,ground(x,z),z)
 }
 const boxes=caches.map(([x,z])=>({p:ready(x,z,.85)}))
 const enemies=spawns.map(([x,z])=>({bar:{},home:ready(x,z)}))
 const data={looted:[],field:{}}
 const pos=new T.Vector3()
 const adv=await adventure({pos,scene,cpu,land,ready,data,save(){},boxes,enemies})
 const nodes=fieldSites(land,spots,adv,boxes,enemies,gameNames,data)
 assert.equal(nodes.length,108)
 assert.equal(new Set(nodes.map(n=>n.id)).size,108)
 // A path on the ground requires neither swimming nor climbing. Check both
 // directions of each step, including NPCs, treasure and all permanent scenery.
 function clear(x,z,y){
  return y>.13&&Math.hypot(x,z)<=690&&!land.blocked(x,z,y,.39)&&!adv.occupied(x,z)&&
   !nodes.some(n=>n.kind!=='plant'&&Math.abs(n.p.x-x)<1.05&&Math.hypot(n.p.x-x,n.p.z-z)<(n.kind==='game'?1.05:.87))&&
   !boxes.some(({p})=>Math.abs(x-p.x)<.91&&Math.abs(z-p.z)<.65)
 }
 function segment(x,z,a,b){
  const steps=Math.ceil(Math.hypot(a-x,b-z)*10)
  let prev=land.floorY(x,z)
  for(let i=1;i<=steps;i++){
   const u=x+(a-x)*i/steps,v=z+(b-z)*i/steps,y=land.floorY(u,v)
   if(Math.abs(y-prev)>.32||!clear(u,v,y))return false
   prev=y
  }
  return true
 }
 function reach(area,a,b,label){
  const [,cx,cz]=spots[area===0?0:area<=3?6+area:13+2*(area-4)]
  assert.ok(clear(cx,cz,land.floorY(cx,cz)),'Blocked hub '+area)
  const queue=[[cx,cz,0]],seen=new Set([cx+','+cz])
  while(queue.length&&seen.size<30000){
   const [x,z]=queue.pop()
   const d=Math.hypot(x-a,z-b)
   if(label.startsWith('route ')?d<=1.5&&segment(x,z,a,b):d<=2.5&&Math.abs(land.floorY(x,z)-land.floorY(a,b))<2)return
   for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const X=x+u,Z=z+v,key=X+','+Z
    if(seen.has(key)||!segment(x,z,X,Z))continue
    seen.add(key)
    const d=Math.hypot(X-a,Z-b)
    let i=queue.length
    while(i>0&&queue[i-1][2]<d)i--
    queue.splice(i,0,[X,Z,d])
   }
  }
  assert.fail('Unreachable '+label+' from '+area+' at '+[a,b])
 }
 // Walk from each region hub, then flood-fill each room using the gameplay
 // collision and nearest-interaction functions (including competing prompts).
 for(let i=0;i<14;i++){
  const door=adv.locations.get('d'+i)
  if(i>=3){
   reach(i<6?i+6:i-5,door.out.x,door.out.z,'route '+door.title)
   pos.copy(door.out)
   assert.equal(adv.nearest(),door)
   const site=adv.locations.get('b'+(i<6?i+9:31+5*(i-6)))
   reach(i<6?i+6:i-5,site.p.x,site.p.z,site.title)
   pos.copy(site.p);pos.z+=1.85
   assert.ok(clear(pos.x,pos.z,land.floorY(pos.x,pos.z)))
   assert.equal(adv.nearest(),site)
  }
  const hero=new T.Group()
  adv.switchRoom(i,hero)
  const targets=new Set([...adv.locations.values()].filter(a=>a.inside===i))
  assert.equal(targets.size,8)
  const start=pos.clone(),queue=[[0,0]],seen=new Set()
  while(queue.length&&targets.size){
   const [u,v]=queue.pop(),key=u+','+v
   if(seen.has(key))continue
   seen.add(key)
   pos.set(start.x+u*.1,0,start.z+v*.1)
   if(adv.wall(pos.x,pos.z)||adv.occupied(pos.x,pos.z))continue
   targets.delete(adv.nearest())
   queue.push([u+1,v],[u-1,v],[u,v+1],[u,v-1])
  }
  assert.deepEqual([...targets].map(a=>a.title),[],door.title)
  adv.switchRoom(-1,hero)
  assert.ok(pos.equals(door.out))
  scene.remove(hero)
 }
 console.log('14 halls: 112 reachable prompts and 11 field stations, CPU =',cpu)
 for(const {id,p,area} of nodes){
  assert.ok(p.y>=.65&&!land.blocked(p.x,p.z,-50,1.2),id)
  reach(area,p.x,p.z,id)
 }
 for(const [i,{from,to,points}] of routes.entries()){
  reach(from+1,...points[0],'route '+i)
  reach(to+1,...points.at(-1),'route '+i)
 }
 for(let area=0;area<12;area++){
  for(const kind of ['ore','plant','game']){
   const sites=nodes.filter(n=>n.kind===kind&&n.area===area)
   assert.equal(sites.length,kind==='game'?1:4)
   const model=makeFieldArt(kind,area,cpu)
   model.userData.animate(1,1,0)
   model.updateMatrixWorld()
   let triangles=0,height=0
   const v=new T.Vector3()
   model.traverse(obj=>{
    if(!obj.geometry)return
    const g=obj.geometry,p=g.attributes.position
    for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
    for(let j=0;j<p.count;j++){
     v.fromBufferAttribute(p,j).applyMatrix4(obj.matrixWorld)
     assert.ok(Math.hypot(v.x,v.z)<=.8)
     height=Math.max(height,v.y)
    }
    assert.ok(g.index.array.every(j=>j<p.count))
    triangles+=g.index.count/3
   })
   assert.ok(height>.9&&height<1.8)
   assert.ok(triangles>(cpu?900:3500))
   if(kind==='game')continue
   if(kind==='ore'){
    model.userData.animate(2,.5,1)
    assert.equal(model.getObjectByName('crown').visible,false)
    assert.equal(makeFieldArt(kind,area,cpu).getObjectByName('crown').visible,true)
   }
   const effects=new T.Scene(),tick=shatter(effects,sites[0].p,area,kind)
   assert.ok(tick(.1))
   assert.equal(tick(1),false)
   assert.equal(effects.children.length,0)
  }
 }
 console.log(cpu?'CPU':'WebGL','terrain passed 108 site, 38 road endpoint and 36 model checks')
}
