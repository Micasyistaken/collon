// Alfabe Turu: kart, cevap, pas, yanlış, süre, yenileme, bitiş, serbest tur, dil değişimi.
const {run,DAY}=require('./lib.cjs');
run('alphabet',({ok,layout,matrix,open})=>matrix({id:'',route:'alfabe',ready:'.abc',date:'2026-12-18'},async({page,tag,shot,errors},{lang,width})=>{
  const words=await page.evaluate(async([d,l])=>{const at=f=>new URL('./assets/'+f,document.baseURI).href;return (await import(at('alphabet-run.js'))).dailyRun((await import(at('alphabet-'+l+'.js'))).words,l,d).map(q=>q.word)},['2026-12-18',lang]);
  const n=words.length,type=async w=>{await page.locator('#abc-word').fill(w);await page.locator('#abc-word').press('Enter')},box=()=>page.locator('.abc').getAttribute('data-abc-status');
  await layout(page,tag+' başlangıç');await shot('basla');await page.locator('[data-abc=start]').click();
  ok(tag+' odak kutuda',await page.evaluate(()=>document.activeElement.id)==='abc-word');
  await type(words[0].toLocaleUpperCase(lang));ok(tag+' doğru',await page.locator('.abc-strip .is-ok').count()===1);
  await page.locator('[data-abc=pass]').click();await type('qqq');ok(tag+' yanlış cevabı söyler',(await page.locator('.abc-note').textContent()).includes(words[2])&&await page.locator('.abc-strip .is-no').count()===1);
  await page.clock.runFor(61000);ok(tag+' süre işler',/^(3:5\d|4:00)$/.test((await page.locator('.abc-clock i:not(.is-old)').allTextContents()).join('')),(await page.locator('.abc-clock').textContent()));
  await layout(page,tag);await shot('oyun');
  await page.reload();await page.locator('[data-abc=start]').waitFor();ok(tag+' yenilemede bekler',await box()==='held'&&await page.locator('.abc-strip .is-ok').count()===1);
  await page.locator('[data-abc=start]').click();for(let i=3;i<n;i++)await type(words[i]);
  ok(tag+' pas geri gelir',await page.locator('.abc-strip li').nth(1).getAttribute('aria-current')==='step');await type(words[1]);
  ok(tag+' biter',await box()==='done'&&(await page.locator('.abc-result').textContent()).includes(String(n-1)));await layout(page,tag+' sonuç');await shot('sonuc');
  await page.reload();await page.locator('.abc-result').waitFor();ok(tag+' sonuç kalır',await page.locator('.abc-answers li').count()===n);
  await page.locator('.abc-tabs [data-abc=free]').click();await page.locator('#abc-word').waitFor();await page.clock.runFor(301000);ok(tag+' süre bitince biter',await box()==='done');
  await page.locator('[data-abc=daily]').click();await page.locator('.abc-result').waitFor();ok(tag+' günlük sonuç durur',(await page.locator('.abc-result').textContent()).includes(String(n-1)));
  await page.evaluate(l=>window.collonI18n.setLocale(l),lang==='tr'?'en':'tr');await page.locator('.abc-rules').waitFor();ok(tag+' diğer dil ayrı tur',await page.locator('.abc-strip li').count()===(lang==='tr'?25:28));
  await page.evaluate(l=>window.collonI18n.setLocale(l),lang);
  await page.goto(page.url().replace(/#.*/,'#/modlar'));const card=page.locator('#mq-alfabe');await card.waitFor();const text=await card.textContent();ok(tag+' mod kartı',text.includes(lang==='tr'?'Alfabe Turu':'Alphabet Run')&&(lang==='tr'||!/[ğışĞİŞ]/.test(text)),text.slice(0,80));
  await card.screenshot({path:`artifacts/alphabet/kart-${lang}-${width}-${await page.locator('html').getAttribute('data-theme')}.png`});
  ok(tag+' modlar taşma yok',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}));
