// Hazır quizler ve modlar: hiçbir ekranda yer tutucu soru yok. GUEST=1 canlı sitede hesap açmadan dener.
require('./lib.cjs').run('quizzes',async({ok,open})=>{
  const bad=/(Soru|Question) \d+\s*\n|(Cevap|Answer) [A-D]\b/,base=process.env.BASE||'http://localhost:3000/';
  for(const [lang,width] of [['tr',320],['en',1280]]){
    const {page,errors,ctx}=await open({id:'',lang,width,ready:'main'}),tag=`${lang}-${width}`;
    const go=async h=>{await page.goto(base+'#/'+h);await page.waitForTimeout(500);await page.clock.runFor(800).catch(()=>{})};
    // "Soru 1 / 10" sayacı kalır; asıl soru metni ve şıklar denetlenir.
    const clean=async t=>{const x=(await page.innerText('main')).replace(/(Soru|Question) \d+ \/ \d+/g,'');ok(`${tag} ${t} yer tutucu yok`,!bad.test(x+'\n'),(x.match(bad)||[''])[0]);ok(`${tag} ${t} taşma yok`,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))};
    const answer=async(t,max)=>{let n=0;for(;n<max;n++){if(!await page.locator('button.opt').count())break;await clean(`${t} ${n+1}`);await page.locator('button.opt').first().click();await page.clock.runFor(400).catch(()=>{});const next=page.getByRole('button',{name:/^(Sonraki|Next|Bitir|Finish|Testi bitir|Sınavı bitir)/}).first();if(await next.count()&&await next.isEnabled())await next.click();await page.clock.runFor(1500).catch(()=>{});await page.waitForTimeout(60)}return n};
    await page.waitForFunction(()=>VERIFIED_READY);
    await go('');await clean('ana sayfa');await go('kesfet');await clean('keşfet');
    const ids=await page.evaluate(()=>pubQuizzes().map(q=>q.id)),hidden=await page.evaluate(()=>DB.quizzes.filter(q=>!readyQuiz(q)).map(q=>q.id));
    ok(tag+' quizler var',ids.length>=30,ids.length);ok(tag+' gizlenenler',hidden.length===26-2,hidden.length);
    for(const id of ids){await go('oyna/'+id);ok(`${tag} ${id} şıklar`,await page.locator('button.opt').count()===4);await clean('oyna '+id)}
    await go('quiz/q1');await clean('quiz q1');await go('oyna/q1');ok(tag+' q1 10 soru',await answer('q1',10)>=9);await clean('q1 sonuç');
    await go('quiz/q7');await clean('gizli q7');ok(tag+' gizli quiz başlatılamaz',!await page.locator('a[href="#/oyna/q7"]').count());
    await go('kesfet?q=Kimya');await clean('arama');ok(tag+' aramada gizli quiz yok',!await page.locator('a[href="#/quiz/q7"]').count());
    const cats=await page.evaluate(()=>DB.cats.filter(c=>!c.p).map(c=>[c.id,c.n,poolOf(c.id).length]));
    for(const [id,n,size] of cats){await go('kategori/'+id);await clean('kategori '+n);ok(`${tag} ${n} sınav düğmesi`,!!await page.locator(`a.scene-action-primary[href="#/sinav/${id}"]`).count()===size>0)}
    for(const v of ['mix',cats.find(c=>c[1]==='Coğrafya')[0],cats.find(c=>c[1]==='Genel Kültür')[0]]){await go('sinav');await page.locator('#tp').selectOption(v);await page.locator('#go').click();await page.waitForTimeout(250);ok(`${tag} sınav ${v}`,await page.locator('button.opt').count()===4);await clean('sınav '+v);await go('kesfet')}
    if(!process.env.GUEST){
      await page.evaluate(()=>{const u=newUser('deneme','d@example.test','x',true);DB.users.deneme=u;DB.me='deneme';save()});
      await go('seviye');await page.locator('#ps').click();await page.waitForTimeout(200);ok(tag+' seviye testi',await answer('seviye',10)>=9);
      await go('yolculuk');await page.locator('[data-a=jstart]').click();await page.waitForTimeout(200);ok(tag+' yolculuk',await page.locator('button.opt').count()===4);await clean('yolculuk');
      await go('duello');await clean('düello girişi');await page.locator('[data-a=duel]').click();await page.clock.runFor(4500);await page.waitForTimeout(200);ok(tag+' düello',/\?/.test(await page.innerText('main')));await clean('düello');
      for(const t of ['sorular','quizler','kategoriler','oneriler']){await go('yonetim/'+t);await clean('yönetim '+t)}
    }
    ok(tag+' console temiz',!errors.length,errors.slice(0,3).join(' | '));await ctx.close();
  }
});
