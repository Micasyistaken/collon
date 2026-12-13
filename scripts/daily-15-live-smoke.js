async page=>{
  const origin='https://collon.vercel.app',ids=['chain','map','globe','flag','five','food-duel','perception','estimate','gradient','jar','mix','enclose','path','tango','queens','history','border','food-atlas','one-up','putt'];
  const errors=[],routes=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${origin}/?release=daily15#/gunluk`);
  const assets=await page.evaluate(async()=>Promise.all(['daily-extra-a.js','daily-extra-a.css','daily-extra-a-data.js','daily-extra-b.js','daily-extra-b.css','daily-extra-c.js','daily-extra-c.css','daily-extra-c-history.json','daily-extra-c-food.json','daily-world.json'].map(async name=>({name,status:(await fetch(`/assets/${name}`)).status}))));
  for(const id of ids){
    await page.goto(`${origin}/?release=daily15#/gunluk/${id}`);
    await page.waitForFunction(id=>!!document.querySelector(`[data-daily-game="${id}"]`)||!!document.querySelector('.daily-puzzle')||!!document.querySelector('[role="alert"]'),id,{timeout:15000});
    routes.push(await page.evaluate(id=>({id,title:document.querySelector('.daily-play h1')?.textContent||null,status:document.querySelector('[data-daily-game]')?.dataset.dailyStatus||'playing',alert:document.querySelector('[role="alert"]')?.textContent||null}),id));
  }
  return {assets,routes,errors};
}
