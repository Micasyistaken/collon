import test from 'node:test';
import assert from 'node:assert/strict';
import {readLedger} from '../dist/assets/daily-records.js';

test('empty attempts and malformed terminal saves are not resumable',()=>{
  const day='2026-12-14';
  for(const [id,empty,played] of [['five',{guesses:[]},{guesses:['ALERT']}],['map',{round:0},{round:1}]]){
    const key='collon-daily-v2:'+day+':en:'+id;
    const active=data=>readLedger({keys:()=>[key],getItem:()=>JSON.stringify(data)},[{id}],day,'en').active.has(id);
    assert.equal(active({status:'playing',...empty}),false);
    assert.equal(active({status:'playing',...played}),true);
    assert.equal(active({status:'lost',round:99}),false);
  }
});
