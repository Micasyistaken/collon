async page=>{
  const base=`http://localhost:3000/?qa=daily-e-${Date.now()}#/gunluk/`;
  const failures=[],errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'rng');
  await page.evaluate(()=>window.collonI18n?.setLocale?.('en'));
  async function visit(id){
    await page.goto(base+id);
    await page.locator('.daily-e-shell').waitFor({timeout:15000});
    await page.locator('[data-daily-retry]').click();
    await page.locator('.daily-e-shell').waitFor({timeout:15000});
  }
  await visit('rng');
  await page.locator('[data-action="roll"]').click();
  const first=await page.locator('.daily-e-number').textContent();
  await page.locator('[data-daily-retry]').click();
  await page.locator('[data-action="roll"]').waitFor();
  await page.locator('[data-action="roll"]').click();
  const second=await page.locator('.daily-e-number').textContent();
  if(first!==second)failures.push('same-day Daily Roll changed on retry');

  await visit('morse');
  const word=page.locator('#daily-e-word');
  await word.fill('ZZZZ');
  await page.locator('.daily-e-form button[type="submit"]').click();
  if(!await page.locator('#daily-e-word').evaluate(el=>document.activeElement===el))failures.push('Morse text field lost keyboard focus after a guess');
  await page.keyboard.type('TEST');
  if(await page.locator('#daily-e-word').inputValue()!=='TEST')failures.push('Morse typing did not continue without a click');

  await visit('magnitude');
  await page.locator('[data-action="lock"]').click();
  if(!await page.locator('.daily-e-feedback.good').count())failures.push('Magnitude score shown as an error');

  await visit('mystery');
  const day=new Date().toISOString().slice(0,10);
  const puzzle=await page.evaluate(async date=>(await import('./assets/daily-extra-e-engine.js')).makeMystery(date,'en'),day);
  const wrong=(puzzle.culprit+1)%puzzle.suspects.length;
  for(let attempt=0;attempt<3;attempt++){
    await page.locator('#daily-e-person').selectOption(puzzle.suspects[wrong]);
    await page.locator('#daily-e-weapon').selectOption(puzzle.weapons[wrong]);
    await page.locator('#daily-e-room').selectOption(puzzle.rooms[wrong]);
    await page.locator('[data-action="solve"]').click();
  }
  if(!await page.locator('.daily-e-solution').count())failures.push('Mystery did not reveal the solution after a loss');
  if(!await page.locator('.daily-e-solution').textContent().then(text=>text.includes(puzzle.suspects[puzzle.culprit])))failures.push('Mystery revealed the wrong culprit');

  await page.setViewportSize({width:320,height:640});
  await visit('mystery');
  const mobile=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,back:!!document.querySelector('.daily-retry-toolbar .pageback'),innerBack:getComputedStyle(document.querySelector('.daily-e-back')).display}));
  if(mobile.width>mobile.viewport+1)failures.push(`320px Mystery layout overflows by ${mobile.width-mobile.viewport}px`);
  if(!mobile.back||mobile.innerBack!=='none')failures.push('mobile Mystery has duplicate Back links');
  await page.setViewportSize({width:1280,height:800});
  return {failures,errors,roll:first,mobile};
}
