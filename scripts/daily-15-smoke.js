async page=>{
  const ids=['food-duel','perception','estimate','gradient','jar','mix','enclose','path','tango','queens','history','border','food-atlas','one-up','putt'];
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const routes=[];
  for(const id of ids){
    await page.goto(`http://localhost:3000/?daily15=5#/gunluk/${id}`);
    await page.waitForFunction(()=>!!document.querySelector('[data-daily-game]')||!!document.querySelector('[role="alert"]'),null,{timeout:15000});
    routes.push(await page.evaluate(id=>({id,status:document.querySelector('[data-daily-game]')?.getAttribute('data-daily-status')||null,alert:[...document.querySelectorAll('[role="alert"]')].map(node=>node.textContent)}),id));
  }
  return {routes,errors};
}
