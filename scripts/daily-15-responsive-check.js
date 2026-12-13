async page=>{
  const ids=['food-duel','perception','estimate','gradient','jar','mix','enclose','path','tango','queens','history','border','food-atlas','one-up','putt'];
  const errors=[],results=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:390,height:844});
  for(const mode of ['dark','light']){
    await page.goto(`http://localhost:3000/?responsive=3#/gunluk`);
    await page.waitForFunction(()=>!!document.querySelector('main'));
    const toggle=page.getByRole('button',{name:new RegExp(mode==='light'?'Switch to light mode':'Switch to dark mode')});
    if(await toggle.count())await toggle.click();
    for(const id of ids){
      await page.goto(`http://localhost:3000/?responsive=3#/gunluk/${id}`);
      await page.waitForFunction(id=>!!document.querySelector(`[data-daily-game="${id}"]`),id,{timeout:15000});
      results.push(await page.evaluate(({id,mode})=>({id,mode,overflow:document.documentElement.scrollWidth-innerWidth,board:document.querySelector('[data-daily-game]')?.getBoundingClientRect().width,status:document.querySelector('[data-daily-game]')?.dataset.dailyStatus}),{id,mode}));
    }
  }
  await page.goto('http://localhost:3000/?responsive=3#/gunluk/history');
  await page.waitForFunction(()=>!!document.querySelector('[data-daily-game="history"]'));
  await page.getByRole('group',{name:'Language'}).getByRole('button',{name:'TR'}).click();
  const turkish=await page.getByRole('heading',{name:'Tarih Sıralaması'}).count();
  await page.getByRole('group',{name:'Language'}).getByRole('button',{name:'EN'}).click();
  const english=await page.getByRole('heading',{name:'History Order'}).count();
  return {results,errors,turkish,english};
}
