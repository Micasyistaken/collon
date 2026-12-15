// Word Weave 7x7 tarayıcı kontrolü: node scripts/weave7/browser-check.cjs (npm run dev açıkken)
const path=require('path');
const pwPath=process.env.PW_CORE||path.join(process.env.APPDATA||'','npm/node_modules/@playwright/cli/node_modules/playwright-core');
const {chromium}=require(pwPath);
const fs=require('fs');
const out=path.join(__dirname,'../../artifacts/weave7');fs.mkdirSync(out,{recursive:true});
const BASE='http://localhost:3000/';
const results=[];let failed=0;
const ok=(name,cond,info='')=>{results.push(`${cond?'PASS':'FAIL'} ${name}${info?' — '+info:''}`);if(!cond)failed++};
async function open(browser,{date,lang,theme,width}){
  const ctx=await browser.newContext({viewport:{width,height:width<400?720:900},colorScheme:theme});
  const page=await ctx.newPage();const errors=[];
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('pageerror',e=>errors.push(String(e)));
  await page.clock.install({time:new Date(date+'T10:00:00Z')});
  await page.goto(BASE+'#/gunluk/weave');
  await page.evaluate(l=>window.collonI18n&&window.collonI18n.setLocale(l),lang);
  if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('#theme-switch').click();
  await page.reload();
  await page.locator('.daily-d-grid.weave .daily-d-cell').first().waitFor({timeout:15000});
  return {ctx,page,errors};
}
const letters=page=>page.$$eval('.daily-d-grid.weave .daily-d-cell',b=>b.map(x=>x.dataset.cell+':'+x.textContent.replace(/[✓•]/g,'')));
(async()=>{
  let browser;
  for(const opt of [{},{channel:'chrome'},{channel:'msedge'}]){try{browser=await chromium.launch(opt);break}catch(e){}}
  if(!browser)throw new Error('no browser');
  for(const lang of ['tr','en'])for(const width of [320,1280])for(const theme of ['light','dark']){
    const tag=`${lang}-${width}-${theme}`;const {ctx,page,errors}=await open(browser,{date:'2026-12-16',lang,theme,width});
    const info=await page.evaluate(()=>{const g=document.querySelector('.daily-d-grid.weave'),r=g.getBoundingClientRect();
      return {cells:g.querySelectorAll('.daily-d-cell').length,cols:g.className,left:r.left,right:r.right,vw:innerWidth,docW:document.documentElement.scrollWidth,
        minCell:Math.min(...[...g.querySelectorAll('.daily-d-cell')].map(c=>c.getBoundingClientRect().width)),theme:document.documentElement.dataset.theme,lang:document.documentElement.lang,
        swaps:document.querySelector('.daily-d-stat strong')?.textContent,green:g.querySelectorAll('.is-correct').length,yellow:g.querySelectorAll('.is-present').length,
        help:document.querySelector('.daily-d-header p')?.textContent}});
    ok(`${tag} 7x7 / 40 harf`,info.cells===40&&info.cols.includes('cols-7'),`cells=${info.cells}`);
    ok(`${tag} taşma yok`,info.left>=0&&info.right<=info.vw+0.5&&info.docW<=info.vw,`grid ${info.left.toFixed(0)}-${info.right.toFixed(0)}/${info.vw}, doc ${info.docW}, hücre ${info.minCell.toFixed(0)}px`);
    ok(`${tag} tema/dil`,info.theme===theme&&info.lang.startsWith(lang),`${info.theme}/${info.lang}`);
    ok(`${tag} yeşil/sarı işaret`,info.green>0&&info.yellow>0,`yeşil=${info.green} sarı=${info.yellow}`);
    ok(`${tag} 24 hamle`,info.swaps==='0/24',info.swaps);
    await page.screenshot({path:path.join(out,`weave7-${tag}.png`),fullPage:true});
    if(theme==='light'){
      // yer değiştirme: doğru olmayan iki farklı harf
      const before=await letters(page);
      const idx=await page.$$eval('.daily-d-grid.weave .daily-d-cell:not(.is-correct)',b=>b.map(x=>[+x.dataset.cell,x.textContent.replace(/[✓•]/g,'')]));
      const a=idx[0],b=idx.find(x=>x[1]!==a[1]);
      await page.click(`[data-cell="${a[0]}"]`);await page.click(`[data-cell="${b[0]}"]`);
      const after=await page.evaluate(([x,y])=>[document.querySelector(`[data-cell="${x}"]`).textContent.replace(/[✓•]/g,''),document.querySelector(`[data-cell="${y}"]`).textContent.replace(/[✓•]/g,''),document.querySelector('.daily-d-stat strong').textContent],[a[0],b[0]]);
      ok(`${tag} iki harf yer değiştiriyor`,after[0]===b[1]&&after[1]===a[1]&&after[2]==='1/24',`${a[1]}↔${b[1]} sayaç ${after[2]}`);
      // ok tuşları
      await page.focus('[data-cell="0"]');await page.keyboard.press('ArrowRight');
      const r1=await page.evaluate(()=>document.activeElement?.dataset.cell);
      await page.keyboard.press('ArrowDown');const r2=await page.evaluate(()=>document.activeElement?.dataset.cell);
      ok(`${tag} ok tuşlarıyla odak`,r1&&r1!=='0'&&r2&&r2!==r1,`0→${r1}→${r2}`);
      // yenileme
      const snap=await letters(page);await page.reload();await page.locator('.daily-d-grid.weave .daily-d-cell').first().waitFor();
      const re=await letters(page);const sw=await page.textContent('.daily-d-stat strong');
      ok(`${tag} yenilemede ilerleme korunuyor`,JSON.stringify(re)===JSON.stringify(snap)&&sw==='1/24'&&JSON.stringify(re)!==JSON.stringify(before),`sayaç ${sw}`);
      await page.screenshot({path:path.join(out,`weave7-${tag}-after-swap.png`),fullPage:true});
    }
    ok(`${tag} console hatası yok`,errors.length===0,errors.slice(0,3).join(' | '));
    await ctx.close();
  }
  // eski 5x5 tahta
  for(const lang of ['tr','en']){
    const {ctx,page,errors}=await open(browser,{date:'2026-12-15',lang,theme:'light',width:390});
    const info=await page.evaluate(()=>{const g=document.querySelector('.daily-d-grid.weave');return {cells:g.querySelectorAll('.daily-d-cell').length,cols:g.className,swaps:document.querySelector('.daily-d-stat strong')?.textContent}});
    ok(`2026-12-15 ${lang} eski 5x5 tahta`,info.cols.includes('cols-5')&&info.cells===21,`cells=${info.cells} ${info.swaps}`);
    ok(`2026-12-15 ${lang} console hatası yok`,errors.length===0,errors.slice(0,3).join(' | '));
    await page.screenshot({path:path.join(out,`weave5-2026-12-15-${lang}.png`),fullPage:true});
    await ctx.close();
  }
  await browser.close();
  console.log(results.join('\n'));console.log(failed?`\n${failed} FAIL`:'\nALL PASS');process.exit(failed?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
