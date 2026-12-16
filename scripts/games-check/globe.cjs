// Daily Globe derinliği: uzak, orta ve yakın görünümde gölge, sürükleme ve kare süresi. Görüntüler artifacts/globe-depth/.
const {run}=require('./lib.cjs'),LABEL=process.env.LABEL||'after';
run('globe-depth',async({ok,open})=>{
  for(const [width,theme] of [[1280,'light'],[1280,'dark'],[360,'light'],[360,'dark']]){
    const x=await open({id:'globe',lang:'tr',width,theme,ready:'.daily-world'}),{page,errors,tag}=x,canvas=page.locator('.daily-world');
    for(const c of ['Nijerya','Fransa','Hindistan']){await page.locator('#daily-guess').fill(c);await page.locator('#daily-guess').press('Enter');await page.waitForTimeout(1000)}
    await canvas.scrollIntoViewIfNeeded();
    // Orta ile kenar arasındaki ortalama parlaklık farkı; kenar her yakınlıkta belirgin koyu kalmalı.
    const light=()=>page.evaluate(()=>{const c=document.querySelector('.daily-world'),w=c.width,d=c.getContext('2d').getImageData(0,0,w,w).data,ring=(a,b)=>{let s=0,n=0;for(let y=0;y<w;y+=2)for(let x=0;x<w;x+=2){const r=Math.hypot(x-w/2,y-w/2)/(w/2),i=(y*w+x)*4;if(r<a||r>b||d[i+3]<250||d[i+2]<=d[i])continue;s+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];n++}return s/n};return {mid:ring(0,.6),edge:ring(.88,.94)}});
    const pixels=()=>canvas.evaluate(c=>c.toDataURL());
    for(const [name,clicks] of [['uzak',0],['orta',2],['yakin',2],['en-yakin',3]]){
      for(let i=0;i<clicks;i++){await page.locator('[data-zoom=in]').click();await page.waitForTimeout(1000)}
      await page.waitForTimeout(500);await page.locator('.globe-view').screenshot({path:`artifacts/globe-depth/${LABEL}-${width}-${theme}-${name}.png`});
      const b=await canvas.boundingBox(),before=await pixels();await page.mouse.move(b.x+b.width*.5,b.y+b.height*.5);await page.mouse.down();await page.mouse.move(b.x+b.width*.62,b.y+b.height*.56,{steps:5});await page.mouse.up();await page.waitForTimeout(200);ok(`${tag} ${name} sürükleme`,await pixels()!==before);
    }
    // Ölçüm açık denizde: her yakınlıkta orta ile kenar aynı renkten karşılaştırılır.
    await page.locator('[data-zoom=all]').click();await page.waitForTimeout(1000);await page.locator('#daily-guess').fill('Maldivler');await page.locator('#daily-guess').press('Enter');await page.waitForTimeout(1200);
    for(const [name,clicks] of [['uzak',0],['orta',2],['yakin',2],['en-yakin',3]]){
      for(let i=0;i<clicks;i++){await page.locator('[data-zoom=in]').click();await page.waitForTimeout(1000)}
      const v=await light();ok(`${tag} ${name} kenar koyu`,v.edge<v.mid*.85,`${v.mid.toFixed(0)} → ${v.edge.toFixed(0)}`);
    }
    await page.locator('[data-zoom=all]').click();await page.waitForTimeout(1000);ok(tag+' bütün dünya',await page.locator('[data-zoom=out]').isDisabled());
    const held=await pixels();await canvas.focus();await page.keyboard.press('ArrowLeft');await page.waitForTimeout(200);ok(tag+' klavye',await pixels()!==held);
    ok(tag+' console temiz',!errors.length,errors.slice(0,3).join(' | '));await x.ctx.close();
  }
});
