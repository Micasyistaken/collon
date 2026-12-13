import fs from 'node:fs';
import assert from 'node:assert/strict';
import {KnowledgeService} from '../core/knowledge.js';
import {hash as factHash,normalize} from '../core/utils.js';
import {hash,metrics,observation,species,registry} from '../sources/factory.js';
import {root,read,rawPath,source} from './io.js';
import {animals,photos,iso,gallery} from './catalog.js';
import {approvedPhotos} from './review.js';
import {preparePhoto,similar} from './photos.js';
import {comparable,extras,observations} from '../../dist/assets/daily-factory.js';
import {dailySample} from '../../dist/assets/daily-core.js';
import {makeAnimals} from '../../dist/assets/daily-extra-e-engine.js';
import {sportEvidence} from './sport.js';

export function validateEvidence(rec,key){
 assert.equal(rec.url,source.url(key));
 assert.equal(rec.key,key);assert.equal(rec.digest,hash(rec.data));
 assert.ok(Number.isFinite(Date.parse(rec.at)));
 if(Object.hasOwn(metrics,key)){
  const [meta,rows]=rec.data;
  assert.ok(meta.pages===1&&meta.sourceid==='2'&&rows.length===meta.total&&/^\d{4}-\d\d-\d\d$/.test(meta.lastupdated),'incomplete snapshot');
  assert.equal(rows.length,new Set(rows.map(x=>x.country.id)).size,'conflicting ISO observations');
 }
}
export function sportRows(db,known,limit,reject){
 const categories=new Set(db.categories.filter(c=>c.is_active&&c.description?.startsWith('Spor /')).map(c=>c.id));
 const birth=db.knowledge_items.filter(r=>r.predicate==='doğum yılı'&&r.is_active&&r.verification_status==='verified'&&r.tags?.includes('P569')&&categories.has(r.category_id));
 const clean=x=>x.replace(/^.+? forması giymiş /u,'');
 const names=new Map(),years=new Map();
 for(const item of birth){
  const id=item.external_id,name=normalize(clean(item.subject));
  if(!names.has(name))names.set(name,new Set());
  if(!years.has(id))years.set(id,new Set());
  names.get(name).add(id);years.get(id).add(item.object);
 }
 const prior=new Set(known.map(q=>q.source_knowledge_item_id));
 const used=new Set(db.knowledge_items.filter(r=>r.predicate==='doğum yılı'&&prior.has(r.id)).map(r=>r.external_id));
 const eligible=[];
 for(const r of birth){
  if(used.has(r.external_id))continue;
  const {external_id:id,subject:name,object:y}=r;
  const key=normalize(name)+'|'+normalize(r.predicate)+'|'+y;
  if(!/^Q[1-9]\d*$/.test(id)||r.source_url!=='https://www.wikidata.org/wiki/'+id||r.source_name!=='Wikidata'||
    !/^[\p{L}\p{M} .’'-]{4,55}$/u.test(name)||!clean(name).includes(' ')||!/^\d{4}$/.test(y)||+y<1800||+y>2005||
    names.get(normalize(clean(name))).size!==1||years.get(id).size!==1||r.fact_type!=='static'||r.content_hash!==factHash(key)||r.fact_key!==key){
    reject(id,'ambiguous or unverified athlete');continue;
  }
  eligible.push(r);used.add(id);
 }
 const output=[],links={};
 for(const r of dailySample(eligible,'sports-v1','sample',eligible.length).slice(0,limit)){
  const offsets=new Map();
  for(const other of eligible)if(other.category_id===r.category_id&&other.object!==r.object&&Math.abs(other.object-r.object)<=14)offsets.set(other.object,other);
  if(offsets.size<3){reject(r.external_id,'insufficient peer facts');continue}
  const options=dailySample([r,...dailySample([...offsets.values()],'years',r.external_id,3)],'answers',r.external_id,4);
  output.push([r.external_id,clean(r.subject),options.map(x=>x.object),options.indexOf(r)]);
  links[r.external_id]=options.map(x=>x.id);
 }
 return {output,links};
}
export function checkQuestion(q,facts){
 assert.ok(q.factory&&q.answer_index>=0&&q.answer_index<4&&Number.isInteger(q.answer_index));
 for(const values of [q.options,q.answers]){
  assert.ok(values.length===4&&new Set(values.map(normalize)).size===4&&values.every(x=>typeof x==='string'&&x.length>0&&!/[<>]/.test(x)),'bad distractors');
 }
 assert.ok(facts.has(q.source_url),'invented evidence');
}
export async function compile(job,keys,limit,fetchMissing=false){
 const db=read(process.env.QUIZLORA_DATA_FILE||'data/quizlora-bot.json');
 const candidates={knowledge_items:[]};
 const service=new KnowledgeService({transaction:fn=>fn(candidates)},{});
 const quarantine=[],evidence={},links={},images={},fingerprints=[];
 const reject=(key,reason)=>quarantine.push({key,reason:String(reason).slice(0,170)});
 const content={year:'2022',names:{},series:{},quiz:[],sports:[],animals:[],food:[],gallery:[]};
 const baseAnimals=makeAnimals('2026-12-10');
 const {fauna}=await import('../../dist/assets/daily-fauna-v1.js');
 const baseFood=read('dist/assets/daily-extra-c-food.json');
 const rows=new Map();
 const isImage=k=>photos.some(d=>d[0]===k);
 for(const key of keys.toSorted((a,b)=>Number(isImage(a))-Number(isImage(b)))){
  job.check();const file=rawPath(key);
  if(!fs.existsSync(file)){reject(key,'no snapshot');continue}
  try{
   const rec=read(file);
   validateEvidence(rec,key);
   evidence[key]={digest:rec.digest,url:rec.url,at:rec.at,version:rec.data[0]?.lastupdated||rec.data.usageKey||rec.photo};
   if(Object.hasOwn(metrics,key)){
    for(const raw of rec.data[1]){
     if(!iso.has(raw.country.id))continue;
     try{const r=observation(raw,key,content.year);rows.set(r.id,r)}
     catch(e){reject([key,raw.country.id].join(':'),e.message)}
    }
   }else if(animals.some(a=>a[0]===key)){
    const row=species(rec.data,animals.find(a=>a[0]===key));
    assert.ok(![...baseAnimals,...fauna,...content.animals].some(a=>['species','tr','en','key'].some(k=>row[k]===a[k])),'duplicate species');
    content.animals.push(row);
   }else{
    assert.ok(approvedPhotos[key]&&approvedPhotos[key]===rec.photo,'requires visual review');
    const {record,data}=await preparePhoto(rec,photos.find(d=>d[0]===key));
    const animal=gallery.find(d=>d[0]===key);
    if(animal){
     assert.ok([...baseAnimals,...fauna,...content.animals].some(a=>a.species===animal[1])&&animal[2].toLowerCase().includes(animal[1].toLowerCase()),'species mismatch');
    }else assert.ok(![...baseFood,...content.food].some(r=>r.country.en===record.country.en||r.id===key||r.photo.source===record.photo.source),'ambiguous cuisine');
    assert.ok(!fingerprints.some(f=>similar(f,record.photo.dhash)),'similar photo');
    fingerprints.push(record.photo.dhash);images[record.photo.file]=data;
    if(animal)content.gallery.push({species:animal[1],photo:record.photo});
    else content.food.push(record);
   }
  }catch(e){reject(key,e.message)}
 }
 const checked=[];
 for(const code of iso.keys()){
  const group=Object.keys(metrics).map(k=>rows.get(k+':2022:'+code));
  if(group.some(x=>!x)){reject(code,'incomplete indicator set');continue}
  const [pop,area,density]=group;
  if(Math.abs(pop.value/area.value/density.value-1)>.01){reject(code,'density conflict');continue}
  const names=Object.fromEntries(['en','tr'].map(lang=>[lang,new Intl.DisplayNames(lang,{type:'region'}).of(code)]));
  if(Object.values(names).some(n=>n===code||/[<>]/.test(n))){reject(code,'country label');continue}
  content.names[code]=names;checked.push(...group);
 }
 for(const [slug,list] of [['cografya',checked],['hayvanlar-alemi',content.animals],['gastronomi',content.food]]){
  const category=db.categories.find(c=>c.slug===slug&&c.is_active);
  assert.ok(category,'missing synced category '+slug);
  const facts=(await Promise.all(list.map(x=>source.extractFacts(x)))).flat();
  const {accepted}=await service.addCandidates(category,facts);
  assert.equal(accepted.length,list.length);
  for(const f of accepted){
   const id='ki_'+f.content_hash;links[f.external_id]=id;
   f.id=id;f.retrieved_at=evidence[list===checked?f.predicate.split(' ')[0]:list===content.animals?f.subject:f.external_id].at;
  }
 }
 for(const r of checked)(content.series[r.metric]??=[]).push([r.code,r.value]);
 for(const group of observations(content)){
  for(const [index,item] of group.entries()){
   if(group.some(b=>b!==item&&Math.round(b.value*10)===Math.round(item.value*10))){
    reject(item.metric+':'+item.code,'shared rounded value, no question');continue;
   }
   const alternatives=group.filter(b=>comparable(item,b)&&Math.max(item.value,b.value)/Math.min(item.value,b.value)<8);
   if(alternatives.length<3)continue;
   const key=item.metric+item.code,others=dailySample(alternatives,'choices',key,3);
   const options=dailySample([item,...others],'position',key,4);
   const ratio=Math.min(...others.map(x=>Math.max(item.value,x.value)/Math.min(item.value,x.value)));
   content.quiz.push([item.metric,index,options.map(o=>o.code),options.indexOf(item),ratio<1.4?'hard':ratio<2?'medium':'easy']);
  }
 }
 const {output,links:sportLinks}=sportRows(db,read('dist/question-pool.json').questions,limit,reject);
 const sports=await sportEvidence(output,job,fetchMissing,quarantine);
 evidence.sport=sports.sources;
 content.sports=sports.rows;
 const facts=new Set([...candidates.knowledge_items.map(r=>r.source_url),...output.map(r=>'https://www.wikidata.org/wiki/'+r[0])]);
 content.quiz=dailySample(content.quiz,'geo','spread',content.quiz.length);
 const q=extras(content);
 for(const item of q)checkQuestion(item,facts);
 for(const k of ['id','question','english'])assert.equal(new Set(q.map(x=>x[k])).size,q.length,'duplicate '+k);
 assert.ok(checked.length>=300,'incomplete numeric snapshot');
 assert.ok(q.length<=job.limits.candidates,'candidate ceiling');

 const version=hash(content);
 return {manifest:{version,keys,limit,registry,evidence,links,sportLinks},content,images,quarantine,knowledge_items:candidates.knowledge_items};
}
