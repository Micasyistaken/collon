// Üst çubuk taşma kontrolü: node scripts/weave7/topbar-check.cjs (npm run dev açıkken)
const path=require('path'),fs=require('fs');
const {chromium}=require(process.env.PW_CORE||path.join(process.env.APPDATA||'','npm/node_modules/@playwright/cli/node_modules/playwright-core'));
const out=path.join(__dirname,'../../artifacts');fs.mkdirSync(out,{recursive:true});
(async()=>{let b;for(const o of [{},{channel:'chrome'},{channel:'msedge'}]){try{b=await chromium.launch(o);break}catch(e){}}
let fail=0;const lines=[];
for(const lang of ['tr','en'])for(const width of [320,390,1280])for(const theme of ['light','dark']){
  const c=await b.newContext({viewport:{width,height:800},colorScheme:theme});const p=await c.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('http://localhost:3000/#/gunluk');await p.evaluate(l=>window.collonI18n.setLocale(l),lang);
  if(await p.locator('html').getAttribute('data-theme')!==theme)await p.locator('#theme-switch').click();await p.waitForFunction(t=>document.documentElement.dataset.theme===t,theme);
  await p.reload();await p.waitForTimeout(800);
  const r=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const top=document.querySelector('.top');
    const over=[...top.querySelectorAll('*')].filter(e=>{const x=e.getBoundingClientRect();return x.width&&(x.right>W+0.5||x.left<-0.5)}).map(e=>e.className||e.tagName);
    return {doc:document.documentElement.scrollWidth,W,over:over.slice(0,4),theme:document.documentElement.dataset.theme,lang:document.documentElement.lang}});
  const ok=r.doc<=r.W&&!r.over.length&&r.theme===theme&&r.lang.startsWith(lang)&&!errs.length;if(!ok)fail++;
  lines.push(`${ok?'PASS':'FAIL'} ${lang}-${width}-${theme} doc=${r.doc}/${r.W} ${r.over.join(',')} ${errs.slice(0,2).join(' | ')}`);
  await p.screenshot({path:path.join(out,`topbar-${lang}-${width}-${theme}.png`),clip:{x:0,y:0,width,height:width<900?140:110}});
  await c.close()}
await b.close();console.log(lines.join('\n'));console.log(fail?fail+' FAIL':'ALL PASS');process.exit(fail?1:0)})();
