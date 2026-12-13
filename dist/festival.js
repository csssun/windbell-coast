import {regions} from './errands.js'

export const gameNames=['潮汐奏铃','流萤追忆','星河引灯']
const palettes=['#78ede9','#bbebff','#ffbc78','#9cf2c1','#ffa177','#ff9170','#c5b2ff','#cde8a0','#ffb0b1','#a9ebad','#ffda86','#95ccff']
const notes=[392,440,523.25,587.33,659.26,783.99]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const star='<path d="M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9" fill="currentColor"/>'

// Tile openings, clockwise from north. A randomized growing tree guarantees
// solvability. Retain the seed orientation for an optional, local hint.
const step=[-4,1,4,-1]
function neighbor(cell,d){
 const x=cell%4,y=Math.floor(cell/4)
 return [y===0,x===3,y===3,x===0][d]?-1:cell+step[d]
}
export function turn(mask){return (mask<<1&15)|(mask>>3)}
export function fed(board,root){
 const lit=new Set([root])
 for(const cell of lit)for(let d=0;d<4;d++){
  const next=neighbor(cell,d)
  if(next!==-1&&(board[cell]&(1<<d))&&(board[next]&(1<<(d^2))))lit.add(next)
 }
 return lit
}
export function constellation(root,random=Math.random){
 const shape=Array(16).fill(0),seen=new Set(),edges=[]
 function grow(i){
  seen.add(i)
  for(let d=0;d<4;d++){
   const j=neighbor(i,d)
   if(j>=0&&!seen.has(j))edges.push([i,j,d])
  }
 }
 grow(root)
 while(edges.length){
  const [i,j,d]=edges.splice(Math.floor(random()*edges.length),1)[0]
  if(seen.has(j))continue
  shape[i]|=1<<d;shape[j]|=1<<(d^2);grow(j)
 }
 const board=shape.map(mask=>{
  const r=Math.floor(random()*4)
  for(let i=0;i<r;i++)mask=turn(mask)
  return mask
 })
 // Don't open on a solved or near-solved board.
 if(fed(board,root).size>10)for(let i=0;i<16;i++)board[i]=turn(shape[i])
 return {shape,board}
}

const descriptions=[
 '音珠滑入金环时按空格或轻触水面。十二拍中奏响八拍即可过关。',
 '看清四朵花的亮起顺序，再依次点亮。连续完成三轮。',
 '转动星盘，让相邻的金线接通。从太阳出发，点亮全部十六格。'
]
const bell='<svg class="fest-bell" viewBox="-48 -52 96 112" aria-hidden="true">'+
 '<g stroke="currentColor" fill="none"><circle r="40" stroke-dasharray="1 4"/><circle r="34" opacity=".45"/>'+
 '<path fill="#223756" d="M-23 8 Q-17 3 -16 -12 Q-15 -25 0 -25 Q15 -25 16 -12 Q17 3 23 8 L23 13 Q0 18 -23 13Z"/>'+
 '<path d="M0 -25 L-4 -32 L0 -38 L4 -32Z M-21 7 Q0 12 21 7 M-15 -16 Q0 -12 15 -16 M0 17V29 M0 36V51 M-3 37L-5 47 M3 37L5 47"/>'+
 '<circle cy="33" r="4" fill="currentColor"/><g transform="translate(0 -4)">'+star+'</g></g></svg>'

function sky(area){
 // Small variations in the sky and horizon retain the palette of the host region.
 let seed=1+area*119
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 let dots='',hills=''
 for(let j=0;j<104;j++){
  const x=rand()*900,y=rand()*490,r=rand()
  dots+='<circle cx="'+x+'" cy="'+y+'" r="'+(.4+r)+'" fill="#fff3d2" opacity="'+(.24+r*.65)+'"/>'
 }
 for(let k=0;k<3;k++){
  let line='M-10 540'
  for(let x=-10;x<=950;x+=24){
   const y=485+k*24-(area===1||area===10?160:110)*Math.abs(Math.cos(x/320))*(.45+rand()*.55)
   line+=' L'+x+' '+y
  }
  hills+='<path fill="'+['#527191','#244365','#0b223e'][k]+'" d="'+line+' V550 H-10Z"/>'
 }
 return '<svg class="fest-sky" viewBox="0 0 900 540" preserveAspectRatio="none" aria-hidden="true">'+dots+hills+'</svg>'
}
function blossom(i){
 const petals=[5,6,4,8][i]
 let svg='<svg viewBox="-60 -60 120 120" aria-hidden="true">'
 for(let j=0;j<petals;j++)svg+='<g transform="rotate('+360*j/petals+')"><path d="M0 -5 Q-27 -29 0 -49 Q27 -29 0 -5Z" fill="currentColor" fill-opacity=".22" stroke="currentColor"/><path d="M0 -10V-39" stroke="currentColor" opacity=".6"/></g>'
 return svg+'<circle r="13" fill="#132a49" stroke="currentColor"/>'+star+'</svg>'
}

export function festival(panel,type,area,onWin,close,chime){
 const root=document.createElement('section')
 root.className='festival fest-'+type
 root.setAttribute('role','dialog')
 root.setAttribute('aria-label',gameNames[type])
 root.style.setProperty('--glow',palettes[area])
 root.innerHTML=sky(area)+'<div class="fest-heading"><div><small>✧　'+(area?regions[area-1][0]:'风铃海岸')+'　·　旅途游艺</small><h2>'+gameNames[type]+'</h2></div><button class="fest-exit" aria-label="退出挑战">×</button></div>'+
  '<p class="fest-desc">'+descriptions[type]+'</p><div class="fest-body"></div>'
 panel.replaceChildren(root)
 const $=s=>root.querySelector(s),body=$('.fest-body')
 const controller=new AbortController(),timers=new Set()
 let frame=0,ended=false,keys=null,disposed=false
 function cancel(){
  cancelAnimationFrame(frame)
  for(const timer of timers)clearTimeout(timer)
  timers.clear()
 }
 function dispose(){
  disposed=true;cancel();controller.abort();keys=null
 }
 function leave(){dispose();close()}
 $('.fest-exit').onclick=leave
 function later(ms,fn){
  const timer=setTimeout(()=>{
   timers.delete(timer)
   if(!disposed&&!ended&&root.isConnected)fn()
  },ms)
  timers.add(timer)
 }
 function finish(success,score,text){
  if(disposed||ended||!root.isConnected)return
  ended=true;cancel()
  const reward=success?onWin(score):''
  if(success)[0,2,4,5].forEach((n,i)=>chime(notes[n],.6,i*.095))
  else chime(220,.3)
  body.innerHTML='<div class="fest-result"><div class="fest-seal">'+(success?'✦':'◇')+'</div><h3>'+(success?'挑战完成':'再试一次')+'</h3><b>'+score+' <small>分</small></b><p>'+text+'</p><p class="fest-earned"></p><div class="fest-row"><button class="fest-ghost">返回旅途</button><button class="fest-primary">再来一局</button></div></div>'
  $('.fest-earned').textContent=reward
  $('.fest-ghost').onclick=leave
  $('.fest-primary').onclick=start
  keys=code=>{if(code==='Enter')start()}
 }
 function start(){
  if(disposed)return
  ended=false;cancel()
  ;[tide,memory,stars][type]()
 }
 window.addEventListener('keydown',e=>{
  if(!root.isConnected||e.metaKey||e.ctrlKey||e.altKey||e.code==='Escape')return
  if(!/^(Space|Enter|Digit[1-4]|Numpad[1-4]|Arrow(Left|Right|Up|Down)|Key[WASDH])$/.test(e.code))return
  if((e.code==='Space'||e.code==='Enter')&&e.target.matches?.('button:focus-visible')&&root.contains(e.target))return
  e.preventDefault()
  e.stopImmediatePropagation()
  if(!e.repeat)keys?.(e.code)
 },{capture:true,signal:controller.signal})

 function tide(){
  const melody=[0,2,3,4,2,1,0,1,3,2,4,5]
  let count=0,hits=0,perfect=0,score=0,streak=0,longest=0,playing=false,origin
  let pausedAt=null
  const tempo=625-(area%4)*18,intervals=[1,1,1,1.5,1,1,1,.75,.75,1.5,1,1]
  let mark=1500
  const times=intervals.map(length=>{const t=mark;mark+=length*tempo;return t})
  body.innerHTML='<div class="fest-count"><span>奏响 <b>0 / 12</b></span><span>连击 <b>0</b></span><span>得分 <b>0</b></span></div><button class="tide-play" aria-label="敲响铃铛">'+bell+
   '<span class="tide-judge" aria-live="polite">听潮入拍</span><span class="tide-line"><i class="tide-ring"></i>'+times.map(()=>'<i class="tide-note" hidden></i>').join('')+'</span></button>'+
   '<div class="tide-track">'+times.map(()=>'<i></i>').join('')+'</div><button class="fest-primary">开始奏铃　·　空格</button>'
  const counters=root.querySelectorAll('.fest-count b'),beads=root.querySelectorAll('.tide-note'),marks=root.querySelectorAll('.tide-track i')
  const judge=$('.tide-judge'),ring=$('.tide-ring'),go=$('.fest-primary')
  function assess(delta){
   const good=delta<=215,fine=delta<=95
   if(good){
    hits++;streak++;longest=Math.max(longest,streak)
    if(fine)perfect++
    score+=(fine?100:65)+streak*4
    chime(notes[melody[count]],.42)
   }else streak=0
   const color=fine?'#ffe797':good?'var(--glow)':'#ffafaa'
   marks[count].style.background=color
   beads[count++].hidden=true
   judge.textContent=fine?'完美':good?'合拍':'错过'
   judge.style.color=color
   ring.animate([{transform:'scale(1.5)',background:color},{transform:'scale(1)'}],{duration:190})
   counters[0].textContent=hits+' / 12';counters[1].textContent=streak;counters[2].textContent=score
   if(count===times.length)later(470,()=>finish(hits>=8,score,'奏响 '+hits+' 拍　·　完美 '+perfect+' 拍　·　最高连击 '+longest))
  }
  function advance(t){
   while(count<times.length&&t>times[count]+215)assess(Infinity)
  }
  function draw(){
   if(disposed||ended||!root.isConnected||count===times.length||pausedAt!==null)return
   const t=performance.now()-origin
   advance(t)
   for(let j=count;j<times.length;j++){
    const x=50+(times[j]-t)*.034
    if(x>103)break
    beads[j].hidden=false;beads[j].style.left=x+'%'
   }
   frame=requestAnimationFrame(draw)
  }
  function strike(){
   if(ended||pausedAt!==null||count===times.length)return
   if(!playing){
    playing=true;origin=performance.now();judge.textContent='准备'
    go.textContent='敲铃　·　空格';chime(notes[0],.22)
    draw();return
   }
   const t=performance.now()-origin
   advance(t)
   if(count>=times.length)return
   const delta=Math.abs(times[count]-t)
   if(delta<=215)assess(delta)
   else{judge.textContent='稍早';streak=0;counters[1].textContent=0;score=Math.max(0,score-15);counters[2].textContent=score}
  }
  playPause=hidden=>{
   if(!playing||ended)return
   if(hidden&&pausedAt===null){pausedAt=performance.now();cancelAnimationFrame(frame)}
   if(!hidden&&pausedAt!==null){origin+=performance.now()-pausedAt;pausedAt=null;draw()}
  }
  $('.tide-play').onclick=go.onclick=strike
  keys=code=>{if(code==='Space'||code==='Enter')strike()}
 }
 let playPause=null
 document.addEventListener('visibilitychange',()=>playPause?.(document.hidden),{signal:controller.signal})

 function memory(){
  let round=1,sequence=[],index=0,lives=2,score=0,input=false,replays=0,begun=false
  body.innerHTML='<div class="fest-count"><span>第 <b>1 / 3</b> 轮</span><span>容错 <b>2</b> 次</span><span>得分 <b>0</b></span></div>'+
   '<div class="fest-clue" aria-live="polite">看花间流萤起舞</div><div class="fest-pads">'+
   ['#6affdc','#ffd383','#a9baff','#ffabbf'].map((color,i)=>'<button style="--petal:'+color+'" aria-label="花朵 '+(i+1)+'">'+blossom(i)+'<span>'+(i+1)+'</span></button>').join('')+
   '</div><div class="memory-track"></div><button class="fest-primary">开始观察　·　空格</button>'
  const pads=root.querySelectorAll('.fest-pads button'),clue=$('.fest-clue'),track=$('.memory-track'),go=$('.fest-primary'),counts=root.querySelectorAll('.fest-count b')
  function pulse(n,ms=330){
   pads[n].classList.add('on');chime(notes[n+1],.36)
   later(ms,()=>pads[n].classList.remove('on'))
  }
  function show(){
   index=0;input=false
   track.innerHTML=sequence.map(()=>'<i></i>').join('')
   pads.forEach(b=>b.disabled=true)
   counts[0].textContent=round+' / 3';counts[2].textContent=score
   clue.textContent='记住亮起的顺序'
   go.disabled=true;go.textContent='观察中…'
   const speed=670-round*35
   sequence.forEach((n,j)=>later(420+j*speed,()=>pulse(n,410)))
   later(420+sequence.length*speed,()=>{
    input=true;clue.textContent='按顺序点亮花朵　·　1 – 4'
    pads.forEach(b=>b.disabled=false)
    go.textContent='重看这一轮　−50 分';go.disabled=replays>=1
   })
  }
  function next(){
   const length=round+2
   while(sequence.length<length){
    let n=Math.floor(Math.random()*4)
    if(n===sequence.at(-1))n=(n+1+area%3)%4
    sequence.push(n)
   }
   replays=0;show()
  }
  function press(n){
   if(!input||ended)return
   if(n!==sequence[index]){
    chime(174,.2)
    pads[n].animate([{background:'#b44f64'},{background:'transparent'}],{duration:350})
    if(!lives)return finish(false,score,'这轮的顺序是 '+sequence.map(v=>v+1).join(' → '))
    counts[1].textContent=--lives;clue.textContent='再想一想，继续第 '+(index+1)+' 个'
    return
   }
   pulse(n,170);track.children[index++].classList.add('lit')
   score+=(replays&&index===1?50:100);counts[2].textContent=score
   if(index!==sequence.length)return
   input=false;go.disabled=true;clue.textContent='流萤归位'
   later(530,()=>{
    if(round===3)return finish(true,score+lives*60,'完成三轮　·　剩余容错 '+lives+' 次')
    round++;next()
   })
  }
  pads.forEach((p,n)=>{p.disabled=true;p.onclick=()=>press(n)})
  go.onclick=()=>{
   if(!begun){begun=true;next()}
   else if(input&&!replays){
    replays++;score-=index*100;show()
   }
  }
  keys=code=>{
   if(code==='Space'||code==='Enter')go.click()
   if(/^(Digit|Numpad)/.test(code))press(+code.at(-1)-1)
  }
 }

 function stars(){
  const source=[5,6,9,10][area%4]
  const {shape,board}=constellation(source)
  let moves=0,hints=0,cursor=source
  body.innerHTML='<div class="fest-count"><span>点亮 <b></b></span><span>转动 <b></b></span><button class="fest-ghost">提示 · H</button></div>'+
   '<div class="star-board" aria-label="星轨拼图">'+board.map((_,i)=>'<button aria-label="转动星盘 '+(i+1)+'"></button>').join('')+'</div>'+
   '<div class="fest-foot">方向键选择　·　空格旋转　·　提示自动校准一格</div>'
  const cells=root.querySelectorAll('.star-board button'),counts=root.querySelectorAll('.fest-count b')
  function paint(){
   const lit=fed(board,source)
   counts[0].textContent=lit.size+' / 16';counts[1].textContent=moves
   cells.forEach((button,i)=>{
    const path=['M50 50V0','M50 50H100','M50 50V100','M50 50H0'].filter((_,j)=>board[i]&(1<<j)).join('')
    const sun=i===source
    button.className=(lit.has(i)?'lit ':'')+(cursor===i?'chosen':'')
    button.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true">'+
     '<circle cx="50" cy="50" r="37" stroke="currentColor" fill="none" stroke-dasharray="1 5" opacity=".32"/>'+
     '<path d="'+path+'" stroke="currentColor" stroke-width="12" opacity=".15"/><path d="'+path+'" stroke="currentColor" stroke-width="4"/>'+
     '<circle cx="50" cy="50" r="'+(sun?23:12)+'" stroke="currentColor" stroke-width="2" fill="#172d49"/>'+
     (sun?'<g fill="#ffda74"><circle cx="50" cy="50" r="10"/><circle cx="50" cy="50" r="16" fill="none" stroke="#ffda74" stroke-width="4" stroke-dasharray="3 7"/></g>':'<g transform="translate(50 50)">'+star+'</g>')+'</svg>'
   })
   if(lit.size===16){
    cells.forEach(b=>b.disabled=true);$('.fest-ghost').disabled=true
    later(480,()=>finish(true,Math.max(100,1600-moves*10-hints*100),'转动 '+moves+' 次　·　使用提示 '+hints+' 次'))
   }
  }
  function rotate(n,hint=false){
   if(ended||cells[n].disabled)return
   cursor=n;board[n]=hint?shape[n]:turn(board[n])
   moves++;chime(notes[n%notes.length],.25)
   paint()
  }
  cells.forEach((b,i)=>b.onclick=()=>rotate(i))
  $('.fest-ghost').onclick=()=>{
   const n=board.findIndex((v,i)=>v!==shape[i])
   if(n>=0){hints++;rotate(n,true)}
  }
  keys=code=>{
   if(code==='Space'||code==='Enter')return rotate(cursor)
   if(code==='KeyH')return $('.fest-ghost').click()
   const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','KeyW','KeyD','KeyS','KeyA'].indexOf(code)
   if(d<0||cells[cursor].disabled)return
   const n=neighbor(cursor,d%4)
   if(n>=0){cursor=n;paint();cells[n].focus({preventScroll:true})}
  }
  paint()
 }
 start()
 return dispose
}
