// Commons fotoğraflarını lisans denetimiyle indirir, küçültür ve provenance kaydı yazar.
// Kullanım: node scripts/media/fetch-commons.cjs <spec.json> <dist/assets/klasör> <kayıt.json>
// spec: [{key, page?:"enwiki başlığı", file?:"File:...jpg"}]. Mevcut kayıtlar yeniden indirilmez.
const fs=require('fs'),path=require('path');
const {chromium}=require(process.env.PW_CORE||path.join(process.env.APPDATA||'','npm/node_modules/@playwright/cli/node_modules/playwright-core'));
const [specFile,outDir,recordFile]=process.argv.slice(2);
const UA={'User-Agent':'static-image-prep/1.0'},sleep=ms=>new Promise(r=>setTimeout(r,ms));
const get=async(url,n=0)=>{const r=await fetch(url,{headers:UA});if((r.status===429||r.status>=500)&&n<6){await sleep(Math.min(90,Number(r.headers.get('retry-after'))||5*(n+1))*1000);return get(url,n+1)}if(!r.ok)throw Error(r.status+' '+url.slice(0,120));return r};
const api=(host,q)=>get(`https://${host}/w/api.php?format=json&formatversion=2&`+new URLSearchParams(q)).then(r=>r.json());
const strip=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
const FREE=/^(cc0|public domain|pd\b|cc by(-sa)? \d|no restrictions)/i;
const chunks=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n));
// İstekler toplu yapılır: hız sınırına takılmamak için 50 başlık tek çağrı.
async function infos(files){
  const out={};
  for(const part of chunks([...new Set(files)],50)){
    const d=await api('commons.wikimedia.org',{action:'query',titles:part.join('|'),prop:'imageinfo',iiprop:'url|extmetadata|mime|size',iiurlwidth:'500'});
    const back=Object.fromEntries((d.query.normalized||[]).map(n=>[n.to,n.from]));
    for(const p of d.query.pages){
      const i=p.imageinfo?.[0];if(!i)continue;const m=i.extmetadata||{},license=strip(m.LicenseShortName?.value);
      if(!/^image\/(jpeg|png|webp|tiff)$/.test(i.mime)||!FREE.test(license)||i.width<480){console.log('UYGUN DEĞİL',p.title,license,i.mime,i.width);continue}
      const r={title:p.title,thumb:i.thumburl||i.url,source:i.descriptionurl,creator:strip(m.Artist?.value).slice(0,90)||'Wikimedia Commons',license,licenseUrl:m.LicenseUrl?.value||i.descriptionurl};
      out[p.title]=r;if(back[p.title])out[back[p.title]]=r;
    }
  }
  return out;
}
async function resolve(specs){
  const byPage={};
  for(const part of chunks(specs.filter(s=>!s.file).map(s=>s.page),50)){
    const d=await api('en.wikipedia.org',{action:'query',titles:part.join('|'),redirects:'1',prop:'pageimages',piprop:'name',pilicense:'free',pilimit:'50'}),to={};
    for(const x of [...(d.query.normalized||[]),...(d.query.redirects||[])])to[x.from]=x.to;
    for(const t of part){let n=t;while(to[n])n=to[n];const p=d.query.pages.find(p=>p.title===n);if(p?.pageimage)byPage[t]='File:'+p.pageimage.replaceAll('_',' ')}
  }
  const want=specs.map(s=>s.file||byPage[s.page]),found=await infos(want.filter(Boolean));
  return specs.map((s,i)=>found[want[i]]);
}
(async()=>{
  fs.mkdirSync(outDir,{recursive:true});const records=fs.existsSync(recordFile)?JSON.parse(fs.readFileSync(recordFile,'utf8')):{};
  let browser;for(const o of [{},{channel:'chrome'},{channel:'msedge'}]){try{browser=await chromium.launch(o);break}catch{}}
  const page=await browser.newPage();
  const todo=JSON.parse(fs.readFileSync(specFile,'utf8')).filter(s=>!records[s.key]||s.file&&records[s.key].title!==s.file),found=todo.length?await resolve(todo):[];
  for(const [n,s] of todo.entries()){
    const c=found[n];if(!c){console.log('YOK',s.key);continue}
    try{
      const b=Buffer.from(await (await get(c.thumb)).arrayBuffer());
      const r=await page.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();const k=Math.min(1,480/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);return {w:c.width,h:c.height,d:c.toDataURL('image/webp',.78).split(',')[1]}},`data:image/jpeg;base64,${b.toString('base64')}`);
      const file=s.key.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.webp';fs.writeFileSync(path.join(outDir,file),Buffer.from(r.d,'base64'));
      const {thumb,...meta}=c;records[s.key]={file,width:r.w,height:r.h,...meta};await sleep(1500);
    }catch(e){console.log('HATA',s.key,e.message)}
  }
  fs.writeFileSync(recordFile,JSON.stringify(records,null,1));
  // Gözle inceleme için kontak sayfası
  const all=Object.entries(records),html='<body style="margin:0;display:grid;grid-template-columns:repeat(10,150px);gap:4px;font:11px sans-serif">'+all.map(([k,r])=>`<div><img style="width:150px;height:112px;object-fit:cover" src="data:image/webp;base64,${fs.readFileSync(path.join(outDir,r.file)).toString('base64')}"><br>${k}<br>${r.license}</div>`).join('');
  await page.setViewportSize({width:1540,height:800});await page.setContent(html);fs.mkdirSync('artifacts/media',{recursive:true});await page.screenshot({path:'artifacts/media/'+path.basename(recordFile,'.json')+'.png',fullPage:true});
  await browser.close();const kb=all.reduce((n,[,r])=>n+fs.statSync(path.join(outDir,r.file)).size,0)/1024;console.log(all.length+' görsel, '+kb.toFixed(0)+' KB',JSON.stringify(all.reduce((a,[,r])=>(a[r.license]=(a[r.license]||0)+1,a),{})));
})();
