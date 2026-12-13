// Offline verification by default. Explicit --fetch prepares a new snapshot for review.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {KnowledgeService} from '../src/core/knowledge.js';
import {SourceAdapter} from '../src/sources/base.js';

const selections=[
 ['poutine','Poutine','Poutine','Canada','Kanada','Poutine from Windsor, ON.jpg','https://www.quebec-cite.com/en/restaurants-quebec-city/best-poutines'],
 ['moussaka','Greek moussaka','Yunan musakkası','Greece','Yunanistan','Meat Moussaka - Kouzina, Brighton 2023-11-24.jpg','https://www.visitgreece.gr/en/experiences/gastronomy/traditional-products/mousaka'],
 ['pastel','Pastel de nata','Pastel de nata','Portugal','Portekiz','Pastel de Nata - Cornish Bakery, Lewes 2026-07-03.jpg','https://www.visitportugal.com/en/content/traditional-portuguese-recipes-past%C3%A9is-de-nata-custard-tarts'],
 ['pierogi','Pierogi','Pierogi','Poland','Polonya','20250426 Pierogi.jpg','https://www.poland.travel/en/wp-content/uploads/sites/17/2025/12/Kulinaria_EN.pdf#page=4'],
 ['fondue','Cheese fondue','Peynir fondüsü','Switzerland','İsviçre','Swiss cheese fondue.JPG','https://www.myswitzerland.com/en-ch/experiences/events/fondue-a-kaeserberg/'],
 ['fish-chips','Fish and chips','Balık ve patates kızartması','United Kingdom','Birleşik Krallık','Fish and Chips Bath, UK.jpg','https://www.visitbritain.com/en/things-to-do/britains-best-eats'],
 ['goulash','Goulash','Gulaş','Hungary','Macaristan','Goulash hungarian.jpg','https://visithungary.com/documents/8/8b/8b8/8b8fc3136daf47bbe036a83fa3ffe62327b1358.pdf#page=35']
];
const category=JSON.parse(readFileSync(process.env.QUIZLORA_DATA_FILE||'data/quizlora-bot.json')).categories.find(c=>c.slug==='gastronomi');
assert.ok(category);
const db={knowledge_items:[]};
const service=new KnowledgeService({transaction:f=>f(db)},{});
const sha=b=>createHash('sha256').update(b).digest('hex');
const tag='CollonData/1.0 (https://collon.vercel.app)';
async function request(url){
 const parsed=new URL(url);
 assert.ok(['commons.wikimedia.org','thumb.wikimedia.org','upload.wikimedia.org'].includes(parsed.hostname)&&parsed.protocol==='https:');
 const res=await fetch(url,{headers:{'user-agent':tag},signal:AbortSignal.timeout(18000)});
 if(!res.ok)throw Error(String(res.status));
 return res;
}
class Cuisine extends SourceAdapter{
 async extractFacts([id,en,tr,country,,title,url]){
  return [{subject:en,predicate:'cuisine association',object:country,source_name:new URL(url).hostname,source_url:url,external_id:id,language:'en'}];
 }
 async fetchEntity([id,en,tr,country,local,title,url]){
  const query=new URLSearchParams({action:'query',format:'json',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'960',titles:'File:'+title});
  const response=await (await request('https://commons.wikimedia.org/w/api.php?'+query)).json();
  const page=Object.values(response.query.pages)[0];
  assert.equal(page.title,'File:'+title);
  const info=page.imageinfo[0],meta=info.extmetadata;
  assert.equal(meta.LicenseShortName.value,'CC0');
  assert.equal(meta.License.value,'cc0');
  assert.match(meta.LicenseUrl.value,/^https?:\/\/creativecommons\.org\/publicdomain\/zero\/1\.0\/(?:deed\.en)?$/);
  const creator=meta.Artist.value.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim();
  assert.ok(creator&&creator.length<160);
  const b=Buffer.from(await (await request(info.thumburl)).arrayBuffer());
  assert.ok(b.length>5000&&b.length<500000&&b.readUInt16BE(0)===0xffd8);
  const photo={file:id+'.jpg',source:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(title.replaceAll(' ','_')),creator,license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',originalTitle:page.title,sha256:sha(b)};
  return [{id,name:{en,tr},country:{en:country,tr:local},factSource:url,creator,photo,checked:new Date().toISOString().slice(0,10)},b];
 }
}
const source=new Cuisine('Cuisine');
const staging='artifacts/food-review/',dir='dist/assets/daily-extra-c-food/';
const rows=JSON.parse(readFileSync('dist/assets/daily-extra-c-food.json'));
const candidates=[];
if(process.argv.includes('--fetch'))mkdirSync(staging,{recursive:true});
for(const selection of selections){
 const {accepted}=await service.addCandidates(category,await source.extractFacts(selection));
 assert.equal(accepted[0]?.verification_status,'verified');
 const id=selection[0];
 if(process.argv.includes('--fetch')){
  try{
   const [record,b]=await source.fetchEntity(selection);
   writeFileSync(staging+record.photo.file,b);
   candidates.push(record);console.log(id,b.length);
  }catch(e){console.error(id,e.message.slice(0,100))}
 }else{
  const row=rows.find(v=>v.id===id);
  if(!row)continue;
  assert.equal(row.factSource,selection[6]);
  assert.deepEqual([row.name.en,row.name.tr,row.country.en,row.country.tr],selection.slice(1,5));
  assert.equal(row.photo.originalTitle,'File:'+selection[5]);
  assert.equal(row.photo.sha256,sha(readFileSync(dir+row.photo.file)));
 }
}
if(process.argv.includes('--fetch'))writeFileSync(staging+'candidates.json',JSON.stringify(candidates,null,2));
else{
 for(const f of [r=>r.id,r=>r.country.en,r=>r.country.tr,r=>r.name.en,r=>r.name.tr,r=>r.photo.source])assert.equal(new Set(rows.map(f)).size,rows.length);
 assert.ok(rows.length>8);
 console.log(rows.length,'unique dishes');
}
