// 16 Aralık: eski sürümü bugün oynamış biri yeni sürümü açtığında kayıtları durur, yeni oyun temiz başlar.
const {run}=require('./lib.cjs'),D='2026-12-16';
const pts=(n,f)=>({round:n,results:Array.from({length:n},()=>f)}),o=n=>[...Array(n).keys()];
// [eski anahtar, bitmiş kayıt, yarım kayıt]
const OLD={
  jar:['a-v1:@:jar',pts(5,{points:80}),{round:2,results:[{points:80},{points:70}]}],perception:['a-v1:@:perception',pts(5,{points:80}),{round:1,results:[{points:80}]}],'food-duel':['a-v1:@:food-duel',pts(10,{correct:true}),{round:3,results:[1,2,3].map(()=>({correct:true}))}],
  gradient:['a-v2:@:gradient',{status:'won',order:o(11),lives:2},{status:'playing',order:o(11).reverse(),lives:1}],mix:['extra-b-v2:@:mix',{status:'won',guesses:[1,2]},{status:'playing',guesses:[1]}],tango:['extra-b-v1:@:tango',{status:'won',cells:Array(36).fill(1)},{status:'playing',cells:Array(36).fill(0)}],
  border:['c-v1:@:border',{status:'won',attempts:1,best:90,stroke:[[1,1],[2,2]]},{status:'playing',attempts:1,best:20,stroke:[[1,1],[2,2]]}],'food-atlas':['c-v2:@:food-atlas',{status:'won',round:5,score:4,answers:['a','b','c','d','e']},{status:'playing',round:2,answers:['a','b']}],history:['c-v2:@:history',{status:'won',order:o(6),checks:1},{status:'playing',order:o(6),checks:2}],
  mines:['d-v2:@:easy:mines',{status:'won',visible:o(32),flags:[]},{status:'playing',visible:[1,2],flags:[3]}],'mini-sudoku':['d-v2:@:easy:mini-sudoku',{status:'won',cells:Array(36).fill(1)},{status:'playing',cells:Array(36).fill(0)}],weave:['d-v2:@:$:weave',{status:'won',letters:Array(49).fill('A'),swaps:9},{status:'playing',letters:Array(49).fill('A'),swaps:9}],
  patches:['d-v2:@:patches',{status:'won',patches:o(8)},{status:'playing',patches:[1]}],captures:['d-v2:@:captures',{status:'won',board:Array(16).fill(null)},{status:'playing',board:Array(16).fill(null)}],'trivia-walk':['d-v2:@:trivia-walk',{status:'won',round:12,total:12,misses:1,answered:null},{status:'playing',round:3,total:12,misses:1,answered:null}],
  morse:['e-v2:@:$:morse',{status:'won',guesses:['x'],limit:8},{status:'playing',guesses:['x'],limit:8}],magnitude:['e-v2:@:shared:magnitude',{status:'won',round:5,score:300},{status:'playing',round:2,score:100}],animals:['e-v2:@:shared:animals',{version:2,status:'completed',answers:o(6),score:5},{version:2,status:'playing',answers:[1],seen:true}],
  moreless:['moreless-v1:@:moreless',{round:10,answers:Array(10).fill({correct:true})},{round:2,answers:[{correct:true},{correct:true}]}],chain:['v2:@:$:chain',pts(5,{points:1000}),{round:2,results:[{points:1000},{points:0}]}]
};
run('switch',async({ok,open})=>{
  for(const lang of ['tr','en'])for(const kind of [1,2]){
    const saves={};for(const [id,x] of Object.entries(OLD))saves['collon-daily-'+x[0].replace('@',D).replace('$',lang)]=JSON.stringify(x[kind]);
    const {page,errors,ctx}=await open({id:'five',lang,date:D,ready:'#daily-guess'}),base=page.url().replace(/#.*/,''),name=lang+(kind===1?' bitmiş':' yarım');
    await page.evaluate(s=>{for(const k in s)localStorage.setItem(k,s[k])},saves);
    const hub=async()=>{await page.goto(base+'#/gunluk');await page.reload();await page.locator('.daily-tile[data-state]').first().waitFor();return page.evaluate(()=>({done:document.querySelectorAll('[data-state=done]').length,resume:document.querySelectorAll('[data-state=resume]').length,text:document.querySelector('.dj-line strong')?.textContent}))};
    const before=await hub();ok(name+' listede',kind===1?before.done>=14&&!before.resume:!before.done&&!before.resume,JSON.stringify(before));
    for(const id of Object.keys(OLD)){
      await page.goto(base+'#/gunluk/'+id);await page.reload();
      try{await page.locator('.intro-play').click({timeout:9000});await page.locator('.daily-game-host [data-daily-status], .daily-game-host[data-daily-status]').first().waitFor({timeout:9000});await page.waitForTimeout(250);
        const s=await page.evaluate(()=>({status:(document.querySelector('[data-daily-status]')).dataset.dailyStatus,alert:!!document.querySelector('.daily-stage[role=alert]'),panel:document.querySelector('.dj')?.hidden}));
        ok(`${name} ${id} temiz başlar`,s.status==='playing'&&!s.alert&&s.panel!==false,JSON.stringify(s));
        await page.locator('[data-daily-retry]').click();await page.waitForTimeout(150)}catch(e){ok(`${name} ${id} açılır`,false,e.message.split('\n')[0])}
    }
    const kept=await page.evaluate(s=>Object.keys(s).filter(k=>localStorage.getItem(k)!==s[k]),saves);ok(name+' eski kayıtlar durur',!kept.length,kept.join());
    const after=await hub();ok(name+' tamamlananlar durur',after.done===before.done,JSON.stringify(after));ok(name+' console temiz',!errors.length,errors.slice(0,3).join(' | '));await ctx.close();
  }
});
