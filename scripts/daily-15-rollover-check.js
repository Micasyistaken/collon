async page=>{
  const results=[];
  for(const [id,selector] of [['food-duel','[data-side="0"]'],['mix','[data-swatch="0"]'],['history','[data-move="down"][data-index="0"]']]){
    const tab=await page.context().newPage();
    await tab.clock.install({time:new Date('2026-12-03T23:59:58Z')});
    await tab.goto(`http://localhost:3000/?roll=1#/gunluk/${id}`);
    await tab.waitForFunction(id=>!!document.querySelector(`[data-daily-game="${id}"]`),id);
    await tab.locator(selector).click();
    const before=await tab.locator('[data-daily-game] .eyebrow').textContent();
    await tab.reload();await tab.waitForFunction(id=>!!document.querySelector(`[data-daily-game="${id}"]`),id);
    const saved=await tab.evaluate(id=>{const date='2026-12-03';return Object.keys(localStorage).some(key=>key.includes(id)&&key.includes(date)&&!!localStorage.getItem(key))},id);
    await tab.clock.fastForward(4000);
    await tab.waitForFunction(()=>document.querySelector('[data-daily-game] .eyebrow')?.textContent.includes('2026-12-04'));
    const after=await tab.locator('[data-daily-game] .eyebrow').textContent();
    results.push({id,before,after,saved});await tab.close();
  }
  return results;
}
