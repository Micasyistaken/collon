// node sheet.cjs out.png yukseklik a.png b.png … : ekran görüntülerini tek karede yan yana koyar
const path=require('path'),fs=require('fs');const {chromium}=require(process.env.PW_CORE||path.join(process.env.APPDATA||'','npm/node_modules/@playwright/cli/node_modules/playwright-core'));
(async()=>{const [out,h,...files]=process.argv.slice(2);let b;for(const o of [{},{channel:'chrome'},{channel:'msedge'}]){try{b=await chromium.launch(o);break}catch{}}
const p=await b.newPage({viewport:{width:100,height:+h}});await p.setContent('<body style="margin:0;display:inline-flex;gap:8px;background:#888;align-items:start">'+files.map(f=>`<img style="max-height:${h}px" src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}">`).join(''));await p.waitForTimeout(300);
const w=await p.evaluate(()=>document.body.scrollWidth);await p.setViewportSize({width:w,height:+h});await p.screenshot({path:out});await b.close()})();
