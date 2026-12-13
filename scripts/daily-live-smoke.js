async page=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const origin='https://collon.vercel.app';
  const assets=await page.evaluate(async()=>{
    const files=['/assets/daily-world.json','/assets/daily-allowed-words.json','/assets/daily-flags/gb.svg','/assets/daily-games.js','/assets/daily-games.css'];
    return Promise.all(files.map(async path=>({path,status:(await fetch(path)).status})));
  });
  const routes=[];
  for(const id of ['chain','map','globe','flag','five']){
    await page.goto(`${origin}/#/gunluk/${id}`);
    await page.locator('.daily-puzzle,.daily-finish').first().waitFor();
    routes.push({id,title:await page.locator('main h1').first().textContent(),loaded:await page.locator('.daily-puzzle,.daily-finish').count()});
  }
  return {assets,routes,errors};
}
