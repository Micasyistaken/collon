// Word Ladder: ortak harf yok, yanlış adım reddedilir, çözülür, kayıt sürer; bugünkü eski tahtanın kaydı silinmez.
const {run,DAY}=require('./lib.cjs');
run('ladder-v3',({ok,layout,matrix})=>matrix({id:'ladder',ready:'.ladder-target'},async({page,tag,shot},{lang})=>{
  const path=await page.evaluate(async([d,l])=>(await import(new URL('./assets/daily-ladder-v3.js',document.baseURI).href)).makeLadder3(d,l),[DAY,lang]);
  const words=()=>page.locator('.ladder-path>div').allTextContents(),target=(await page.locator('.ladder-target .ladder-log').textContent()).trim(),type=async w=>{await page.locator('#daily-d-word').fill(w);await page.locator('#daily-d-word').press('Enter')};
  const start=(await words())[0];ok(tag+' ortak harf yok',![...start].some(c=>target.includes(c)),start+' → '+target);ok(tag+' tahta',start===path[0]&&target===path.at(-1));
  await type(path[2]);ok(tag+' iki harf değişimi reddedilir',(await words()).length===1);
  await type(path[1]);await shot('oyun');await layout(page,tag);await page.reload();await page.locator('.ladder-target').waitFor();ok(tag+' kayıt sürer',(await words()).join()===path.slice(0,2).join());
  for(const w of path.slice(2))await type(w);ok(tag+' çözülür',await page.locator('[data-daily-status=won]').count()===1);
  const old=`collon-daily-d-v2:${DAY}:${lang}:ladder`,save='{"status":"won","notice":"","path":["AAAA","BBBB"]}';await page.evaluate(([k,v])=>localStorage.setItem(k,v),[old,save]);await page.reload();await page.locator('.ladder-target').waitFor();
  ok(tag+' eski kayıt durur',await page.evaluate(k=>localStorage.getItem(k),old)===save&&(await words())[0]===path[0]);
}));
