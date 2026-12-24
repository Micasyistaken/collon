const {run}=require('./lib.cjs');
run('home-duel',async({matrix,ok})=>{
  await matrix({route:'home',id:'',ready:'.duel-link'},async({page,tag,errors},{width,lang,theme})=>{
    page.setDefaultTimeout(10000);
    const promo=page.locator('.duel-spotlight'),link=promo.locator('.duel-link');
    ok(tag+' title',await promo.locator('h2').innerText()===(lang==='tr'?'1v1 Düello':'1v1 Duel'));
    ok(tag+' layout',await promo.evaluate(p=>p.scrollWidth<=p.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth));
    if(lang==='tr'&&theme===(width===320?'light':'dark'))await promo.screenshot({path:require('path').join(require('os').tmpdir(),'collon-duel-'+width+'.png')});
    if(width===320)await link.tap();else{await link.focus();await page.keyboard.press('Enter')}
    await page.locator('.duel-entry').waitFor();
    await page.locator('[data-opponent=bot]').click();
    const start=page.locator('[data-do=practice]');
    if(width===320)await start.tap();else await start.press('Enter');
    await page.locator('.dm-coin').waitFor();
    ok(tag+' computer',await page.locator('.dm-player').count()===2 && (await page.locator('.dm-name').allTextContents()).some(n=>n.includes(lang==='tr'?'Bilgisayar':'Computer')));
    const pick=page.locator('[data-pick]');
    await pick.first().waitFor({timeout:25000});
    ok(tag+' 9 categories',await pick.count()===9);
    ok(tag+' game fits',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await pick.first().click();
    const opts=page.locator('button[data-answer]');
    await opts.first().waitFor();
    ok(tag+' four answers',await opts.count()===4);
    await opts.first().click();
    await page.locator('.dm-result').waitFor();
    ok(tag+' guest result',await page.evaluate(()=>!U()));
    if(width===320&&lang==='tr'&&theme==='light'){
      await page.reload();
      await page.locator('.dm-player').first().waitFor();
      await pick.first().waitFor({timeout:25000});
      ok(tag+' bot passed turn after refresh',await pick.count()===9);
    }
  });
});
