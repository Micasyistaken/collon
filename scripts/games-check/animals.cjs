require('./lib.cjs').run('animals',async({ok,open,layout,matrix})=>{
  const answers=page=>page.evaluate(async()=>(await import('./assets/daily-animals-v2.js?v=20261217g')).makeSafari(new Date().toISOString().slice(0,10)).rounds.map(r=>r.answer));
  await matrix({id:'animals',ready:'.safari-options'},async({page,tag,shot},{width})=>{
    const good=await answers(page),tap=s=>width<500?page.tap(s):page.click(s);
    for(let i=0;i<6;i++){
      const imgs=await page.evaluate(async()=>{const a=[...document.querySelectorAll('.daily-e-panel img')];await Promise.all(a.map(x=>x.decode().catch(()=>{})));return a.length&&a.every(x=>x.naturalWidth>0)});
      ok(`${tag} tur ${i+1} görseller`,imgs);await layout(page,`${tag} tur ${i+1}`);if(i<3)await shot('tur'+(i+1));
      const n=i===1?(good[i]+1)%4:good[i];if(i%2)await page.keyboard.press(String(n+1));else await tap(`[data-act=pick-${n}]`);
      ok(`${tag} tur ${i+1} odak sonraki düğmede`,await page.evaluate(()=>document.activeElement?.dataset.act)==='next');
      if(i===1){await layout(page,tag+' cevap');await shot('cevap');await page.reload();await page.locator('.zoo3-told').waitFor();ok(tag+' kayıt korunuyor',(await page.locator('.v3-pips .hit,.v3-pips .miss').count())===2)}
      if(i%2)await page.locator('[data-act=next]').press('Enter');else await tap('[data-act=next]');
    }
    ok(tag+' skor',(await page.textContent('.v3-result strong'))==='5/6');await page.locator('.dj button').first().waitFor();await layout(page,tag+' sonuç');await shot('sonuc');
  });
  const old=await open({id:'animals',date:'2026-12-15'});ok('2026-12-15 eski oyun',await old.page.locator('#daily-e-animal').count()===1&&!old.errors.length,old.errors.join());await old.ctx.close();
  const x=await open({id:'animals',ready:'.safari-options'}),t0=await x.page.textContent('.daily-e-kicker');await x.page.clock.setFixedTime(new Date('2026-12-17T00:00:05Z'));await x.page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await x.page.waitForTimeout(800);
  await x.page.locator('.safari-options').waitFor();ok('UTC gece geçişi',(await x.page.textContent('.daily-e-kicker')).includes('2026-12-17'),t0);await x.ctx.close();
});
