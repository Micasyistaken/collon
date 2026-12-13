// Fresh local profile, scripted correct answers and rapid second submissions.
async page=>{
  await page.clock.install({time:new Date('2027-01-08T11:00:00Z')});
  const base='http://localhost:3000/#/gunluk/';
  await page.goto(base+'chain');
  const sets=await page.evaluate(async()=>{
    const core=await import('./assets/daily-core.js'),day=core.utcDayKey();
    const {chainRounds}=await import('./assets/daily-chain.js');
    const a=await import('./assets/daily-extra-a.js');
    const ml=await import('./assets/daily-moreless.js');
    return {
      chain:chainRounds(day,'en').map(r=>r.row[0]),
      'food-duel':a.foodPairs(day).map(([x,y])=>x.ingredients.length>y.ingredients.length?0:1),
      estimate:a.estimateSet(day).map(q=>2027-q.year),
      moreless:ml.makeMoreLess(day).map(({left,right})=>right.value>left.value?'more':'less')
    };
  });
  page.setDefaultTimeout(3000);
  const reports={};
  for(const [id,answers] of Object.entries(sets)){
    await page.goto(base+id);
    await page.locator('.daily-game-host[data-daily-status=playing]').waitFor();
    for(const guess of answers){
      if(id==='chain'||id==='estimate'){
        const input=page.locator(id==='chain'?'#daily-guess':'#a-number');
        await input.fill(String(guess));await input.press('Enter');
      }else{
        const attr=id==='moreless'?'data-ml-choice':'data-side';
        await page.locator('['+attr+'="'+guess+'"]').evaluate(el=>{el.click();el.click()});
      }
      await page.locator(id==='chain'?'.daily-next':id==='moreless'?'[data-ml-next]':'.a-next').click();
    }
    const label=await page.locator('.dj strong').innerText();
    const score=id==='chain'?'5000/5000':id==='estimate'?'1.00×':'10/10';
    if(!label.includes(score))throw Error(id+' '+label);
    reports[id]=label;
  }
  return reports;
}
