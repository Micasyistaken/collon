// Local two-browser journey. Run with scripts/games-check/server.cjs and optional shorter DUEL_TIMERS.
require('./lib.cjs').run('duel-shared',async({open,ok})=>{
  const {activeQuestions}=await import('../../server/duel/service.js');
  const right=new Map(activeQuestions.map(q=>[q.en.q+'|'+q.en.o.join('|'),q.a]));
  const enter=(width,theme)=>open({width,theme,lang:'en',id:'',route:'duello',ready:'.dm-modes'});
  const a=await enter(390,'dark'),b=await enter(1280,'light'),both=[a,b];
  const each=fn=>Promise.all(both.map(({page},i)=>fn(page,i)));
  try{
    await a.page.tap('[data-mode=sync]');
    await a.page.tap('[data-do=create]');
    const code=(await a.page.locator('.dm-code').innerText()).replace(/\s/g,'');
    await b.page.fill('#dm-code',code);await b.page.press('#dm-code','Enter');
    for(let i=1;i<=6;i++){
      await each(p=>p.waitForSelector('button[data-answer]:enabled'));
      const keys=await each(p=>p.evaluate(()=>document.querySelector('.dm-q').textContent+'|'+Array.from(document.querySelectorAll('.dm-opt-text'),e=>e.textContent).join('|')));
      const answer=right.get(keys[0]);
      ok('identical question '+i,keys[0]===keys[1]&&answer!=null);
      await each((p,j)=>p.click('[data-answer="'+((answer+(i===6?j:0))%4)+'"]'));
      await each(p=>p.waitForSelector('button[data-answer][aria-pressed=true]'));
      ok('locked '+i,(await each(p=>p.locator('.dm-result').count())).every(n=>n===0));
      await each(p=>p.waitForSelector('.dm-result'));
      ok('both revealed '+i,(await each(p=>p.locator('.dm-tie-list li').count())).every(n=>n===2));
      if(i===5){
        await each(p=>p.waitForSelector('[data-vote=continue]'));
        await a.shot('vote');
        await each(p=>p.click('[data-vote=continue]'));
      }
    }
    await each(p=>p.waitForSelector('.dm-done'));
    ok('6 vs 5',/6/.test(await a.page.locator('.dm-count').first().innerText())&&/5/.test(await b.page.locator('.dm-count').first().innerText()));
    ok('opposite outcomes',(await a.page.locator('.dm-done h2').innerText())!==(await b.page.locator('.dm-done h2').innerText()));
    ok('no runtime errors',both.every(c=>!c.errors.length));
  }finally{await Promise.all(both.map(x=>x.ctx.close()))}
});
