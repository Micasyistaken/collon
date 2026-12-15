require('./lib.cjs').run('putt',async({ok,open,layout,matrix})=>{
  const proofs=page=>page.evaluate(async()=>(await import('./assets/daily-putt-v2.js?v=20261216')).makeCourse(new Date().toISOString().slice(0,10)).map(h=>h.proof));
  const strokes=page=>page.evaluate(()=>[...document.querySelectorAll('.putt-card tbody tr:last-child td')].slice(0,3).reduce((a,x)=>a+(+x.textContent||0),0));
  const settled=async(page,n)=>{await page.waitForFunction(n=>[...document.querySelectorAll('.putt-card tbody tr:last-child td')].slice(0,3).reduce((a,x)=>a+(+x.textContent||0),0)===n,n,{timeout:15000})};
  await matrix({id:'putt',ready:'.putt-green'},async({page,tag,shot},{width})=>{
    await layout(page,tag);await shot();const proof=await proofs(page);let n=0;
    // Sürükleyip başlangıca dönmek vuruşu iptal eder
    const box=await page.locator('.putt-green').boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2;
    await page.locator('.putt-green').scrollIntoViewIfNeeded();const b=await page.locator('.putt-green').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/3;
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y+60,{steps:4});const drag=await page.inputValue('[data-putt=power]');await page.mouse.move(x,y,{steps:4});await page.mouse.up();
    ok(tag+' çekme gücü değişiyor, iptal vuruş saymıyor',+drag>30&&await strokes(page)===0,drag);
    for(let h=0;h<3;h++){
      for(let i=0;i<proof[h].length;i+=2){
        const [a,p]=[proof[h][i],proof[h][i+1]];
        await page.evaluate(([a,p])=>{for(const [k,v] of [['angle',a],['power',p]]){const e=document.querySelector(`[data-putt=${k}]`);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}},[a,p]);
        if(i%4){await page.focus('.putt-green');await page.keyboard.press('Space')}else if(width<500)await page.tap('.putt-shoot');else await page.click('.putt-shoot');
        await settled(page,++n);
        if(h===1&&i===0){await page.reload();await page.locator('.putt-green').waitFor();ok(tag+' kayıt korunuyor',await strokes(page)===n)}
      }
      if(h===1)await shot('delik2');
      if(h<2){ok(`${tag} delik ${h+1} tamam`,await page.locator('[data-act=next]').count()===1);await page.click('[data-act=next]')}
    }
    await page.locator('.putt-total').waitFor();await layout(page,tag+' sonuç');await shot('sonuc');
  });
  // Gerçek çek-bırak vuruşu + azaltılmış hareket + klavye nişanı
  for(const reduced of [false,true]){const {page,ctx,errors}=await open({id:'putt',ready:'.putt-green',reduced});
    const b=await page.locator('.putt-green').boundingBox();await page.mouse.move(b.x+200,b.y+200);await page.mouse.down();await page.mouse.move(b.x+190,b.y+290,{steps:5});await page.mouse.up();await settled(page,1);ok('çek-bırak vuruş, azaltılmış='+reduced,!errors.length);
    await page.focus('.putt-green');const a=await page.inputValue('[data-putt=angle]');await page.keyboard.press('ArrowRight');ok('ok tuşu yönü değiştiriyor',await page.inputValue('[data-putt=angle]')!==a);await ctx.close()}
  const old=await open({id:'putt',date:'2026-12-15'});ok('2026-12-15 eski saha',await old.page.locator('.daily-c-putt-board').count()===1&&!old.errors.length);await old.ctx.close();
  const x=await open({id:'putt',ready:'.putt-green'});await x.page.clock.setFixedTime(new Date('2026-12-17T00:00:05Z'));await x.page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await x.page.waitForTimeout(800);ok('UTC gece geçişi',(await x.page.textContent('.daily-e-kicker')).includes('2026-12-17'));await x.ctx.close();
});
