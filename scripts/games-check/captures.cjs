require('./lib.cjs').run('captures',async({ok,open,layout,matrix})=>{
  await matrix({id:'captures',ready:'.captures'},async({page,tag,shot},{width})=>{
    const p=await page.evaluate(async()=>(await import('./assets/daily-extra-d-engine.js?v=20261216y')).makeCaptures(new Date().toISOString().slice(0,10)));
    const tap=s=>width<500?page.tap(s):page.click(s),left=()=>page.locator('.captures .has-piece').count(),n=p.board.filter(Boolean).length;
    await layout(page,tag+' başlangıç');await shot('bas');ok(tag+' taş sayısı',await left()===n);
    const [from,to]=p.solution[0];await tap(`[data-cell="${from}"]`);ok(tag+' hedef işaretli',await page.locator(`[data-cell="${to}"].legal-target`).count()===1);await shot('secili');
    await tap(`[data-cell="${to}"]`);ok(tag+' alındı',await left()===n-1);await page.reload();await page.locator('.captures').waitFor();ok(tag+' kayıt',await left()===n-1);
    await tap('[data-act=undo]');ok(tag+' geri al',await left()===n);await tap(`[data-cell="${from}"]`);await tap(`[data-cell="${to}"]`);
    for(const [a,b] of p.solution.slice(1)){await page.focus(`[data-cell="${a}"]`);await page.keyboard.press('Enter');await page.focus(`[data-cell="${b}"]`);await page.keyboard.press('Enter')}
    await page.locator('.dj button').first().waitFor();ok(tag+' şah kaldı',await page.locator('.captures .is-king').count()===1&&await left()===1);await layout(page,tag+' sonuç');await shot('sonuc');
  });
  const old=await open({id:'captures',date:'2026-12-15'}),a=await old.page.textContent('.captures');await old.page.clock.setFixedTime(new Date('2026-12-16T00:00:05Z'));await old.page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await old.page.waitForTimeout(1500);ok('UTC gece geçişi yeni tahta',await old.page.textContent('.captures')!==a&&!old.errors.length);await old.ctx.close();
});
