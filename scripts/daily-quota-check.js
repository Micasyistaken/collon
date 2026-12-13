async page=>{
  const base='http://localhost:3000/#/gunluk';
  page.setDefaultTimeout(4000);
  await page.goto(base+'/rng');
  await page.locator('[data-action=roll]').waitFor();
  await page.evaluate(()=>{
    const write=Storage.prototype.setItem;
    window.restoreWrite=()=>Storage.prototype.setItem=write;
    Storage.prototype.setItem=function(k,v){
      if(k.startsWith('collon-daily-')||k.startsWith('collon-finish-'))throw new DOMException('Storage full','QuotaExceededError');
      return write.call(this,k,v);
    };
  });
  await page.locator('[data-action=roll]').click();
  const warning=page.locator('.daily-save-warning');
  await warning.waitFor();
  const roll=await page.locator('.daily-e-number').innerText();
  await page.goto(base);
  await warning.waitFor();
  await page.locator('.daily-tile[data-state=done]').first().click();
  if(await page.locator('.daily-e-number').innerText()!==roll)throw Error('result lost on navigation');
  await page.evaluate(()=>window.restoreWrite());
  await warning.locator('button').click();
  await warning.waitFor({state:'hidden'});
  await page.reload();
  await page.locator('.dj button').waitFor();
  if(await page.locator('.daily-e-number').innerText()!==roll)throw Error('result lost after recovery');
  return 'quota, navigation, retry and reload passed';
}
