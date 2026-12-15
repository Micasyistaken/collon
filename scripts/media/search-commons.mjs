// node scripts/media/search-commons.mjs "sorgu" ["sorgu" ...] → serbest lisanslı aday dosyalar
const wait=ms=>new Promise(r=>setTimeout(r,ms));
for(const q of process.argv.slice(2)){
  for(let n=0;n<5;n++){
    const r=await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({format:'json',formatversion:'2',action:'query',generator:'search',gsrnamespace:'6',gsrlimit:'10',prop:'imageinfo',iiprop:'extmetadata|size|mime',gsrsearch:q+''}),{headers:{'User-Agent':'static-image-prep/1.0'}});
    if(r.status===429){await wait((Number(r.headers.get('retry-after'))||20)*1000);continue}
    const d=await r.json();console.log('##',q,JSON.stringify(d.error||d.warnings||'').slice(0,200));for(const p of d.query?.pages||[]){const i=p.imageinfo[0],l=i.extmetadata.LicenseShortName?.value||'';if(/^(cc0|public|cc by)/i.test(l)&&i.width>=480)console.log(' ',p.title,'|',l,i.width+'x'+i.height)}
    break;
  }
  await wait(1500);
}
