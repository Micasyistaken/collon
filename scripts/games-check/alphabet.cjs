// Harf Harf: kart, cevap, pas, yanlış, süre, yenileme, bitiş, serbest tur, dil değişimi.
const {run,DAY}=require('./lib.cjs');
run('alphabet',({ok,layout,matrix,open})=>matrix({id:'',route:'alfabe',ready:'.abc',date:'2026-12-21'},async({page,tag,shot,errors},{lang,width})=>{
  const words=await page.evaluate(async([d,l])=>{const at=f=>new URL('./assets/'+f,document.baseURI).href;return (await import(at('alphabet-run.js'))).dailyRun((await import(at('alphabet-'+l+'.js'))).words,l,d).map(q=>q.word)},['2026-12-21',lang]);
  const n=words.length,type=async w=>{await page.locator('#abc-word').fill(w);await page.locator('#abc-word').press('Enter')},box=()=>page.locator('.abc').getAttribute('data-abc-status');
  await layout(page,tag+' başlangıç');await shot('basla');await page.locator('[data-abc=start]').click();
  ok(tag+' odak kutuda',await page.evaluate(()=>document.activeElement.id)==='abc-word');
  await type(words[0].toLocaleUpperCase(lang));ok(tag+' doğru',await page.locator('.abc-strip .is-ok').count()===1);
  await page.locator('[data-abc=pass]').click();ok(tag+' pas işareti',await page.locator('.abc-strip li').nth(1).getAttribute('class')==='is-pass');await type('qqq');ok(tag+' yanlış cevabı söyler',(await page.locator('.abc-note').textContent()).includes(words[2])&&await page.locator('.abc-strip .is-no').count()===1);
  await page.clock.runFor(61000);ok(tag+' süre işler',/^(3:5\d|4:00)$/.test((await page.locator('.abc-clock i:not(.is-old)').allTextContents()).join('')),(await page.locator('.abc-clock').textContent()));
  await layout(page,tag);await shot('oyun');
  const apart=await page.evaluate(()=>{const b=[...document.querySelectorAll('.abc-strip li')].map(e=>e.getBoundingClientRect()),m=document.querySelector('.abc-mid').getBoundingClientRect();return {touch:b.some((x,i)=>{const y=b[(i+1)%b.length];return Math.hypot(x.x-y.x,x.y-y.y)<x.width-.5}),out:[...document.querySelectorAll('.abc-mid>*')].some(e=>{const r=e.getBoundingClientRect();return r.top<m.top-1||r.bottom>m.bottom+1||r.left<m.left-1||r.right>m.right+1})}});
  ok(tag+' halka düzgün',!apart.touch&&!apart.out,JSON.stringify(apart));
  if(width<=390){const seen=await page.evaluate(()=>{const v=visualViewport;Object.defineProperty(v,'height',{value:innerHeight-300,configurable:true});v.dispatchEvent(new Event('resize'));const at=q=>document.querySelector(q).getBoundingClientRect(),c=at('.abc-clock'),i=at('#abc-word'),hit=(x,y,q)=>!!document.elementFromPoint(x,y)?.closest(q);return {clock:hit(c.x+c.width/2,c.y+c.height/2,'.abc-mid'),box:hit(i.x+i.width/2,i.y+i.height/2,'#abc-word'),end:Math.round(i.bottom),room:v.height}});
    ok(tag+' klavye açıkken süre, ipucu ve kutu görünür',seen.clock&&seen.box&&seen.end<=seen.room,JSON.stringify(seen));await page.screenshot({path:`artifacts/alphabet/klavye-${lang}-${width}-${await page.locator('html').getAttribute('data-theme')}.png`});await page.evaluate(()=>{delete visualViewport.height;visualViewport.dispatchEvent(new Event('resize'))})}
  await page.reload();await page.locator('[data-abc=start]').waitFor();ok(tag+' yenilemede bekler',await box()==='held'&&await page.locator('.abc-strip .is-ok').count()===1);
  await page.locator('[data-abc=start]').click();for(let i=3;i<n;i++)await type(words[i]);
  ok(tag+' pas geri gelir',await page.locator('.abc-strip li').nth(1).getAttribute('aria-current')==='step');await type(words[1]);
  ok(tag+' biter',await box()==='done'&&(await page.locator('.abc-result').textContent()).includes(String(n-1)));await layout(page,tag+' sonuç');await shot('sonuc');
  await page.reload();await page.locator('.abc-result').waitFor();await page.waitForFunction(n=>document.querySelectorAll('.abc-answers li').length===n,n,{timeout:5000}).catch(()=>{});{const c=await page.locator('.abc-answers li').count(),st=await box();ok(tag+' sonuç kalır',c===n,c+'/'+n+' '+st+' '+(await page.locator('.abc-result').textContent()))}
  await page.locator('.abc-tabs [data-abc=free]').click();await page.locator('#abc-word').waitFor();await page.clock.runFor(301000);ok(tag+' süre bitince biter',await box()==='done');
  await page.locator('[data-abc=daily]').click();await page.locator('.abc-result').waitFor();ok(tag+' günlük sonuç durur',(await page.locator('.abc-result').textContent()).includes(String(n-1)));
  await page.evaluate(l=>window.collonI18n.setLocale(l),lang==='tr'?'en':'tr');await page.locator('.abc-rules').waitFor();ok(tag+' diğer dil ayrı tur',await page.locator('.abc-strip li').count()===(lang==='tr'?25:28));
  await page.evaluate(l=>window.collonI18n.setLocale(l),lang);
  await page.goto(page.url().replace(/#.*/,'#/modlar'));const card=page.locator('#mq-alfabe');await card.waitFor();const text=await card.textContent();ok(tag+' mod kartı',text.includes(lang==='tr'?'Harf Harf':'Letter by Letter')&&(lang==='tr'||!/[ğışĞİŞ]/.test(text)),text.slice(0,80));
  await card.screenshot({path:`artifacts/alphabet/kart-${lang}-${width}-${await page.locator('html').getAttribute('data-theme')}.png`});
  ok(tag+' modlar taşma yok',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}));
