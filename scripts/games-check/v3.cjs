// Üçüncü sürüm oyunlarının görünüm, taşma, dokunma ve kontrast kontrolü. ONLY="mines,jar" ile daraltılır.
const {run}=require('./lib.cjs');
run('v3',async({ok,matrix,layout})=>{
  const act=(p,a)=>p.locator(`[data-act="${a}"]`).first().click(),games={
    mines:{ready:'.mines3-board',go:async p=>{await act(p,'grade-hard');await act(p,'c-0');await act(p,'mode');await p.locator('.mines3-board button:not(.is-open)').first().click()}},
    jar:{ready:'.jar3-stage',go:async p=>{await act(p,'show');await p.waitForTimeout(80);await p.clock.runFor(2600);await act(p,'more')}},
    gradient:{ready:'.grad3',go:async p=>{await act(p,'bar-3');await act(p,'bar-7');await act(p,'check')}},
    morse:{ready:'.morse3',go:async p=>{await p.fill('.morse3-form input','zzz');await p.keyboard.press('Enter')}},
    putt:{ready:'.putt-green',go:async p=>{const b=await p.locator('.p-grab').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-30,y+70,{steps:4})}},
    ladder:{ready:'.ladder-target',go:async p=>{}},
    chain:{ready:'.daily-chain',go:async p=>{await p.fill('#daily-guess','x');await p.keyboard.press('Enter')}},
    border:{ready:'.trace3',go:async p=>{const b=await p.locator('.daily-c-border-map').boundingBox();await p.mouse.move(b.x+b.width*.3,b.y+b.height*.4);await p.mouse.down();await p.mouse.move(b.x+b.width*.6,b.y+b.height*.6,{steps:12});await p.mouse.up();for(let i=0;i<3;i++)await p.locator('[data-action=border-submit]').click()}},
    map:{ready:'.atlas canvas',go:async p=>{await p.locator('.daily-world').click({position:{x:200,y:120}});await p.locator('.daily-map-place').click();await p.clock.runFor(900)}},
    globe:{ready:'.atlas canvas',go:async p=>{for(const c of ['TR','BR','LU','CN']){await p.fill('#daily-guess',c);await p.keyboard.press('Enter');await p.clock.runFor(900)}}},
    'food-atlas':{ready:'[data-food-choice]',go:async p=>{}},
  };
  for(const id of (process.env.ONLY||Object.keys(games).join()).split(','))await matrix({id,ready:games[id].ready},async({page,tag,shot})=>{
    page.setDefaultTimeout(8000);await layout(page,tag);await shot('a');await games[id].go(page);await page.waitForTimeout(700);await layout(page,tag+' oyunda');await shot('b');ok(tag+' çizildi',true);
  });
});
