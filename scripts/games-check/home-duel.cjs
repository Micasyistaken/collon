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
    await page.locator('[data-m=guest]').click();
    const pick=page.locator('[data-a=dpick]').first();
    await pick.waitFor();
    ok(tag+' guest entry',page.url().endsWith('#/duello'));
    if(lang==='tr'&&width===320&&theme==='light'){
      for(let i=0;i<5;i++){await pick.tap();await page.locator('[data-a=dnext]').tap({timeout:22000})}
      await page.locator('.score').waitFor();
      ok(tag+' guest result',await page.evaluate(()=>!U()));
    }
  });
});
