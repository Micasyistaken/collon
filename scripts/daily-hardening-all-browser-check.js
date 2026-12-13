async page=>{
  const base=`http://localhost:3000/?qa=all-daily-${Date.now()}`;
  const errors=[],failures=[],results=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:1280,height:800});
  await page.goto(`${base}#/gunluk`);
  const ids=await page.locator('.daily-tile[href*="#/gunluk/"]').evaluateAll(links=>links.map(link=>link.getAttribute('href').split('/').at(-1)));
  if(ids.length!==41)failures.push(`expected 41 playable daily cards, found ${ids.length}`);
  for(const id of ids){
    try{
      await page.goto(`${base}#/gunluk/${id}`);
      await page.waitForFunction(id=>{
        const shell=document.querySelector(`[data-mini-game="${id}"] .daily-game-host`);
        return shell&&shell.textContent.trim()&&!shell.textContent.includes('Loading today’s game');
      },id,{timeout:18000});
      const before=await page.locator('.daily-game-host').innerText();
      if(/The game could not load|Oyun yüklenemedi/.test(before))throw Error('load error');
      if(!await page.locator('.daily-retry-toolbar .pageback').isVisible())throw Error('Back button missing');
      await page.locator('[data-daily-retry]').click();
      await page.waitForFunction(id=>{
        const shell=document.querySelector(`[data-mini-game="${id}"] .daily-game-host`);
        return shell&&shell.textContent.trim()&&!shell.textContent.includes('Loading today’s game');
      },id,{timeout:18000});
      const after=await page.locator('.daily-game-host').innerText();
      if(/The game could not load|Oyun yüklenemedi/.test(after))throw Error('retry error');
      results.push({id,loaded:true,retried:true});
    }catch(error){failures.push(`${id}: ${error.message.slice(0,180)}`);results.push({id,loaded:false})}
  }
  // Cover every game in Turkish and the light theme at the smallest supported width.
  await page.setViewportSize({width:320,height:640});
  await page.evaluate(()=>window.collonI18n?.setLocale?.('tr'));
  if(await page.locator('html').getAttribute('data-theme')!=='light')await page.locator('#theme-switch').click();
  for(const id of ids){
    await page.goto(`${base}#/gunluk/${id}`);
    await page.waitForFunction(id=>{
      const shell=document.querySelector(`[data-mini-game="${id}"] .daily-game-host`);
      return shell&&shell.textContent.trim()&&!shell.textContent.includes('Loading today’s game');
    },id,{timeout:18000});
    const layout=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,back:!!document.querySelector('.daily-retry-toolbar .pageback')}));
    if(layout.width>layout.viewport+1)failures.push(`${id}: mobile overflows by ${layout.width-layout.viewport}px`);
    if(!layout.back)failures.push(`${id}: mobile Back missing`);
    const body=await page.locator('.daily-game-host').innerText();
    if(/The game could not load|Oyun yüklenemedi/.test(body))failures.push(`${id}: Turkish light-mode load error`);
  }
  return {count:ids.length,results,failures,errors};
}
