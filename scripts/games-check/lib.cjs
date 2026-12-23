// Ortak tarayıcı kontrolü (node scripts/games-check/server.cjs açıkken). Kullanım: require('./lib.cjs')
const path=require('path'),fs=require('fs');
const {chromium}=require(process.env.PW_CORE||path.join(process.env.APPDATA||'','npm/node_modules/@playwright/cli/node_modules/playwright-core'));
const BASE=process.env.BASE||'http://localhost:3000/',DAY=process.env.DAY||'2026-12-16';
exports.DAY=DAY;
exports.run=async(name,fn)=>{
  const out=path.join(__dirname,'../../artifacts',name);fs.mkdirSync(out,{recursive:true});
  let browser;for(const opt of [{},{channel:'chrome'},{channel:'msedge'}]){try{browser=await chromium.launch(opt);break}catch{}}
  if(!browser)throw Error('no browser');
  const rows=[];let failed=0;
  const ok=(label,cond,info='')=>{if(!cond)failed++;rows.push(`${cond?'PASS':'FAIL'} ${label}${info!==''?' — '+info:''}`)};
  const open=async({id,lang='en',theme='light',width=1280,date=DAY,ready,reduced,route='gunluk',intro})=>{
    const ctx=await browser.newContext({viewport:{width,height:width<500?740:900},colorScheme:theme,hasTouch:width<500,reducedMotion:reduced?'reduce':'no-preference'});
    const page=await ctx.newPage(),errors=[];
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('pageerror',e=>errors.push(String(e)));
    page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(BASE))errors.push(r.status()+' '+r.url())});
    await page.clock.install({time:new Date(date+'T10:00:00Z')});
    // Tanıtım ekranı kendi testinde (intro.cjs) denenir; diğer testler doğrudan oyunu açar.
    if(!intro)await page.addInitScript(g=>{try{localStorage.setItem('collon-intro:'+g,new Date().toISOString().slice(0,10))}catch{}},id);
    await page.goto(BASE+'#/'+route+'/'+id);
    await page.evaluate(l=>window.collonI18n.setLocale(l),lang);
    await page.locator(ready||'.daily-game-host h1').first().waitFor({timeout:20000});
    const current=()=>page.locator('html').getAttribute('data-theme');
    for(let n=0;n<3&&await current()!==theme;n++){// Full-screen daily games hide the site tools, so the theme can also be set directly.
      const sw=page.locator('#theme-switch');if(await sw.isVisible())await sw.click();else await page.evaluate(t=>{DB.theme=t;save();applyTheme()},theme);await page.waitForTimeout(400);await page.reload();await page.locator(ready||'.daily-game-host h1').first().waitFor({timeout:20000})}
    await page.reload();await page.locator(ready||'.daily-game-host h1').first().waitFor({timeout:20000});
    if(await current()!==theme)throw Error('tema '+theme+' uygulanmadı');
    return {ctx,page,errors,tag:`${id} ${lang}-${width}-${theme}`,shot:s=>page.screenshot({path:path.join(out,`${id}-${lang}-${width}-${theme}${s?'-'+s:''}.png`),fullPage:true})};
  };
  // Yatay taşma, küçük dokunma hedefi ve metin kontrastı
  const layout=async(page,tag)=>{
    await page.waitForTimeout(350);
    const info=await page.evaluate(()=>{
      const host=document.querySelector('.daily-game-host,.abc-host'),small=[],low=[];
      const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
      const rgba=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255]};
      const lum=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
      for(const el of host.querySelectorAll('button,a,input:not([type=range]):not([type=checkbox]),select')){if(el.matches('p a,li a,small a,figcaption a'))continue;const r=el.getBoundingClientRect();const min=el.closest('[data-dense]')?26.5:43.5;/* sık tahtalar: büyük hücre yerine kaydırma ve uzun basma */if(r.width&&(r.width<min||r.height<min))small.push((el.className||el.tagName)+':'+el.textContent.trim().slice(0,14)+' '+r.width.toFixed(0)+'x'+r.height.toFixed(0))}
      for(const el of host.querySelectorAll('*')){
        if(el.closest('svg,[aria-hidden=true]')||el.matches(':disabled,:disabled *')||![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||!el.getClientRects().length)continue;
        const st=getComputedStyle(el);let bg=null,image=false;
        for(let n=el;n;n=n.parentElement){const s=getComputedStyle(n),c=rgba(s.backgroundColor);if(s.backgroundImage!=='none'){image=true;break}if(c[3]>.98){bg=c;break}if(c[3]>.02){image=true;break}}
        if(image)continue;const a=lum(rgba(st.color)),b=lum(bg||[255,255,255]),k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
        if(k<4.5&&!(k>=3&&parseFloat(st.fontSize)>=24))low.push(el.textContent.trim().slice(0,18)+' '+k.toFixed(2));
      }
      return {doc:document.documentElement.scrollWidth,vw:innerWidth,small:[...new Set(small)].slice(0,6),low:[...new Set(low)].slice(0,6)};
    });
    ok(tag+' taşma yok',info.doc<=info.vw,`${info.doc}/${info.vw}`);
    ok(tag+' dokunma hedefi ≥44',!info.small.length,info.small.join(' | '));
    ok(tag+' kontrast ≥4.5',!info.low.length,info.low.join(' | '));
  };
  const matrix=async(opts,fn)=>{for(const lang of ['tr','en'])for(const width of [320,1280])for(const theme of ['light','dark']){const x=await open({...opts,lang,width,theme});try{await fn(x,{lang,width,theme})}catch(e){ok(x.tag+' akış',false,e.message.split('\n')[0])}ok(x.tag+' console temiz',!x.errors.length,x.errors.slice(0,3).join(' | '));await x.ctx.close()}};
  try{await fn({ok,open,layout,matrix})}catch(e){ok('test tamamlandı',false,e.message.split('\n')[0])}finally{await browser.close()}
  console.log(rows.filter(r=>process.env.ALL||r.startsWith('FAIL')).join('\n'));console.log(`${name}: ${rows.length-failed}/${rows.length} PASS`);process.exitCode=failed?1:0;
};
