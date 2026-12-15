require('./lib.cjs').run('scale',async({ok,open,layout,matrix})=>{
  await matrix({id:'magnitude',ready:'.scale-stage'},async({page,tag,shot},{width})=>{
    const tap=s=>width<500?page.tap(s):page.click(s);
    for(let i=0;i<5;i++){
      ok(`${tag} tur ${i+1} görseller`,await page.evaluate(async()=>{const a=[...document.querySelectorAll('.scale-stage img')];await Promise.all(a.map(x=>x.decode().catch(()=>{})));return a.length===2&&a.every(x=>x.naturalWidth>0&&x.offsetWidth>=14)}));
      await layout(page,`${tag} tur ${i+1}`);await shot('tur'+(i+1));
      const before=await page.textContent('.scale-ratio');
      if(i%2){await page.locator('#scale-range').focus();for(let k=0;k<30;k++)await page.keyboard.press('ArrowRight')}else{await tap('[data-act=plus]');await tap('[data-act=plus]');await tap('[data-act=minus]')}
      ok(`${tag} tur ${i+1} tahmin değişti`,(await page.textContent('.scale-ratio'))!==before);
      if(i===1){const v=await page.inputValue('#scale-range');await page.reload();await page.locator('.scale-stage').waitFor();ok(tag+' kaydırıcı korunuyor',await page.inputValue('#scale-range')===v)}
      await tap('[data-act=lock]');ok(`${tag} tur ${i+1} odak`,await page.evaluate(()=>document.activeElement?.dataset.act)==='next');
      if(i<2){await layout(page,`${tag} cevap ${i+1}`);await shot('cevap'+(i+1))}
      if(i%2)await page.keyboard.press('Enter');else await tap('[data-act=next]');
    }
    ok(tag+' skor',/^\d+\/500$/.test(await page.textContent('.daily-e-number')));await layout(page,tag+' sonuç');await shot('sonuc');
    const kept=await page.textContent('.scale-log');await page.reload();await page.locator('.scale-log').waitFor();ok(tag+' sonuç korunuyor',await page.textContent('.scale-log')===kept);
  });
  const old=await open({id:'magnitude',date:'2026-12-15'});ok('2026-12-15 eski oyun',await old.page.locator('#daily-e-range').count()===1&&!old.errors.length,old.errors.join());await old.ctx.close();
  const x=await open({id:'magnitude',ready:'.scale-stage'});await x.page.clock.setFixedTime(new Date('2026-12-17T00:00:05Z'));await x.page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await x.page.waitForTimeout(800);ok('UTC gece geçişi',(await x.page.textContent('.daily-e-kicker')).includes('2026-12-17'));await x.ctx.close();
});
