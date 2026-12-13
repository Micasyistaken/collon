async page=>{
  await page.clock.install({time:new Date('2026-12-03T23:59:58Z')});
  await page.goto('http://localhost:3000/#/gunluk/five');
  await page.locator('.daily-play .eyebrow').waitFor();
  const before=await page.locator('.daily-play .eyebrow').textContent();
  await page.clock.fastForward(4000);
  await page.waitForFunction(()=>document.querySelector('.daily-play .eyebrow')?.textContent.includes('2026-12-04'));
  const after=await page.locator('.daily-play .eyebrow').textContent();
  return {before,after};
}
