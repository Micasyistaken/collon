async page=>{
  const results=[],failures=[];
  for(const [id,selector] of [['five','.daily-play .eyebrow'],['perception','.daily-a .eyebrow'],['mystery','.daily-e-kicker']]){
    const tab=await page.context().newPage();
    await tab.clock.install({time:new Date('2026-12-03T23:59:58Z')});
    await tab.goto(`http://localhost:3000/?roll-hardening=${id}-${Date.now()}#/gunluk/${id}`);
    try{
      await tab.locator(selector).waitFor({timeout:15000});
      const before=await tab.locator(selector).textContent();
      if(!before.includes('2026-12-03'))failures.push(`${id}: initial challenge did not use UTC day`);
      await tab.clock.fastForward(65000);
      await tab.waitForFunction(()=>location.hash==='#/gunluk'||document.body.textContent.includes('2026-12-04'),null,{timeout:15000});
      const after=await tab.evaluate(()=>({route:location.hash,day:document.body.textContent.includes('2026-12-04')}));
      if(!after.day&&after.route!=='#/gunluk')failures.push(`${id}: challenge stayed on the previous UTC day`);
      results.push({id,before,after});
    }catch(error){failures.push(`${id}: ${error.message.slice(0,160)}`)}
    await tab.close();
  }
  return {results,failures};
}
