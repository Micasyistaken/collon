// Word Weave: yerindeki harfler dokunma, sürükleme ve klavyeyle oynatılamaz; diğerleri oynatılır.
const {run}=require('./lib.cjs');
run('weave-lock',({ok,open,matrix,layout})=>matrix({id:'weave',ready:'.weave3'},async({page,tag,shot},{lang})=>{
  for(const level of ['easy','medium','hard']){
    const name=`${tag} ${level}`;await page.locator(`[data-act="grade-${level}"]`).click();await page.waitForTimeout(300);
    const board=()=>page.locator('.weave3').evaluate(e=>[...e.children].map(c=>c.textContent).join('|')),at=l=>l.evaluate(e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
    const fixed=page.locator('.weave3 [aria-disabled=true]'),free=page.locator('.weave3 button:not([aria-disabled=true])'),held=()=>page.locator('.weave3 .is-held').count();
    const drag=async(a,b)=>{await a.evaluate(e=>e.scrollIntoView({block:'center'}));const p=await at(a),q=await at(b),p2=await at(a),q2=await b.evaluate(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});await page.mouse.move(...p2);await page.mouse.down();await page.mouse.move((p2[0]+q2[0])/2,(p2[1]+q2[1])/2,{steps:3});await page.mouse.move(...q2,{steps:3});await page.mouse.up();await page.waitForTimeout(150)};
    ok(name+' kilitli = yeşil',await fixed.count()>0&&await fixed.count()===await page.locator('.weave3 .is-ok').count());
    ok(name+' etiket',(await fixed.first().getAttribute('aria-label')).includes(lang==='tr'?'sabit':'locked'));
    const start=await board();
    await fixed.first().click({force:true});ok(name+' dokunma seçmez',!await held());
    await fixed.first().focus();await page.keyboard.press('Enter');await page.keyboard.press('Space');ok(name+' klavye seçmez',!await held());
    await drag(fixed.first(),free.first());await drag(free.first(),fixed.first());ok(name+' sürükleme reddedilir',await board()===start);
    await free.first().click();ok(name+' serbest harf seçilir',await held()===1);await fixed.first().click({force:true});ok(name+' takas reddedilir',await board()===start&&await held()===1);await page.keyboard.press('Escape');await free.first().focus();if(await held())await free.first().click();
    const n=await fixed.count();await shot(level);
    // İlk boş kareye doğru harfi getir: yeni yerine oturan harf de kilitlenmeli.
    const pair=await page.evaluate(async({lang,level})=>{const hit=performance.getEntriesByType('resource').map(r=>r.name).find(n=>n.includes('/assets/daily-weave-v3.js')),p=(await import(hit||new URL('./assets/daily-weave-v3.js',document.baseURI).href)).makeWeave3(new Date().toISOString().slice(0,10),lang,level),a=p.active.find(i=>p.start[i]!==p.solution[i]);return [a,p.active.find(j=>p.start[j]===p.solution[a]&&p.start[j]!==p.solution[j])]},{lang,level});
    const cell=i=>page.locator(`.weave3 [data-act="w-${i}"]`);await drag(cell(pair[1]),cell(pair[0]));
    ok(name+' yerine oturan kilitlenir',await cell(pair[0]).getAttribute('aria-disabled')==='true'&&await fixed.count()>n);
    const next=await board();await page.reload();await page.locator('.weave3').waitFor();if(level!=='easy'){const g=page.locator(`[data-act="grade-${level}"]`);if(await g.count())await g.click();await page.waitForTimeout(250)}ok(name+' kayıt sürer',await board()===next);
  }
  await layout(page,tag);
}));
