async page=>{
  await page.goto('http://localhost:3000/#/gunluk/lawn');
  page.setDefaultTimeout(3500);
  const undo=page.locator('[data-act=undo]');
  await undo.waitFor();
  const key=await page.evaluate(async()=>{
    const day=new Date().toISOString().slice(0,10);
    const p=(await import('./assets/daily-extra-d-engine.js')).makeLawn(day);
    const next=[1,4].find(x=>!p.pond.includes(x));
    if(!next)throw Error('isolated start');
    const key='collon-daily-d-v1:'+day+':shared:lawn';
    localStorage.setItem(key,JSON.stringify({status:'playing',path:[0,next,0],history:[[0],[0,next]]}));
    return key;
  });
  const read=()=>page.evaluate(k=>JSON.parse(localStorage[k]),key);
  await page.reload();await undo.click();
  const legacy=await read();
  if(legacy.path.length!==2||legacy.history[0]!==1)throw Error('legacy undo');
  await page.evaluate(k=>{
    const s=JSON.parse(localStorage[k]);
    s.path=Array.from({length:505},(_,i)=>s.path[i%2]);
    s.history=s.path.slice(1).map((_,i)=>i+1);
    localStorage.setItem(k,JSON.stringify(s));
  },key);
  await page.reload();await undo.click();
  const long=await read();
  if(long.path.length!==504||long.history.at(-1)!==503)throw Error('long undo');
  return 'legacy and 505-cell path ok';
}
