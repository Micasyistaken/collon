// Run with Playwright CLI in a disposable profile on the local build.
async page=>{
 const base='http://127.0.0.1:3019/#/gunluk/';
 const errors=[],games=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 page.setDefaultTimeout(6000);
 await page.clock.install({time:new Date('2026-12-15T10:00:00Z')});
 await page.goto(base);
 const set=async date=>page.clock.setFixedTime(new Date(date+'T10:00:00Z'));
 const open=async(id,date)=>{
  await set(date);
  await page.goto(base+id);
  await page.locator('.daily-game-host[data-daily-status=playing]').waitFor();
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw Error('overflow '+id);
 };
 const finish=async id=>{
  await page.locator('.dj button').waitFor();
  await page.reload();
  await page.locator('.dj button').waitFor();
  games.push(id);
 };
 const click=s=>page.locator(s).click();
 await page.setViewportSize({width:320,height:770});
 await open('moreless','2026-12-16');
 const answers=await page.evaluate(async()=> (await import('./assets/daily-moreless.js')).makeMoreLess('2026-12-16').map(x=>x.left.value<x.right.value?'more':'less'));
 await page.locator('.daily-ml-code').first().waitFor();
 for(const guess of answers){
  await click('[data-ml-choice="'+guess+'"]');
  await click('[data-ml-next]');
 }
 if(!(await page.locator('.dj strong').innerText()).includes('10/10'))throw Error('wrong score');
 await finish('moreless');
 await open('food-atlas','2026-12-20');
 const food=await page.evaluate(async()=>{
  const day='2026-12-20',data=(await import('./assets/daily-factory.js')).active(day);
  const bank=await (await fetch('./assets/daily-extra-c-food.json')).json();
  return (await import('./assets/daily-extra-c.js')).planFoodRounds(bank.concat(data.food),day);
 });
 await page.waitForFunction(()=>document.querySelector('.daily-c-food-photo img')?.naturalWidth>0);
 if(await page.locator('.daily-c-food-photo a').count())throw Error('answer exposed');
 for(const r of food){await click('[data-food-choice="'+r.answer+'"]');await click('[data-action=food-next]')}
 await finish('food-atlas');
 await page.evaluate(()=>window.collonI18n.setLocale('tr'));
 await page.setViewportSize({width:1440,height:900});
 const {day,answer,walk}=await page.evaluate(async()=>{
  const {loadTrivia,arrange,walk}=await import('./assets/daily-trivia.js'),bank=await loadTrivia();
  const day=Array.from({length:4},(_,i)=>new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10)).find(d=>arrange(bank,d).factory);
  return {day,answer:arrange(bank,day).answer_index,walk:walk(bank,day).map(q=>q.answer_index)};
 });
 await open('revealed',day);
 await click('[data-answer="'+answer+'"]');await finish('revealed');
 await open('trivia-walk',day);
 for(const v of walk){await click('[data-answer="'+v+'"]');await click('[data-act=next]')}
 await finish('trivia-walk');
 await open('animals','2027-01-28');
 const species=await page.evaluate(async()=> (await import('./assets/daily-extra-e-engine.js')).makeAnimals('2027-01-28')[0].species);
 await page.locator('#daily-e-animal').selectOption(species);await click('[data-action=guess-animal]');
 await page.locator('.daily-species img').scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>document.querySelector('.daily-species img')?.naturalWidth>0);
 await finish('animals');
 return {games,errors};
}
