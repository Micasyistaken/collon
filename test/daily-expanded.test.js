import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {walk,arrange,withRetired} from '../dist/assets/daily-trivia.js';
import {planFoodRounds} from '../dist/assets/daily-extra-c.js';
import {longLadders} from '../dist/assets/daily-extra-d.js';
import {oneLetterApart} from '../dist/assets/daily-extra-d-engine.js';
import {gradientPuzzle} from '../dist/assets/daily-extra-a.js';
globalThis.window??={};await import('../dist/assets/i18n-en.js');
const read=p=>JSON.parse(readFileSync('dist/'+p+'.json','utf8'));
test('365 days of expanded games',()=>{
 const old=read('assets/daily-retired-v1'),gone=new Set(old.questions.map(q=>q.id));
 const pool=withRetired(read('question-pool').questions,old,read('assets/daily-ids-v1'),window.COLLON_TRANSLATIONS);
 assert.equal(pool.length,read('assets/daily-ids-v1').length);
 const foods=read('assets/daily-extra-c-food');
 for(let n=0;n<365;n++){
  const day=new Date(Date.UTC(2026,11,15+n)).toISOString().slice(0,10);
  const run=walk(pool,day,4);
  assert.equal(new Set(run.map(q=>q.id)).size,12);
  if(n)assert(![...run,arrange(pool,day)].some(q=>gone.has(q.id)),day+' retired question');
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
