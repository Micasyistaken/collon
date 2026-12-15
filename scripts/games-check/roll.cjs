require('./lib.cjs').run('roll',async({ok,open,layout,matrix})=>{
  await matrix({id:'rng',ready:'.roll-ruler'},async({page,tag,shot},{width})=>{
    const target=await page.evaluate(async()=>(await import('./assets/daily-extra-e-engine.js?v=8')).makeDailyRoll(new Date().toISOString().slice(0,10)));
    const clean=()=>page.evaluate(()=>{const r=document.querySelector('.roll-ruler').getBoundingClientRect(),b=[...document.querySelectorAll('.roll-ruler b')].filter(x=>x.offsetWidth).map(x=>x.getBoundingClientRect());return b.every((x,i)=>x.left>=r.left-1&&x.right<=r.right+1&&(!i||x.left>=b[i-1].right+4))});
    ok(tag+' cetvel etiketleri çakışmıyor',await clean());await layout(page,tag+' başlangıç');await shot('bas');
    const box=await page.locator('.roll-ruler').boundingBox(),pos={position:{x:box.width/2,y:60}};
    if(width<500)await page.tap('.roll-ruler',pos);else await page.click('.roll-ruler',pos);
    const v=Number(await page.inputValue('#daily-e-roll'));ok(tag+' cetvele dokunmak sayı seçiyor',Math.abs(v-50000)<600,v);ok(tag+' işaret görünüyor',await page.locator('.roll-mark').isVisible());
    let lo=1,hi=99999,n=0;while(n<17){const g=Math.floor((lo+hi)/2);await page.fill('#daily-e-roll',String(g));await page.keyboard.press('Enter');n++;if(g===target)break;if(g<target)lo=g+1;else hi=g-1;await page.waitForFunction(n=>document.querySelectorAll('.roll-log span').length===n,n);ok(`${tag} ${n} etiketler`,await clean());if(n===4){await layout(page,tag+' orta');await shot('orta');await page.reload();await page.locator('.roll-ruler').waitFor();ok(tag+' kayıt',await page.locator('.roll-log span').count()===4)}}
    await page.locator('.daily-e-number').waitFor();ok(tag+' kazandı',await page.getAttribute('[data-daily-status]','data-daily-status')==='won');await page.locator('.dj button').first().waitFor();await layout(page,tag+' sonuç');await shot('sonuc');
  });
});
