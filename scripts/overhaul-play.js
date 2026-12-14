async page=>{
 const errors=[],passed=[],width=page.viewportSize().width;
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,70))});
 const only=[];

 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(6500);
 await page.clock.install({time:new Date('2027-01-08T11:00:00Z')});
 const base='http://127.0.0.1:3027/?finish=1#/gunluk';
 await page.goto(base);
 await page.evaluate(()=>{localStorage.clear();window.collonI18n.setLocale('en')});
 await page.reload();
 const data=await page.evaluate(async()=>{
 const imp=k=>import('./assets/daily-'+k+'.js'),d=await imp('extra-d-engine'),e=await imp('extra-e-engine'),x=(await imp('lexicon-v1')).lexicon.en,core=await imp('core'),day=core.utcDayKey();
 const pick=(list,key)=>list[core.dailyIndex(day,key,list.length)];
 const countries=(await (await fetch('./assets/daily-world.json')).json()).countries;
 const trivia=await imp('trivia'),pool=trivia.eligible((await (await fetch('./question-pool.json')).json()).questions,window.COLLON_TRANSLATIONS);
 const lawn=d.makeLawn(day),route=[],seen=new Set();
 function dfs(i){seen.add(i);for(let j=0;j<16;j++)if(!seen.has(j)&&d.moveLawn(lawn,[i],j).ok&&Math.abs(i%4-j%4)+Math.abs(Math.floor(i/4)-Math.floor(j/4))===1){route.push(j);dfs(j);route.push(i)}}
 dfs(0);
 const paths=[[0]];for(const p of paths){if(p.at(-1)===15){route.push(...p.slice(1));break}for(let j=0;j<16;j++)if(!p.includes(j)&&d.moveLawn(lawn,p,j).ok)paths.push([...p,j])}
 const w=d.makeWeave(day,'en'),arr=w.start.slice(),swaps=[];
 for(const i of w.active)if(arr[i]!==w.solution[i]){const j=arr.findIndex((v,k)=>k>i&&v===w.solution[i]);swaps.push(i,j);[arr[i],arr[j]]=[arr[j],arr[i]]}
 return {dom:d.makeDomino(day).solution,five:pick(x.five,'five-en'),flag:core.dailyRegion(day,'flag',countries).code,globe:core.dailyRegion(day,'globe',countries).code,ladder:pick(x.ladder,'collon-ladder-en'),mines:d.makeMines(day,0).mines,sudoku:d.makeSudoku(day).solution,merge:d.makeMerge(day).solution.flat(),patches:d.makePatches(day).solution.flatMap(v=>[v.start,v.end]),captures:d.makeCaptures(day).solution.flat(),route,swaps,orbs:e.makeOrbs(day,'en'),wend:e.makeWend(day,'en').routes,nodes:e.makeNodes(day).faces,districts:e.makeDistricts(day).solution,animal:e.makeAnimals(day)[0].species,morse:e.makeMorse(day,'en').word,mystery:e.makeMystery(day,'en'),walk:trivia.walk(pool,day).map(q=>q.answer_index),revealed:trivia.arrange(pool,day).answer_index};
 });
 const click=s=>page.locator(s).first().click({timeout:3500}),cell=i=>click('[data-cell="'+i+'"]'),action=k=>click('[data-action="'+k+'"]');
 const type=async(s,v)=>{await page.locator(s).fill(v);await page.locator(s).press('Enter')};
 async function run(id,fn){
 if(only.length&&!only.includes(id))return;try{await page.goto(base+'/'+id);await page.locator('.daily-game-host h1').first().waitFor();await page.screenshot({path:'.playwright-cli/'+width+'-'+id+'.png'});await fn();
 await page.locator('.dj button').waitFor();
 const text=await page.locator('.dj strong').innerText();
 if(text.includes('Round over')&&!['putt','border'].includes(id))throw Error(text);
 await page.reload();await page.locator('.dj button').waitFor();passed.push([id,text]);
 }catch(e){errors.push([id,e.message.slice(0,400)])}}
 for(const id of ['five','flag','globe'])await run(id,()=>type('#daily-guess',data[id]));
 await run('chain',async()=>{for(let i=0;i<5;i++){await type('#daily-guess','x');await click('.daily-next')}});
 await run('map',async()=>{for(let i=0;i<5;i++){await page.locator('.daily-world').focus();await page.keyboard.press('Enter');await click('.daily-next')}});
 await run('ladder',async()=>{for(const word of data.ladder.slice(1))await type('#daily-d-word',word)});
 await run('mines',async()=>{for(let i=0;i<36;i++)if(!data.mines.includes(i)&&!await page.locator('.dj button').count()&&await page.locator('[data-cell="'+i+'"]').isEnabled())await cell(i)});
 await run('mini-sudoku',async()=>{for(let i=0;i<36;i++){if(await page.locator('[data-cell="'+i+'"]').innerText())continue;await click('[data-act="number-'+data.sudoku[i]+'"]');await cell(i)}});
 for(const [id,moves] of Object.entries({merge:data.merge,patches:data.patches,captures:data.captures,lawn:data.route,weave:data.swaps}))await run(id,async()=>{for(const i of moves){if(await page.locator('.dj button').count())break;await cell(i)}});
 await run('trivia-walk',async()=>{for(const v of data.walk){await click('[data-answer="'+v+'"]');await click('[data-act=next]')}});
 await run('orbs',async()=>{for(const [i,p] of data.orbs.pairs.entries()){await click('[data-left="'+i+'"]');await click('[data-right="'+data.orbs.answers.indexOf(p[1])+'"]')}});
 await run('domino',async()=>{for(const step of data.dom){await click('[data-piece="'+step.piece+'"]');await cell(step.a)}});
 await run('rng',async()=>{for(let i=0;i<17;i++){
 const field=page.locator('#daily-e-roll');if(!await field.count())break;
 await type('#daily-e-roll',await field.evaluate(el=>String(Math.floor((+el.min + +el.max)/2))));
 }});
 await run('wend',async()=>{for(const row of data.wend){for(const i of row)await cell(i);await action('word')}});
 await run('nodes',async()=>{for(const i of data.nodes.flat())await click('[data-node="'+i+'"]')});
 await run('magnitude',async()=>{for(let i=0;i<5;i++)await action('lock')});
 await run('districts',async()=>{for(const [i,g] of data.districts.entries()){await click('[data-group="'+g+'"]');await cell(i)}await action('district-check')});
 await run('revealed',()=>click('[data-answer="'+data.revealed+'"]'));
 await run('animals',async()=>{await page.locator('#daily-e-animal').selectOption(data.animal);await action('guess-animal')});
 await run('morse',()=>type('#daily-e-word',data.morse));
 await run('mystery',async()=>{const m=data.mystery;for(const [k,v] of Object.entries({person:m.suspects,room:m.rooms,weapon:m.weapons}))await page.locator('#daily-e-'+k).selectOption(v[m.culprit]);await action('solve')});
 await run('moreless',async()=>{for(let i=0;i<10;i++){await click('[data-ml-choice]');await click('[data-ml-next]')}});

 const done=run;
   await done('food-duel',async()=>{for(let i=0;i<10;i++){await page.locator('[data-side="0"]').click();await page.locator('.a-next').click()}});
  await done('estimate',async()=>{for(let i=0;i<3;i++){await page.locator('#a-number').fill('100');await page.locator('.a-answer-form button').click();await page.locator('.a-next').click()}});
  await done('perception',async()=>{
    for(let i=0;i<5;i++){
      if(await page.locator('.a-start').count()){await page.locator('.a-start').click();await page.locator('.daily-puzzle form,.a-tap').first().waitFor({timeout:7000})}
      if(await page.locator('.a-tap').count()){for(let tap=0;tap<8;tap++)await page.locator('.a-tap').click()}
      else if(await page.locator('#a-number').count())await page.locator('#a-number').fill('50');
      if(await page.locator('.daily-puzzle form').count())await page.locator('.daily-puzzle form button[type="submit"]').click();
      await page.locator('.a-next').click();
    }
  });
  await done('jar',async()=>{for(let i=0;i<5;i++){await page.locator('.a-start').click();await page.locator('#a-number').waitFor({timeout:6000});await page.locator('#a-number').fill('40');await page.locator('form button[type="submit"]').click();await page.locator('.a-next').click()}});
  await done('putt',async()=>{for(let i=0;i<8;i++){await page.locator('[data-action="putt-shoot"]').click();await page.waitForFunction(n=>document.querySelector('.daily-c-toolbar strong')?.textContent?.includes(`${n} / 8`)||document.querySelector('[data-daily-game]')?.getAttribute('data-daily-status')!=='playing',i+1,{timeout:12000});if((await page.locator('[data-daily-game]').getAttribute('data-daily-status'))!=='playing')break;await page.locator('[data-action="putt-shoot"]').waitFor({timeout:12000})}});
 for(const id of ['mix','enclose','path','queens','tango','history','gradient','one-up','food-atlas','border'])await run(id,async()=>{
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
        for(const r of (await import('./assets/daily-extra-c.js')).planFoodRounds(bank.concat((await import('./assets/daily-factory.js')).active(day)?.food||[]),day)){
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
        click('[data-action="enclose-submit"]');if(document.querySelector('[data-action=enclose-submit]'))click('[data-action=enclose-submit]');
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

 });
 await page.goto(base);await page.locator('.dj strong').waitFor({timeout:10000}).catch(()=>errors.push('hub'));
 return {count:passed.length,errors,hub:await page.locator('.dj strong').allInnerTexts(),passed}
}
