// Tanıtım ekranı: her oyunda açılır, oynanır, aynı gün tekrar gelmez, "Nasıl oynanır" ile yeniden açılır.
require('./lib.cjs').run('intro',async({ok,open,layout})=>{
  const ids=(process.env.ONLY||'five flag globe chain map food-duel gradient jar history food-atlas mines ladder mini-sudoku weave patches captures trivia-walk orbs moreless animals morse mix tango mystery revealed putt enclose perception wend one-up border magnitude population merge').replace(/,/g,' ').split(' ');
  for(const [k,id] of ids.entries())for(const [lang,width,theme] of [['en',1280,k%2?'dark':'light'],['tr',320,k%2?'light':'dark']]){
    const {ctx,page,errors,tag,shot}=await open({id,lang,width,theme,route:id==='merge'?'mini':'gunluk',ready:'.intro-play',intro:true});page.setDefaultTimeout(9000);
    try{
      await layout(page,tag+' tanıtım');ok(tag+' animasyon dönüyor',await page.evaluate(()=>document.querySelector('.intro-scene').innerHTML.length)>60);
      ok(tag+' yeniden dene gizli',await page.locator('[data-daily-retry]').isHidden());const first=await page.innerHTML('.intro-scene');await page.clock.runFor(2600);ok(tag+' kare değişiyor',first!==await page.innerHTML('.intro-scene'));await shot();
      await page.locator('.intro-play').click();await page.locator('.daily-game-host h1').first().waitFor();await page.waitForTimeout(250);
      ok(tag+' oyun açıldı',await page.locator('.intro').count()===0&&!await page.locator('[data-daily-retry]').isHidden());
      await page.reload();await page.locator('.daily-game-host h1').first().waitFor();await page.waitForTimeout(250);ok(tag+' aynı gün tekrar gelmiyor',await page.locator('.intro').count()===0);
      await page.locator('.daily-help-btn').click();ok(tag+' nasıl oynanır',await page.locator('.intro-dialog[open] svg').count()===1);await page.keyboard.press('Escape');await page.waitForTimeout(60);ok(tag+' Esc kapatıyor',await page.locator('.intro-dialog').count()===0);
      const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(tag+' üst çubuk taşmıyor',over<=0,over);
    }catch(e){ok(tag+' akış',false,String(e).slice(0,160))}
    ok(tag+' konsol temiz',!errors.length,errors.slice(0,2).join(' | '));await ctx.close();
  }
  const r=await open({id:'mines',ready:'.intro-play',intro:true,reduced:true}),a=await r.page.innerHTML('.intro-scene');await r.page.clock.runFor(4000);ok('azaltılmış harekette tek kare',a===await r.page.innerHTML('.intro-scene'));await r.ctx.close();
});
