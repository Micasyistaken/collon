async page=>{
  const context=await page.context().browser().newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
  const touchPage=await context.newPage();
  try{
    await touchPage.goto('http://localhost:3000/#/gunluk/map');
    await touchPage.locator('.daily-world[role="button"]').waitFor();
    await touchPage.locator('.daily-world').tap({position:{x:110,y:80}});
    await touchPage.locator('.daily-next').waitFor();
    return {placed:await touchPage.locator('.daily-next').count(),overflow:await touchPage.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)};
  }finally{await context.close()}
}
