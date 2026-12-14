import {createRequire,registerHooks} from 'node:module'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
const {createCanvas,loadImage,Image,Path2D,ImageData}=require('@napi-rs/canvas')
const out=process.env.OUT||'art/voyage/game'
fs.mkdirSync(out,{recursive:true})
const dist=new URL('../dist/',import.meta.url)
registerHooks({resolve(name,ctx,next){return name==='three'?{shortCircuit:true,url:new URL('three.js',dist).href}:next(name,ctx)}})
const read=async input=>fs.promises.readFile(new URL(input,dist))
const nativeFetch=globalThis.fetch
let time=performance.now(),raf=()=>{},store={},listeners={},elements=new Map()
function el(){
 return {clientWidth:680,clientHeight:524,value:"",style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},dataset:{},firstElementChild:{style:{}},children:[],append(...stuff){this.children.push(...stuff)},appendChild(node){this.children.push(node)},remove(){},insertAdjacentHTML(){},textContent:'',innerHTML:'',hidden:false,querySelector(k){return k==='.orb'?null:query(k)},querySelectorAll(){return []},addEventListener(){}}
}
function surface(w=300,h=150){
 const c=createCanvas(w,h),ctx=c.getContext('2d');Object.assign(c,el());c.getContext=kind=>kind==='2d'?ctx:null
 return c
}
function query(k){
 if(!elements.has(k))elements.set(k,k==='#world'||k.includes('canvas')||k==='#chart'?surface(360,360):el())
 return elements.get(k)
}

const document={body:el(),hidden:false,createElement:k=>k==='canvas'?surface():el(),querySelector:query,querySelectorAll(){return []},addEventListener(key,cb){(listeners[key]??=[]).push(cb)}}
class LocalImage extends Image{
 set src(value){super.src=typeof value==='string'&&value.startsWith('file:')?fs.readFileSync(new URL(value)):value}
 get src(){return super.src}
}
Object.assign(globalThis,{ResizeObserver:class{observe(){} disconnect(){}},Image:LocalImage,Path2D,ImageData,ProgressEvent:class{},self:globalThis,window:globalThis,document,innerWidth:1088,innerHeight:612,devicePixelRatio:1,localStorage:{getItem:k=>store[k],setItem:(k,v)=>{store[k]=v}},requestAnimationFrame:cb=>raf=cb,onkeydown:null,onkeyup:null,onresize:null,onblur:null,addEventListener(){},createImageBitmap:async blob=>{const img=await loadImage(Buffer.from(await blob.arrayBuffer()));img.close=()=>{};return img},fetch:async(req,init)=>{const url=new URL(req.url??req,dist);return url.protocol==='blob:'?nativeFetch(req,init):new Response(await read(url))}})
const {GLTFLoader}=await import('../dist/GLTFLoader.js')
GLTFLoader.prototype.loadAsync=async function(file){const bytes=await read(file);return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')}
const {shops}=await import('../dist/chronicle.js')
const T=await import('three')
const {software}=await import('../dist/cpu.js')
const {ground}=await import('../dist/land.js')
let current
const original=T.Scene.prototype.updateMatrixWorld
T.Scene.prototype.updateMatrixWorld=function(...a){
  if(this.children.some(o=>o.userData.player))current=this
  return original.apply(this,a)
}
const canvas=query('#world')
await import('../dist/main.js')
time=performance.now()
console.log('boot',shops.length,canvas.width,canvas.height)
function frame(n=1){for(let i=0;i<n;i++)raf(time+=52)}
function act(k,n){for(const fn of listeners.click)fn({target:{closest:()=>({dataset:{do:k,n}})}})}
function tap(code){onkeydown({code,preventDefault(){}});onkeyup({code})}
function search(i){
  tap('KeyM')
  const name=shops[i][0], input=query('input')
  input.value=name;input.oninput()
  const result=query('.mapResults').innerHTML
  const match=result.match(/data-point="(\d+)"/)
  assert.ok(match&&result.includes(name),'missing '+name+' in '+result)
  query('.gazette').onclick({target:{closest:()=>({dataset:{point:match[1]}})}})
  const go=query('.mapResults').innerHTML.match(/data-do="doorway" data-n="(\d+)">传送至门前/)
  assert.equal(+go?.[1],i,'wrong result: '+result.slice(0,300))
  act('doorway',+go[1])
}
function hold(code,seconds){
  onkeydown({code,preventDefault(){}})
  for(let t=0;t<seconds-0.0001;t+=.16)raf(time+=Math.min(.16,seconds-t)*1000)
  onkeyup({code})
}

const target=surface(1098,366),r=software(target)
const camera=new T.PerspectiveCamera(35,3,.065,650)
const captures=[]
function capture(path,fov,origin,aim){
 const hero=current.children.find(o=>o.userData.player)
 assert.ok(hero)
 const v=hero.visible
 hero.visible=false;hero.userData.player=false
 try{
  r.setSize(1098,366)
  camera.fov=fov;camera.updateProjectionMatrix()
  camera.position.set(...origin);camera.lookAt(...aim)
  r.render(current,camera)
  fs.writeFileSync(out+'/'+path+'.jpg',target.toBuffer('image/jpeg',94))
  const record={path,fov,origin,aim,triangles:r.info.render.triangles}
  console.log(JSON.stringify(record))
  captures.push(record)
  assert.ok(record.triangles>500)
 } finally{hero.visible=v;hero.userData.player=true}
}
const ids=process.argv.slice(2).map(Number)
for(const i of ids.length?ids:[6,7,8,9,10,11,12,13,0,3,4,5]){
 const [name,key,x,z,theta,scale]=shops[i]
 console.log('opening',i,name)
 search(i);frame()
 const label="r"+(i>=6?i-6:i===0?8:i+6)
 assert.ok(!query('#open').hidden&&query('#open').innerHTML.includes(name),'door '+query('#open').innerHTML)
 const y=ground(x,z)
 function outside(kind,dist,fov,elev,aim){
  const azimuth=theta+(kind==='far'?({10:.58,13:-.52,4:.51}[i]??0):0)
  const point=d=>[x+Math.sin(azimuth)*d,z+Math.cos(azimuth)*d]
  const [u,v]=point(dist+2.2)
  let height=Math.max(y+elev,ground(u,v)+2.8)
  for(let t=.15;t<.94;t+=.05){
    const [a,b]=point((dist+2.2)*t)
    height=Math.max(height,(ground(a,b)+.75-(y+aim)*(1-t))/t)
  }
  capture(label+'-'+kind,fov,[u,height,v],[x,y+aim,z])
 }
 outside('far',25,34,10.8,2.4)
 outside('mid',12,36,2.08,3.1)
 tap('KeyF');frame()
 assert.equal(query('#place').textContent,name)
 capture(label+'-near',40,[0,1.65,4.51],[0,1.69,-3.51])
 if(!query('#open').innerHTML.includes('返回')||query('#open').hidden)hold('KeyS',.41)
 assert.ok(query('#open').innerHTML.includes('返回')&&!query('#open').hidden,'wrong exit '+query('#open').innerHTML)
 tap('KeyF');frame()
 assert.ok(!query('#open').hidden&&query('#open').innerHTML.includes(name),'failed exit: '+query('#open').innerHTML)
}
fs.writeFileSync(out+'/views.json',JSON.stringify(captures,null,2))
console.log('Visited',JSON.parse(store.azureBell3)?.rooms,'frames',captures.length)
