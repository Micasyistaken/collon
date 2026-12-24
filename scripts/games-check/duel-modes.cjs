const {run}=require('./lib.cjs');
run('arena',async({open,ok})=>{
 for(const [width,theme,lang,variant] of [[320,'light','tr','sync'],[1280,'dark','en','short'],[390,'dark','en','short'],[1280,'light','tr','sync']]){
  const {page,ctx,tag,errors,shot}=await open({width,theme,lang,id:'',route:'duello',ready:'.dm-modes',reduced:width===390});
  page.setDefaultTimeout(20000);
  const click=async sel=>{const el=page.locator(sel).first();if(width<500)await el.tap();else await el.press('Enter')};
  const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  try{
    await click('[data-opponent=bot]');
    ok(tag+' bot lobby',await page.locator('[data-do=queue]').count()===0 && await page.locator('[data-mode]').count()===3);
    await click('[data-mode='+variant+']');
    ok(tag+' mode',await page.locator('[data-mode='+variant+']').getAttribute('aria-pressed')==='true');
    if(variant==='sync')await click('[data-length="10"]');
    ok(tag+' lobby width',await fits());await shot('lobby');
    await click('[data-do=practice]');
    if(variant==='short'){
      await page.locator('.dm-cue.own').waitFor();
      ok(tag+' short',await page.locator('[data-pick]').count()===5);
      ok(tag+' category labels fit',await page.evaluate(()=>[...document.querySelectorAll('.dm-cat')].every(el=>el.scrollWidth<=el.clientWidth+1)));
      await shot('turn');await click('[data-pick=eglence]');
    }
    await page.locator('button[data-answer]').first().waitFor();
    ok(tag+' fits',await fits());ok(tag+' answers',await page.locator('button[data-answer]').count()===4);
    if(variant==='sync')ok(tag+' length',(await page.locator('.dm-cue').innerText()).includes('/ 10'));
    await click('[data-answer="0"]');
    if(variant==='sync'){
      await page.locator('[aria-pressed=true][data-answer]').waitFor();
      ok(tag+' hidden',!await page.locator('.dm-result').count());await shot('locked');
    }
    await page.locator('.dm-result').waitFor();
    if(variant==='sync')ok(tag+' reveal',await page.locator('.dm-tie-list li').count()===2);
    else await page.locator('.dm-cue.watch').waitFor();
    ok(tag+' next turn fits',await fits());
  }catch(e){ok(tag+' flow',false,e.message.slice(0,180))}
  ok(tag+' console',!errors.length,errors.slice(0,2).join(' '));await ctx.close();
 }
});
