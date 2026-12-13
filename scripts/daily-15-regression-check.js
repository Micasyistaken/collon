async page=>{
  const routes=['/','/kesfet','/kategori/c9','/modlar','/siralamalar','/gorevler','/magaza'],result=[],errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  for(const route of routes){
    await page.goto(`http://localhost:3000/?regression=2#${route}`);
    await page.waitForFunction(()=>!!document.querySelector('main'));
    result.push({route,title:await page.locator('main h1,main h2').first().textContent().catch(()=>null),content:await page.locator('main').innerText().then(value=>value.length)});
  }
  return {result,errors};
}
