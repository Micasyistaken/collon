async page=>{
 const base='http://localhost:3000/?qa=resilience#/gunluk',errors=[];
 const second=await page.context().newPage();
 for(const tab of [page,second]){tab.on('pageerror',e=>errors.push(e.message));tab.setDefaultTimeout(5000)}
 await page.goto(base+'/five');
 await page.locator('#daily-guess').fill('apple');await page.locator('#daily-guess').press('Enter');
 const prior=await page.locator('.daily-five-row').first().innerText();
 await page.route('**/daily-allowed-words.json',route=>route.abort());
 await page.reload();await page.locator('.daily-stage[role=alert]').waitFor();
 await page.unroute('**/daily-allowed-words.json');
 await page.locator('[data-daily-retry]').click();
 await page.locator('.daily-five-row').first().waitFor();
 if(!prior||prior!==await page.locator('.daily-five-row').first().innerText())errors.push('network retry');
 for(const [file,id,json] of [['daily-allowed-words.json','five',{en:[],tr:[]}],['daily-world.json','flag',{countries:[]}],['daily-ids-v1.json','revealed',[]]]){
   const route='**/'+file;
   await page.route(route,r=>r.fulfill({json}));
   await page.goto(base+'/'+id);await page.reload();
   await page.locator('.daily-stage[role=alert]').waitFor();
   await page.unroute(route);
   await page.locator('[data-daily-retry]').click();
   await page.locator('.daily-game-host[data-daily-status=playing]').waitFor();
   if(id==='five'&&prior!==await page.locator('.daily-five-row').first().innerText())errors.push('invalid JSON recovery');
 }
 await second.goto(base);await second.locator('.dj summary').waitFor();
 await page.goto(base+'/rng');await page.locator('[data-action=roll]').click();
 await second.locator('[href="#/gunluk/rng"][data-state=done]').waitFor();
 const count=await second.locator('.dj strong').innerText();
 await page.locator('[data-daily-retry]').click();await page.locator('[data-action=roll]').click();await second.reload();
 await second.locator('.dj summary').waitFor();
 if(count!==await second.locator('.dj strong').innerText())errors.push('duplicate award');
 await page.evaluate(()=>localStorage.setItem('collon-daily-v2:'+new Date().toISOString().slice(0,10)+':en:chain','{'));
 await page.goto(base+'/chain');await page.locator('#daily-guess').waitFor();
 await second.close();
 return {count,errors};
}
