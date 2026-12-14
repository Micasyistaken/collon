import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {walk} from '../dist/assets/daily-trivia.js';
import {planFoodRounds} from '../dist/assets/daily-extra-c.js';
import {longLadders} from '../dist/assets/daily-extra-d.js';
import {oneLetterApart} from '../dist/assets/daily-extra-d-engine.js';
import {gradientPuzzle} from '../dist/assets/daily-extra-a.js';
const read=p=>JSON.parse(readFileSync('dist/'+p+'.json','utf8'));
test('365 days of expanded games',()=>{
 const ids=new Set(read('assets/daily-ids-v1'));
 const pool=read('question-pool').questions.filter(q=>ids.has(q.id));
 const foods=read('assets/daily-extra-c-food');
 for(let n=0;n<365;n++){
  const day=new Date(Date.UTC(2026,11,15+n)).toISOString().slice(0,10);
  const run=walk(pool,day,4);
  assert.equal(new Set(run.map(q=>q.id)).size,12);
  assert.equal(new Set(gradientPuzzle(day,11)).size,11);
  const rounds=planFoodRounds(foods,day,5);
  assert.equal(new Set(rounds.map(q=>q.answer)).size,5);
  for(const q of rounds)assert(q.options.includes(q.answer));
 }
 for(const l of ['tr','en'])for(const path of longLadders(l)){
  assert.equal(path.length,4);
  assert(path.every((w,i)=>w.length===5&&(!i||oneLetterApart(w,path[i-1]))));
 }
});
