import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from './dist/three.js'
import {places} from './dist/chronicle.js'
import {outposts,devices} from './dist/errands.js'
import {routes,passBoxes} from './dist/roads.js'
import {newBoxes,newEnemies} from './dist/provinces.js'
import {ringBoxes,ringEnemies} from './dist/ring.js'
registerHooks({resolve(id,context,next){
 return next(id==='three'?new URL('./dist/three.js',import.meta.url).href:id,context)
}})
const {expansion,anchors,bridges,islands}=await import('./dist/archipelago.js')
assert.deepEqual(anchors.map(a=>a[0]),places.slice(7))
assert.equal(bridges.length,3)
for(const cpu of [true,false]){
 const world=expansion(new T.Scene(),cpu,new T.MeshStandardMaterial())
 function check(x,z,prev){
  const y=world.floorY(x,z,-10)
  assert.ok(y>.13&&!world.blocked(x,z,y,.39),[x,z,y].join(','))
  if(prev!=null)assert.ok(Math.abs(y-prev)<.33,[x,z,y,prev].join(','))
  return y
 }
 for(const [x,z,u,v,n] of bridges){
  let h
  for(let j=0;j<=(n+29)*10;j++)h=check(x+u*j/10,z+v*j/10,h)
 }
 assert.equal(routes.length,19)
 for(const {points} of routes.slice(3)){
  let h
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[a,b]=points[i]
   const steps=Math.ceil(Math.hypot(a-x,b-z)/.105)
   for(let j=0;j<=steps;j++)h=check(x+(a-x)*j/steps,z+(b-z)*j/steps,h)
  }
 }
 for(const [a,b] of islands){
  let y
  for(let j=0;j<3600;j++)y=check(a+51*Math.cos(j*Math.PI/1800),b+51*Math.sin(j*Math.PI/1800),y)
 }
 for(const [,x,z] of [...anchors,...outposts,...devices])check(x,z)
 for(const [x,z] of [...ringBoxes,...ringEnemies,...newBoxes,...newEnemies,...passBoxes])check(x,z)
 // Flood the walkable surface from each ring. Sample every movement substep,
 // keeping a route usable in both directions even at cliff edges.
 for(const [cx,cz] of islands.slice(3)){
  const queue=[[cx,cz+51]],key=(x,z)=>(x-cx+90)*181+z-cz+90
  const seen=new Set([key(cx,cz+51)])
  for(const [x,z] of queue){
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const X=x+u,Z=z+v,k=key(X,Z)
    if(seen.has(k)||Math.hypot(X-cx,Z-cz)>73)continue
    const h=world.floorY(X,Z,-10)
    if(h<.13||world.blocked(X,Z,h,.39))continue
    let prev=world.floorY(x,z,-10),pass=true
    for(let j=1;j<=10;j++){
     const y=world.floorY(x+u*j/10,z+v*j/10,-10)
     if(y<.13||Math.abs(y-prev)>.31){pass=false;break}
     prev=y
    }
    if(pass){queue.push([X,Z]);seen.add(k)}
   }
  }
  for(const [x,z] of [...anchors,...outposts,...devices].map(q=>q.slice(1)).concat(ringBoxes,ringEnemies,newBoxes,newEnemies)){
   if(Math.hypot(x-cx,z-cz)<73)assert.ok(seen.has(key(x,z)),'Unreachable '+x+','+z)
  }
 }
}
console.log('Both terrain resolutions passed circuit and destination checks')
