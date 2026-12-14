import {parse,report,tune,dictionary,releaseWords,verifyWords} from '../src/factory/manual.js';
import fs from 'node:fs';
import os from 'node:os';
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {root,read,write,budget} from '../src/factory/io.js';
import {config,latest,stage,verify,counts,promote,publish,rollback,schedule,inHours,volume} from '../src/factory/jobs.js';
import {releases} from '../dist/assets/daily-editions.js';
import {benchmark} from '../src/factory/benchmark.js';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
fs.mkdirSync(root,{recursive:true});
const [action='status',ver,date]=process.argv.slice(2);
const lock=root+'worker.lock',pause=root+'paused',cfg=root+'settings.json';
const saved=root+'manual.json';
const current=()=>fs.existsSync(saved)?read(saved):{};
let limits=config(fs.existsSync(cfg)?read(cfg):{});
const print=v=>console.log(JSON.stringify(v));
function busy(){
 if(!fs.existsSync(lock))return false;
 const {pid}=read(lock);
 assert.ok(Number.isInteger(pid)&&pid>0);
 try{process.kill(pid,0);return true}catch(e){if(e.code!=='ESRCH')throw e;return false}
}
async function supervise(plan){
 if(busy())throw Error('active worker');
 if(fs.existsSync(lock))fs.unlinkSync(lock);
 fs.writeFileSync(lock,JSON.stringify({pid:process.pid,started:new Date().toISOString()}),{flag:'wx'});
 try{
  if(plan){
   limits=tune(limits,plan);
   write(saved,{plan,state:'running',started:Date.now(),limits});
  }
  const env=Object.fromEntries(['SystemRoot','TEMP','TMP','USERPROFILE','LOCALAPPDATA','APPDATA','QUIZLORA_DATA_FILE'].filter(k=>process.env[k]).map(k=>[k,process.env[k]]));
  const child=spawn(process.execPath,['--max-old-space-size=384',process.argv[1],'worker',plan?'start':action],{stdio:'inherit',windowsHide:true,env});
  const start=Date.now();
  const watcher=setInterval(()=>{
   if(fs.existsSync(pause)||Date.now()-start>limits.seconds*1000||os.freemem()<limits.freeMB*1048576)child.kill();
  },500);
  const stop=()=>child.kill();
  process.once('SIGINT',stop);process.once('SIGTERM',stop);
  try{
   const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve)});
   if(code!==0)throw Error('worker stopped, cached batches retained');
  }finally{clearInterval(watcher);process.off('SIGTERM',stop);process.off('SIGINT',stop)}
 }finally{
  if(plan&&current().state==='running')write(saved,{...current(),state:fs.existsSync(pause)?fs.readFileSync(pause,'utf8'):'interrupted'});
  fs.unlinkSync(lock)
 }
}
async function run(){
 if(action==='help')return console.log('start [--all | --game NAME | --category NAME | --weakest] [--profile quick|balanced|deep] [--limit 1..1000] [--duration 1..120 minutes] | games | report | status | pause | resume | stop | verify | verify-words | quarantine | simulate | publish HASH YYYY-MM-DD | publish-words HASH YYYY-MM-DD | rollback HASH [YYYY-MM-DD] (local only)');
 if(['games','report'].includes(action))return console.table(report());
 if(action==='verify-words')return print(verifyWords().version);
 if(action==='publish-words'){assert.ok(!busy());releaseWords(ver,date);return print({local:true,ver,date})}
 if(action==='status')return print({manual:current(),paused:fs.existsSync(pause),busy:busy(),limits,usageBytes:volume(),latest:latest(),local:releases.map(r=>[r.from,r.version])});
 if(action==='quarantine')return print(read(root+'quarantine.json'));
 if(['pause','stop'].includes(action)){write(pause,action);return print({state:action})}
 if(action==='resume'){assert.ok(!busy(),'worker still closing');if(fs.existsSync(pause))fs.unlinkSync(pause);if(['pause','interrupted','running'].includes(current().state))return supervise(current().plan);return print({state:'enabled'})}
 if(action==='worker'){
  const supervisor=process.ppid;
  assert.equal(read(lock).pid,supervisor);
  setInterval(()=>{
   try{
    process.kill(supervisor,0);
    if(read(lock).pid!==supervisor||fs.existsSync(pause))process.exit(1);
   }catch{process.exit(1)}
  },500).unref();
  const state=current();if(ver==='start')limits=tune(limits,state.plan);
  const job=budget(limits);job.check();
  job.recheck=ver==='recheck';
  if(ver==='benchmark')return print(await benchmark(limits));
  if(ver!=='start')return print(await stage(job));
  const {ids}=state.plan;
  const result={};
  if(ids.some(id=>['wend','morse'].includes(id))){
   const p=dictionary(ids,limits.records);
   if(p.added)write(root+'words.json',p);
   result.words={added:p.added,version:p.version};
   limits.records-=p.added;
  }
  if(ids.some(id=>['trivia-walk','revealed','animals','food-atlas','moreless'].includes(id))){
   job.recheck=!ids.some(id=>['trivia-walk','revealed'].includes(id))||!limits.records;
   if(job.recheck){limits.invocations=0;limits.requests=0}
   write(saved,{...state,phase:'registry',result});
   result.registry=await stage(job);
  }
  const cycles=Math.min(state.plan.limit||365,{quick:7,balanced:60,deep:365}[state.plan.profile]);
  write(saved,{...state,phase:'checking published game engines',cycles,result});
  const {simulate}=await import('./daily-capacity.mjs');
  const today=Math.max(Date.UTC(2026,11,18),Date.parse(new Date().toISOString().slice(0,10)));
  const batch=simulate(cycles,today,job.check);
  result.window={first:new Date(today).toISOString().slice(0,10),cycles,
   distinct:Object.fromEntries(Object.entries(batch.unique).filter(([key])=>ids.includes(key.replace(/-(en|tr)$/,''))))};
  for(const id of ids)assert.ok(result.window.distinct[id]||result.window.distinct[id+'-en']&&result.window.distinct[id+'-tr'],'missing game '+id);
  write(root+'last-window.json',result.window);
  write(saved,{...state,result,state:'finished',elapsed:Date.now()-state.started});
  return print(result);
 }
 if(['start','benchmark','recheck'].includes(action)){
  if(fs.existsSync(pause))return print({skipped:'paused'});
  return supervise(action==='start'?parse(process.argv.slice(3)):null);
 }
 if(action==='simulate'){
  const res=spawnSync(process.execPath,['scripts/daily-capacity.mjs','1825'],{encoding:'utf8',timeout:100000});
  if(res.status!==0)throw Error(res.stderr||'simulation interrupted');
  const report=JSON.parse(res.stdout);assert.equal(report.cycles,1825);
  assert.deepEqual(report.consecutiveRepeats,{});
  write(root+'simulation.json',report);return print(report);
 }
 if(busy())throw Error('active worker');
 if(action==='verify'){
  const result=await verify(ver||latest().version,limits);
  return print({verified:result.manifest.version,counts:counts(result.content)});
 }
 if(action==='publish')return print(await promote(ver,date,limits));
 if(action==='rollback'){
  assert.ok(releases.length&&releases.at(-1).version===ver,'expected current hash');
  const list=date?schedule(releases,{from:date,content:releases.at(-2)?.content??null,version:releases.at(-2)?.version??'legacy'}):rollback(releases);
  publish(list,limits);return print({local:true,from:list.at(-1)?.from??'legacy'});
 }
 throw Error('status | start | pause | stop | resume | quarantine | benchmark | verify | simulate | publish HASH YYYY-MM-DD | rollback HASH [YYYY-MM-DD]');
}
run().catch(e=>{console.error(e.message.slice(0,350));process.exitCode=1});
