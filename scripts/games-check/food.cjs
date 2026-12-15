require('./lib.cjs').run('food',async({ok,layout,matrix})=>{
  await matrix({id:'food-duel',ready:'.a-food-options'},async({page,tag,shot},{width})=>{
    const good=await page.evaluate(async()=>(await import('./assets/daily-extra-a.js?v=20261216')).foodPairs(new Date().toISOString().slice(0,10)).map(([a,b])=>a.ingredients.length>b.ingredients.length?0:1)),tap=s=>width<500?page.tap(s):page.click(s);
    for(let i=0;i<good.length;i++){
      ok(`${tag} tur ${i+1} görseller`,await page.evaluate(async()=>{const a=[...document.querySelectorAll('.a-food-choice img')];await Promise.all(a.map(x=>x.decode().catch(()=>{})));return a.length===2&&a.every(x=>x.naturalWidth>0)}));
      if(!i){await layout(page,tag);await shot()}
      const side=i===0?1-good[i]:good[i];if(i%2){await page.focus(`[data-side="${side}"]`);await page.keyboard.press('Enter')}else await tap(`[data-side="${side}"]`);
      ok(`${tag} tur ${i+1} iki liste`,await page.locator('.a-food-list').count()===2&&await page.locator('.a-food-list li').count()>=7&&await page.evaluate(()=>document.activeElement.classList.contains('a-next')));
      if(!i){await layout(page,tag+' cevap');await shot('cevap');await page.reload();await page.locator('.a-food-lists').waitFor()}
      await tap('.a-next');
    }
    await page.locator('.dj button').first().waitFor();ok(tag+' skor',(await page.textContent('.daily-finish strong')).replace(/\s/g,'')===`${good.length-1}/${good.length}`);
  });
});
