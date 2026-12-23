require('./lib.cjs').run('return',async({matrix,ok})=>{
 await matrix({id:'mini-sudoku',ready:'.sudoku9'},async({page,tag},{width,lang})=>{
  page.setDefaultTimeout(3000);
  const time=page.locator('#tr-clock');
  ok(tag+' clock', (await time.getAttribute('aria-label')).includes('14:')||(await time.getAttribute('aria-label')).includes('13:59'));
  await page.evaluate(()=>{window.seen=[];document.addEventListener('animationstart',e=>window.seen.push(e.animationName))});
  const home=page.locator('a.brand').first();
  if(width<500)await home.tap();else await home.press('Enter');
  await page.waitForTimeout(850);
  const result=await page.evaluate(()=>[location.hash,window.seen.includes('close-game'),document.documentElement.classList.contains('leaving-game'),document.documentElement.scrollWidth]);
  ok(tag+' home',result[0]==='#/'&&result[1]&&!result[2]&&result[3]<=width,JSON.stringify(result));
  ok(tag+' visible countdown',await time.isVisible()&&await time.locator('.tr-clock-label').innerText()===(lang==='tr'?'Yenilenme':'Reset'));
  const boxes=await page.evaluate(()=>['#tr-clock','.brand','.docknav'].map(q=>{const r=document.querySelector(q)?.getBoundingClientRect();return r&&[r.x,r.y,r.right,r.bottom]}));
  ok(tag+' header',boxes[0][0]>=0&&(boxes[0][2]<=boxes[1][0]||boxes[0][1]>=boxes[1][3]),JSON.stringify(boxes));
  await page.goto(process.env.BASE+'#/gunluk');
  const tile=page.locator('.daily-tile[data-game="mini-sudoku"]');await tile.click();
  await page.locator('.sudoku9').waitFor();await page.waitForTimeout(800);
  await page.goBack();await page.waitForTimeout(750);
  ok(tag+' back',await page.evaluate(()=>location.hash==='#/gunluk'&&seen.includes('open-game')&&seen.filter(n=>n==='close-game').length===2));
  await page.emulateMedia({reducedMotion:'reduce'});
  await tile.click();await page.locator('.sudoku9').waitFor();await page.goBack();await tile.waitFor();
  ok(tag+' reduced',await page.evaluate(()=>!document.documentElement.matches('.launching,.leaving-game')&&seen.filter(n=>n==='close-game').length===2));
 });
});
