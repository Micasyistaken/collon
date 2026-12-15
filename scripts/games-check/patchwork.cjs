require('./lib.cjs').run('patchwork',async({ok,open,layout,matrix})=>{
  const plan=page=>page.evaluate(async()=>{const m=await import('./assets/daily-patchwork-v2.js?v=20261216'),p=m.makePatchwork(new Date().toISOString().slice(0,10));
    return p.solution.map(x=>{const want=x.cells.slice().sort((a,b)=>a-b).join();for(const f of [0,1])for(let t=0;t<4;t++)for(const at of x.cells)if(m.footprint(x.kind,t,!!f,at).slice().sort((a,b)=>a-b).join()===want)return {kind:x.kind,f,t,at}})});
  await matrix({id:'patches',ready:'.tetro-tray'},async({page,tag,shot},{width,theme})=>{
    await layout(page,tag);const moves=await plan(page),tap=s=>width<500?page.tap(s):page.click(s);
    const place=async(m,confirm)=>{
      if(await page.getAttribute(`[data-piece="${m.kind}"]`,'aria-pressed')!=='true')await tap(`[data-piece="${m.kind}"]`);
      const want=await page.evaluate(async m=>{const x=await import('./assets/daily-patchwork-v2.js?v=20261216');return x.footprint(m.kind,m.t,!!m.f,m.at)},m);
      await tap(`[data-cell="${m.at}"]`);
      for(let i=0;i<9;i++){const g=await page.$$eval('.is-ghost,.is-clash',b=>b.map(x=>+x.dataset.cell).join());if(g===want.slice().sort((a,b)=>a-b).join())break;await tap(i===3?'[data-act=mirror]':'[data-act=turn]')}
      ok(tag+' önizleme sığıyor',await page.locator('.is-ghost').count()===4);
      if(confirm==='key'){await page.focus(`[data-cell="${want[0]}"]`);await page.keyboard.press('Enter')}else await tap('[data-act=place]');
    };
    await place(moves[0]);await tap(`[data-piece="${moves[1].kind}"]`);await tap(`[data-cell="${moves[1].at}"]`);await layout(page,tag+' oyunda');await shot('oyun');
    await page.reload();await page.locator('.tetro-tray').waitFor();ok(tag+' kayıt korunuyor',(await page.textContent('.daily-d-stat strong'))==='7/8');
    await page.focus('[data-cell="14"]');await page.keyboard.press('ArrowDown');ok(tag+' ok tuşu',await page.evaluate(()=>document.activeElement.dataset.cell)==='20');
    await tap('[data-act=undo]');ok(tag+' geri al',(await page.textContent('.daily-d-stat strong'))==='8/8');
    for(const [i,m] of moves.entries())await place(m,i%2?'key':'');
    await page.locator('.dj button').first().waitFor();ok(tag+' çözüm ve paylaş',true);await layout(page,tag+' sonuç');await shot('sonuc');
  });
  const old=await open({id:'patches',date:'2026-12-15'});ok('2026-12-15 eski tahta',await old.page.locator('.daily-d-clues').count()===1&&!old.errors.length);
  await old.page.clock.setFixedTime(new Date('2026-12-16T00:00:05Z'));await old.page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await old.page.locator('.tetro-tray').waitFor({timeout:15000});ok('UTC gece geçişi yeni tahta',true);await old.ctx.close();
});
