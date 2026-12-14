async page=>{
 const url='http://127.0.0.1:3027/?negative#/gunluk/rng';
 await page.clock.install({time:new Date('2027-02-14T22:00Z')});
 await page.goto(url);
 const field=page.locator('#daily-e-roll');
 await field.waitFor({timeout:5000});
 const secret=await page.evaluate(async()=>(await import('./assets/daily-extra-e-engine.js')).makeDailyRoll('2027-02-14'));
 for(let i=1;i<=17;i++){
  await field.fill(String(secret>18?i:100000-i));await field.press('Enter');
  if(i===5)await page.reload();
 }
 await page.locator('.dj button').waitFor({timeout:4000});
 const outcome=await page.locator('.dj strong').innerText();
 if(!outcome.includes('17/17'))throw Error(outcome);
 await page.locator('[data-daily-retry]').click();
 await field.fill(String(secret));await field.press('Enter');
 await page.locator('.dj button').waitFor({timeout:4000});
 await page.reload();
 return [outcome,await page.locator('.dj strong').innerText()];
}
