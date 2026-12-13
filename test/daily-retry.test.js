import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {clearDailyProgress} from '../dist/assets/daily-retry.js';

test('retry clears only today’s selected daily game across all engine key formats',()=>{
  const day='2026-12-04';
  const keys=[
    `collon-daily-v2:${day}:en:five`,
    `collon-daily-a-v1:${day}:scramble`,
    `collon-daily-extra-b-v1:${day}:path`,
    `collon-daily-c-v1:${day}:putt`,
    `collon-daily-d-v1:${day}:shared:mines`,
    `collon-daily-e-v1:${day}:shared:orbs`,
    `collon-daily-e-v2:${day}:shared:wend`
  ];
  for(const key of keys){
    const id=key.split(':').at(-1);
    const entries=new Map([[key,'played'],[key.replace(day,'2026-12-03'),'yesterday'],[key.replace(`:${id}`,':other'),'other game'],['unrelated','keep']]);
    const storage={get length(){return entries.size},key(i){return [...entries.keys()][i]??null},removeItem(k){entries.delete(k)}};
    assert.equal(clearDailyProgress(storage,day,id),1,key);
    assert.equal(entries.has(key),false,key);
    assert.equal(entries.size,3,key);
  }
});

test('all playable daily games get a localized retry control',()=>{
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  assert.match(html,/data-daily-retry/);
  assert.match(html,/Yeniden dene/);
  assert.match(html,/Try again/);
  assert.match(html,/clearDailyProgress/);
});
