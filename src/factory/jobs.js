import fs from 'node:fs';
import os from 'node:os';
import assert from 'node:assert/strict';
import {root,write,read,budget,rawPath,source,acquire} from './io.js';
import {hash,metrics} from '../sources/factory.js';
import {compile} from './compile.js';
import {edit} from './editor.js';
import {prompts,samples} from './benchmark.js';
import {extras,observations,comparable,comparisons} from '../../dist/assets/daily-factory.js';
import {releases} from '../../dist/assets/daily-editions.js';
const defaults=read('src/factory/defaults.json');
export function config(changes={}){
 const cfg={...defaults,...changes};
 for(const [k,max] of Object.entries({seconds:900,requests:100,records:1000,candidates:5000,athletes:2000,invocations:12,threads:4,freeMB:32000,rssMB:4096,diskMB:2048,publicKB:1024,retries:2})){
  assert.ok(Number.isInteger(cfg[k])&&cfg[k]>=(['requests','retries','invocations','athletes'].includes(k)?0:1)&&cfg[k]<=max,'invalid '+k);
 }
 assert.ok(cfg.freeMB>=1800&&Array.isArray(cfg.hours)&&cfg.hours.length===2&&cfg.hours.every(h=>Number.isInteger(h)&&h>=0&&h<=23)&&cfg.hours[0]!==cfg.hours[1]);
 return cfg;
}
export const inHours=([a,b],hour)=>a<b?hour>=a&&hour<b:hour>=a||hour<b;
export const today=()=>new Date().toISOString().slice(0,10);
export const latest=()=>fs.existsSync(root+'status.json')?read(root+'status.json'):{};
export function volume(){
 return fs.readdirSync(root,{withFileTypes:true}).filter(r=>!['runtime','models'].includes(r.name)).reduce((total,r)=>{
  if(r.isSymbolicLink())throw Error('linked directory');
  const path=root+r.name;
  if(r.isFile())return total+fs.statSync(path).size;
  return total+fs.readdirSync(path,{recursive:true,withFileTypes:true}).reduce((sum,x)=>sum+(x.isFile()?fs.statSync(x.parentPath+'/'+x.name).size:0),0);
 },0);
}
export function counts(content){
 return {observations:observations(content).flat().length,geography:content.quiz.length,sports:content.sports.length,
  species:content.animals.length,dishes:content.food.length,photos:content.food.length+(content.gallery?.length||0)};
}
export function screen(content){
 const valid=observations(content);
 assert.ok(valid.length===3&&valid.every(group=>group.length>=100));
 const items=new Map(extras(content).map(q=>[q.id,q]));
 for(const [metric,index,codes,answer] of content.quiz){
  assert.equal(codes[answer],content.series[metric][index][0]);
  const group=valid.find(g=>g[0].metric===metric);
  assert.ok(codes.every(c=>c===codes[answer]||comparable(group[index],group.find(r=>r.code===c))));
  const item=items.get('wdi-'+metric+'-'+codes[answer]+'-'+content.year);
  assert.ok(item.answer_index===answer&&item.options[answer]===content.names[codes[answer]].tr);
 }
 for(let n=0;n<365;n++){
  const day=new Date(Date.UTC(2027,0,n+1)).toISOString().slice(0,10);
  assert.equal(comparisons(day,content).length,10);
 }
}
// Only closed, evidence-backed fields can be published. Free-form drafts stay on disk.
export async function stage(job){
 const start=Date.now(),before=volume(),prev=latest(),limit=job.limits;
 assert.ok(before+Math.min(60,limit.requests*2+6)*1048576<limit.diskMB*1048576,'disk budget');
 const keys=await source.searchKnowledge();
 let errors=[];
 for(let retry=0;retry<=limit.retries;retry++){
  errors=await acquire(job);
  if(!errors.length||job.requests>=limit.requests)break;
 }
 const cached=keys.filter(k=>fs.existsSync(rawPath(k)));
 const cap=Math.min((prev.limit||0)+(job.recheck?0:limit.records),limit.athletes);
 assert.ok(Number.isInteger(cap)&&cap>=0);
 const versionInputs=hash([cached.map(k=>read(rawPath(k)).digest),cap]);
 if(cached.length<3||!Object.keys(metrics).every(k=>cached.includes(k))){
  write(root+'pending.json',{cached,errors});throw Error('missing required source, kept previous publication');
 }
 const result=await compile(job,cached,cap,true);
 const {manifest,content,quarantine,images,knowledge_items}=result;
 screen(content);
 const version=manifest.version;
 const path=root+'validated/'+version+'/';
 const bytes=Buffer.byteLength(JSON.stringify(content))+Object.values(images).reduce((n,b)=>n+b.length,0);
 assert.ok(bytes<=limit.publicKB*1024,'publication size');
 job.check();
 if(fs.existsSync(path+'manifest.json')){
  const previous=read(path+'manifest.json');
  assert.equal(hash(previous),hash({...manifest,limit:previous.limit}),'same content with different provenance, review required');
  manifest.limit=previous.limit;
 }
 for(const [name,b] of Object.entries(images))write(path+name,b);
 write(path+'content.json',content);
 write(path+'manifest.json',manifest);
 if(!fs.existsSync(path+'knowledge.json'))write(path+'knowledge.json',knowledge_items);
 write(root+'quarantine.json',[...errors,...quarantine]);
 const report={at:new Date().toISOString(),version,versionInputs,limit:cap,cached:cached.length,planned:keys.length,
  pendingSportBatches:Math.ceil(Object.keys(manifest.sportLinks).length/40)-manifest.evidence.sport.length,
  requests:job.requests,counts:counts(content),quarantined:quarantine.length,sourceErrors:errors.length+quarantine.filter(x=>/^HTTP|timeout|fetch failed/i.test(x.reason)).length,
  bytes,ms:Date.now()-start};
 write(root+'status.json',report);
 if(limit.invocations&&os.freemem()>limit.freeMB*1048576+2200*1048576){
  try{report.editor=await edit([...prompts(),...samples(content)],job)}
  catch(e){report.editor={deferred:e.message.slice(0,120)}}
 }
 report.diskDelta=volume()-before;
 write(root+'status.json',report);
 return report;
}
export async function verify(version,limits){
 assert.match(version,/^[a-f0-9]{64}$/);
 const path=root+'validated/'+version+'/',manifest=read(path+'manifest.json');
 const keys=await source.searchKnowledge();
 assert.ok(Array.isArray(manifest.keys)&&manifest.keys.length<=keys.length&&manifest.keys.every(k=>keys.includes(k))&&new Set(manifest.keys).size===manifest.keys.length);
 assert.ok(Number.isInteger(manifest.limit)&&manifest.limit>=0&&manifest.limit<=limits.athletes);
 const result=await compile(budget(limits),manifest.keys,manifest.limit);
 assert.equal(result.manifest.version,version,'snapshot drift, restage');
 assert.equal(hash(read(path+'content.json')),version,'tampered content');
 assert.equal(hash(manifest),hash(result.manifest),'tampered provenance');
 const stable=rows=>rows.map(({created_at,updated_at,retrieved_at,verified_at,...fields})=>hash(fields)).sort();
 assert.deepEqual(stable(read(path+'knowledge.json')),stable(result.knowledge_items),'changed knowledge ledger');
 for(const [name,b] of Object.entries(result.images))assert.ok(b.equals(fs.readFileSync(path+name)),'changed image');
 screen(result.content);
 return result;
}
export function schedule(list,entry,now=today()){
 assert.match(entry.from,/^\d{4}-\d{2}-\d{2}$/);
 assert.ok(new Date(entry.from).toISOString().slice(0,10)===entry.from&&entry.from>now,'future UTC dates only');
 assert.ok(!list.length||entry.from>list.at(-1).from,'immutable release');
 assert.ok(list.at(-1)?.version!==entry.version,'duplicate release');
 return [...list,entry];
}
export function rollback(list,now=today()){
 assert.ok(list.length&&list.at(-1).from>now,'cannot remove a published day');
 return list.slice(0,-1);
}
export function publish(list,limits,images={}){
 const file='dist/assets/daily-editions.js';
 const output='export const releases='+JSON.stringify(list)+';\n';
 assert.ok(Buffer.byteLength(output)<limits.publicKB*1024,'manifest limit');
 for(const [name,b] of Object.entries(images)){
  assert.equal(name,hash(b).slice(0,32)+'.jpg');
  write('dist/assets/daily-extra-c-food/'+name,b);
 }
 for(const e of list){
  if(!e.content)continue;
  assert.equal(e.version,hash(e.content));
  for(const r of [...e.content.food,...(e.content.gallery||[])])
   assert.equal(hash(fs.readFileSync('dist/assets/daily-extra-c-food/'+r.photo.file)),r.photo.sha256);
 }
 write(root+'last-good.js',fs.readFileSync(file));
 write(file,output);
}
export function assertCoverage(previous,next){
 if(!previous)return;
 const before=counts(previous),after=counts(next);
 for(const k of Object.keys(before))assert.ok(after[k]>=before[k],'coverage decreased: '+k);
}
export async function promote(version,from,limits){
 const result=await verify(version,limits);
 assert.equal(result.manifest.keys.length,(await source.searchKnowledge()).length,'pending registry');
 assert.equal(result.manifest.evidence.sport.length,Math.ceil(Object.keys(result.manifest.sportLinks).length/40),'pending sports evidence');
 assertCoverage(releases.at(-1)?.content,result.content);
 const list=schedule(releases,{from,version,content:result.content});
 publish(list,limits,result.images);
 return {version,from,local:true};
}
