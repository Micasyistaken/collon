require('./lib.cjs').run('pulse',async({open,ok})=>{
 for(const [width,theme,lang] of [[320,'light','tr'],[1280,'dark','en']]){
  const {page,ctx,errors,shot}=await open({id:'',route:'gunluk',ready:'.daily-tile',width,theme,lang});
  page.setDefaultTimeout(5000);
  const q=sel=>page.locator(sel).first(),act=async sel=>width===320?q(sel).tap():q(sel).press('Enter');
  try{
   const ids=await page.locator('.daily-tile').evaluateAll(list=>list.map(el=>el.dataset.game));
   ok('hub',ids[0]==='tango'&&ids.length===30&&!ids.some(id=>['animals','one-up','wend','mystery','revealed'].includes(id)),ids.join(' '));
   for(const id of ['time','tempo','mix','captures','perception','population','tango','putt','border','magnitude','five']){
    await page.evaluate(id=>location.hash='#/gunluk/'+id,id);
    await act('.intro-play');
    await q('.daily-game-host h1').waitFor();
    if(id==='five')ok('rename',await q('.daily-game-host h1').innerText()===(lang==='tr'?'Günlük Kelime':'Daily Word'));
    if(['mix','time','tempo'].includes(id)){
     if(id==='tempo')await q('.pulse-audio input').check();
     for(let n=0;n<5;n++){
      await act('[data-act=start]');
      if(id==='mix'){
       await page.clock.runFor(5100);
       await q('.pulse-slider').press('ArrowRight');
       if(n===0)await shot('colour');
       await act('[data-act=confirm]');
      }else if(id==='time'){
       await page.clock.runFor(5200);
       await q('.pulse-pad').focus();await page.keyboard.down('Space');await page.clock.runFor(1140);await page.keyboard.up('Space');
      }else{
       await page.clock.runFor(1260);await act('.pulse-pad');await page.clock.runFor(10500);
      }
      await act('[data-act=next]');
     }
     await q('.pulse-end').waitFor();
     const result=await q('.pulse-end').innerText();await page.reload();await q('.pulse-end').waitFor();
     ok(id+' result',result===(await q('.pulse-end').innerText())&&result.includes('/500'));
    }
    if(id==='captures'){
      for(let j=0;j<8&&await q('[data-act=hint]').count();j++){
       await act('[data-act=hint]');
       const dest=await q('.last3-board .is-target').getAttribute('data-act');
       await act('.last3-board .is-tip.is-held');await act('[data-act="'+dest+'"]');
      }
      ok('chess finish',await q('.last3 .won').isVisible());
    }
    if(id==='population')ok('flags',await page.locator('.pop-flag').evaluateAll(a=>a.length===2&&a.every(x=>x.naturalWidth)));
    ok(id+' fits',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await act('.daily-retry-toolbar .pageback');await q('.daily-tile').waitFor();
   }
  }catch(e){ok('flow',false,e.message.slice(0,180)+' '+page.url())}
  ok('console',!errors.length,errors.slice(0,3).join());await ctx.close();
 }
})
