async page=>{
  const base='http://localhost:3000/?interaction=3#/gunluk/';
  const failures=[],results=[],pageErrors=[];
  page.on('pageerror',error=>pageErrors.push(error.message));
  await page.goto('http://localhost:3000/?interaction=3#/gunluk');
  await page.evaluate(()=>Object.keys(localStorage).filter(key=>key.startsWith('collon-daily-a-v1:')||key.startsWith('collon-daily-extra-b-v1:')||key.startsWith('collon-daily-c-v1:')).forEach(key=>localStorage.removeItem(key)));
  async function visit(id){
    await page.goto(base+id);
    await page.waitForFunction(()=>!!document.querySelector(`[data-daily-game="${location.hash.split('/').at(-1)}"]`),null,{timeout:15000});
  }
  async function done(id,run){
    try{
      await visit(id);
      await run();
      await page.locator('.dj button').waitFor({timeout:3000});
      await page.reload();
      await page.locator('.dj button').waitFor({timeout:3000});
      const status=await page.locator('[data-daily-game]').getAttribute('data-daily-status');
      results.push({id,status});
      if(!['won','lost','completed'].includes(status))failures.push(`${id}: expected terminal state, got ${status}`);
    }catch(error){failures.push(`${id}: ${error.message.slice(0,200)}`)}
  }
  await done('food-duel',async()=>{for(let i=0;i<10;i++){await page.locator('[data-side="0"]').click();await page.locator('.a-next').click()}});
  await done('estimate',async()=>{for(let i=0;i<3;i++){await page.locator('#a-number').fill('100');await page.locator('.a-answer-form button').click();await page.locator('.a-next').click()}});
  await done('gradient',async()=>{for(let i=0;i<3;i++)await page.locator('.a-gradient-check').click()});
  await done('perception',async()=>{
    for(let i=0;i<5;i++){
      if(await page.locator('.a-start').count()){await page.locator('.a-start').click();await page.locator('.daily-puzzle form,.a-tap').first().waitFor({timeout:7000})}
      if(await page.locator('.a-tap').count()){for(let tap=0;tap<8;tap++)await page.locator('.a-tap').click()}
      else if(await page.locator('#a-number').count())await page.locator('#a-number').fill('50');
      if(await page.locator('.daily-puzzle form').count())await page.locator('.daily-puzzle form button[type="submit"]').click();
      await page.locator('.a-next').click();
    }
  });
  await done('jar',async()=>{for(let i=0;i<5;i++){await page.locator('.a-start').click();await page.locator('#a-number').waitFor({timeout:6000});await page.locator('#a-number').fill('40');await page.locator('form button[type="submit"]').click();await page.locator('.a-next').click()}});
  await done('mix',async()=>{for(let i=0;i<6;i++){for(let n=0;n<3;n++)await page.locator('[data-swatch]:not([disabled])').first().click();await page.locator('[data-action="mix-submit"]').click();if((await page.locator('[data-daily-game]').getAttribute('data-daily-status'))!=='playing')break}});
  await done('enclose',async()=>{await page.locator('[data-action="enclose-submit"]').click()});
  for(const id of ['path','tango','queens'])await done(id,async()=>{await page.locator('[data-action="give-up"]').click();await page.locator('[data-action="give-up"]').click()});
  await done('history',async()=>{for(let i=0;i<3;i++){await page.locator('[data-action="history-check"]').click();if((await page.locator('[data-daily-game]').getAttribute('data-daily-status'))!=='playing')break}});
  await done('border',async()=>{
    for(let i=0;i<3;i++){
      const box=await page.locator('.daily-c-border-map').boundingBox();
      await page.mouse.move(box.x+box.width*.15,box.y+box.height*.15);
      await page.mouse.down();await page.mouse.move(box.x+box.width*.28,box.y+box.height*.2,{steps:5});await page.mouse.up();
      await page.locator('[data-action="border-submit"]').click();
      if((await page.locator('[data-daily-game]').getAttribute('data-daily-status'))!=='playing')break;
    }
  });
  await done('food-atlas',async()=>{for(let i=0;i<3;i++){await page.locator('[data-food-choice]').first().click();await page.locator('[data-action="food-next"]').click()}});
  await done('one-up',async()=>{await page.locator('[data-action="one-reveal"]').click();await page.locator('[data-action="one-reveal"]').click()});
  await done('putt',async()=>{for(let i=0;i<8;i++){await page.locator('[data-action="putt-shoot"]').click();await page.waitForFunction(n=>document.querySelector('.daily-c-toolbar strong')?.textContent?.includes(`${n} / 8`)||document.querySelector('[data-daily-game]')?.getAttribute('data-daily-status')!=='playing',i+1,{timeout:12000});if((await page.locator('[data-daily-game]').getAttribute('data-daily-status'))!=='playing')break;await page.locator('[data-action="putt-shoot"]').waitFor({timeout:12000})}});
  return {results,failures,pageErrors};
}
