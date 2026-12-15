const motion=matchMedia('(prefers-reduced-motion: reduce)')
for(const video of document.querySelectorAll('.showcase video')){
 const area=video.closest('.showcase')
 const button=area.querySelector('.film')
 const intro=!video.closest('.m4')
 const label=button.textContent
 let seen=false
 function stop(){
   video.pause()
   area.classList.remove('playing')
   button.textContent=intro||video.ended?label:'▶ Continuar'
 }
 function play(){
   seen=true
   if(!video.hasAttribute('src'))video.src=video.dataset.src
   video.muted=true
   if(intro||video.ended)video.currentTime=0
   button.textContent=intro?'Pular abertura':'Ⅱ Pausar'
   area.classList.add('playing')
   video.play().catch(()=>{if(video.paused)stop()})
 }
 button.onclick=()=>video.paused?play():stop()
 video.onended=stop
 area.addEventListener('focusin',e=>{if(e.target!==button&&!video.paused)stop()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!video.paused)stop()})
 if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting&&!video.paused)stop()
     if(entry.intersectionRatio>=.6&&!seen&&!motion.matches&&!navigator.connection?.saveData&&!document.hidden)play()
   },{threshold:[0,.6]})
   if(scrollY)observer.observe(area)
   else window.addEventListener('scroll',()=>observer.observe(area),{once:true,passive:true})
 }
}

