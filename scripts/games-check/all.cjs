// Bütün aktif günlük oyunlar: çöz → kayıt → ikinci sekme → yeniden dene → UTC gece geçişi. ONLY="five,flag" ile daraltılır.
const {DAY,run}=require('./lib.cjs'),NEXT=new Date(Date.parse(DAY)+864e5).toISOString().slice(0,10);
run('all',async({ok,open})=>{
  const ids=(process.env.ONLY||'five flag globe chain map food-duel gradient jar history food-atlas mines ladder mini-sudoku weave patches captures trivia-walk orbs moreless animals morse mix tango mystery revealed putt perception wend one-up border magnitude population merge').replace(/,/g,' ').split(' ');
  const LAB='mix tango mystery revealed putt perception wend one-up border magnitude population merge'.split(' '),passes=process.env.FAST?[['en',1280]]:[['en',1280],['tr',320]];
  for(const [lang,width] of passes)for(const id of ids){
    const ready=id==='five'||id==='flag'?'#daily-guess, .daily-game-host h1':'.daily-game-host h1',tag=`${id} ${lang}-${width}`;let x;
    try{x=await open({id,lang,width,ready,route:id==='merge'?'mini':'gunluk'})}catch(e){ok(tag+' açılış',false,e.message.split('\n')[0]);continue}
    const {page,errors,ctx}=x,status=p=>(p||page).evaluate(()=>(document.querySelector('[data-daily-status]')||document.querySelector('.daily-game-host'))?.dataset.dailyStatus);
    page.setDefaultTimeout(9000);
    const click=s=>page.locator(s).first().click(),act=a=>click(`[data-act="${a}"]`),action=a=>click(`[data-action="${a}"]`),cell=i=>click(`[data-cell="${i}"]`),type=async(s,v)=>{await page.locator(s).fill(String(v));await page.locator(s).press('Enter')};
    // Sayfanın kendi modülleriyle o günün çözümü
    const solve=f=>page.evaluate(f,{lang,day:DAY}),imp=`const imp=async k=>{const name=k.split('?')[0],hit=performance.getEntriesByType('resource').map(r=>r.name).find(n=>n.includes('/assets/'+name));return import(hit||'./assets/'+name)};`;
    const js=body=>page.evaluate(`(async()=>{${imp}const lang='${lang}',day='${DAY}';${body}})()`);
    const play={
      five:async()=>type('#daily-guess',await js("const x=(await imp('daily-lexicon-v1.js')).lexicon[lang],c=await imp('daily-core.js');return x.five[c.dailyIndex(day,'five-'+lang,x.five.length)]")),
      flag:async()=>{const codes=await js("const c=await imp('daily-games.js'),w=(await (await fetch('./assets/daily-world.json')).json()).countries;return c.flagRound(w,day).map(x=>x.code)");for(const [i,c] of codes.entries()){await type('#daily-guess',c);if(i<2)await click('.daily-flag-side .daily-next, .daily-flag-side button.btn')}},
      globe:async()=>type('#daily-guess',await js("const c=await imp('daily-games.js'),w=(await (await fetch('./assets/daily-world.json')).json()).countries;return c.globeRound(w,day).target.code")),
      chain:async()=>{for(let i=0;i<5;i++){for(const w of ['x','y','z'])await type('#daily-guess',w);await click('.daily-next')}},
      map:async()=>{for(let i=0;i<5;i++){await page.locator('.daily-world').focus();await page.keyboard.press('Enter');await click('.daily-next')}},
      'food-duel':async()=>{for(let i=0;i<10&&await status()!=='completed';i++){await click('[data-side="0"]');await click('.a-next')}},
      gradient:async()=>{for(let i=0;i<3&&await status()==='playing';i++)await act('check')},
      jar:async()=>{for(let i=0;i<5;i++){await act('show');await page.clock.runFor(2600);await act('more');await act('next')}},
      history:async()=>{const p=await js("const m=(await imp('daily-history-v3.js')).makeHistory3(day);return {rank:m.rank,start:m.start}"),order=p.start.slice();for(let i=0;i<6;i++){const at=order.indexOf(p.rank[i]);if(at===i)continue;const [a,b]=await page.evaluate(([a,b])=>{const r=[...document.querySelectorAll('.time3 li')];r[b].scrollIntoView({block:'center'});return [a,b].map(n=>{const x=r[n].getBoundingClientRect();return [x.x+x.width/2,x.y+x.height/2]})},[at,i]);await page.mouse.move(...a);await page.mouse.down();await page.mouse.move(a[0],(a[1]+b[1])/2,{steps:3});await page.mouse.move(b[0],b[1]-12,{steps:3});await page.mouse.up();await page.waitForTimeout(90);order.splice(i,0,order.splice(at,1)[0])}await act('check')},
      'food-atlas':async()=>{for(let i=0;i<9&&await status()==='playing';i++){await click('[data-food-choice]');await action('food-next')}},
      mines:async()=>{await act('c-0');for(let n=0;n<80&&await status()==='playing';n++){const next=await js("const k=Object.keys(localStorage).find(k=>/-v3:.*:mines$/.test(k)&&k.includes(day)),s=JSON.parse(localStorage[k]),m=(await imp('daily-mines-v3.js')).makeField(day,k.split(':')[2],s.first).mines;return [...Array(400).keys()].find(i=>!m.includes(i)&&!s.open.includes(i))");await act('c-'+next)}},
      ladder:async()=>{const words=await js("return (await imp('daily-ladder-v3.js')).makeLadder3(day,lang)");for(const w of words.slice(1))await type('#daily-d-word',w)},
      'mini-sudoku':async()=>{const p=await js("const lv=document.querySelector('[data-level]')?.dataset.level;return (await imp('daily-sudoku-v3.js')).makeSudoku9(day,lv)");for(let i=0;i<81;i++)if(!p.givens[i]){await act('s-'+i);await act('n-'+p.solution[i])}},
      weave:async()=>{const p=await js("const p=(await imp('daily-weave-v3.js')).makeWeave3(day,lang,'easy');return {a:p.active,w:p.solution,s:p.start}"),s=p.s.slice();let n=0;for(const i of p.a){if(s[i]===p.w[i])continue;const j=p.a.find(j=>j>i&&s[j]===p.w[i]&&s[j]!==p.w[j]);[s[i],s[j]]=[s[j],s[i]];if(n++%2){await act('w-'+i);await act('w-'+j);continue}const at=await page.evaluate(([a,b])=>{document.querySelector('.weave3').scrollIntoView({block:'center'});return [a,b].map(i=>{const r=document.querySelector(`[data-act="w-${i}"]`).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})},[j,i]);await page.mouse.move(...at[0]);await page.mouse.down();await page.mouse.move(...at[1],{steps:5});await page.mouse.up();await page.clock.runFor(120)}},
      patches:async()=>{const spots=await js("return (await imp('daily-patchwork-v3.js')).makePatchwork3(day).pieces.map(x=>({at:x.answer,hold:x.shape[0]}))");for(const [i,{at,hold}] of spots.entries()){const from=await page.evaluate(i=>{const e=document.querySelector(`[data-piece-id="${i}"]`);e.scrollIntoView({block:'center'});const r=e.querySelector('rect').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},i);if(i===7){await act('p-'+i);await act('c-'+(at+hold[0]*6+hold[1]));if(await status()!=='won'){await act('reset');throw Error('tap')}break}
        const to=await page.evaluate(n=>{const r=document.querySelector(`.patch3-grid [data-act="c-${n}"]`).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},at+hold[0]*6+hold[1]);await page.mouse.move(...from);await page.mouse.down();await page.mouse.move((from[0]+to[0])/2,(from[1]+to[1])/2,{steps:3});await page.mouse.move(...to,{steps:3});await page.mouse.up();await page.waitForTimeout(90)}},
      captures:async()=>{const line=await js("return (await imp('daily-pieces-v3.js')).makePieces3(day).solution");for(const [n,[a,b]] of line.entries()){if(n%2){await act('q-'+a);await act('q-'+b);continue}const at=await page.evaluate(([a,b])=>{document.querySelector('.last3-board').scrollIntoView({block:'center'});return [a,b].map(i=>{const r=document.querySelector(`[data-act="q-${i}"]`).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})},[a,b]);await page.mouse.move(...at[0]);await page.mouse.down();await page.mouse.move(at[1][0]+3,at[1][1]+3,{steps:4});await page.mouse.up();await page.clock.runFor(120)}},
      'trivia-walk':async()=>{const a=await js("return (await imp('daily-trivia-v3.js')).makeTrivia3(day).steps.map(x=>x.right)");for(const i of a){await act('next');await act('a-'+i)}},
      orbs:async()=>{const p=await js("return (await imp('word-groups-v2.js')).board2(day,lang)");for(let g=0;g<4;g++){for(let j=0;j<4;j++)await click(`[data-left="${p.order.indexOf(g*4+j)}"]`);await action('check')}},
      moreless:async()=>{for(let i=0;i<10;i++){await act(i%2?'more':'less');await act('next')}},
      population:async()=>{for(let i=0;i<10;i++){await act(i%2?'more':'less');await act('next')}},
      animals:async()=>{for(let i=0;i<6;i++){await act('pick-0');await act('next')}},
      morse:async()=>{await type('.morse3-form input','zzz');await type('.morse3-form input',await js("return (await imp('daily-extra-e-engine.js')).makeMorse(day,lang).word"))},
      mix:async()=>{for(let i=0;i<3;i++){await act('show');await page.waitForTimeout(60);await page.clock.runFor(3100);const spot=await js(`const m=await imp('daily-mix-v3.js'),[h,s,v]=m.makeMix3(day).targets[${i}],e=document.querySelector('.mix3-wheel');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),w=h*Math.PI/180,at=(x,y)=>[r.x+r.width*x/100,r.y+r.height*y/100];return [at(50+44*Math.sin(w),50-44*Math.cos(w)),at(24+s*.52,76-v*.52)]`);for(const at of spot)await page.mouse.click(...at);await act('confirm');if(await page.locator('[data-act=again]').count()){await act('again');await act('confirm')}await act('next')}},
      tango:async()=>{const p=await js("return (await imp('daily-sunmoon-v3.js')).makeSunMoon(day,lang,'easy')");for(let i=0;i<36;i++)if(p.givens[i]===null){await act('c-'+i);if(p.solution[i])await act('c-'+i)}},
      mystery:async()=>{const m=await js("return (await imp('daily-extra-e-engine.js')).makeMystery(day,lang)");for(const [k,v] of Object.entries({person:m.suspects,room:m.rooms,weapon:m.weapons}))await page.locator('#daily-e-'+k).selectOption(v[m.culprit]);await action('solve')},
      revealed:async()=>{for(let i=0;i<4&&await status()==='playing';i++)await page.locator('[data-answer]:enabled').first().click()},
      putt:async()=>{const course=await js("return (await imp('daily-putt-v2.js')).makeCourse(day).map(h=>h.proof)");let n=0;for(let h=0;h<3;h++){for(let i=0;i<course[h].length;i+=2){await page.locator('.putt-green').focus();const want=[course[h][i],course[h][i+1]];
        const drag=await page.evaluate(([a,p])=>{const svg=document.querySelector('.putt-green'),g=svg.querySelector('.p-grab'),r=g.getBoundingClientRect(),wide=svg.classList.contains('is-wide'),k=svg.getBoundingClientRect().width/(wide?560:400),t=a*Math.PI/180,x=Math.cos(t)*p*1.8*k,y=Math.sin(t)*p*1.8*k;return {from:[r.x+r.width/2,r.y+r.height/2],d:wide?[y,-x]:[-x,-y]}},want);
        await page.locator('.putt-green').scrollIntoViewIfNeeded();await page.mouse.move(...drag.from);await page.mouse.down();await page.mouse.move(drag.from[0]+drag.d[0]/2,drag.from[1]+drag.d[1]/2);await page.mouse.move(drag.from[0]+drag.d[0],drag.from[1]+drag.d[1]);await page.mouse.up();await page.clock.runFor(9000);await page.waitForTimeout(60);
        if(await page.locator('[data-act=next]').count()||await status()!=='playing')break}
        for(let k=0;k<6&&await status()==='playing'&&!await page.locator('[data-act=next]').count();k++){await page.locator('.putt-green').focus();await page.keyboard.press('Space');await page.clock.runFor(9000);await page.waitForTimeout(60)}
        if(h<2)await act('next')}},
      perception:async()=>{for(const k of ['count','track','angle','tempo','split']){if(await page.locator('[data-act=start]').count()){await act('start');await page.waitForTimeout(60);await page.clock.runFor(k==='tempo'?2400:2200)}if(k==='tempo')for(let i=0;i<8;i++)await click('.see5-pad');else await act('lock');await act('next')}},
      wend:async()=>{for(const row of await js("return (await imp('daily-extra-e-engine.js')).makeWend(day,lang).routes")){for(const i of row)await cell(i);await action('word')}},
      'one-up':async()=>{const p=await js("return (await imp('daily-extra-c.js')).makeOneUp(day)");for(const [i,v] of p.solution.entries())if(!p.givens[i])for(let j=0;j<v;j++)await click(`[data-one-cell="${i}"]`);await action('one-check')},
      border:async()=>{for(let n=0;n<3&&await status()==='playing';n++){await page.locator('.daily-c-border-map').focus();await page.keyboard.press('Space');for(let k=0;k<6;k++)await page.keyboard.press('ArrowRight');await page.keyboard.press('Space');await action('border-submit')}},
      magnitude:async()=>{for(let i=0;i<5;i++){await page.locator('.size3-control input').press('ArrowRight');await act('lock');await act('next')}},
      merge:async()=>{const date=await page.evaluate(()=>localStorage['collon-practice:merge']);for(const i of await page.evaluate(`(async()=>{${imp}return (await imp('daily-extra-d-engine.js')).makeMerge('${date}').solution.flat()})()`))await cell(i)},
    };
    try{
      await play[id]();await page.waitForTimeout(250);
      const end=await status();ok(tag+' bitti',['won','lost','completed'].includes(end),end);
      if(!LAB.includes(id)){await page.locator('.dj button').first().waitFor();ok(tag+' sonuç paneli',true)}
      await page.reload();await page.locator('.daily-game-host h1').first().waitFor();await page.waitForTimeout(400);ok(tag+' yenileyince sonuç duruyor',await status()===end,await status());
      const two=await ctx.newPage();await two.clock.install({time:new Date(DAY+'T10:05:00Z')});await two.goto(page.url());await two.locator('.daily-game-host h1').first().waitFor();await two.waitForTimeout(400);ok(tag+' ikinci sekme aynı sonuç',await status(two)===end,await status(two));await two.close();
      await click('[data-daily-retry]');await page.locator('.daily-game-host h1').first().waitFor();await page.waitForTimeout(400);ok(tag+' yeniden dene temiz başlıyor',!['won','lost','completed'].includes(await status()),await status());
      if(id!=='merge'){
        await play[id]();await page.waitForTimeout(200);ok(tag+' tekrar bitti',['won','lost','completed'].includes(await status()));
        await page.clock.setFixedTime(new Date(NEXT+'T00:00:06Z'));await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
        await page.clock.runFor(6500).catch(()=>{});await page.waitForTimeout(900);if(await page.locator('.intro-play').count()){await page.locator('.intro-play').click();await page.waitForTimeout(500)}await page.locator('.daily-game-host h1').first().waitFor();
        const text=await page.locator('.daily-game-host').innerText();ok(tag+' gece yarısı yeni oyun',!['won','lost','completed'].includes(await status())&&text.includes(NEXT),await status()+' '+(text.match(/2026-\d\d-\d\d/)||''));
        const kept=await page.evaluate(([i,d])=>Object.keys(localStorage).some(k=>k.includes(':'+d+':')&&k.endsWith(':'+i)),[id,DAY]);ok(tag+' dünkü kayıt duruyor',kept);
      }
    }catch(e){ok(tag+' akış',false,e.message.split('\n').slice(0,3).join(' '))}
    ok(tag+' console temiz',!errors.length,errors.slice(0,2).join(' | '));await ctx.close();
  }
  const hub=await open({id:'',lang:'tr',width:1280,ready:'.daily-tile'}),h=hub.page;const all=await h.locator('.daily-tile').count();
  for(const f of await h.locator('[data-daily-filter]:visible').all()){await f.click();const n=await h.locator('.daily-tile:visible').count(),text=await h.textContent('.daily-filter-status');ok('sekme '+await f.textContent(),n>0&&text.startsWith(n+' ')&&await f.getAttribute('aria-pressed')==='true',n+' '+text)}
  await h.locator('[data-daily-filter=all]').click();await h.fill('.daily-find','gezegen');await h.fill('.daily-find','son tas');ok('arama',await h.locator('.daily-tile:visible').count()===1||all===0);await h.fill('.daily-find','');
  // Yarım kalan oyun "Devam eden" sekmesinde görünür
  await h.goto(h.url().replace(/gunluk.*/,'gunluk/chain'));await h.locator('.intro-play').click();await h.locator('#daily-guess').fill('x');await h.locator('#daily-guess').press('Enter');await h.locator('.chain-tries s').first().waitFor();
  await h.goto(h.url().replace(/gunluk.*/,'gunluk'));await h.locator('[data-daily-filter=resume]:visible').click();ok('devam eden sekmesi',await h.locator('.daily-tile:visible').count()===1&&await h.locator('.daily-tile[data-game=chain]').isVisible());await h.locator('[data-daily-filter=all]').click();
  ok('boş geliştirme alanı yok',await h.locator('.game-lab').count()===0);ok('hub console temiz',!hub.errors.length,hub.errors.join());await hub.ctx.close();
});
