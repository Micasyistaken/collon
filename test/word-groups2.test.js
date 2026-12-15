import test from 'node:test';
import assert from 'node:assert/strict';
import {GROUPS2_START,groups2,board2,clash} from '../dist/assets/word-groups-v2.js';
const addDays=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
test('word groups v2: 252 complete groups, and a repeated word never meets itself',()=>{
  assert.equal(groups2.length,252);
  for(const l of ['en','tr']){
    assert.equal(new Set(groups2.map(g=>g.label[l])).size,252);
    for(const g of groups2){assert.equal(new Set(g.words[l]).size,4,g.label.en);assert.ok(g.words[l].every(w=>w&&w===w.trim()&&w.length<=15),g.label.en)}
    for(const a of groups2)for(const b of groups2)if(a!==b&&a.words[l].some(w=>b.words[l].includes(w)))assert.ok(clash(a,b),a.label[l]+' / '+b.label[l]);
  }
});
test('word groups v2: two years of boards from four clear fields, groups rest before returning',()=>{
  const seen=new Set(),used=new Set(),recent=[];let again=0;
  for(let d=0;d<730;d++){
    const day=addDays(GROUPS2_START,d),en=board2(day,'en'),tr=board2(day,'tr');
    for(const p of [en,tr]){assert.equal(new Set(p.words).size,16,day);assert.deepEqual([...p.order].sort((a,b)=>a-b),Array.from({length:16},(_,i)=>i))}
    assert.equal(new Set(en.fields).size,4);assert.deepEqual(en.fields,tr.fields);assert.deepEqual(board2(day,'en'),en);
    for(const l of en.labels){if(recent.flat().includes(l))again++;used.add(l)}recent.push(en.labels);if(recent.length>30)recent.shift();
    seen.add([...en.labels].sort().join());
  }
  assert.equal(again,0,'a group returned within a month');assert.ok(seen.size>=700,'boards '+seen.size);assert.equal(used.size,252);
});
