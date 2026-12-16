import test from 'node:test';
import assert from 'node:assert/strict';
import {editionKey,oldEdition} from '../dist/assets/daily-switch.js';
import {readLedger} from '../dist/assets/daily-records.js';
import {clearDailyProgress} from '../dist/assets/daily-retry.js';
const day='2026-12-16',modes=['jar','mines','animals','chain','five'].map(id=>({id}));
const store=o=>({o,getItem:k=>o[k]??null,setItem(k,v){o[k]=v},removeItem(k){delete o[k]},keys:()=>Object.keys(o)});
const oldJar=JSON.stringify({round:5,results:[90,80,70,60,50].map(points=>({points}))}),newJar=JSON.stringify({version:3,status:'completed',moved:true,result:{display:'4/5',perfect:false}});
test('only saves of replaced games from the switch day belong to the old edition',()=>{
  assert.equal(oldEdition('collon-daily-a-v1:2026-12-16:jar'),true);assert.equal(oldEdition('collon-daily-a-v3:2026-12-16:shared:jar'),false);
  for(const k of ['collon-daily-a-v1:2026-12-15:jar','collon-daily-e-v2:2026-12-17:shared:animals','collon-daily-v2:2026-12-16:tr:five','collon-finish-v1:2026-12-16:jar',null])assert.equal(oldEdition(k),false,k);
  assert.equal(editionKey('collon-daily-e-v2:2026-12-16:shared:animals'),'collon-daily-e-v3:2026-12-16:shared:animals');
  assert.equal(editionKey('collon-daily-v2:2026-12-16:tr:chain'),'collon-daily-v3:2026-12-16:tr:chain');
  assert.equal(editionKey('collon-daily-e-v2:2026-12-17:shared:animals'),'collon-daily-e-v2:2026-12-17:shared:animals');
});
test('a result from before the switch still counts, and the new result takes its place on screen',()=>{
  for(const flip of [false,true]){
    const both=[['collon-daily-a-v1:2026-12-16:jar',oldJar],['collon-daily-a-v3:2026-12-16:shared:jar',newJar]];
    const one=readLedger(store(Object.fromEntries(both.slice(0,1))),modes,day,'tr','jar');assert.ok(one.today.has('jar'));assert.equal(one.streak,1);assert.equal(one.current.get('jar').display,'70/100');
    const two=readLedger(store(Object.fromEntries(flip?both.reverse():both)),modes,day,'tr','jar');assert.equal(two.current.get('jar').display,'4/5');assert.equal(two.total,1);
  }
});
test('a half-played old board is not offered as a game in progress',()=>{
  const half=JSON.stringify({status:'playing',visible:[1,2],flags:[]});
  assert.equal(readLedger(store({'collon-daily-d-v2:2026-12-16:easy:mines':half}),modes,day,'tr').active.size,0);
  assert.equal(readLedger(store({'collon-daily-d-v2:2026-12-15:easy:mines':half}),modes,'2026-12-15','tr').active.size,1);
});
test('trying again clears the new board and keeps the old result',()=>{
  const s=store({'collon-daily-a-v1:2026-12-16:jar':oldJar,'collon-daily-a-v3:2026-12-16:shared:jar':newJar});
  assert.equal(clearDailyProgress(s,day,'jar','tr'),1);assert.deepEqual(Object.keys(s.o),['collon-daily-a-v1:2026-12-16:jar']);
});
