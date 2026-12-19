(()=>{
  const wave=document.getElementById('pointer-wave');
  const enabled=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  let x,y,tx,ty,frame,timer;
  function follow(){
    x+=(tx-x)*.16;y+=(ty-y)*.16;
    wave.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
    frame=Math.hypot(tx-x,ty-y)>.4?requestAnimationFrame(follow):0;
  }
  function hide(){wave.classList.remove('lit');cancelAnimationFrame(frame);frame=0;x=y=undefined}
  window.addEventListener('pointermove',e=>{
    if(!enabled.matches||e.pointerType!=='mouse')return;
    tx=e.clientX;ty=e.clientY;
    if(x===undefined){x=tx;y=ty}
    if(!frame)frame=requestAnimationFrame(follow);
    wave.classList.add('lit');
    clearTimeout(timer);timer=setTimeout(hide,650);
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',hide);
  window.addEventListener('blur',hide);
  enabled.addEventListener('change',hide);
})();
