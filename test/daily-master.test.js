import test from 'node:test';
import assert from 'node:assert/strict';
import {summary,readLedger,outcome} from '../dist/assets/daily-records.js';
import {clearDailyProgress} from '../dist/assets/daily-retry.js';
import {countryFromInput} from '../dist/assets/daily-games.js';
import {eligible,edition} from '../dist/assets/daily-trivia.js';
test('published order survives new records and rejects missing data',()=>{
 const rows=[{id:'new'},{id:'b'},{id:'a'}];
 assert.deepEqual(edition(rows,['a','b']),[rows[2],rows[1]]);
 assert.throws(()=>edition(rows,['a','missing']));
 assert.throws(()=>edition(rows,['a','a']));
});
test('leap days, duplicate attempts, grace today and missed days',()=>{
const rows=['2028-02-28','2028-02-29','2028-03-01','2028-03-01','2028-02-30','2029-01-01'].map(day=>[day,'map']);
const s=summary(rows,'2028-03-02',41);
assert.equal(s.total,3);assert.equal(s.streak,3);assert.equal(summary(rows,'2028-03-03',41).streak,0);
});
test('retry retains alternate locale and first finish even with corrupt data',()=>{
const day='2026-12-14',key='collon-daily-v2:'+day+':',data=new Map([[key+'en:five','{'],[key+'tr:five',JSON.stringify({status:'playing',guesses:['KİTAP']})],['collon-finish-v1:'+day+':five',JSON.stringify({version:1,status:'won'})]]);
const store={get length(){return data.size},key:i=>[...data.keys()][i],getItem:k=>data.get(k),removeItem:k=>data.delete(k)};
clearDailyProgress(store,day,'five','en');
const stats=readLedger(store,[{id:'five'}],day,'tr');assert.equal(stats.total,1);assert.ok(stats.active.has('five'));assert.ok(stats.full);
assert.equal(outcome('five',{status:'won',guesses:[]}),null);
assert.equal(outcome('moreless',{round:10,answers:[]}),null);
});
test('country aliases handle punctuation and Turkish without partial matching',()=>{
const countries=[{name:'United States',code:'US'},{name:'Turkey',code:'TR'},{name:'United Kingdom',code:'GB'}];
for(const label of ['US','A.B.D.', ' USA '])assert.equal(countryFromInput(label,countries).code,'US');
assert.equal(countryFromInput('TÜRKİYE',countries).code,'TR');
for(const label of ['U','States','Turkey4','UK!'])assert.equal(countryFromInput(label,countries),undefined);
});
test('trivia rejects unsafe URLs and ambiguous options',()=>{
const q={question:'A',source_url:'https://www.wikidata.org/wiki/Q123',source_knowledge_item_id:'k',answer_index:0,options:['a','b','c','d']};
assert.deepEqual(eligible([q,{...q,source_url:'javascript:bad'},{...q,options:['a','a','c','d']}],{questionText:{A:'a'},options:{a:'A',b:'B',c:'C',d:'D'}}),[q]);
});
import {priorBest} from '../dist/assets/daily-records.js';
import {makeAnimals} from '../dist/assets/daily-extra-e-engine.js';
test('species cycle preserves twelve distinct choices and every target for 67 days',()=>{
 const seen=new Set();
 for(let i=0;i<67;i++){
   const pool=makeAnimals(new Date(Date.UTC(2026,11,14+i)).toISOString().slice(0,10));
   assert.equal(pool.length,12);
   for(const k of ['key','species','en','tr'])assert.equal(new Set(pool.map(a=>a[k])).size,12);
   seen.add(pool[0].key);
 }
 assert.equal(seen.size,67);
});
test('personal comparison excludes failed guesses, corrupt records and non-score games',()=>{
 const history=[{status:'lost',display:'1/6'},{status:'won',display:'4/6'},{status:'won',display:'3/6'},{status:'won',display:['2/6']},{status:'won',display:'8/6'}];
 assert.equal(priorBest('five',history),'3/6');
 assert.equal(priorBest('rng',history),'');
 assert.equal(priorBest('map',[{display:'2040/5000'},{display:'4100/5000'}]),'4100/5000');
});
import {dailyPool} from '../dist/assets/daily-trivia.js';
import {duplicateIds,reviewIds} from '../dist/assets/daily-holds-v1.js';
test('semantic exclusions are dated and do not rewrite prior rounds',()=>{
  const input=[{id:duplicateIds[0]},{id:reviewIds[0]},{id:'safe'}];
  assert.equal(new Set([...duplicateIds,...reviewIds]).size,1050);
  assert.deepEqual(dailyPool(input,'2026-12-13'),input);
  assert.deepEqual(dailyPool(input,'2026-12-14'),[input[2]]);
});
test('malformed terminal payloads cannot award an empty board',()=>{
  for(const id of ['tango','path','queens','weave','history','mini-sudoku','patches','domino','putt','revealed','trivia-walk','food-atlas']){
    assert.equal(outcome(id,{status:'won',notice:''}),null,id);
  }
});
