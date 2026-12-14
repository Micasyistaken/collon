import test from 'node:test';
import assert from 'node:assert/strict';
import {rollGuide,makeDailyRoll,planetDiameters,makeWend,trailMatch,makeNodes} from '../dist/assets/daily-extra-e-engine.js';

test('every roll can be found in 17 midpoint guesses and the range excludes misses',()=>{
 for(let target=1;target<=99999;target++){
  const moves=[];
  let r=rollGuide(target,moves);
  while(r.status==='playing'){
   const guess=Math.floor((r.lo+r.hi)/2);
   moves.push(String(guess));
   r=rollGuide(target,moves);
   if(guess!==target&&(guess>=r.lo&&guess<=r.hi))assert.fail('repeated candidate');
  }
  assert.equal(r.status,'won');
  assert.equal(r.score,18-moves.length);
 }
});
test('guess failures, repeats, bounds and loss',()=>{
 assert.equal(rollGuide(makeDailyRoll('2026-12-15'),[]).score,0);
 for(const bad of [['2','2'],['4','3'],['0'],['100000'],['1e2'],['NaN']])assert.equal(rollGuide(99999,bad),null);
 assert.equal(rollGuide(99999,Array.from({length:17},(_,i)=>String(i+1))).status,'lost');
});
test('planet previews represent diameter ratios, even beyond the old clipping range',()=>{
 for(const ratio of [.01,.05,.5,1,3,16,100]){
  const [a,b]=planetDiameters(ratio);
  assert.ok(Math.abs(b/a-ratio)<1e-8);
  assert.ok(a+b<=200);
 }
});
test('trails use row-specific words and nodes form eight distinct faces',()=>{
 for(let i=0;i<365;i++){
  const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
  for(const l of ['en','tr']){
   const p=makeWend(day,l);
   for(const r of p.routes){assert.ok(trailMatch(p,r,[]));assert.ok(!trailMatch(p,r,[r[0]]))}
   assert.ok(!trailMatch(p,[0,4,8,12],[]));
  }
  const n=makeNodes(day);
  assert.equal(new Set(n.faces.map(f=>f.join())).size,8);
 }
});
