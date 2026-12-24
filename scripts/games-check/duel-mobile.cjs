// Phone sweep of the 1v1 duel (emulated phones, not a real device). Starts its own server on port 3101:
//   node scripts/games-check/duel-mobile.cjs
// Every screen of a match at 320/360/390/430 px portrait and 844x390 landscape, both themes, TR and EN:
// no sideways overflow, nothing off screen, touch targets of at least 44 px, controls not covered by fixed bars.
const path=require('path'),fs=require('fs'),{spawn}=require('child_process');
const {chromium}=require(process.env.PW_CORE||path.join(process.env.APPDATA||'','npm/node_modules/@playwright/cli/node_modules/playwright-core'));
const PORT=3101,BASE=`http://localhost:${PORT}/`,out=path.join(__dirname,'../../artifacts/duel-mobile');fs.mkdirSync(out,{recursive:true});
const TIMERS={coinMs:900,pickMs:8000,answerMs:8000,revealMs:700,awayMs:20000,tabMs:3000,winTotal:2};
const rows=[];let failed=0;const ok=(label,cond,info='')=>{if(!cond)failed++;rows.push(`${cond?'PASS':'FAIL'} ${label}${info!==''?' — '+info:''}`)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

(async()=>{
  const server=spawn(process.execPath,[path.join(__dirname,'server.cjs')],{env:{...process.env,PORT:String(PORT),DUEL_TIMERS:JSON.stringify(TIMERS)},stdio:'ignore'});
  await sleep(800);
  const {default:bank}=await import('file:///'+path.join(__dirname,'../../server/duel/bank.js').replace(/\\/g,'/'));
  const right=new Map(bank.flatMap(q=>[[q.tr.q+'|'+q.tr.o.join('|'),q.a],[q.en.q+'|'+q.en.o.join('|'),q.a]]));
  let browser;for(const o of [{},{channel:'chrome'},{channel:'msedge'}]){try{browser=await chromium.launch(o);break}catch{}}
  const errors=[];
  async function open({w,h,theme,lang}){
    const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:1});
    const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.goto(BASE+'#/duello');await page.waitForSelector('.dm');
    await page.evaluate(([t,l])=>{DB.theme=t;save();window.collonI18n.setLocale(l)},[theme,lang]);
    await page.reload();await page.waitForSelector('.dm h1');
    return {ctx,page,tag:`${lang}-${w}x${h}-${theme}`};
  }
  const view=p=>p.evaluate(()=>({phase:document.querySelector('.dm-done')?'done':document.querySelector('.dm-coin')?'coin':document.querySelector('[data-pick]:not([disabled])')?'pick':document.querySelector('button[data-answer]:not([disabled])')?(document.querySelector('.dm-tie')?'tie':'answer'):document.querySelector('.dm-result')?'reveal':'wait',
    q:document.querySelector('.dm-q')?.textContent,o:[...document.querySelectorAll('.dm-opt .dm-opt-text')].map(x=>x.textContent)}));
  // Layout of the current screen: overflow, off-screen parts, small targets, covered controls.
  const seen=new Set();
  async function layout(p,label){
    const key=p.tag+label;if(seen.has(key))return;seen.add(key);
    const r=await p.page.evaluate(()=>{
      const W=innerWidth,bad=[],small=[],covered=[];
      for(const e of document.querySelectorAll('.dm *')){const b=e.getBoundingClientRect();if(!b.width||!b.height||getComputedStyle(e).visibility==='hidden')continue;if(b.left<-1||b.right>W+1)bad.push((e.className||e.tagName)+':'+Math.round(b.left)+'-'+Math.round(b.right))}
      for(const e of document.querySelectorAll('.dm button,.dm input,.dm a,.dm select')){const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;
        if(Math.min(b.width,b.height)<44)small.push((e.dataset.do||e.dataset.pick||e.id||e.textContent.trim().slice(0,14))+':'+Math.round(b.width)+'x'+Math.round(b.height));
        e.scrollIntoView({block:'center'});const c=e.getBoundingClientRect(),hit=document.elementFromPoint(c.left+c.width/2,c.top+c.height/2);
        if(!hit||!(e===hit||e.contains(hit)))covered.push((e.dataset.do||e.dataset.pick||e.id||e.textContent.trim().slice(0,14))+'→'+(hit?.className||hit?.tagName||'none'))}
      scrollTo(0,0);
      return {sw:document.documentElement.scrollWidth,W,bad:bad.slice(0,4),small:small.slice(0,4),covered:covered.slice(0,4)}});
    ok(`${p.tag} ${label}: no sideways scroll`,r.sw<=r.W,r.sw+'/'+r.W);
    ok(`${p.tag} ${label}: nothing off screen`,!r.bad.length,r.bad.join(' '));
    ok(`${p.tag} ${label}: touch targets ≥44px`,!r.small.length,r.small.join(' '));
    ok(`${p.tag} ${label}: controls not covered`,!r.covered.length,r.covered.join(' '));
    await p.page.screenshot({path:path.join(out,`${label}-${p.tag}.png`)});
  }
  async function step(A,B,mode){ // one action for whoever can act; returns the phase acted on
    for(let i=0;i<80;i++){
      for(const p of [A,B]){
        const v=await view(p.page);if(v.phase==='done')return 'done';
        await layout(p,v.phase);
        if(v.phase==='pick'){await p.page.locator('[data-pick]').nth(i%9).tap();return 'pick'}
        if(v.phase==='answer'||v.phase==='tie'){const k=right.get(v.q+'|'+v.o.join('|'));if(k==null)throw Error('question not in the bank: '+v.q);
          const want=mode(v.phase,p);await p.page.locator('button[data-answer]:not([disabled])').nth(want?k:(k+1)%4).tap();await sleep(350);return v.phase}
      }
      await sleep(200);
    }
    throw Error('stuck');
  }
  async function match(a,b,{draw=false}={}){
    const A=await open(a),B=await open(b);
    await layout(A,'lobby');await layout(B,'lobby');
    await A.page.locator('[data-do=create]').tap();await A.page.waitForSelector('.dm-code');await layout(A,'room');
    const code=(await A.page.locator('.dm-code').innerText()).replace(/\s/g,'');
    await B.page.locator('#dm-code').tap();await B.page.fill('#dm-code',code);await B.page.locator('.dm-join button').tap();
    await B.page.waitForSelector('.dm-coin');await layout(B,'coin');await layout(A,'coin');
    let n=0,ties=0;
    for(;n<60;n++){
      const ph=await step(A,B,(phase,p)=>{if(phase==='tie'){ties++;return draw?false:p===A}return true});
      if(ph==='done')break;
      await sleep(250);
      for(const p of [A,B])if(await p.page.locator('.dm-result').count())await layout(p,(await p.page.locator('.dm-tie').count())?'tie-reveal':'reveal');
      for(const p of [A,B])if(await p.page.locator('.dm-banner').count())await layout(p,'lastturn');
    }
    await Promise.all([A,B].map(p=>p.page.waitForSelector('.dm-done',{timeout:9000}).catch(()=>{})));
    const res=await Promise.all([A,B].map(p=>p.page.locator('.dm-done').innerText().catch(()=>'')));
    ok(`${A.tag} vs ${B.tag}: the match ends${draw?' in a draw':''}`,draw?res.every(x=>/Berabere|draw/i.test(x)):res.every(Boolean),res.join(' / ').replace(/\s+/g,' ').slice(0,120));
    await layout(A,draw?'draw':'done');await layout(B,draw?'draw':'done');
    await A.page.locator('[data-do=rematch]').tap();await B.page.locator('[data-do=rematch]').tap();
    // The test coin lasts under a second: a new match may already be past it, so a new running match counts.
    await A.page.waitForFunction(()=>!document.querySelector('.dm-done')&&document.querySelector('.dm-players'),null,{timeout:6000}).then(()=>ok(`${A.tag}: rematch`,true)).catch(async()=>ok(`${A.tag}: rematch`,false,(await A.page.locator('.dm').innerText()).replace(/\s+/g,' ').slice(0,200)+' || B: '+(await B.page.locator('.dm').innerText()).replace(/\s+/g,' ').slice(0,200)));
    return {A,B};
  }
  const P=(w,h,theme,lang)=>({w,h,theme,lang});
  const pairs=[[P(320,640,'light','tr'),P(360,740,'dark','en')],[P(390,844,'dark','tr'),P(430,932,'light','en')],
    [P(320,640,'dark','en'),P(390,844,'light','tr')],[P(360,740,'light','tr'),P(430,932,'dark','en')],[P(844,390,'dark','tr'),P(844,390,'light','en')]];
  for(const [i,[a,b]] of pairs.entries()){
    try{const {A,B}=await match(a,b,{draw:i===2});await A.ctx.close();await B.ctx.close()}catch(e){ok(`match ${a.w}/${b.w}`,false,String(e).slice(0,160))}
  }
  // Coming back: from the background, from a lost connection, and after a reload mid-match.
  {
    const A=await open(P(390,844,'dark','tr')),B=await open(P(360,740,'light','en'));
    await A.page.locator('[data-do=create]').tap();await A.page.waitForSelector('.dm-code');const code=(await A.page.locator('.dm-code').innerText()).replace(/\s/g,'');
    // The share button uses the phone's share sheet where there is one.
    await A.page.evaluate(()=>{window.__shared=null;navigator.share=d=>{window.__shared=d;return Promise.resolve()}});
    await A.page.evaluate(()=>window.dispatchEvent(new CustomEvent('collon:languagechange',{detail:{language:'tr'}})));await sleep(200);
    const label=await A.page.locator('[data-do=copy]').innerText();await A.page.locator('[data-do=copy]').tap();await sleep(200);
    const shared=await A.page.evaluate(()=>window.__shared);ok('the share sheet opens with the room link',/paylaş/i.test(label)&&shared&&shared.url.endsWith('#/duello/'+code),label+' '+JSON.stringify(shared));
    // The code field stays visible with the keyboard up (a short viewport stands in for the keyboard).
    await B.page.setViewportSize({width:360,height:300});await B.page.evaluate(()=>scrollTo(0,0));await B.page.locator('#dm-code').tap();await sleep(800);
    const vis=await B.page.locator('#dm-code').evaluate(e=>{const b=e.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight});ok('the code field scrolls above the keyboard',vis);
    await B.page.setViewportSize({width:360,height:740});
    await B.page.fill('#dm-code',code);await B.page.keyboard.press('Enter');await B.page.waitForSelector('.dm-coin');
    // Background: the page asks the server as soon as it is visible again.
    let calls=0;A.page.on('request',r=>{if(r.url().includes('/api/duel'))calls++});
    await A.page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await sleep(120);ok('returning to the page asks the server at once',calls>=1,calls);
    // Lost connection for a few seconds, then back.
    await A.ctx.setOffline(true);await sleep(2500);await A.ctx.setOffline(false);calls=0;
    await A.page.evaluate(()=>window.dispatchEvent(new Event('online')));await sleep(600);
    const back=await A.page.locator('.dm-players').count();ok('back online, the match is still there',calls>=1&&back===1,calls);
    await B.page.reload();await B.page.waitForSelector('.dm-players',{timeout:8000}).catch(()=>{});ok('a reload returns to the match',await B.page.locator('.dm-players').count()===1);
    await A.ctx.close();await B.ctx.close();
  }
  // A full store (monthly limit reached): a plain message, practice still offered, no rapid retries.
  {
    const A=await open(P(390,844,'light','tr'));let n=0;
    await A.page.route('**/api/duel',r=>{n++;r.fulfill({status:503,contentType:'application/json',body:'{"error":"capacity"}'})});
    await A.page.locator('[data-do=create]').tap();await A.page.waitForTimeout(400);
    const txt=await A.page.locator('.dm').innerText();ok('a full store shows a plain message',/şu an dolu/.test(txt)&&/antrenman/.test(txt),txt.match(/.*dolu.*/)?.[0]||'none');
    ok('practice is still offered',await A.page.locator('[data-a=duel]').count()>0);
    n=0;await A.page.waitForTimeout(5000);ok('no rapid retries while full',n<=1,n+' requests in 5 s');
    await A.ctx.close();
  }
  // Reaching the duel from the phone home page and the Modes menu.
  {
    const A=await open(P(390,844,'light','tr'));
    for(const route of ['#/','#/modlar']){
      await A.page.goto(BASE+route);await A.page.waitForTimeout(700);
      const link=A.page.locator('a[href="#/duello"]').first();const n=await A.page.locator('a[href="#/duello"]').count();
      if(!n){ok(`${route} links to the duel`,false,'no link');continue}
      await link.scrollIntoViewIfNeeded();const box=await link.boundingBox();
      ok(`${route} duel link is a usable target`,box&&box.height>=44&&box.x>=0&&box.x+box.width<=390,JSON.stringify(box));
      await link.tap();await A.page.waitForSelector('.dm h1',{timeout:5000}).then(()=>ok(`${route} opens the duel`,true)).catch(()=>ok(`${route} opens the duel`,false));
    }
    await A.ctx.close();
  }
  const real=errors.filter(e=>!/ERR_INTERNET_DISCONNECTED|status of 503/.test(e));ok('no console errors',real.length===0,real.slice(0,3).join(' | '));
  await browser.close();server.kill();
  const f=rows.filter(r=>r.startsWith('FAIL'));console.log(f.join('\n'));console.log(`duel-mobile: ${rows.length-failed}/${rows.length} PASS`);
  process.exit(failed?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
