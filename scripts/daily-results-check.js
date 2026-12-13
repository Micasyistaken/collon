// Run in the disposable localhost profile after master-finish + interaction-check.
async page=>{
  const base='http://localhost:3000/?results=1#/gunluk';
  const errors=[],done=[];
  page.on('pageerror',e=>errors.push(String(e).slice(0,100)));
  page.setDefaultTimeout(3000);
  await page.goto(base);await page.reload();
  await page.locator('.dj summary').waitFor();
  const all=await page.locator('.daily-tile[data-state=done]').evaluateAll(els=>els.map(el=>el.hash.split('/').pop()));
  if(all.length!==41)throw Error('Requires 41 played games. Found '+all.length);
  const initial=await page.locator('.dj details').textContent();
  await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:async({text})=>window.shared=text,configurable:true}));
  for(const [index,id] of all.entries()){
    try{
      await page.setViewportSize({width:index%2?320:1440,height:850});
      await page.goto(base+'/'+id);
      await page.locator('.dj button').click();
      const [text,overflow,day]=await page.evaluate(()=>[window.shared,document.documentElement.scrollWidth>innerWidth+1,new Date().toISOString().slice(0,10)]);
      if(!text?.startsWith('Collon · ')||!text.includes(day)||!text.endsWith('https://collon.vercel.app/#/gunluk/'+id)||text.includes('undefined')||text.includes('NaN'))throw Error('share');
      if(overflow)throw Error('overflow');
      await page.goBack();
      await page.locator('.dj summary').waitFor();
      await page.goForward();
      await page.locator('.dj button').waitFor();
      await page.locator('[data-daily-retry]').click();
      await page.locator('.daily-game-host[data-daily-status=playing]').waitFor();
      if(await page.locator('.dj button').isVisible())throw Error('previous result after retry');
      await page.goto(base);await page.locator('.dj summary').waitFor();
      if((await page.locator('.dj details').textContent())!==initial)throw Error('stats changed on retry');
      done.push(id);
    }catch(e){errors.push([id,e.message.slice(0,98)]);if(errors.length>4)break}
  }
  return {checked:done.length,errors};
}
