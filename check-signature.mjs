import assert from 'node:assert/strict'
import {initialize,elements,strike,regionMaterial} from './dist/resonance.js'
import {initField,collect} from './dist/field.js'
import {initSignatures,refine,signatureFactor,signatureCost,attune,affinity,catalysts,origins} from './dist/signature.js'
import {makeSignature,signatureNames} from './dist/signature-art.js'

function restore(data){
 initialize(data)
 initField(data)
 initSignatures(data)
 return data
}
const data=restore({levels:[1],looted:[3],xp:120})
const ore={id:'0-1',kind:'ore',area:0,readyAt:0}
assert.ok(!refine(data,0))
assert.ok(collect(data,ore,1))
assert.equal(collect(data,ore,2),'')
assert.ok(refine(data,0))
assert.deepEqual([data.xp,data.ore,data.stock[0]],[0,0,0])
assert.ok(!attune(data,0,1))
const plant={id:'9-2',area:9,kind:'plant',readyAt:0}
collect(data,plant,1)
assert.equal(data.stock[10],2)
assert.equal(plant.readyAt,90001)
const game={id:'11-0',area:11,kind:'game',readyAt:0}
assert.equal(collect(data,game,100,-1),'')
assert.ok(collect(data,game,100,500))
assert.equal(collect(data,game,101,500),'')
assert.equal(data.seals,3)
assert.ok(collect(data,game,120100,300))
assert.deepEqual([data.seals,game.best,data.stock[12]],[4,500,2])
assert.deepEqual(restore(JSON.parse(JSON.stringify(data))),data)
assert.equal(new Set(signatureNames).size,16)
for(let i=0;i<16;i++){
 const d=restore({levels:[],ore:30,seals:10,xp:1800})
 const material=regionMaterial(origins[i]-1)
 d.stock[material]=25
 d.stock[9]=3
 assert.equal(signatureCost(d,i),null)
 d.levels[i]=1
 const enemy={}
 strike(enemy,catalysts[i],0)
 const reaction=strike(enemy,elements[i],1)
 assert.ok(reaction.name)
 for(let k=1;k<=5;k++){
  const prev=structuredClone(d)
  d.ore=0
  assert.ok(!refine(d,i))
  d.ore=prev.ore
  assert.deepEqual(prev,d)
  assert.ok(refine(d,i))
  const base=1+k*.05,echo=k>=3?1.2:1
  assert.equal(signatureFactor(d,i,affinity[i],reaction),base*(k>=2?1+k*.07:1)*echo)
  if(k>=2){
   assert.ok(attune(d,i,1))
   assert.equal(signatureFactor(d,i,0,reaction),base*(1+k*.05)*echo)
   assert.equal(signatureFactor(d,i,0,{}),base)
   assert.ok(attune(d,i,0))
  }
 }
 assert.equal(signatureCost(d,i),null)
 assert.ok(!refine(d,i))
 assert.deepEqual([d.ore,d.seals,d.xp,d.stock[material],d.stock[9]],[0,0,0,0,0])
 for(const cpu of [true,false]){
  const art=makeSignature(i,cpu)
  for(let k=0;k<=5;k++){
   art.userData.animate(k*.4,k,k%2,.6)
   art.updateMatrixWorld()
   art.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
  let count=0
  art.traverse(o=>{
   if(!o.isMesh)return
   const g=o.geometry
   assert.ok(g.attributes.position.array.every(Number.isFinite))
   count+=(g.index?.count??g.attributes.position.count)/3
  })
  assert.ok(count>=(cpu?2500:10000))
 }
}
console.log('Passed field rewards, save restoration, 16 signatures, 5 ranks and both paths.')
