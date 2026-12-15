require('./lib.cjs').run('history',async({ok,open,layout,matrix})=>{
  const rank=page=>page.evaluate(async()=>(await import('./assets/daily-history-v2.js?v=20261216')).makeHistory(new Date().toISOString().slice(0,10)).rank);
  const order=page=>page.evaluate(()=>{const k=Object.keys(localStorage).find(k=>/c-v2:.*history$/.test(k));return JSON.parse(localStorage[k]).order});
  await matrix({id:'history',ready:'.hist-line'},async({page,tag,shot},{width,theme})=>{
    const tap=s=>width<500?page.tap(s):page.click(s),good=await rank(page),name=i=>page.locator('.hist-card').nth(i).textContent();
    await layout(page,tag+' başlangıç');await shot('bas');
    const first=await name(0);await tap('[data-act=row-0]');await layout(page,tag+' seçili');await shot('secili');await tap('[data-act=down]');ok(tag+' aşağı taşıdı',await name(1)===first);
    ok(tag+' odak düğmede',await page.evaluate(()=>document.activeElement?.dataset.act)==='down');
    await page.locator('[data-act=row-1]').focus();await page.keyboard.press('ArrowUp');ok(tag+' klavye taşıdı',await name(0)===first&&await page.evaluate(()=>document.activeElement?.dataset.act)==='row-0');
    await page.keyboard.press('Enter');ok(tag+' bırakıldı',await page.locator('.held').count()===0);
    await tap('[data-act=check]');ok(tag+' kalan hak 2',await page.textContent('.hist-top strong')==='2');await page.reload();await page.locator('.hist-line').waitFor();ok(tag+' kayıt',await page.textContent('.hist-top strong')==='2');
    if(theme==='light'){
      for(let i=0;i<6;i++){const at=(await order(page)).indexOf(good[i]);if(at!==i){await tap(`[data-act=row-${at}]`);await tap(`[data-act=row-${i}]`)}}
      await tap('[data-act=check]');
    }else{await tap('[data-act=check]');await tap('[data-act=check]')}
    await page.locator('.hist-line.done').waitFor();ok(tag+' sonuç',await page.getAttribute('[data-daily-status]','data-daily-status')===(theme==='light'?'won':'lost'));
    await page.locator('.dj button').first().waitFor();await layout(page,tag+' sonuç');await shot('sonuc');
  });
  const old=await open({id:'history',date:'2026-12-15'});ok('2026-12-15 eski oyun',await old.page.locator('[data-move]').count()===12&&!old.errors.length);await old.ctx.close();
  const x=await open({id:'history',ready:'.hist-line'});await x.page.clock.setFixedTime(new Date('2026-12-17T00:00:05Z'));await x.page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await x.page.waitForTimeout(800);ok('UTC gece geçişi',(await x.page.textContent('.daily-e-kicker')).includes('2026-12-17'));await x.ctx.close();
});
