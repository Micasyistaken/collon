import test from 'node:test';
import assert from 'node:assert/strict';
import {words as tr} from '../dist/assets/alphabet-tr.js';
import {words as en} from '../dist/assets/alphabet-en.js';
import {dailyRun,freeRun,lettersOf,fresh,load,start,answer,pass,tick,score,bare,clock,SECONDS,RUN_START} from '../dist/assets/alphabet-run.js';
const banks={tr,en},days=Array.from({length:365},(_,n)=>new Date(Date.parse(RUN_START)+n*864e5).toISOString().slice(0,10));
test('alphabet run: every word fits its letter and its clue does not say it',()=>{
  for(const l of ['tr','en']){assert.deepEqual(Object.keys(banks[l]).sort(),[...lettersOf(l)].sort());const seen=new Set();
    for(const [k,list] of Object.entries(banks[l])){assert.ok(list.length>=9,l+k);for(const [word,clue,rev] of list){
      assert.equal(word[0].toLocaleUpperCase(l),k,word);assert.ok(!seen.has(word),word);seen.add(word);assert.ok(Number.isInteger(rev));
      assert.ok(clue.length>=12&&clue.length<=135&&/\.$/.test(clue)&&!/[{}[\]|<>]|''|\s{2}/.test(clue),word+': '+clue);
      assert.ok(!clue.toLocaleLowerCase(l).split(/[^\p{L}]+/u).includes(word),word+': '+clue)}}}
});
test('alphabet run: a year of runs, each with every letter, words rest before they return',()=>{
  for(const l of ['tr','en']){const last=new Map(),size=k=>banks[l][k].length;
    for(const [d,day] of days.entries()){const run=dailyRun(banks[l],l,day);assert.deepEqual(run,dailyRun(banks[l],l,day));assert.deepEqual(run.map(q=>q.letter),lettersOf(l));
      for(const q of run){if(last.has(q.word))assert.ok(d-last.get(q.word)>=Math.floor(size(q.letter)/2),q.word+' '+(d-last.get(q.word)));last.set(q.word,d)}}}
  assert.equal(freeRun(tr,'tr',()=>.999).length,28);assert.equal(freeRun(en,'en',()=>0).length,25);
});
test('alphabet run: answers, passes, the clock and the end',()=>{
  const run=dailyRun(tr,'tr',days[0]),s=fresh();assert.equal(answer(run,s,run[0].word,'tr'),null);assert.equal(pass(run,s),false);assert.ok(start(s));assert.equal(start(s),false);
  assert.equal(answer(run,s,'  ','tr'),null);pass(run,s);assert.equal(s.at,1);assert.equal(answer(run,s,'yanlış','tr'),false);assert.deepEqual(s.said,{[run[1].letter]:'yanlış'});
  for(let i=2;i<28;i++)assert.equal(answer(run,s,run[i].word.toLocaleUpperCase('tr'),'tr'),true);
  assert.equal(s.at,0);assert.equal(s.status,'playing');pass(run,s);assert.equal(s.at,0);assert.equal(answer(run,s,run[0].word,'tr'),true);assert.equal(s.status,'done');assert.equal(score(s),27);assert.equal(pass(run,s),false);
  const t=fresh();start(t);assert.equal(tick(t,10),false);assert.equal(t.left,SECONDS-10);assert.equal(tick(t,9999),true);assert.equal(t.left,0);assert.equal(t.status,'done');assert.equal(clock(299.2),'5:00');assert.equal(clock(61),'1:01');
});
test('alphabet run: typing without Turkish letters counts, other words do not',()=>{
  assert.equal(bare('Çığ','tr'),bare('cig','tr'));assert.equal(bare('IŞIK','tr'),'isik');assert.equal(bare('İĞNE','tr'),'igne');assert.notEqual(bare('kar','tr'),bare('kart','tr'));
});
test('alphabet run: saves come back, broken ones start over',()=>{
  const run=dailyRun(en,'en',days[3]),s=fresh();start(s);answer(run,s,run[0].word,'en');answer(run,s,'zzz','en');tick(s,42);
  assert.deepEqual(load(run,JSON.parse(JSON.stringify(s))),s);
  for(const bad of [null,{},{...s,version:2},{...s,left:-1},{...s,left:301},{...s,at:99},{...s,status:'won'}])assert.deepEqual(load(run,bad),fresh());
  const all={...s,marks:Object.fromEntries(run.map(q=>[q.letter,'ok']))};assert.equal(load(run,all).status,'done');
});

test('passed letters survive reload and clear when answered',()=>{
  const run=dailyRun(tr,'tr',days[0]),s=fresh();start(s);pass(run,s);
  const resumed=load(run,JSON.parse(JSON.stringify(s)));
  assert.equal(resumed.passed.A,true);
  for(let i=1;i<run.length;i++)pass(run,resumed);
  assert.equal(resumed.at,0);
  answer(run,resumed,run[0].word,'tr');
  assert.equal(resumed.marks.A,'ok');assert.equal(resumed.passed.A,undefined);
});
