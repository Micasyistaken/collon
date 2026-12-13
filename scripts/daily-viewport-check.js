// Playwright CLI, fresh profile. Desktop keyboard and mobile node targets.
async page=>{
 const base='http://localhost:3000/#/gunluk/';
 const issues=[],measurements=[];
 await page.goto(base);
 for(const lang of ['en','tr']){
 await page.evaluate(locale=>window.collonI18n.setLocale(locale),lang);
 for(const [width,height] of [[1440,900],[1366,768],[1280,800],[1280,720],[1024,768],[390,844],[320,700],[375,812]]){
  await page.setViewportSize({width,height});
  const mobile=width<=390;
  await page.goto(base+(mobile?'nodes':'five'));
  const el=page.locator(mobile?'[data-node]':'.daily-five-keyboard').first();
  await el.waitFor();
  await page.evaluate(()=>scrollTo(0,0));
  const box=await el.boundingBox();
  const value=Math.round(mobile?box.width:box.y+box.height);
  measurements.push([lang,width,height,value]);
  if(mobile?value<44:value>height)issues.push([lang,width,height]);
 }
 }
 if(issues.length)throw Error(JSON.stringify({issues,measurements}));
 return measurements
}
