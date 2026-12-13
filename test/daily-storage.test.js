import test from 'node:test';
import assert from 'node:assert/strict';
import {createDailyStorage} from '../dist/assets/daily-storage.js';
import {clearDailyProgress} from '../dist/assets/daily-retry.js';
import {readLedger} from '../dist/assets/daily-records.js';

test('quota errors retain results on navigation and never overwrite a later edit on retry',()=>{
  const key='collon-daily-v2:2027-01-02:en:five';
  const db=new Map([['other','untouched'],[key,'{"status":"playing"}']]);
  let full=true,changes=0;
  const disk={get length(){return db.size},key:i=>[...db.keys()][i],getItem:k=>db.get(k)??null,
    setItem(k,v){if(full)throw Error('full');db.set(k,v)},removeItem:k=>db.delete(k)};
  const store=createDailyStorage(()=>disk,()=>changes++);
  const win=JSON.stringify({status:'won',guesses:['PLANE']});
  store.setItem(key,win);
  assert.equal(store.pending,1);
  assert.equal(store.getItem(key),win);
  assert.equal(readLedger(store,[{id:'five'}],'2027-01-02','en').total,1);
  store.setItem('collon-finish-v1:2027-01-02:five',win);
  assert.equal(store.length,3);
  db.set(key,'newer');full=false;store.flush();
  assert.equal(db.get(key),'newer');
  assert.equal(store.pending,1);
  assert.equal(store.conflict,true);
  clearDailyProgress(store,'2027-01-02','five','en');
  assert.equal(store.pending,0);
  assert.equal(store.getItem(key),null);
  assert.equal(db.get('other'),'untouched');
  assert.ok(changes>=2);
});
test('blocked storage stays usable in memory without clearing unrelated data',()=>{
  const store=createDailyStorage(()=>{throw Error('disabled')});
  store.setItem('example','value');assert.equal(store.getItem('example'),'value');
  assert.equal(store.length,1);assert.equal(store.key(0),'example');
  store.removeItem('example');assert.equal(store.length,0);
  assert.equal(store.getItem('example'),null);
});
