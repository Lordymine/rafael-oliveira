const sprite=[
 '          kk   ',
 '  kkkkkkkkbbkk ',
 ' kbbbbbbbbbbbbk',
 'kbbbbbbbbbkbbbkk',
 'kbaaaaaabbbbpppk',
 'kaaaaaaaabbbkkk ',
 ' kaaapppppkk   ',
 '  kk k  kk k   '
]
const ink={k:'#361f22',b:'#d68343',a:'#985037',p:'#ffca83'}
export function start(scene){
 const canvas=scene.querySelector('canvas'),ctx=canvas.getContext('2d')
 ctx.setTransform(4,0,0,4,0,0)
 const play=scene.querySelector('#play'),exit=scene.querySelector('#exit'),light=scene.querySelector('#light')
 const status=scene.querySelector('[role=status]')
 const listeners=new AbortController()
 const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:listeners.signal})
 let state='ready',score=0,best=0,y=0,v=0,x=190,t=0,last=0,frame=0
 try{best=Number(localStorage.getItem('poti-best'))||0}catch{}
 function rect(x,y,w,h,color){
   ctx.fillStyle=color
   ctx.fillRect(Math.round(x),Math.round(y),w,h)
 }
 const green='#103a32',white='#fff9e8',gold='#ffbf6a'
 function label(text,x,y,size,color=white){
   ctx.textAlign='center'
   ctx.font='bold '+size+'px monospace'
   ctx.fillStyle=color
   ctx.fillText(text,x,y)
 }
 const points=()=>score===1?'1 ponto':score+' pontos'
 function draw(){
   ctx.clearRect(0,0,232,144)
   rect(0,129,232,15,green)
   rect(0,129,232,2,'#95bf72')
   for(let i=0;i<14;i++)rect((i*19+266-t%266)%266-6,134+i%4*2,5,1,'#488370')
   rect(x,118,12,11,ink.k)
   rect(x+1,119,10,9,ink.a)
   rect(x+2,120,8,2,ink.p)
   rect(x+3,124,2,4,ink.k)
   rect(x+8,123,1,4,ink.k)
   const run=!y&&Math.floor(t/8)%2
   sprite.forEach((row,j)=>[...row].forEach((c,i)=>{
     if(ink[c])rect(30+i*2+(j===7&&run?(i<7?2:-2):0),113-y+j*2,2,2,ink[c])
   }))
   rect(4,5,92,14,green)
   label('PONTOS '+score+'   REC '+best,50,15,8)
   if(state!=='running'){
     const title=state==='ready'?'Capivara do Poti':state==='paused'?'Pausa':'Fim de jogo'
     rect(22,36,188,45,green)
     rect(22,36,188,2,gold)
     label(title,116,54,13,gold)
     label(state==='ready'?'Pule os troncos':state==='paused'?'Voltar à corrida':points()+' · Jogar de novo',116,66,9)
     label('Toque ou aperte espaço',116,77,8)
   }
 }
 function tick(now){
   const dt=Math.min((now-last)/1000,.04)
   last=now
   const step=(95+Math.min(78,score*4))*dt
   t+=step
   const previous=x
   x-=step
   v-=420*dt
   y=Math.max(0,y+v*dt)
   if(!y)v=0
   if(x<57&&x+12>33&&y<10){
     state='over'
     status.textContent='Fim de jogo. '+points()+'. Toque para tentar de novo.'
   }
   if(x< -12){
     x=232+Math.random()*40
   }
   if(previous>=21 && x<21){
     score++
     if(score>best){
       best=score
       try{localStorage.setItem('poti-best',String(best))}catch{}
     }
   }
   draw()
   if(state==='running')frame=requestAnimationFrame(tick)
 }
 function action(){
   if(state==='running'){if(!y)v=175;return}
   if(state==='over'){x=190;y=v=score=t=0}
   state='running'
   status.textContent='Corrida iniciada. Pule os troncos.'
   last=performance.now()
   frame=requestAnimationFrame(tick)
 }
 function pause(){
   if(state!=='running')return
   cancelAnimationFrame(frame)
   state='paused'
   draw()
 }
 function close(){
   listeners.abort()
   cancelAnimationFrame(frame)
   canvas.hidden=exit.hidden=true
   play.hidden=light.hidden=false
   status.textContent=''
   play.focus({preventScroll:true})
 }
 on(canvas,'click',action)
 on(canvas,'keydown',e=>{
   if(['Space','ArrowUp','Enter'].includes(e.code)){
     e.preventDefault()
     if(!e.repeat)action()
   }
 })
 on(scene,'keydown',e=>{if(e.key==='Escape')close()})
 on(exit,'click',close)
 on(canvas,'blur',pause)
 on(window,'blur',pause)
 on(document,'visibilitychange',()=>{if(document.hidden)pause()})
 on(window,'scroll',()=>{
   if(state!=='running')return
   const bounds=canvas.getBoundingClientRect()
   if(bounds.bottom<0||bounds.top>innerHeight)pause()
 })
 play.hidden=light.hidden=true
 canvas.hidden=exit.hidden=false
 canvas.focus({preventScroll:true})
 status.textContent='Capivara do Poti. Toque ou aperte espaço para começar.'
 draw()
}

