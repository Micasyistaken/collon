require('./lib.cjs').run('sudoku-notes',async({matrix,layout,ok})=>{
  await matrix({id:'mini-sudoku',ready:'.sudoku9'},async({page,tag},{width})=>{
    page.setDefaultTimeout(2200);
    const press=selector=>page.locator(selector).first()[width<500?'tap':'click']();
    const act=name=>press('[data-act="'+name+'"]');
    const input=n=>act(n?'n-'+n:'erase');
    const i=await page.locator('.sudoku9 button:not(.is-given)').first().getAttribute('data-act');
    const sel='.sudoku9 [data-act="'+i+'"]',value=()=>page.locator(sel).textContent();
    await press(sel);await act('pencil');await input(1);await input(5);
    ok(tag+' candidates',await value()==='15');
    await input(1);ok(tag+' toggle',await value()==='5');
    await page.keyboard.press('3');ok(tag+' keyboard',await value()==='35');
    await layout(page,tag);
    await page.reload();await page.waitForSelector('.sudoku9');
    ok(tag+' persisted',await value()==='35');
    await act('grade-hard');ok(tag+' isolated',!await page.locator('.sudoku9 small').count());
    await act('grade-easy');await press(sel);await act('ink');await input(4);
    ok(tag+' answer',await value()==='4'&&!await page.locator('.sudoku9 small').count());
    await act('pencil');await page.keyboard.press('2');ok(tag+' protected',await value()==='4');
    await input(0);ok(tag+' cleared',await value()==='');
  });
});
