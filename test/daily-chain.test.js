import test from 'node:test';
import assert from 'node:assert/strict';
import {chainAccepts,chainRounds} from '../dist/assets/daily-chain.js';

test('Chain accepts equivalents without accepting fragments or its own clues',()=>{
 for(const [raw,answer,lang] of [[' INTELLIGENT ','smart','en'],['soccer','football','en'],['Train-station','train station','en'],['HEKİM','doktor','tr'],['gar','tren istasyonu','tr']]){
  assert.ok(chainAccepts(raw,answer,lang));
  assert.equal(chainAccepts(raw+'x',answer,lang),false);
 }
 assert.equal(chainAccepts('clever','smart','en'),false);
 for(const lang of ['tr','en']){
  const rows=new Set();
  for(let i=0;i<365;i++){
   const day=new Date(Date.UTC(2026,11,14+i)).toISOString().slice(0,10);
   for(const {row} of chainRounds(day,lang))rows.add(JSON.stringify(row));
  }
  assert.equal(rows.size,102);
 }
});
