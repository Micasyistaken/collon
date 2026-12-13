import { mkdir, writeFile } from 'node:fs/promises';

// One-time editorial data refresh. This is never called by the site or build.
// Natural Earth vectors are public domain: https://www.naturalearthdata.com/about/terms-of-use/
const revision='ca96624a56bd078437bca8184e78163e5039ad19';
const source=`https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${revision}/geojson/ne_110m_admin_0_countries.geojson`;
const response=await fetch(source);
if(!response.ok)throw new Error(`Natural Earth download failed: ${response.status}`);
const input=await response.json();
const countries=input.features.flatMap(feature=>{
  const p=feature.properties;
  const code=[p.ISO_A2,p.ISO_A2_EH,p.WB_A2].find(value=>/^[A-Z]{2}$/.test(value));
  if(!/^[A-Z]{2}$/.test(code))return [];
  if(!Number.isFinite(Number(p.LABEL_X))||!Number.isFinite(Number(p.LABEL_Y)))return [];
  return [{code,name:p.NAME,lon:Number(p.LABEL_X),lat:Number(p.LABEL_Y),geometry:feature.geometry}];
}).sort((a,b)=>a.code.localeCompare(b.code));
if(countries.length<150)throw new Error(`Only ${countries.length} countries remained`);
await mkdir('dist/assets',{recursive:true});
await writeFile('dist/assets/daily-world.json',JSON.stringify({source,revision,license:'Public domain, Natural Earth 1:110m admin-0 countries',countries}));
console.log(`Prepared ${countries.length} countries`);
