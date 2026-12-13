async page=>{
  const errors=[],results=[];
  page.on('pageerror',error=>errors.push(error.message));
  const origin='https://collon.vercel.app';
  for(const id of ['five','queens','food-atlas','magnitude','moreless']){
    await page.goto(`${origin}/?visual=${Date.now()}#/gunluk/${id}`);
    await page.locator(`[data-mini-game="${id}"] .daily-game-host`).waitFor({timeout:15000});
    await page.waitForFunction(id=>!!document.querySelector(`[data-mini-game="${id}"] .daily-game-host`)?.textContent.trim(),id);
    results.push({id,loaded:await page.locator('.daily-game-host').isVisible(),accent:await page.locator(`[data-mini-game="${id}"]`).evaluate(el=>getComputedStyle(el).getPropertyValue('--game-accent').trim())});
  }
  const stylesheet=await page.evaluate(()=>[...document.styleSheets].some(sheet=>sheet.href?.includes('daily-visual-upgrade.css')));
  return {origin,stylesheet,results,errors};
}
