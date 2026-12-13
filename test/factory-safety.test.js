import test from 'node:test';
import assert from 'node:assert/strict';
import {config,inHours,rollback,schedule,verify} from '../src/factory/jobs.js';
import {checkDraft} from '../src/factory/editor.js';
import {source,budget} from '../src/factory/io.js';
import {hash,download} from '../src/sources/factory.js';
import {validateEvidence,checkQuestion} from '../src/factory/compile.js';
import {inspectImage,similar} from '../src/factory/photos.js';
import {active,extras,localText,comparisons} from '../dist/assets/daily-factory.js';

test('version boundaries and rollback never change a played day',()=>{
 const today='2030-02-28',next={from:'2030-03-01',version:'B',content:{year:'2022'}};
 const old=[{from:'2028-02-29',version:'A',content:{year:'2019'}}];
 const list=schedule(old,next,today);
 assert.equal(active(today,list),old[0].content);
 assert.equal(active(next.from,list),next.content);
 assert.deepEqual(rollback(list,today),old);
 assert.throws(()=>rollback(list,next.from));
 for(const from of [today,'2030-02-29','bad'])assert.throws(()=>schedule(old,{...next,from},today));
 assert.throws(()=>schedule(list,{...next,from:'2030-03-02'},today));
});
test('evidence snapshot verifies origin, digest, completeness and conflicts',()=>{
 const key='SP.POP.TOTL',data=[{pages:1,sourceid:'2',total:1,lastupdated:'2026-11-11'},[{country:{id:'DE'}}]];
 const r={url:source.url(key),key,at:new Date().toISOString(),data,digest:hash(data)};
 validateEvidence(r,key);
 for(const update of [{digest:'bad'},{url:'https://example.com'},{at:'?'}])assert.throws(()=>validateEvidence({...r,...update},key));
 data[1].push(data[1][0]);data[0].total=2;
 assert.throws(()=>validateEvidence({...r,digest:hash(data)},key));
});
test('a language model cannot self-approve or cite invented evidence',()=>{
 const task={id:'SP.POP.TOTL',language:'en',term:'population'};
 const draft={evidence:task.id,language:'en',question:'Which had the largest population in 2022?'};
 assert.equal(checkDraft(draft,task).status,'editorial-review');
 for(const changes of [{language:'tr'},{question:'<script>2022 population?'},{question:'What is the population?'},{evidence:'fake'}, {question:12}])assert.throws(()=>checkDraft({...draft,...changes},task));
});
test('distractors and evidence links cannot silently change',()=>{
 const q={factory:true,answer_index:1,answers:['A','B','C','D'],options:['A','B','C','D'],source_url:'approved'};
 const ids=new Set(['approved']);
 checkQuestion(q,ids);
 for(const override of [{source_url:'javascript:bad'},{answer_index:5},{answers:['a','A','c','d']},{options:['A','B','C','<b>']}])assert.throws(()=>checkQuestion({...q,...override},ids));
 assert.equal(localText(q,'C','en'),'C');
});
test('no downloads after exhaustion and no unbounded settings',async()=>{
 assert.ok(inHours([23,4],0)&&!inHours([23,4],4));
 assert.ok(inHours([2,6],2)&&!inHours([2,6],12));
 for(const x of [{seconds:0},{requests:500},{threads:9},{hours:[1,1]},{invocations:-1}])assert.throws(()=>config(x));
 await assert.rejects(download('https://api.worldbank.org/',30,budget(config({requests:0}))));
 await assert.rejects(verify('../',config()));
 await assert.rejects(inspectImage(Buffer.from('not a jpeg')));
 assert.ok(similar('00000000','00001000'));
 assert.ok(!similar('00000000','11111111'));
});
test('too little data cannot generate a playable set',()=>{
 assert.throws(()=>comparisons('2027-01-01',{series:{'SP.POP.TOTL':[['US',15]]},names:{US:{}}}));
 assert.deepEqual(extras(null),[]);
});

import {assertCoverage} from '../src/factory/jobs.js';
import {samples} from '../src/factory/benchmark.js';
import {releases} from '../dist/assets/daily-editions.js';
test('editions cannot silently drop coverage and prompts only reference published observations',()=>{
 const c=releases.find(e=>e.content)?.content;
 if(!c)return assert.deepEqual(releases,[]);
 assertCoverage(c,c);
 assert.throws(()=>assertCoverage(c,{...c,sports:[]}));
 const tasks=samples(c);
 assert.equal(tasks.length,6);
 for(const {support} of tasks){
  assert.equal(new Set(support.values.map(r=>r[1])).size,4);
  assert.equal(support.values.length,4);
 }
 assert.throws(()=>checkDraft({evidence:'x',language:'en',question:'Which population in 2022 was 123?'},{id:'x',language:'en',term:'population'}));
});
