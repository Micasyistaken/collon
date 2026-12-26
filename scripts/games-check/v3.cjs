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
    'mini-sudoku':{ready:'.sudoku9',go:async p=>{await act(p,'grade-hard');await p.locator('.sudoku9 button:not(.is-given)').nth(3).click();await act(p,'pencil');await act(p,'n-2');await act(p,'n-5');await act(p,'pencil');await p.locator('.sudoku9 button:not(.is-given)').nth(8).click();await act(p,'n-4')}},
    patches:{ready:'.patch3',go:async p=>{await act(p,'p-0');await p.locator('.patch3-grid button').nth(14).click({force:true});await act(p,'p-1')}},
    history:{ready:'.time3',go:async p=>{await act(p,'row-0');for(let i=0;i<3;i++)await act(p,'check')}},
    captures:{ready:'.last3',go:async p=>{const c=p.locator('.last3-board button:has(svg)');for(let i=0;i<await c.count();i++){await c.nth(i).click();if(await p.locator('.is-target').count())break}}},
    mix:{ready:'.pulse-mix',go:async p=>{await act(p,'start');await p.clock.runFor(5100);for(const slider of await p.locator('.pulse-slider').all())await slider.press('ArrowRight');await act(p,'confirm');await act(p,'next')}},
    time:{ready:'.pulse-time',go:async p=>{await act(p,'start');await p.clock.runFor(5000);await p.locator('.pulse-pad').focus();await p.keyboard.down('Space');await p.clock.runFor(1500);await p.keyboard.up('Space');await act(p,'next')}},
    tempo:{ready:'.pulse-tempo',go:async p=>{await act(p,'start');await p.clock.runFor(1250);await p.locator('.pulse-pad').press('Space');await p.clock.runFor(9000);await act(p,'next')}},
    tango:{ready:'.sky3',go:async p=>{await act(p,'grade-hard');const c=p.locator('.sky3 button:not(.is-given)');for(let i=0;i<9;i++)await c.nth(i).click();await c.nth(4).click()}},
    weave:{ready:'.weave3',go:async p=>{await act(p,'grade-hard');const c=p.locator('.weave3 button:not(.is-ok)');await c.nth(0).click();await c.nth(5).click();await c.nth(2).click()}},
    'trivia-walk':{ready:'.walk3-path',go:async p=>{for(let i=0;i<2;i++){await act(p,'next');await act(p,'a-1')}}},
    magnitude:{ready:'.size3-stage',go:async p=>{for(let i=0;i<9;i++)await act(p,'plus');await act(p,'lock')}},
    flag:{ready:'.daily-flag',go:async p=>{for(const c of ['TR','FR','BR']){await p.fill('#daily-guess',c);await p.keyboard.press('Enter')}}},
    animals:{ready:'.safari-options',go:async p=>{await act(p,'pick-0')}},
    perception:{ready:'.see5-stage',go:async p=>{await act(p,'start');await p.waitForTimeout(80);await p.clock.runFor(2300);await act(p,process.env.SHOW==='count'?'more':'lock');if(process.env.SHOW==='count')return;await act(p,'next');await act(p,'start');await p.waitForTimeout(80);await p.clock.runFor(2300);await act(p,'more');if(process.env.SHOW==='track')return;await act(p,'lock');if(process.env.SHOW==='told')return;await act(p,'next');await act(p,'more');if(process.env.SHOW==='angle')return;await act(p,'lock');await act(p,'next');if(process.env.SHOW==='tempo')return;await act(p,'start');await p.waitForTimeout(60);await p.clock.runFor(2500);for(let i=0;i<8;i++)await p.locator('.see5-pad').click();await act(p,'next');if(process.env.SHOW==='split')return;await act(p,'lock');await act(p,'next')}},
    moreless:{ready:'.pop3',go:async p=>{await act(p,'more');await act(p,'next');await act(p,'less');await p.clock.runFor(900)}},
    population:{ready:'.pop3',go:async p=>{for(let i=0;i<10;i++){await act(p,'more');await act(p,'next')}}},
    border:{ready:'.trace3',go:async p=>{const b=await p.locator('.daily-c-border-map').boundingBox();await p.mouse.move(b.x+b.width*.3,b.y+b.height*.4);await p.mouse.down();await p.mouse.move(b.x+b.width*.6,b.y+b.height*.6,{steps:12});await p.mouse.up();for(let i=0;i<3;i++)await p.locator('[data-action=border-submit]').click()}},
    map:{ready:'.atlas canvas',go:async p=>{await p.locator('.daily-world').click({position:{x:200,y:120}});await p.locator('.daily-map-place').click();await p.clock.runFor(900)}},
    globe:{ready:'.atlas canvas',go:async p=>{for(const c of ['TR','BR','LU','CN']){await p.fill('#daily-guess',c);await p.keyboard.press('Enter');await p.clock.runFor(900)}}},
    'food-atlas':{ready:'[data-food-choice]',go:async p=>{}},
  };
  for(const id of (process.env.ONLY||Object.keys(games).join()).split(','))await matrix({id,ready:games[id].ready},async({page,tag,shot})=>{
    page.setDefaultTimeout(8000);await layout(page,tag);await shot('a');await games[id].go(page);await page.waitForTimeout(700);await layout(page,tag+' oyunda');await shot('b');ok(tag+' çizildi',true);
  });
});
