import test from 'node:test';
import assert from 'node:assert/strict';
import {CAPTURES2_START,makeCaptures,legalCapture,captureOdds} from '../dist/assets/daily-extra-d-engine.js';
import {outcome} from '../dist/assets/daily-records.js';
const addDays=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
test('last piece v2: 365 distinct, solvable, harder boards that end on the king',()=>{
  const seen=new Set(),odds=[];let slow=0;
  for(let d=0;d<365;d++){
    const day=addDays(CAPTURES2_START,d),t=performance.now(),p=makeCaptures(day);slow=Math.max(slow,performance.now()-t);
    assert.ok([6,7].includes(p.board.filter(Boolean).length),day);assert.equal(p.board.filter(v=>v==='K').length,1);assert.equal(p.solution.length,p.board.filter(Boolean).length-1);
    let b=p.board;for(const [from,to] of p.solution){assert.ok(legalCapture(b,from,to),day);b=b.slice();b[to]=b[from];b[from]=''}
    assert.deepEqual(b.filter(Boolean),['K']);assert.ok(p.odds>=.01&&p.odds<=.13,day+' '+p.odds);odds.push(p.odds);
    if(d%30===0)assert.deepEqual(makeCaptures(day),p);seen.add(p.board.map(v=>v||'.').join(''));
    if(d===0)assert.equal(outcome('captures',{status:'won',board:b,history:[]}).status,'won');
  }
  assert.equal(seen.size,365);console.log('ort. rastgele başarı',(odds.reduce((a,b)=>a+b)/365).toFixed(3),'en yavaş',slow.toFixed(0)+'ms');
});
test('last piece v2 is harder than the first edition',()=>{
  let old=0;for(let d=0;d<30;d++)old+=captureOdds(makeCaptures(addDays('2026-11-16',d)).board).odds/30;assert.ok(old>.15,'old '+old);
});
test('bishops capture on clear diagonals only and nobody takes the king',()=>{
  const b=Array(16).fill('');b[0]='B';b[10]='R';assert.ok(legalCapture(b,0,10));b[5]='N';assert.ok(!legalCapture(b,0,10));assert.ok(legalCapture(b,0,5));b[5]='K';assert.ok(!legalCapture(b,0,5));assert.ok(!legalCapture(b,0,1));
});
