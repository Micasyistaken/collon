import test from 'node:test';
import assert from 'node:assert/strict';
import {HISTORY2_START,historyEvents,makeHistory,historyInitial,historyState,historyAct,placed,yearText} from '../dist/assets/daily-history-v2.js';
import {rollRuler} from '../dist/assets/daily-extra-e.js';
import {outcome} from '../dist/assets/daily-records.js';
const addDays=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
test('history bank: bilingual, sourced, and names never reveal the year',()=>{
  assert.ok(historyEvents.length>=180);for(const k of ['id','en','tr'])assert.equal(new Set(historyEvents.map(e=>e[k])).size,historyEvents.length,k);
  for(const e of historyEvents){assert.match(e.id,/^Q\d+$/);assert.ok(Number.isInteger(e.year)&&e.year!==0);assert.doesNotMatch(e.en+e.tr,/\d{3,}/);assert.doesNotMatch(e.tr,/\b(Battle|of|the|Operation|Siege)\b/)}
  // BC years follow Wikidata's civil count (Marathon is 490 BC, not 489).
  const year=id=>historyEvents.find(e=>e.id===id).year;assert.equal(year('Q31900'),-490);assert.equal(year('Q1025466'),-44);assert.equal(yearText(-490,'tr'),'MÖ 490');assert.equal(yearText(-490,'en'),'490 BC');
});
test('history: 365 distinct days with mixed subjects and clear gaps',()=>{
  const days=new Set();
  for(let d=0;d<365;d++){const day=addDays(HISTORY2_START,d),p=makeHistory(day);assert.equal(p.events.length,6);assert.ok(p.events.filter(e=>e.kind==='battle').length<=3);
    const y=p.rank.map(i=>p.events[i].year);for(let i=1;i<6;i++)assert.ok(y[i]-y[i-1]>=3,day);assert.ok(placed(p,historyInitial(p))<=3,day);assert.deepEqual(makeHistory(day),p);days.add(p.events.map(e=>e.id).sort().join())}
  assert.equal(days.size,365);
});
test('history: moving, winning, losing and damaged saves',()=>{
  const p=makeHistory(HISTORY2_START),s=historyInitial(p);
  assert.equal(historyAct(p,s,'up'),false);historyAct(p,s,'row-0');assert.equal(historyAct(p,s,'up'),false);historyAct(p,s,'down');assert.equal(s.pick,1);assert.equal(s.order[1],p.start[0]);historyAct(p,s,'row-5');assert.equal(s.order[5],p.start[0]);assert.equal(s.pick,null);
  p.rank.forEach((v,i)=>{const at=s.order.indexOf(v);if(at!==i){historyAct(p,s,'row-'+at);historyAct(p,s,'row-'+i)}});assert.equal(placed(p,s),6);assert.equal(outcome('history',s),null);
  historyAct(p,s,'check');assert.equal(s.status,'won');assert.equal(outcome('history',s).display,'1/3');assert.equal(historyState(p,JSON.parse(JSON.stringify(s))).status,'won');assert.equal(historyAct(p,s,'row-1'),false);
  const l=historyInitial(p);for(let i=0;i<3;i++)historyAct(p,l,'check');assert.equal(l.status,'lost');assert.equal(outcome('history',l).status,'lost');assert.equal(historyState(p,l).status,'lost');
  for(const bad of [null,{},{version:2,order:[0,0,1,2,3,4]},{version:2,order:p.start,checks:9},{order:p.start,checks:1,status:'won'}])assert.deepEqual(historyState(p,bad),historyInitial(p));
  assert.equal(historyState(p,{version:2,status:'won',order:p.start,checks:1}).status,'playing');
});
test('roll ruler keeps round, readable labels for every range',()=>{
  for(const [lo,hi] of [[1,99999],[50001,99999],[12345,12360],[7,7],[99990,99999],[1,2],[333,4711],[48211,51002]]){
    const r=rollRuler(lo,hi),labels=r.filter(x=>x.label);assert.ok(r.length>=1&&r.length<=40,lo+'-'+hi+' '+r.length);assert.ok(labels.length<=5);assert.ok(hi-lo<9||labels.length>=1,lo+'-'+hi);
    for(const x of r)assert.ok(x.v>=lo&&x.v<=hi&&x.at>0&&x.at<100);
    for(let i=1;i<labels.length;i++)assert.ok(labels[i].at-labels[i-1].at>=19,lo+'-'+hi);
  }
});
