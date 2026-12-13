import fs from 'node:fs';
import assert from 'node:assert/strict';
import {root,read,write} from './io.js';
import {normalize} from '../core/utils.js';
import {download,hash} from '../sources/factory.js';

function query(ids){
 assert.ok(ids.length>0&&ids.length<=40&&ids.every(id=>/^Q[1-9]\d*$/.test(id)));
 return 'https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(
  'SELECT ?p ?birth ?name WHERE { VALUES ?p { '+ids.map(id=>'wd:'+id).join(' ')+' } ?p wdt:P31 wd:Q5; wdt:P569 ?birth; rdfs:label ?name. FILTER(LANG(?name)="en") }');
}
export async function sportEvidence(output,job,fetchMissing,errors){
 const ids=output.map(x=>x[0]),verified=new Map(),sources=[];
 for(let i=0;i<ids.length;i+=40){
  const url=query(ids.slice(i,i+40)),key=hash(url),file=root+'raw/sport-'+key+'.json';
  if(!fs.existsSync(file)&&fetchMissing&&job.requests<job.limits.requests){
   try{
    const data=await download(url,160000,job);
    write(file,{url,data,digest:hash(data),at:new Date().toISOString()});
   }catch(e){errors.push({key,reason:e.message.slice(0,120)})}
  }
  if(!fs.existsSync(file))continue;
  const r=read(file);
  assert.ok(r.digest===hash(r.data)&&r.url===url);
  sources.push({url,digest:r.digest,at:r.at});
  for(const row of r.data.results.bindings){
   const id=row.p.value.match(/^https?:\/\/www\.wikidata\.org\/entity\/(Q\d+)$/)?.[1];
   if(!ids.slice(i,i+40).includes(id))continue;
   if(!verified.has(id))verified.set(id,new Set());
   verified.get(id).add(normalize(row.name.value)+'|'+row.birth.value.slice(0,4));
  }
 }
 return {sources,rows:output.filter(([id,name,options,index])=>{
  const match=verified.get(id);
  if(match?.size===1&&match.has(normalize(name)+'|'+options[index]))return true;
  errors.push({key:id,reason:match?'athlete label or year conflict':'no Wikidata confirmation'});
  return false;
 })};
}
