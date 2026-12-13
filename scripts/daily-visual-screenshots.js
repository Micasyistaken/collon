async page=>{
  await page.setViewportSize({width:320,height:640});
  const ids=['queens','magnitude','moreless','mystery','food-atlas'];
  const shots=[];
  for(const id of ids){
    await page.goto(`http://localhost:3000/?mobile-visual=${id}-${Date.now()}#/gunluk/${id}`);
    await page.waitForFunction(id=>{
      const host=document.querySelector(`[data-mini-game="${id}"] .daily-game-host`);
      return host&&host.textContent.trim()&&!host.textContent.includes('Loading today');
    },id,{timeout:15000});
    if(page.url().includes('queens')){
      await page.evaluate(()=>window.collonI18n.setLocale('tr'));
      if(await page.locator('html').getAttribute('data-theme')!=='light')await page.locator('#theme-switch').click();
    }
    const path=`.playwright-cli/mobile-visual-${id}.png`;
    await page.screenshot({path});
    shots.push({id,path,overflow:await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)});
  }
  return shots;
}
