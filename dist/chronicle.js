import {districts} from './districts.js'
import {registerVoyages} from './voyages.js'
import {registerHalls} from './halls.js'
import {stations} from './provinces.js'
import {regions,regionOf,wardens,chapters,devices} from './errands.js'
// A step is committed only by a conversation choice, a site interaction, or
// the combat event named in the step. All completed steps persist by index.
export const people=[
 ['桃音','巡岸信使','风铃坡的邮袋里总有几封信没写地址。有时候，风知道收信人住在哪里。'],
 ['老岑','旅店掌柜','热汤还在灶上。赶路之前，先歇歇脚吧。'],
 ['伊芙','守书人','潮汐表放在窗边。你听，翻书的声音像不像小小的浪？'],
 ['青禾','陶艺师','指腹沾一点水，慢慢扶稳泥坯。急着让它站直，瓶口反而会歪。'],
 ['海松','白帆号领航员','过了这片浅滩，海水会从绿松石色一点点变成靛蓝。'],
 ['柯伯','林地看守','别踩到脚边的嫩芽。它们要等两场雨，才肯开花。']
]
export const shops=[
 ['风笛旅店','Inn',-4,-29,0,1.15],
 ['潮汐藏书馆','Archive',1,-10,-.44,.91],
 ['青瓷工坊','Workshop',-14,-9,.22,1]
]
export const places=['风铃坡','云栖镇','观潮岬','琥珀林','眠星遗迹','白帆湾']
export const localities={n0:0,n1:1,n2:1,n3:1,n4:5,n5:3,l0:2,l1:4,l2:3,boss:4}
export const relics=[['观潮仪',17,11],['回音石',-56,-51],['风铃祠',-48,10]]
export const tales=[
 {title:'失声的风铃',intro:'一封三年前寄出的信，今天才落在了风铃坡。',money:960,xp:800,steps:[
 ['n0','与信使桃音交谈','这封信是灯塔守夜人写的。三年前他就出海了，今天，信却从一只铜铃里掉了出来。你能帮我送到云栖镇的风笛旅店吗？','收下旧信'],
 ['n1','到风笛旅店送信','这字我认得！他每回出海，都在这儿给女儿留一句话。可这次纸上怎么只有一行小孔？去潮汐藏书馆问问伊芙，她见过这种海图。','把信举向灯光'],
 ['n2','请藏书馆的伊芙解读旧信','这些孔对着海图上的星位。守夜人在给你指路。把信放进观潮岬的黄铜观潮仪，记下光落在哪儿。','借走星图'],
 ['l0','校准观潮岬的观潮仪','阳光穿过纸上的小孔。七个亮点在刻度盘上排成一条细线，一端指着眠星遗迹，另一端恰好落在回音石的图案上。','记下方位'],
 ['boss','击败遗迹前的守夜星灵','那只紫色星灵守着回音石。先击败它，再检查拱门东边的石台。',''],
 ['l1','唤醒拱门旁的回音石','晶石微微发热，风里传来一个低沉的声音。“桃音，我把港口的钟声带到了海上。无论你走到多远，听到它，就知道家在哪儿。”','把声音收进铜铃'],
 ['n0','把铜铃交给桃音','是父亲的声音……原来这次的收信人是我。明天清早，我就把这只铃挂在邮车上，让海岸上的每个人都听见。','交还铜铃']
 ]},
 {title:'掌柜的旧账本',intro:'老岑在寻找散落在海岸各处的三枚商印。',money:320,xp:260,steps:[
 ['n1','向旅店掌柜打听商队','商队的箱子上都有一枚老商印。凑齐三枚拓印，我就能补全这本被雨泡坏的账本。以前开过的箱子也算。','答应帮忙'],
 ['n1','开启 3 个宝箱后回旅店','三枚印子拼到一起，正好是一只衔着橄榄枝的小鸟。多谢你，老商队的故事又能接着写了。','交出拓印','chests']
 ]},
 {title:'一抹琥珀釉',intro:'把琥珀林里一阵风的颜色带回陶艺坊。',money:400,xp:300,steps:[
 ['n3','与工坊的青禾交谈','新烧的釉总少一点金色。琥珀林风铃祠的石盘里有落下的金砂，可以替我捎一小撮回来吗？','接过陶罐'],
 ['l2','在风铃祠采集金砂','轻轻拨开落叶，石盘里积着一层琥珀色的细砂。铜管发出短促的和弦。','装入陶罐'],
 ['n3','将金砂送回青瓷工坊','这颜色刚刚好！第一只杯子烧好后，我会在杯底写上你的名字。','交给青禾']
 ]},
 {title:'寄往潮汐的信',intro:'白帆号的领航员想把一本航海日志交给老朋友。',money:320,xp:240,steps:[
 ['n4','在白帆湾找到海松','这本日志记了整整七年的海流。伊芙总说藏书馆缺一册会呼吸的书，帮我送给她吧。','收下航海日志'],
 ['n2','送日志到潮汐藏书馆','他连每晚的风向都画了下来……从今天起，云栖镇的孩子们可以坐在书桌旁，跟着白帆号去远航。','把日志放上书架']
 ]},
 {title:'林间的守望者',intro:'林地看守的苗圃最近总被魔物打扰。',money:480,xp:320,steps:[
 ['n5','拜访琥珀林的柯伯','附近的铃伞菇、霜尾狐和琥珀岩卫吓跑了传粉的蜜蜂。你能替我赶走两只吗？就在琥珀林这片山坡上。','守护苗圃'],
 ['n5','击败 2 只林地魔物后找柯伯','听见了吗？是蜜蜂！今年的蜂蜜一定很甜。下回路过，记得来尝尝。','向柯伯报平安','forest']
 ]}
]
people.push(...wardens)
places.push('栖霞阁',...regions.slice(0,3).map(v=>v[0]),...regions.slice(0,3).map(v=>v[3]))
for(const [name,,,post] of regions.slice(3))places.push(name,post)
relics.push(...devices)
for(let r=0;r<regions.length;r++){
 const base=r<3?7+r:13+2*(r-3)
 localities['n'+(6+r*2)]=base
 localities['n'+(7+r*2)]=r<3?10+r:base+1
 // Pick the closer landing in the three new provinces.
 for(let j=0;j<3;j++){
  const site=stations[r-8]
  const distance=k=>Math.hypot(site[j+4][0]-site[k][0],site[j+4][1]-site[k][1])
  localities['l'+(3+r*3+j)]=site&&distance(1)<distance(0)?base+1:base
 }
 localities['hunt'+r]=base
}
tales[0].main=true
tales.push(...chapters)
registerHalls(people,shops,tales,localities)
shops.push(...districts)
registerVoyages(people,shops,tales,localities)
export function chronicle(data,save){
 const s=data.story??={steps:[],track:0,forest:0}
 // Extend old save files in-place. Never reorder or reissue old rewards.
 s.steps??=[]
 for(let i=0;i<tales.length;i++)s.steps[i]??=0
 s.hunts??=[]
 for(let r=0;r<regions.length;r++)s.hunts[r]??=0
 s.forest??=0
 // Save by quest and step, so two investigations can share a landmark.
 s.surveys??={}
 s.answers??={}
 const stamp=(i,j=s.steps[i])=>i+':'+j
 const record=(i,j)=>s.surveys[stamp(i,j)]??[]
 const current=i=>tales[i]?.steps[s.steps[i]]
 const done=i=>!current(i)
 const locked=i=>tales[i]?.after!=null&&!done(tales[i].after)
 const next=()=>tales.findIndex((q,i)=>q.main&&!done(i)&&!locked(i))
 if(done(s.track)||locked(s.track)){
  const first=next(),any=tales.findIndex((_,i)=>!done(i)&&!locked(i))
  s.track=first>=0?first:Math.max(0,any)
 }
 function count(i){
  const c=current(i)?.[4]
  if(c?.startsWith('hunt'))return [s.hunts[+c.slice(4)],2]
  return c==='chests'?[Math.min(data.looted.length,3),3]:c==='forest'?[s.forest,2]:[0,0]
 }
 function can(i){let [v,n]=count(i);return !locked(i)&&!!current(i)&&v>=n}
 function pending(i=s.track){
  const part=current(i)?.[5]
  return part?.sites?.filter(([k])=>!record(i).includes(k))??[]
 }
 function detail(i,key){
  const step=current(i)
  if(!step)return null
  if(step[5]?.sites)return pending(i).find(([k])=>k===key)
  return step[0]===key?step:null
 }
 function solved(i){return !!s.answers[stamp(i)]}
 function solve(i,key,answer){
  const puzzle=detail(i,key)?.[5]
  if(!can(i)||!puzzle?.question||puzzle.answer!==answer||solved(i))return false
  s.answers[stamp(i)]=true
  save();return true
 }
 function route(i=s.track){
  let step=current(i)
  if(!step||locked(i))return null
  if(!can(i))return step[4]==='chests'?'treasure':step[4]
  if(step[5]?.sites){
   const targets=pending(i)
   return targets.find(([key])=>s.pin===key)?.[0]??targets[0]?.[0]
  }
  return step[0]
 }
 function goal(i=s.track){
  if(locked(i))return '先完成「'+tales[tales[i].after].title+'」'
  let [v,n]=count(i)
  if(!current(i))return '已完成'
  const group=current(i)[5]
  if(group?.sites){
   const dest=detail(i,route(i))
   return (group.need===1?'任选 · ':record(i).length+'/'+group.need+' · ')+dest[1]
  }
  if(current(i)[4]?.startsWith('hunt')&&v===n)return current(i)[1].split('，再')[1]
  return current(i)[1]+(n?'　'+v+'/'+n:'')
 }
 function entries(key){
  return tales.map((q,i)=>i).filter(i=>detail(i,key)&&can(i)).sort((a,b)=>(a===s.track?-1:b===s.track?1:a-b))
 }
 function track(i,key){
  if(done(i)||locked(i))return
  if(s.track!==i)s.pin=null
  if(key&&pending(i).some(([k])=>k===key))s.pin=key
  s.track=i;save()
 }
 function advance(i,key){
  let q=tales[i]
  if(!q||!detail(i,key)||!can(i))return ''
  const part=current(i)[5]
  if(part?.question&&!solved(i))return ''
  s.track=i;s.pin=null
  if(part?.sites){
   const visited=s.surveys[stamp(i)]??=[]
   visited.push(key)
   if(visited.length<part.need){save();return goal(i)}
  }
  delete s.answers[stamp(i)]
  s.steps[i]++
  let res=goal(i)
  if(done(i)){
   data.money+=q.money;data.xp+=q.xp
   res=q.title+' 完成　星晶 +'+q.money+'　阅历 +'+q.xp
   const active=tales.findIndex((_,j)=>s.steps[j]>0&&!done(j)&&!locked(j))
   const chapter=next()
   s.track=q.main&&chapter>=0?chapter:active>=0?active:chapter>=0?chapter:Math.max(0,tales.findIndex((_,j)=>!done(j)&&!locked(j)))
  }
  save();return res
 }
 function kill(e){
  if(e.i===6&&route(0)==='boss')return advance(0,'boss')
  if(route(4)==='forest'&&[4,5,9].includes(e.i)){
   s.forest++;save();return '林地魔物　'+s.forest+'/2'+(s.forest===2?'　回去找柯伯':'')
  }
  const r=regionOf(e)
  if(r>=0){
   const i=tales.findIndex((_,j)=>route(j)==='hunt'+r)
   if(i>=0){
    s.hunts[r]++;save()
    return s.hunts[r]===2?goal(i):regions[r][0]+'魔物　'+s.hunts[r]+'/2'
   }
  }
 }
 return {s,current,record,pending,detail,solve,solved,can,done,locked,route,entries,goal,advance,track,kill}
}
