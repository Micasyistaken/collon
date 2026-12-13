// Run in a fresh Playwright CLI profile against the local development server.
async page=>{
  await page.clock.install({time:new Date('2027-01-08T12:00:00Z')});
  const base='http://localhost:3000/#/gunluk/';
  await page.goto(base+'mix');
  page.setDefaultTimeout(3000);
  const passed=[];
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const id of ['mix','enclose','path','queens','tango','history','gradient','one-up','food-atlas','putt','border']){
    await page.goto(base+id);
    if(id==='putt')await page.emulateMedia({reducedMotion:'no-preference'});
    await page.locator('[data-daily-game="'+id+'"]').waitFor();
    if(id==='border'){
      const svg=page.locator('.daily-c-border-map');
      await svg.scrollIntoViewIfNeeded();
      const points=await svg.evaluate(async el=>{
        const {countries}=await (await fetch('./assets/daily-world.json')).json();
        const {target}=(await import('./assets/daily-extra-c.js')).makeBorderPuzzle(countries,'2027-01-08');
        return target.flat().sort((a,b)=>a[0]-b[0]).map(([x,y])=>{
          const v=new DOMPoint(x,y).matrixTransform(el.getScreenCTM());
          return [v.x,v.y];
        });
      });
      await page.mouse.move(...points[0]);await page.mouse.down();
      for(const p of points.slice(1))await page.mouse.move(...p,{steps:4});
      await page.mouse.up();
      await page.locator('[data-action=border-submit]').click();
    }
    await page.evaluate(async id=>{
      const b=await import('./assets/daily-extra-b.js'),day=new Date().toISOString().slice(0,10);
      const click=q=>{
        const button=document.querySelector(q);
        if(!button||button.disabled)throw Error(id+' blocked '+q);
        button.click();
      };
      const cell=i=>click('[data-cell="'+i+'"]');
      if(id==='putt'){
        for(const [name,value] of [['angle',-3],['power',80]]){
          const input=document.querySelector('[data-putt-'+name+']');
          input.value=value;
          input.dispatchEvent(new Event('input',{bubbles:true}));
        }
        click('[data-action=putt-shoot]');
      }
      if(id==='history'){
        const {dailySample}=await import('./assets/daily-core.js');
        const order=dailySample([0,1,2,3,4,5],day,'collon-history-shuffle',6);
        if(order.every((v,i)=>v===i))order.push(order.shift());
        const bank=await (await fetch('./assets/daily-extra-c-history.json')).json();
        const events=(await import('./assets/daily-extra-c.js')).selectHistory(bank,day);
        const target=[0,1,2,3,4,5].sort((a,b)=>events[a].year-events[b].year);
        for(let i=0;i<6;i++)for(let j=order.indexOf(target[i]);j>i;j--){
          click('[data-move=up][data-index="'+j+'"]');
          [order[j],order[j-1]]=[order[j-1],order[j]];
        }
        click('[data-action=history-check]');
      }
      if(id==='gradient'){
        const order=(await import('./assets/daily-extra-a.js')).gradientPuzzle(day);
        for(let i=0;i<9;i++){
          const j=order.indexOf(i);
          if(i===j)continue;
          for(const n of [i,j])click('[data-slot="'+n+'"]');
          [order[i],order[j]]=[order[j],order[i]];
        }
        click('.a-gradient-check');
      }
      if(id==='one-up'){
        const p=(await import('./assets/daily-extra-c.js')).makeOneUp(day);
        p.solution.forEach((v,i)=>{if(!p.givens[i])for(let j=0;j<v;j++)click('[data-one-cell="'+i+'"]')});
        click('[data-action=one-check]');
      }
      if(id==='food-atlas'){
        const bank=await (await fetch('./assets/daily-extra-c-food.json')).json();
        for(const r of (await import('./assets/daily-extra-c.js')).planFoodRounds(bank,day)){
          click('[data-food-choice="'+r.answer+'"]');
          click('[data-action=food-next]');
        }
      }
      if(id==='mix'){
        b.generateMix(day).sources.forEach(i=>click('[data-swatch="'+i+'"]'));
        click('[data-action="mix-submit"]');
      }
      if(id==='enclose'){
        const {size,horse}=b.generateEnclosure(day);
        [-size,-1,1,size].forEach(n=>cell(horse+n));
        click('[data-action="enclose-submit"]');
      }
      if(id==='path')b.generatePath(day).solution.slice(1).forEach(cell);
      if(id==='queens'){
        const {solution,givens,size}=b.generateQueens(day);
        solution.forEach((c,r)=>{if(givens[r]===null){cell(r*size+c);cell(r*size+c)}});
      }
      if(id==='tango'){
        const {solution,givens}=b.generateTango(day);
        solution.forEach((v,i)=>{if(givens[i]===null){cell(i);if(v)cell(i)}});
      }
    },id);
    if(id!=='putt')await page.locator('[data-daily-status=won]').waitFor();
    await page.reload();
    await page.locator('[data-daily-status=won]').waitFor();
    await page.locator('.dj button').waitFor();
    passed.push(id);
  }
  return passed;
}
