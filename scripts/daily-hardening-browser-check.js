async page=>{
  const base=`http://localhost:3000/?qa=daily-hardening-${Date.now()}`;
  const failures=[];
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  let releasePool;
  const poolGate=new Promise(resolve=>{releasePool=resolve});
  let intercepted=false;
  let completed=false;
  await page.goto('about:blank');
  await page.route('**/question-pool.json',async route=>{
    intercepted=true;
    await poolGate;
    await route.continue();
    completed=true;
  });
  try{
    await page.goto(`${base}#/gunluk/morse`,{waitUntil:'domcontentloaded'});
    await page.locator('#daily-e-word').waitFor();
    await page.locator('#daily-e-word').fill('TEST');
    if(!intercepted)failures.push('question pool was not intercepted');
    releasePool();
    await page.waitForFunction(()=>document.querySelector('#daily-e-word')?.value==='TEST',{timeout:5000});
    await page.waitForTimeout(600);
    if(!completed)failures.push('delayed question pool request did not complete');
    if(await page.locator('#daily-e-word').inputValue()!=='TEST')failures.push('late question pool discarded the unfinished Morse answer');
    if(!await page.locator('[data-mini-game="morse"] .daily-e-shell').count())failures.push('late question pool removed the daily route');
    const back=page.locator('.daily-retry-toolbar .pageback');
    if(!await back.isVisible())failures.push('compact game Back button is not visible');
    const backBox=await back.boundingBox();
    if(!backBox||backBox.width<40||backBox.height<35)failures.push('compact game Back button is too small');
  }finally{releasePool();await page.unroute('**/question-pool.json')}
  await page.goto(`${base}#/gunluk/perception`);
  await page.evaluate(()=>Object.keys(localStorage).filter(key=>key.startsWith('collon-daily-a-v1:')&&key.endsWith(':perception')).forEach(key=>localStorage.removeItem(key)));
  await page.reload();
  await page.locator('[data-daily-game="perception"]').waitFor();
  // Advance through count and track to the angle task using the visible controls.
  for(let round=0;round<2;round++){
    await page.locator('.a-start').click();
    await page.locator('.daily-puzzle form').waitFor({timeout:7000});
    if(await page.locator('#a-number').count())await page.locator('#a-number').fill('50');
    await page.locator('.daily-puzzle form button[type="submit"]').click();
    await page.locator('.a-next').click();
  }
  const angle=await page.locator('.a-angle-demo').count();
  if(!angle)failures.push('visual angle round did not load');
  else{
    const label=await page.locator('label[for="a-range"]').textContent();
    if(!/\d+°/.test(label))failures.push('requested angle is missing');
    const rayCount=await page.locator('.a-angle-demo span').count();
    if(rayCount!==1)failures.push('angle guess ray is missing');
    const before=await page.locator('.a-angle-guess').evaluate(el=>getComputedStyle(el).transform);
    await page.locator('#a-range').fill('70');
    const after=await page.locator('.a-angle-guess').evaluate(el=>getComputedStyle(el).transform);
    if(before===after)failures.push('angle ray did not respond to the slider');
    await page.locator('.daily-puzzle form button[type="submit"]').click();
    await page.locator('.a-next').click();
    await page.locator('.a-start').click();
    await page.locator('.a-tap').waitFor({timeout:7000});
    for(let tap=0;tap<8;tap++)await page.locator('.a-tap').click();
    await page.locator('.a-next').click();
    const splitLabel=await page.locator('label[for="a-range"]').textContent();
    if(!/\d+%/.test(splitLabel))failures.push('requested fraction is missing');
    if(!await page.locator('.a-split-demo span').isVisible())failures.push('split reference bar missing');
    const split=await page.evaluate(async()=>{
      const {perceptionTargets}=await import('./assets/daily-extra-a.js?v=4');
      const target=perceptionTargets(new Date().toISOString().slice(0,10))[4];
      return {expected:target.fromRight?100-target.answer:target.answer,shown:Number.parseFloat(document.querySelector('.a-split-demo span').style.width),label:document.querySelector('label[for="a-range"]').textContent};
    });
    if(!split.label.includes(`${split.expected}%`))failures.push('split instruction does not match the answer scoring direction');
    await page.locator('#a-range').fill('70');
    if(await page.locator('.a-split-demo span').evaluate(el=>Number.parseFloat(el.style.width))!==70)failures.push('split graphic did not respond to the slider');
  }
  return {failures,errors};
}
