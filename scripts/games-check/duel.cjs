// 1v1 medallion duel in two separate browsers. Starts its own server on port 3100 with short timers:
//   node scripts/games-check/duel.cjs
// The test reads the server's bank to answer right on purpose; the page itself never receives an answer early.
const path=require('path'),fs=require('fs'),{spawn}=require('child_process');
const {chromium}=require(process.env.PW_CORE||path.join(process.env.APPDATA||'','npm/node_modules/@playwright/cli/node_modules/playwright-core'));
const PORT=3100,BASE=`http://localhost:${PORT}/`,out=path.join(__dirname,'../../artifacts/duel');fs.mkdirSync(out,{recursive:true});
const TIMERS={coinMs:1500,pickMs:6000,answerMs:6000,revealMs:1200,awayMs:7000,tabMs:3000,winTotal:3};
const rows=[];let failed=0;const ok=(label,cond,info='')=>{if(!cond)failed++;rows.push(`${cond?'PASS':'FAIL'} ${label}${info!==''?' — '+info:''}`)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

(async()=>{
  const server=spawn(process.execPath,[path.join(__dirname,'server.cjs')],{env:{...process.env,PORT:String(PORT),DUEL_TIMERS:JSON.stringify(TIMERS)},stdio:'inherit'});
  await sleep(700);
  const {activeQuestions:bank}=await import(path.join(__dirname,'../../server/duel/service.js').replace(/\\/g,'/').replace(/^/,'file:///'));
  const right=new Map(bank.flatMap(q=>[[q.tr.q+'|'+q.tr.o.join('|'),q.a],[q.en.q+'|'+q.en.o.join('|'),q.a]]));
  let browser;for(const o of [{},{channel:'chrome'},{channel:'msedge'}]){try{browser=await chromium.launch(o);break}catch{}}
  const errors=[];
  async function open({width,theme,lang,account}){
    const ctx=await browser.newContext({viewport:{width,height:width<500?780:900},hasTouch:width<500});
    const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.goto(BASE+'#/duello');await page.waitForSelector('.dm');
    await page.evaluate(([t,l,a])=>{DB.theme=t;if(a){const u=newUser('DuelTest','duel@example.test','test-only',false);DB.users[u.name.toLowerCase()]=u;DB.me=u.name.toLowerCase()}save();window.collonI18n.setLocale(l)},[theme,lang,account]);
    await page.reload();await page.waitForSelector('.dm h1');
    return {ctx,page,tag:`${lang}-${width}-${theme}${account?'-account':''}`};
  }
  const view=p=>p.evaluate(()=>({phase:document.querySelector('.dm-coin')?'coin':document.querySelector('[data-pick]')?'pick':document.querySelector('.dm-tie')?'tie':document.querySelector('button[data-answer]')?'answer':document.querySelector('.dm-result')?'reveal':document.querySelector('.dm-done')?'done':'wait',
    q:document.querySelector('.dm-q')?.textContent,o:[...document.querySelectorAll('.dm-opt .dm-opt-text')].map(x=>x.textContent)}));
  // Plays one turn for whichever page is on turn. right: answer correctly or not.
  async function turn(a,b,rightAnswer,cat){
    for(let i=0;i<60;i++){
      for(const p of [a,b]){
        const v=await view(p.page);if(v.phase==='done'||v.phase==='tie')return null;
        if(v.phase==='pick'){await p.page.locator(cat?`[data-pick=${cat}]`:'[data-pick]').first().click();await sleep(300);continue}
        if(v.phase==='answer'){const k=right.get(v.q+'|'+v.o.join('|'));if(k==null)throw Error('question not in the bank: '+v.q);const pickIdx=rightAnswer?k:(k+1)%4;await p.page.locator('button[data-answer]').nth(pickIdx).click();return {p,k}}
      }
      await sleep(250);
    }
    throw Error('no turn');
  }
  const layout=async(p,label)=>{const r=await p.page.evaluate(()=>({sw:document.documentElement.scrollWidth,w:innerWidth,small:[...document.querySelectorAll('.dm button,.dm input,.dm a')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.height&&b.height<40&&!e.classList.contains('dm-link')}).length}));ok(`${p.tag} ${label} no overflow`,r.sw<=r.w,r.sw+'/'+r.w);ok(`${p.tag} ${label} touch targets`,r.small===0,r.small)};

  // 1) Room code, phone guest vs desktop account, Turkish, light vs dark.
  {
    const A=await open({width:1280,theme:'dark',lang:'tr',account:true}),B=await open({width:360,theme:'light',lang:'tr'});
    await layout(A,'lobby');await layout(B,'lobby');
    await A.page.click('[data-do=create]');await A.page.waitForSelector('.dm-code');
    const code=(await A.page.locator('.dm-code').innerText()).replace(/\s/g,'');ok('room code shown',/^[A-Z2-9]{5}$/.test(code),code);
    await A.page.screenshot({path:path.join(out,'room-'+A.tag+'.png')});
    await B.page.fill('#dm-code',code);await B.page.keyboard.press('Enter');
    await B.page.waitForSelector('.dm-coin');await A.page.waitForSelector('.dm-coin');
    const faces=await Promise.all([A,B].map(p=>p.page.locator('.dm-coin').getAttribute('data-face')));ok('both see the same coin',faces[0]===faces[1],faces.join());
    const teams=await Promise.all([A,B].map(p=>p.page.locator('.dm-player').first().getAttribute('class')));ok('players are on different teams',teams[0]!==teams[1]);
    const signed=await B.page.locator('.dm-player').nth(1).innerText();ok('the account player shows as an account',/Hesap/.test(signed),signed.replace(/\n/g,' '));
    await sleep(TIMERS.coinMs+300);
    const starter=(await view(A.page)).phase==='pick'?A:B;ok('the coin colour starts',await starter.page.locator('.dm-player.is-on').first().evaluate(e=>e.querySelector('.dm-turn')!==null));
    await starter.page.screenshot({path:path.join(out,'pick-'+starter.tag+'.png')});await layout(starter,'pick');
    // Right answer: medallion and a level up for that category; the other player sees the result.
    const first=await turn(A,B,true,'bilim');await sleep(350);
    const other=first.p===A?B:A;
    const seen=await other.page.locator('.dm-result').innerText({timeout:1500}).catch(()=>'');ok('the rival sees the result',/bildi|got it/.test(seen),seen);
    await first.p.page.screenshot({path:path.join(out,'reveal-'+first.p.tag+'.png')});await other.page.screenshot({path:path.join(out,'reveal-'+other.tag+'.png')});
    await sleep(TIMERS.revealMs+400);
    // Wrong answer: the turn passes, no medallion.
    const second=await turn(A,B,false,'spor');ok('the turn alternates',second.p!==first.p);await sleep(TIMERS.revealMs+700);
    // First player picks Bilim again: level 2 is shown on the picker.
    for(let i=0;i<20&&(await view(first.p.page)).phase!=='pick';i++)await sleep(250);
    const lvl=await first.p.page.locator('[data-pick=bilim] .dm-cat-meta').innerText();ok('level shown on the picker rises after a right answer',/Seviye 2|Level 2/.test(lvl)&&/×1/.test(lvl),lvl.replace(/\n/g,' '));
    const sp=await first.p.page.locator('[data-pick=spor] .dm-cat-meta').innerText();ok('other categories keep level 1',/Seviye 1|Level 1/.test(sp),sp);
    // Refresh in the middle of a match: back in the same match.
    await other.page.reload();await other.page.waitForSelector('.dm-players',{timeout:8000}).catch(()=>{});ok('refresh returns to the match',await other.page.locator('.dm-players').count()===1);
    // The starter (first.p) misses once, then everyone is right: the starter reaches 3 (this server's total) while the
    // rival has 2, so the rival gets a last turn; their right answer leads to a tiebreak.
    let banner=['',''];
    for(let i=0;i<8;i++){const t=await turn(A,B,i>0,i%2?'tarih':'cografya');if(!t)break;await sleep(TIMERS.revealMs+500);
      const b=await Promise.all([first.p,other].map(p=>p.page.locator('.dm-banner').innerText({timeout:1500}).catch(()=>'')));if(b[0]&&!banner[0]){banner=b;await other.page.screenshot({path:path.join(out,'lastturn-'+other.tag+'.png')})}
      if(await A.page.locator('.dm-tie, .dm-done').count())break}
    ok('the rival gets a last turn, both are told',/Son tur hakkı/.test(banner[0])&&/Son tur hakkı/.test(banner[1])&&/son bir tur/.test(banner[0])&&/Bu turu bilirsen/.test(banner[1]),banner.join(' | '));
    await Promise.all([A,B].map(p=>p.page.waitForSelector('.dm-tie',{timeout:8000}))).then(()=>ok('a finished last turn leads to a tiebreak on both screens',true)).catch(()=>ok('a finished last turn leads to a tiebreak on both screens',false));
    const tieHead=await A.page.locator('.dm-tie .dm-chip').innerText({timeout:1500}).catch(()=>'');ok('the tiebreak is labelled',/Eşitlik sorusu 1\/5/.test(tieHead),tieHead);
    await A.page.screenshot({path:path.join(out,'tie-'+A.tag+'.png')});await B.page.screenshot({path:path.join(out,'tie-'+B.tag+'.png')});
    {const v=await view(first.p.page),k=right.get(v.q+'|'+v.o.join('|'));
      await first.p.page.locator('button[data-answer]').nth((k+1)%4).click();await sleep(400);
      const wait=await first.p.page.locator('.dm-tie .dm-sub').innerText();ok('a tiebreak answer waits for the rival',/Rakibin bekleniyor/.test(wait),wait);
      await other.page.waitForFunction(()=>/Rakibin cevapladı/.test(document.querySelector('.dm-tie .dm-sub')?.textContent||''),null,{timeout:3000}).catch(()=>{});
      const hint=await other.page.locator('.dm-tie .dm-sub').innerText();ok('the rival sees that an answer is in, not which',/Rakibin cevapladı/.test(hint)&&!/✓|✕/.test(hint),hint);
      await other.page.locator('button[data-answer]').nth(k).click()}
    await sleep(500);const tr=await Promise.all([A,B].map(p=>p.page.locator('.dm-result').innerText({timeout:1500}).catch(()=>'')));
    ok('the tiebreak result shows on both screens',tr.some(x=>/sen kazandın/.test(x))&&tr.some(x=>/rakibin kazandı/.test(x)),tr.join(' / '));
    await other.page.screenshot({path:path.join(out,'tie-result-'+other.tag+'.png')});
    await A.page.waitForSelector('.dm-done',{timeout:8000});await B.page.waitForSelector('.dm-done',{timeout:8000});
    const res=await Promise.all([A,B].map(p=>p.page.locator('.dm-done').innerText()));ok('the tiebreak decides the match',res.some(x=>/Kazandın!/.test(x)&&/Eşitlik sorusunu kazandı/.test(x))&&res.some(x=>/Rakibin kazandı/.test(x)),res.join(' / ').replace(/\n/g,' '));
    await A.page.screenshot({path:path.join(out,'done-'+A.tag+'.png')});await B.page.screenshot({path:path.join(out,'done-'+B.tag+'.png')});
    const duels=await A.page.evaluate(()=>U()?.duels);ok('the account records the duel',duels>=1,duels);
    // Rematch: both ask, a new coin.
    await A.page.click('[data-do=rematch]');await B.page.click('[data-do=rematch]');
    await A.page.waitForSelector('.dm-coin',{timeout:6000}).then(()=>ok('rematch starts a new match',true)).catch(()=>ok('rematch starts a new match',false));
    // Two tabs of one player: the second is told, and can take over.
    const tab2=await A.ctx.newPage();await tab2.goto(BASE+'#/duello');await tab2.waitForSelector('.dm');
    await tab2.waitForSelector('[data-do=takeover]',{timeout:5000}).then(()=>ok('a second tab is held back',true)).catch(()=>ok('a second tab is held back',false));
    // Disconnect: B closes; A wins when B has been away too long.
    await B.ctx.close();
    await A.page.waitForSelector('.dm-done',{timeout:TIMERS.awayMs+8000}).catch(()=>{});
    const left=await A.page.locator('.dm-done').innerText({timeout:1500}).catch(()=>'');ok('a rival who leaves loses',/ayrıldı|left/.test(left),left.replace(/\n/g,' ').slice(0,80));
    await A.ctx.close();
  }
  // 2) Matchmaking, English, guest vs guest, desktop light vs phone dark; timeouts and cancel.
  {
    const A=await open({width:1280,theme:'light',lang:'en'}),B=await open({width:320,theme:'dark',lang:'en'}),C=await open({width:390,theme:'light',lang:'en'});
    await C.page.click('[data-do=queue]');await C.page.waitForSelector('.dm-dots');await C.page.click('[data-do=cancel]');await C.page.waitForSelector('[data-do=queue]');ok('a search can be cancelled',true);
    await A.page.click('[data-do=queue]');await A.page.waitForSelector('.dm-dots');await A.page.screenshot({path:path.join(out,'search-'+A.tag+'.png')});
    await B.page.click('[data-do=queue]');
    await Promise.all([A,B].map(p=>p.page.waitForSelector('.dm-coin',{timeout:6000}))).then(()=>ok('two searchers are matched',true)).catch(()=>ok('two searchers are matched',false));
    await sleep(TIMERS.coinMs+TIMERS.pickMs+600);
    // Nobody picked: a category was chosen for the player on turn.
    const q=await Promise.all([A,B].map(p=>view(p.page)));ok('the pick timer chooses a category',q.some(v=>v.phase==='answer'||v.q),JSON.stringify(q.map(v=>v.phase)));
    for(const p of [A,B])if((await view(p.page)).phase==='answer'){await p.page.screenshot({path:path.join(out,'question-'+p.tag+'.png')});await layout(p,'question')}
    // Observe the short reveal as soon as it appears on each device; screenshots take variable time.
    const r=await Promise.all([A,B].map(p=>p.page.locator('.dm-result').innerText({timeout:TIMERS.answerMs+1500}).catch(()=>'')));ok('the answer timer ends the question',r.some(x=>/time|Time/.test(x)),r.join(' / '));
    // Keyboard: the picker gets focus and Enter picks.
    await sleep(TIMERS.revealMs+400);
    {let done=false;for(let i=0;i<20&&!done;i++){for(const p of [A,B])if(!done&&(await view(p.page)).phase==='pick'){const f=await p.page.evaluate(()=>document.activeElement?.dataset.pick||'');await p.page.keyboard.press('Enter');await sleep(500);ok('keyboard picks a category',f&&(await view(p.page)).phase==='answer',f);done=true}if(!done)await sleep(250)}if(!done)ok('keyboard picks a category',false,'no pick turn')}
    await A.page.click('[data-do=leave]').catch(()=>{});
    await Promise.all([A,B,C].map(p=>p.ctx.close()));
  }
  // 3) Joining a closed or unknown room says so.
  {
    const A=await open({width:390,theme:'dark',lang:'tr'});await A.page.fill('#dm-code','ZZZZZ');await A.page.keyboard.press('Enter');
    await A.page.waitForSelector('.dm-alert');ok('an unknown code is reported',/bulunamadı/.test(await A.page.locator('.dm-alert').innerText()));await A.ctx.close();
  }
  ok('no console errors',errors.length===0,errors.slice(0,3).join(' | '));
  await browser.close();server.kill();
  console.log(rows.filter(r=>r.startsWith('FAIL')).join('\n'));console.log(`duel: ${rows.length-failed}/${rows.length} PASS`);
  process.exit(failed?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
