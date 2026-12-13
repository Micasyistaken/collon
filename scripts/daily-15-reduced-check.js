async page=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('http://localhost:3000/?reduced=2#/gunluk/putt');
  await page.waitForFunction(()=>!!document.querySelector('[data-daily-game="putt"]'));
  await page.locator('[data-action="putt-shoot"]').click();
  await page.waitForFunction(()=>document.querySelector('.daily-c-toolbar strong')?.textContent.includes('1 / 8')||document.querySelector('[data-daily-game]')?.dataset.dailyStatus==='won');
  const putt=await page.locator('.daily-c-toolbar strong').textContent();
  await page.goto('http://localhost:3000/?reduced=2#/gunluk');
  const tilt=await page.locator('.daily-card').first().evaluate(node=>getComputedStyle(node).transitionDuration);
  return {putt,tilt};
}
