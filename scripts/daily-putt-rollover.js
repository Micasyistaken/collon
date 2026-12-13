async page=>{
  await page.clock.install({time:new Date('2027-01-08T23:59:45Z')});
  await page.goto('http://localhost:3000/#/gunluk/putt');
  const shoot=page.locator('[data-action=putt-shoot]');
  await shoot.waitFor({timeout:5000});
  await page.clock.pauseAt(new Date('2027-01-08T23:59:59Z'));
  const shots=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('collon-daily-c-')&&k.endsWith(':putt')).map(k=>[k,JSON.parse(localStorage[k]).shots]));
  await shoot.evaluate(el=>el.click());
  await page.clock.fastForward(65000);
  await page.waitForFunction(()=>document.body.textContent.includes('2027-01-09'),null,{timeout:4000});
  await shoot.evaluate(el=>el.click());
  const rows=await shots();
  for(const day of ['2027-01-08','2027-01-09'])if(!rows.some(([key,n])=>key.includes(day)&&n===1))throw Error(JSON.stringify(rows));
  return rows;
}
