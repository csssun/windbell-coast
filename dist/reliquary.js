import * as T from './three.js'
import {software} from './cpu.js'
import {signatureNames,makeSignature} from './signature-art.js'
import {signatureCost,pathNames,affinity,catalysts,echoes} from './signature.js'

export function forgePanel(data,i,action,cost,skills){
 const {rank,branch}=data.signatures[i],next=signatureCost(data,i),slot=affinity[i]
 const label='ERQJ'[slot]+' · '+(skills[slot]?.name||'普通攻击')
 const tracks=[label+' 伤害 +'+Math.max(2,rank)*7+'%','触发元素反应的直接伤害 +'+Math.max(2,rank)*5+'%']
 const button=(kind,text,insufficient)=>action('seek',text+' ↗',kind,insufficient?'needed':'')
 return '<section class="armory"><div class="artifact"><div class="orb"></div><div><small>专属武器　'+(rank?'已装备':'未铸造')+'</small><h2>'+signatureNames[i]+'</h2>'+
 '<b>'+'◆'.repeat(rank)+'◇'.repeat(5-rank)+'</b><p>全招式伤害 +'+rank*5+'%'+(next?' → +'+(rank+1)*5+'%':'')+'</p><small>左右拖动查看模型</small></div></div>'+
 (next?'<div class="forgeCost">'+button(0,'辉矿 '+data.ore+'/'+next.ore,data.ore<next.ore)+(next.seals?button(1,'回响印 '+data.seals+'/'+next.seals,data.seals<next.seals):'')+'</div>'+cost(next,rank?'精铸至 '+(rank+1)+' 阶':'铸造并装备','refine',i):'<b>已精铸至满阶</b>')+
 '<p>击碎矿脉获得辉矿，挑战小游戏获得回响印。二阶解锁两条共鸣路线，可免费切换。</p><p><b>三阶 · '+echoes[i]+(rank>=3?' ✦':'（未解锁）')+'</b>　队友先附着'+catalysts[i]+'，由本角色触发反应，该次直击伤害再提高 20%。</p><div class="pairs">'+tracks.map((s,j)=>action('attune','<b>'+(j?'谐鸣':pathNames[i])+(j===branch&&rank>=2?' · 已选':'')+'</b><br>'+s,j,rank>=2&&j===branch?'gold':'',rank<2||branch===j)).join('')+'</div></section>'
}

// Reuse the renderer across menu changes. Never reparent the field model or
// advance combat while the player rotates a preview.
let renderer,preview,angle=.18
export function viewSignature(el,i,data,cpu){
 if(!renderer){
  const canvas=document.createElement('canvas')
  renderer=cpu?software(canvas):new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  const size=cpu?280:420
  renderer.setSize(size,size)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.01,20)
  scene.userData.portrait=true
  const sun=new T.DirectionalLight(0xffeed3,2.1)
  sun.position.set(-2,4,4);scene.add(sun,new T.HemisphereLight(0xe5f8ff,0xffdcba,1.9))
  if(cpu){
   // Keep the software renderer's ocean out of the model viewer.
   scene.userData.indoor=true
   const back=new T.Mesh(new T.PlaneGeometry(7,7),new T.MeshBasicMaterial({color:0x183953}))
   back.position.z=-4;camera.add(back);scene.add(camera)
  }
  preview={scene,camera,canvas}
 }
 const {scene,camera,canvas}=preview,{rank,branch}=data.signatures[i]
 el.appendChild(canvas)
 if(preview.id!==i){
  if(preview.group){
   scene.remove(preview.group)
   preview.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
  }
  const group=makeSignature(i,cpu)
  scene.add(group);preview.group=group;preview.id=i;angle=.18
 }
 const g=preview.group
 g.userData.animate(.42,rank||1,branch,0)
 g.position.set(0,0,0);g.rotation.set(0,0,0)
 // Fit only unlocked layers and keep clearance for a full orbit.
 g.updateMatrixWorld(true)
 const box=new T.Box3(),v=new T.Vector3()
 function vertices(fn){
  g.traverseVisible(o=>{
   if(!o.isMesh)return
   const p=o.geometry.attributes.position
   for(let n=0;n<p.count;n++)fn(v.fromBufferAttribute(p,n).applyMatrix4(o.matrixWorld))
  })
 }
 vertices(p=>box.expandByPoint(p))
 const center=box.getCenter(new T.Vector3())
 let radius=0
 vertices(p=>{radius=Math.max(radius,p.distanceTo(center))})
 function draw(){
  camera.position.copy(center).add(new T.Vector3(Math.sin(angle),.07,Math.cos(angle)).multiplyScalar(radius*4.04))
  camera.lookAt(center);renderer.render(scene,camera)
 }
 draw()
 let last
 canvas.onpointerdown=e=>{last=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return
  angle-=(e.clientX-last)*.017;last=e.clientX;draw()
 }
}
