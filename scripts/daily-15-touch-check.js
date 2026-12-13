async page=>{
  const context=await page.context().browser().newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
  const tab=await context.newPage(),result=[];
  try{
    for(const [id,selector] of [['food-duel','[data-side="0"]'],['enclose','[data-cell="17"]'],['one-up','[data-one-cell]:not([disabled])']]){
      await tab.goto(`http://localhost:3000/?touch=2#/gunluk/${id}`);
      await tab.waitForFunction(id=>!!document.querySelector(`[data-daily-game="${id}"]`),id);
      await tab.locator(selector).first().tap();
      result.push({id,overflow:await tab.evaluate(()=>document.documentElement.scrollWidth-innerWidth),saved:await tab.evaluate(id=>Object.keys(localStorage).some(key=>key.includes(id)&&key.includes(new Date().toISOString().slice(0,10))),id)});
    }
    await tab.goto('http://localhost:3000/?touch=2#/gunluk/border');
    await tab.waitForFunction(()=>!!document.querySelector('[data-daily-game="border"]'));
    const points=await tab.evaluate(()=>{const svg=document.querySelector('.daily-c-border-map'),box=svg.getBoundingClientRect();const xy=(x,y)=>({clientX:box.left+x*box.width,clientY:box.top+y*box.height,bubbles:true,pointerId:3,pointerType:'touch',isPrimary:true});svg.dispatchEvent(new PointerEvent('pointerdown',xy(.3,.4)));svg.dispatchEvent(new PointerEvent('pointermove',xy(.4,.5)));svg.dispatchEvent(new PointerEvent('pointermove',xy(.5,.6)));svg.dispatchEvent(new PointerEvent('pointerup',xy(.5,.6)));return document.querySelector('.daily-c-border-stroke')?.getAttribute('points')});
    result.push({id:'border',syntheticTouchPoints:points?.split(' ').length||0});
    return result;
  }finally{await context.close()}
}
