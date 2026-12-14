async page=>{
 const errors=[],base='http://127.0.0.1:3027/?master=1#/gunluk';
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,100))});
 page.setDefaultTimeout(4000);
 await page.clock.install({time:new Date('2026-12-20T10:00:00Z')});
 await page.goto(base);await page.evaluate(()=>window.collonI18n.setLocale('en'));await page.reload();
 const wait=()=>page.locator('.daily-directory .dj summary').waitFor();
 await wait();
 const ids=await page.locator('.daily-tile').evaluateAll(els=>els.map(el=>el.hash.split('/').at(-1)));
 if(ids.length!==41)throw Error('catalog');
 const visit=async id=>{await page.goto(base+'/'+id);await page.locator('.daily-game-host :is(.daily-play,.daily-e-shell,.daily-d-shell,.daily-ml-shell,.daily-puzzle,.daily-finish)').first().waitFor()};
 await visit('rng');
 await page.locator('#daily-e-roll').fill(await page.evaluate(async()=>String((await import('./assets/daily-extra-e-engine.js')).makeDailyRoll(new Date().toISOString().slice(0,10)))));await page.locator('[data-action=roll]').click();
 await page.locator('.dj button').waitFor();
 await page.evaluate(()=>{Object.defineProperty(navigator,'share',{value:async({text})=>window.testShare=text,configurable:true})});
 await page.locator('.dj button').click();
 const share=await page.evaluate(()=>window.testShare);
 await page.evaluate(()=>{
   Object.defineProperty(navigator,'share',{value:undefined,configurable:true});
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.testClip=text},configurable:true});
 });
 await page.locator('.dj button').click();
 if(await page.evaluate(()=>window.testClip)!==share)errors.push('clipboard');
 await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('denied')}});
 await page.locator('.dj button').click();
 if(await page.locator('.dj textarea').inputValue()!==share)errors.push('manual copy');
 if(!share?.includes('Collon')||share.includes(await page.locator('.daily-e-number').innerText()))errors.push('share');
 await page.locator('[data-daily-retry]').click();await page.locator('#daily-e-roll').fill(await page.evaluate(async()=>String((await import('./assets/daily-extra-e-engine.js')).makeDailyRoll(new Date().toISOString().slice(0,10)))));await page.locator('[data-action=roll]').click();
 await page.goto(base);await wait();
 const hub=await page.locator('.dj strong').innerText();if(!hub.includes('1 / 41'))errors.push(hub);
 await page.setViewportSize({width:390,height:840});await page.screenshot({path:'artifacts/master-hub.png'});
 await visit('five');
 await page.locator('#daily-guess').fill('apple');await page.locator('#daily-guess').press('Enter');await page.reload();
 await page.locator('.daily-five-row').first().waitFor();if(!(await page.locator('.daily-five-row').first().innerText()).replace(/\s/g,'').includes('APPLE'))errors.push('resume');
 await page.goto(base);await wait();
 for(const [filter,slug] of [['done','rng'],['resume','five']]){
   await page.locator('[data-daily-filter='+filter+']').click();
   const list=await page.locator('.daily-tile:visible').evaluateAll(a=>a.map(t=>t.hash.split('/').pop()));
   if(list.join()!==slug)errors.push('filter '+filter+' '+list);
 }
 await page.clock.setFixedTime(new Date('2026-12-21T00:01:00Z'));
 await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
 await page.goto(base);await wait();
 if(!(await page.locator('.dj strong').innerText()).includes('0 / 41'))errors.push('rollover');
 let checks=0;
 for(const lang of ['en','tr']){
 await page.goto(base);await wait();
 if(lang==='tr'){await page.evaluate(()=>window.collonI18n.setLocale('tr'));await page.locator('#theme-switch').click();await wait()}
 for(const width of [320,375,390,430,768,1440]){
 await page.setViewportSize({width,height:840});
 await page.goto(base);await wait();
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))errors.push(lang+width+':hub');
 for(const id of ids){
 try{await visit(id);
 await page.locator('.daily-game-host[data-daily-status]').waitFor();
 const issue=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1||!!document.querySelector('.daily-game-host [role=alert]:not(:empty):not(.daily-notice)'));
 if(issue)errors.push(lang+width+':'+id);checks++}catch(e){errors.push(id+e.message.slice(0,65));if(errors.length>8)return {errors,checks}}
 }}}
 return {checks,errors,share,hub}
}
