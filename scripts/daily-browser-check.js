async page=>{
  const origin='http://localhost:3000';
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${origin}/#/gunluk`);
  await page.evaluate(()=>window.collonI18n.setLocale('en'));
  await page.evaluate(()=>Object.keys(localStorage).filter(key=>key.startsWith('collon-daily-v2:')).forEach(key=>localStorage.removeItem(key)));
  await page.reload();
  const results=[];
  const visit=async id=>{await page.goto(`${origin}/#/gunluk/${id}`);await page.locator('.daily-puzzle,.daily-finish').first().waitFor();};

  await visit('chain');
  const answers=await page.evaluate(async()=>{
    const {chainBank}=await import('/assets/daily-words.js');
    const {dailySample,utcDayKey}=await import('/assets/daily-core.js');
    const today=utcDayKey(),bank=chainBank.en;
    const choose=(type,n,salt)=>dailySample(bank[type],today,`en-${type}-${salt}`,n).map(row=>row[0]);
    return [...choose('pair',3,'a'),...choose('triple',1,'b'),...choose('closest',1,'c')];
  });
  for(let i=0;i<5;i++){
    await page.locator('#daily-guess').fill(answers[i]);
    await page.locator('.daily-guess-form button').click();
    await page.locator('.daily-next').click();
  }
  results.push({game:'chain',finished:await page.locator('.daily-finish').count()});

  await visit('map');
  for(let i=0;i<5;i++){
    await page.locator('.daily-world').click({position:{x:200,y:100}});
    await page.locator('.daily-next').click();
  }
  results.push({game:'map',finished:await page.locator('.daily-finish').count()});

  for(const id of ['globe','flag']){
    await visit(id);
    const target=await page.evaluate(async id=>{
      const {dailyIndex,utcDayKey}=await import('/assets/daily-core.js');
      const countries=(await (await fetch('/assets/daily-world.json')).json()).countries;
      const c=countries[dailyIndex(utcDayKey(),`${id}-0`,countries.length)];
      return new Intl.DisplayNames(['en'],{type:'region'}).of(c.code);
    },id);
    await page.locator('#daily-guess').fill(target);
    await page.locator('.daily-guess-form button').click();
    results.push({game:id,finished:await page.locator('.daily-finish').count()});
  }

  await visit('five');
  const word=await page.evaluate(async()=>{
    const {dailyIndex,utcDayKey}=await import('/assets/daily-core.js');
    const {fiveLetterWords}=await import('/assets/daily-words.js');
    return fiveLetterWords.en[dailyIndex(utcDayKey(),'five-en',fiveLetterWords.en.length)];
  });
  await page.locator('#daily-guess').fill(word);
  await page.locator('.daily-guess-form button').click();
  results.push({game:'five',finished:await page.locator('.daily-finish').count()});
  await page.reload();
  await page.locator('.daily-finish').waitFor();
  await page.waitForTimeout(250);
  results.push({game:'five reload',finished:await page.locator('.daily-finish').count(),locale:await page.evaluate(()=>window.collonI18n.current()),state:await page.evaluate(()=>Object.keys(localStorage).filter(key=>key.startsWith('collon-daily-v2:')&&key.endsWith(':five')).map(key=>[key,JSON.parse(localStorage.getItem(key)).status]))});
  await page.getByRole('button',{name:'TR',exact:true}).click();
  await page.waitForFunction(()=>window.collonI18n.current()==='tr'&&localStorage.getItem('collon_language')==='tr');
  await page.reload();
  await page.waitForFunction(()=>window.collonI18n.current()==='tr');
  results.push({game:'turkish',title:await page.locator('main h1').first().textContent()});
  await visit('chain');
  const turkishAnswers=await page.evaluate(async()=>{
    const {chainBank}=await import('/assets/daily-words.js');
    const {dailySample,utcDayKey}=await import('/assets/daily-core.js');
    const today=utcDayKey(),bank=chainBank.tr;
    const choose=(type,n,salt)=>dailySample(bank[type],today,`tr-${type}-${salt}`,n).map(row=>row[0]);
    return [...choose('pair',3,'a'),...choose('triple',1,'b'),...choose('closest',1,'c')];
  });
  for(const answer of turkishAnswers){
    await page.locator('#daily-guess').fill(answer);
    await page.locator('.daily-guess-form button').click();
    await page.locator('.daily-next').click();
  }
  results.push({game:'chain tr',finished:await page.locator('.daily-finish').count()});
  await visit('map');
  results.push({game:'map tr',savedFinish:await page.locator('.daily-finish').count()});
  for(const id of ['globe','flag']){
    await visit(id);
    results.push({game:`${id} tr`,savedFinish:await page.locator('.daily-finish').count()});
  }
  await visit('five');
  const turkishWord=await page.evaluate(async()=>{
    const {dailyIndex,utcDayKey}=await import('/assets/daily-core.js');
    const {fiveLetterWords}=await import('/assets/daily-words.js');
    return fiveLetterWords.tr[dailyIndex(utcDayKey(),'five-tr',fiveLetterWords.tr.length)];
  });
  await page.locator('#daily-guess').fill(turkishWord);
  await page.locator('.daily-guess-form button').click();
  results.push({game:'five tr',finished:await page.locator('.daily-finish').count()});
  await page.setViewportSize({width:390,height:844});
  for(const id of ['chain','map','globe','flag','five']){
    await visit(id);
    results.push({game:`${id} mobile`,overflow:await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)});
  }
  results.push({game:'browser',pageErrors:errors});
  return results;
}
