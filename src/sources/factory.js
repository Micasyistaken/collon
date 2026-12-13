import assert from 'node:assert/strict';
import {SourceAdapter} from './base.js';
import {iso,animals,photos} from '../factory/catalog.js';
import {createHash} from 'node:crypto';

export const registry={
 wdi:{host:'api.worldbank.org',license:'CC BY 4.0',credit:'World Bank, World Development Indicators',scope:'2022 country observations, indicator-specific license, annual snapshot'},
 fauna:{host:'api.gbif.org',license:'CC BY 4.0',credit:'GBIF Secretariat, Backbone Taxonomy doi:10.15468/39omei',scope:'exact accepted animal species, frozen taxonomy'},
 photos:{host:'commons.wikimedia.org',license:'CC0 1.0',credit:'per-file creator and link',scope:'reviewed food photographs only'},
 sport:{host:'www.wikidata.org',license:'CC0 1.0',credit:'Wikidata',scope:'local verified P569 historical birth years'}
};
export const metrics={'SP.POP.TOTL':'people','AG.LND.TOTL.K2':'km²','EN.POP.DNST':'people/km²'};
export const hash=x=>createHash('sha256').update(Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex');
export function safeURL(url){
 const u=new URL(url);
 assert.ok(['query.wikidata.org','api.worldbank.org','api.gbif.org','commons.wikimedia.org','upload.wikimedia.org','thumb.wikimedia.org'].includes(u.hostname)&&u.protocol==='https:'&&!u.port&&!u.username&&!u.password,'unsafe origin');
 return u;
}
export async function download(url,max,job){
 const u=safeURL(url);
 job.check();
 assert.ok(job.requests<job.limits.requests,'request budget');
 if(job.requests++)await new Promise(resolve=>setTimeout(resolve,1050));
 const res=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'CollonData/1.1 (https://collon.vercel.app)'}});
 if(res.status===429)job.requests=job.limits.requests;
 assert.ok(res.ok,'HTTP '+res.status);
 assert.ok(Number(res.headers.get('content-length'))<=max,'download too large');
 const image=['upload.wikimedia.org','thumb.wikimedia.org'].includes(u.hostname);
 assert.ok(res.headers.get('content-type')?.startsWith(image?'image/jpeg':u.hostname==='query.wikidata.org'?'application/sparql-results+json':'application/json'),'unexpected MIME');
 let bytes=0;const chunks=[];
 for await(const chunk of res.body){bytes+=chunk.length;assert.ok(bytes<=max,'size limit');chunks.push(chunk)}
 const b=Buffer.concat(chunks);return image?b:JSON.parse(b);
}
export function observation(r,metric,year){
 const code=r.country.id;
 assert.ok(iso.has(code)&&iso.get(code)===r.countryiso3code,'ISO mismatch');
 assert.ok(Object.hasOwn(metrics,metric)&&r.indicator.id===metric&&year==='2022'&&r.date===year&&r.unit===''&&!r.obs_status,'indicator mismatch');
 assert.ok(Number.isFinite(r.value)&&r.value>0&&r.value<({'SP.POP.TOTL':2e9,'AG.LND.TOTL.K2':18e6,'EN.POP.DNST':50000})[metric]&&(metric!=='SP.POP.TOTL'||Number.isSafeInteger(r.value)),'missing or implausible observation');
 return {id:[metric,year,code].join(':'),code,metric,year,unit:metrics[metric],value:r.value};
}
export function species(r,[species,en,tr]){
 assert.ok(r.canonicalName===species&&r.species===species&&r.kingdom==='Animalia'&&r.status==='ACCEPTED'&&r.rank==='SPECIES'&&r.matchType==='EXACT'&&r.confidence>=95&&Number.isSafeInteger(r.usageKey)&&r.usageKey>0,'unresolved taxonomy');
 const row={species,en,tr,key:r.usageKey};
 for(const p of ['class','order','family','genus']){assert.ok(typeof r[p]==='string'&&/^[A-Z][a-z]+$/.test(r[p]),'missing or invalid GBIF '+p);row[p]=r[p]}
 assert.equal(row.genus,species.split(' ')[0]);return row;
}
export function license(m){
 assert.equal(m.License?.value,'cc0');assert.equal(m.LicenseShortName?.value,'CC0');
 assert.match(m.LicenseUrl.value,/^https?:\/\/creativecommons\.org\/publicdomain\/zero\/1\.0\/(?:deed\.en)?$/);
 const creator=m.Artist.value.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim();
 assert.ok(creator.length>0&&creator.length<=120&&!/[<>\x00-\x1f]/.test(creator));return creator;
}
export class ApprovedSource extends SourceAdapter{
 async searchKnowledge(){
  return [...Object.keys(metrics),...photos.map(d=>d[0]),...animals.map(a=>a[0])];
 }
 url(key){
  if(Object.hasOwn(metrics,key))return 'https://api.worldbank.org/v2/country/all/indicator/'+key+'?date=2022&format=json&per_page=400';
  if(animals.some(a=>a[0]===key))return 'https://api.gbif.org/v1/species/match?name='+encodeURIComponent(key)+'&strict=true';
  const dish=photos.find(d=>d[0]===key);assert.ok(dish);
  return 'https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',prop:'imageinfo',iiprop:'url|extmetadata|sha1|size|mime',iiurlwidth:'960',titles:'File:'+dish[5]});
 }
 async fetchEntity(key,job){
  const url=this.url(key),data=await download(url,800000,job);
  return {key,url,at:new Date().toISOString(),data,digest:hash(data)};
 }
 async extractFacts(r){
  const geo=r.metric,animal=r.species;
  return [{subject:geo?r.code:animal||r.name.en,predicate:geo?geo+' '+r.year:animal?'gbifTaxonomy':'cuisine association',
   object:geo?r.value+' '+r.unit:animal?[r.class,r.order,r.family,r.genus].join(' / '):r.country.en,
   source_name:geo?registry.wdi.credit:animal?registry.fauna.credit:new URL(r.factSource).host,
   source_url:geo?'https://data.worldbank.org/indicator/'+geo:animal?'https://www.gbif.org/species/'+r.key:r.factSource,
   external_id:animal?String(r.key):r.id}];
 }
}
