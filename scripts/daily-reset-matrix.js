// Fresh local Playwright context. Exercise leap day, sleep/wake and malformed JSON.
async page=>{
 const base='http://localhost:3000/?qa=reset-matrix#/gunluk';
 const errors=[],passed=[];
 page.on('pageerror',e=>errors.push(e.message.slice(0,140)));
 page.setDefaultTimeout(3500);
 await page.clock.install({time:new Date('2028-02-28T23:59:00Z')});
 await page.goto(base);
 await page.locator('.daily-directory .dj summary').waitFor();
 const ids=await page.locator('.daily-tile').evaluateAll(nodes=>nodes.map(n=>n.hash.split('/').pop()));
 if(ids.length!==41)throw Error('inventory');
 // Seed only daily test data in an isolated context. Old history is read-only.
 await page.evaluate(ids=>{
   const names=['v2','a-v1','extra-b-v1','c-v1','d-v1','e-v1','e-v2','moreless-v1'];
   for(const id of ids)for(const ver of names){
     const suffix=ver==='v2'?(['map','flag','globe'].includes(id)?'geo:':'en:'):ver.startsWith('d-')||ver.startsWith('e-')?(['ladder','weave','orbs','wend','morse','mystery'].includes(id)?'en:':'shared:'):'';
     localStorage.setItem('collon-daily-'+ver+':2028-02-28:'+suffix+id,'{');
   }
   localStorage.setItem('collon-finish-v1:2028-02-27:rng',JSON.stringify({version:1,status:'won'}));
 },ids);
 for(const id of ids){
   try{
     await page.clock.setFixedTime(new Date('2028-02-28T23:59:58Z'));
     await page.goto(base+'/'+id);
     const host=page.locator('.daily-game-host[data-daily-status=playing]');
     await host.waitFor();
     if(!(await host.innerText()).includes('2028-02-28'))throw Error('missing initial UTC date');
     await page.clock.setFixedTime(new Date('2028-02-29T00:02:00Z'));
     await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
     await page.waitForFunction(()=>document.querySelector('.daily-game-host[data-daily-status=playing]')?.innerText.includes('2028-02-29'));
     if(await page.locator('.dj button').isVisible())throw Error('unexpected result');
     passed.push(id);
   }catch(e){errors.push(id+' '+e.message.slice(0,100));if(errors.length>4)break}
 }
 if(!await page.evaluate(()=>localStorage.getItem('collon-finish-v1:2028-02-27:rng')))errors.push('missing old save');
 return {checked:passed.length,errors};
}
