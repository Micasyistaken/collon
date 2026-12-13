async page=>{
  await page.goto('http://localhost:3000/#/gunluk');
  await page.locator('.daily-page').waitFor();
  const initial={heading:await page.locator('.daily-page h1').textContent(),featured:await page.locator('.daily-featured .daily-card').count(),directory:await page.locator('.daily-more .daily-card').count(),preview:await page.locator('.daily-upcoming .daily-card').count()};
  await page.locator('[data-daily-filter="logic"]').click();
  const filtered={visible:await page.locator('.daily-family:not([hidden]) .daily-card').count(),pressed:await page.locator('[data-daily-filter="logic"]').getAttribute('aria-pressed')};
  await page.locator('[data-daily-filter="all"]').click();
  const restored=await page.locator('.daily-family:not([hidden]) .daily-card').count();
  await page.locator('button[data-language="tr"]').click();
  const turkish={heading:await page.locator('.daily-page h1').textContent(),featuredFood:await page.locator('#daily-food-duel').textContent()};
  await page.setViewportSize({width:390,height:844});
  const mobileOverflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  return {initial,filtered,restored,turkish,mobileOverflow};
}
