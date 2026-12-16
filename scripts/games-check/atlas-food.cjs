// Food Atlas: beş turun beşi de ülke sorusu; fotoğraf cevabın yemeği; ad yalnız seçimden sonra görünür; kayıt sürer.
require('./lib.cjs').run('food-atlas',({ok,layout,matrix})=>matrix({id:'food-atlas',ready:'[data-food-choice]'},async({page,tag,shot},{lang,width})=>{
  const rounds=await page.evaluate(async l=>{const at=f=>import(new URL('./assets/'+f,document.baseURI).href),{atlasRounds}=await at('daily-food-decks.js'),{dishes}=await at('daily-dishes-data.js'),by=new Map(dishes.map(d=>[d.id,d]));return atlasRounds(dishes,new Date().toISOString().slice(0,10)).map(r=>({answer:r.answer,file:by.get(r.answer).photo.file,name:by.get(r.answer).name[l],countries:r.options.map(o=>by.get(o).country[l])}))},lang);
  for(const [i,r] of rounds.entries()){
    const name=`${tag} tur ${i+1}`,panel=page.locator('.daily-c-panel');
    ok(name+' ülke sorusu',(await panel.locator('h2').textContent())===(lang==='tr'?'Fotoğraftaki yemek hangi ülkenin?':'Which country is the dish in the photo from?'));
    ok(name+' şıklar ülke',(await page.locator('[data-food-choice]').allTextContents()).join()===r.countries.join());
    ok(name+' fotoğraf',await page.evaluate(async f=>{const x=document.querySelector('.daily-c-food-photo img');await x.decode().catch(()=>{});return x.naturalWidth>0&&x.src.endsWith('/'+f)},r.file));
    ok(name+' ad gizli',!(await panel.innerText()).includes(r.name)&&!(await page.locator('.daily-c-food-photo img').getAttribute('alt')).includes(r.name));
    if(!i){await layout(page,tag);await shot('soru')}
    const pick=page.locator(`[data-food-choice="${r.answer}"]`);if(i%2){await pick.focus();await page.keyboard.press('Enter')}else await (width<500?pick.tap():pick.click());
    ok(name+' sonuçta ad',(await panel.innerText()).includes(r.name));
    if(i===1){await page.reload();await page.locator('[data-action="food-next"]').waitFor();ok(tag+' kayıt sürer',(await panel.innerText()).includes(r.name))}
    await page.locator('[data-action="food-next"]').click();
  }
  ok(tag+' 5/5',(await page.locator('.daily-game-host').innerText()).replace(/\s/g,'').includes('5/5'));
}));
