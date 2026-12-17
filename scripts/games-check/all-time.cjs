// More or Less: yeni günde tüm zamanlar, eski günde 12 ay; oyun sonuna kadar.
const {run}=require('./lib.cjs');
run('all-time',async({ok,open,layout})=>{
  for(const [date,lang,width,theme,text] of [['2026-12-18','tr',320,'light','10 dil'],['2026-12-18','en',1280,'dark','10 languages'],['2026-12-17','tr',320,'dark','12 ay']]){
    const {page:p,shot,errors}=await open({id:'moreless',ready:'.pop3',date,lang,width,theme}),tag=date+' '+lang;p.setDefaultTimeout(8000);
    for(let i=0;i<10;i++){await p.locator('[data-act=more]').click();await p.clock.runFor(900);await p.locator('[data-act=next]').click();await p.clock.runFor(300)}
    ok(tag+' biter',await p.locator('.pop3-chain li').count()===11);ok(tag+' etiket',(await p.locator('body').innerText()).includes(text));
    await layout(p,tag);await shot(date);ok(tag+' konsol',!errors.length,errors.join('|'));
  }
});
