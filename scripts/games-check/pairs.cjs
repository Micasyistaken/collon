require('./lib.cjs').run('pairs',async({ok,open,layout,matrix})=>{
  await matrix({id:'orbs',ready:'.wg-board'},async({page,tag,shot},{width,lang})=>{
    const p=await page.evaluate(async l=>(await import('./assets/word-groups-v2.js?v=20261216')).board2(new Date().toISOString().slice(0,10),l),lang);
    const tap=s=>width<500?page.tap(s):page.click(s),at=i=>`[data-left="${p.order.indexOf(i)}"]`;
    await layout(page,tag+' başlangıç');await shot('bas');
    const fits=await page.evaluate(()=>[...document.querySelectorAll('.wg-board button')].every(b=>b.scrollWidth<=b.clientWidth+1));ok(tag+' kelimeler sığıyor',fits);
    for(const i of [0,1,2,4])await tap(at(i));await tap('[data-action=check]');ok(tag+' bir kelime uzakta ipucu',/One word away|Bir kelimeyi değiştir/.test(await page.textContent('.daily-e-panel')));await layout(page,tag+' ipucu');await shot('ipucu');
    await tap(at(4));await tap(at(3));await tap('[data-action=check]');ok(tag+' grup bulundu',await page.locator('.wg-found').count()===1);await page.reload();await page.locator('.wg-board').waitFor();ok(tag+' kayıt',await page.locator('.wg-found').count()===1);
    for(const g of [1,2,3]){for(const j of [0,1,2,3]){await page.focus(at(g*4+j));await page.keyboard.press('Enter')}await page.focus('[data-action=check]');await page.keyboard.press('Enter')}
    await page.locator('.dj button').first().waitFor();ok(tag+' dört grup',await page.locator('.wg-found').count()===4);await layout(page,tag+' sonuç');await shot('sonuc');
  });
  const x=await open({id:'orbs',date:'2026-12-15',ready:'.wg-board'}),a=await x.page.textContent('.wg-board');await x.page.clock.setFixedTime(new Date('2026-12-16T00:00:05Z'));await x.page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await x.page.waitForTimeout(1500);ok('UTC gece geçişi',await x.page.textContent('.wg-board')!==a&&!x.errors.length);await x.ctx.close();
});
