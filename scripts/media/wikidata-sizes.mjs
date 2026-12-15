// Wikidata boyut adayları: node scripts/media/wikidata-sizes.mjs "enwiki başlığı" ...
const UA={'User-Agent':'static-image-prep/1.0'},wait=ms=>new Promise(r=>setTimeout(r,ms));
const get=async q=>{for(let n=0;n<6;n++){const r=await fetch('https://www.wikidata.org/w/api.php?format=json&formatversion=2&'+new URLSearchParams(q),{headers:UA});if(r.status===429){await wait((Number(r.headers.get('retry-after'))||20)*1000);continue}return r.json()}throw Error('429')};
const P={P2048:'height',P2043:'length',P2386:'diameter',P2050:'wingspan',P2049:'width'},U={Q11573:1,Q174728:.01,Q3710:.3048,Q828224:1000,Q174789:.001,Q218593:.0254};
const titles=process.argv.slice(2);
for(let i=0;i<titles.length;i+=40){
  const d=await get({action:'wbgetentities',sites:'enwiki',titles:titles.slice(i,i+40).join('|'),props:'claims|labels',languages:'en|tr'});
  for(const e of Object.values(d.entities)){
    if(e.missing!==undefined){console.log('YOK',e.title);continue}
    const out=[];for(const [p,n] of Object.entries(P))for(const c of e.claims?.[p]||[]){const v=c.mainsnak.datavalue?.value;if(!v)continue;const u=U[v.unit.split('/').pop()],q=Object.keys(c.qualifiers||{}).length;out.push(`${n}=${u?+(v.amount*u).toFixed(3):v.amount+'?'}${c.rank==='preferred'?'*':''}${q?'q':''}${c.references?.length?'r':''}`)}
    console.log(e.id,e.labels.en?.value,'|',e.labels.tr?.value||'-','|',out.join(' '));
  }
}
