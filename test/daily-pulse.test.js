import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {challenge,score,restore,play} from '../dist/assets/daily-pulse.js';
import {makePopulation} from '../dist/assets/daily-popular-v3.js';
import {makeScale3} from '../dist/assets/daily-scale-v3.js';
import {illustration} from '../dist/assets/daily-illustration.js';
import {outcome} from '../dist/assets/daily-records.js';
import {makePieces3,playPieces,piecesInitial,boardAfter} from '../dist/assets/daily-pieces-v3.js';
const days=Array.from({length:365},(_,i)=>new Date(Date.UTC(2027,11,1+i)).toISOString().slice(0,10));
for(const id of ['mix','time','tempo'])test(id+' · UTC season, interrupted round, perfect and invalid answers',()=>{
 const seen=new Set();
 for(const day of days){
  const p=challenge(day,id);assert.deepEqual(p,challenge(day,id));seen.add(JSON.stringify(p.rounds));
  let s=restore(p,null);
  for(const r of p.rounds){
   assert.equal(play(p,s,'next'),false);assert.ok(play(p,s,'start'));
   if(id!=='tempo')assert.ok(play(p,s,'hide'));
   if(id==='mix')s.pick=r;
   else assert.equal(play(p,s,'confirm',NaN),false);
   assert.ok(play(p,s,'confirm',r.beats??r));
   assert.equal(play(p,s,'confirm',r),false);
   s=restore(p,structuredClone(s));assert.ok(play(p,s,'next'));
  }
  assert.equal(outcome(id,s).display,'500/500');assert.equal(restore(p,s).status,'completed');
  assert.equal(play(p,s,'start'),false);
  assert.equal(restore(p,{...s,log:[null]}).log.length,0);
 }
 assert.equal(seen.size,365);
});
test('Tempo does not reward button mashing, time is relative',()=>{
 const r=challenge(days[0],'tempo').rounds[0];
 assert.equal(score('tempo',r,[]),0);assert.ok(score('tempo',r,r.beats.flatMap(x=>[x,x]))<100);
 assert.equal(score('time',2400,0),0);
});
test('365 days of flags, unique object artwork and playable chess hints',()=>{
 const drawings=new Map(),flags=new Set();
 for(const day of days){
  for(const x of makePopulation(day).chain)flags.add(x.kind);
  for(const {reference,target} of makeScale3(day).rounds)for(const item of [reference,target]){
   if(!drawings.has(item.id))drawings.set(item.id,illustration(item,'stage').replaceAll('size-'+item.id,'art'));
  }
  const p=makePieces3(day),s=piecesInitial();
  assert.equal(playPieces(p,s,'q-1.1'),false);
  while(s.status==='playing'){
   assert.ok(playPieces(p,s,'hint'));const [from,to]=s.tip;
   assert.ok(playPieces(p,s,'q-'+from));assert.ok(playPieces(p,s,'q-'+to));
   assert.ok(s.log.length<9);
  }
  assert.deepEqual(boardAfter(p,s.log).filter(Boolean),['K']);
 }
 for(const code of flags)assert.ok(existsSync('dist/assets/daily-flags/'+code.toLowerCase()+'.svg'),code);
 assert.equal(drawings.size,new Set(drawings.values()).size);
});
