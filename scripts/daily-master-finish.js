async page=>{
 const errors=[],passed=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(2500);
 await page.clock.install({time:new Date('2027-01-08T11:00:00Z')});
 const base='http://localhost:3000/?finish=1#/gunluk';
 await page.goto(base);
 await page.evaluate(()=>window.collonI18n.setLocale('en'));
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
 return {five:pick(x.five,'five-en'),flag:core.dailyRegion(day,'flag',countries).code,globe:core.dailyRegion(day,'globe',countries).code,ladder:pick(x.ladder,'collon-ladder-en'),mines:d.makeMines(day,0).mines,sudoku:d.makeSudoku(day).solution,merge:d.makeMerge(day).solution.flat(),patches:d.makePatches(day).solution.flatMap(v=>[v.start,v.end]),captures:d.makeCaptures(day).solution.flat(),route,swaps,orbs:e.makeOrbs(day,'en'),wend:e.makeWend(day,'en').routes,nodes:e.makeNodes(day).faces,districts:e.makeDistricts(day).solution,animal:e.makeAnimals(day)[0].species,morse:e.makeMorse(day,'en').word,mystery:e.makeMystery(day,'en'),walk:trivia.walk(pool,day).map(q=>q.answer_index),revealed:trivia.arrange(pool,day).answer_index};
 });
 const click=s=>page.locator(s).first().click({timeout:1400}),cell=i=>click('[data-cell="'+i+'"]'),action=k=>click('[data-action="'+k+'"]');
 const type=async(s,v)=>{await page.locator(s).fill(v);await page.locator(s).press('Enter')};
 async function run(id,fn){
 try{await page.goto(base+'/'+id);await page.locator('.daily-game-host h1').first().waitFor();await fn();
 await page.locator('.dj button').waitFor();
 const text=await page.locator('.dj strong').innerText();
 if(text.includes('Round over'))throw Error(text);
 await page.reload();await page.locator('.dj button').waitFor();passed.push(id)
 }catch(e){errors.push([id,e.message.slice(0,110)])}}
 for(const id of ['five','flag','globe'])await run(id,()=>type('#daily-guess',data[id]));
 await run('chain',async()=>{for(let i=0;i<5;i++){await type('#daily-guess','x');await click('.daily-next')}});
 await run('map',async()=>{for(let i=0;i<5;i++){await page.locator('.daily-world').focus();await page.keyboard.press('Enter');await click('.daily-next')}});
 await run('ladder',async()=>{for(const word of data.ladder.slice(1))await type('#daily-d-word',word)});
 await run('mines',async()=>{for(let i=0;i<36;i++)if(!data.mines.includes(i)&&!await page.locator('.dj button').count()&&await page.locator('[data-cell="'+i+'"]').isEnabled())await cell(i)});
 await run('mini-sudoku',async()=>{for(let i=0;i<36;i++){if(await page.locator('[data-cell="'+i+'"]').innerText())continue;await click('[data-act="number-'+data.sudoku[i]+'"]');await cell(i)}});
 for(const [id,moves] of Object.entries({merge:data.merge,patches:data.patches,captures:data.captures,lawn:data.route,weave:data.swaps,domino:[0,2,4,6,8,10,12,14]}))await run(id,async()=>{for(const i of moves){if(await page.locator('.dj button').count())break;await cell(i)}});
 await run('trivia-walk',async()=>{for(const v of data.walk){await click('[data-answer="'+v+'"]');await click('[data-act=next]')}});
 await run('orbs',async()=>{for(const [i,p] of data.orbs.pairs.entries()){await click('[data-left="'+i+'"]');await click('[data-right="'+data.orbs.answers.indexOf(p[1])+'"]')}});
 await run('rng',()=>action('roll'));
 await run('wend',async()=>{for(const row of data.wend){for(const i of row)await cell(i);await action('word')}});
 await run('nodes',async()=>{for(const i of data.nodes.flat())await click('[data-node="'+i+'"]')});
 await run('magnitude',async()=>{for(let i=0;i<5;i++)await action('lock')});
 await run('districts',async()=>{for(const [i,g] of data.districts.entries()){await click('[data-group="'+g+'"]');await cell(i)}await action('district-check')});
 await run('revealed',()=>click('[data-answer="'+data.revealed+'"]'));
 await run('animals',async()=>{await page.locator('#daily-e-animal').selectOption(data.animal);await action('guess-animal')});
 await run('morse',()=>type('#daily-e-word',data.morse));
 await run('mystery',async()=>{const m=data.mystery;for(const [k,v] of Object.entries({person:m.suspects,room:m.rooms,weapon:m.weapons}))await page.locator('#daily-e-'+k).selectOption(v[m.culprit]);await action('solve')});
 await run('moreless',async()=>{for(let i=0;i<10;i++){await click('[data-ml-choice]');await click('[data-ml-next]')}});
 return {passed,errors}
}
