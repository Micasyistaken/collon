async page=>{
  await page.goto('http://localhost:3000/#/gunluk/map');
  await page.evaluate(()=>{
    window.collonI18n.setLocale('en');
    Object.keys(localStorage).filter(key=>key.startsWith('collon-daily-v2:')&&key.endsWith(':map')).forEach(key=>localStorage.removeItem(key));
  });
  await page.reload();
  const map=page.locator('.daily-world[role="button"]');
  await map.waitFor();
  await map.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.locator('.daily-next').waitFor();
  const keyboard=await page.locator('.daily-next').count();
  await page.emulateMedia({reducedMotion:'reduce'});
  const reducedMotion=await page.locator('.daily-progress-track i').evaluate(node=>getComputedStyle(node).transitionDuration);
  const originalTheme=await page.evaluate(()=>document.documentElement.dataset.theme);
  await page.getByRole('button',{name:/Switch to (dark|light) mode/}).click();
  const switchedTheme=await page.evaluate(()=>document.documentElement.dataset.theme);
  await page.getByRole('button',{name:/Switch to (dark|light) mode/}).click();
  return {keyboard,reducedMotion,originalTheme,switchedTheme,returnedTheme:await page.evaluate(()=>document.documentElement.dataset.theme)};
}
