async page=>{
  const base='http://localhost:3000/#/gunluk/';
  page.setDefaultTimeout(4000);
  await page.clock.install({time:new Date('2027-01-09T12:00:00Z')});
  const reports={};
  for(const id of ['map','trivia-walk']){
    const map=id==='map';
    const read=()=>page.evaluate(id=>JSON.parse(localStorage[Object.keys(localStorage).find(k=>k.startsWith('collon-daily-')&&k.endsWith(':'+id))]),id);
    await page.goto(base+id);
    const ready=page.locator('.daily-game-host[data-daily-status=playing]');
    await ready.waitFor();
    const {deadline}=await read();
    await page.clock.fastForward(5000);
    await page.reload();await ready.waitFor();
    if((await read()).deadline!==deadline)throw Error(id+' deadline reset');
    for(let i=0;i<(map?5:3);i++){
      await page.clock.fastForward(55000);
      const state=await read();
      if(map?!state.results[i]?.timeout||state.results[i].points!==0:state.misses!==i+1||state.answered!==-1)throw Error(id+' timeout '+i);
      if(map||i<2)await page.locator(map?'.daily-next':'[data-act=next]').click();
    }
    reports[id]=await page.locator('.dj strong').innerText();
    if(!reports[id].includes(map?'0/5000':'0/9'))throw Error(id+' score '+reports[id]);
  }
  return reports;
}
