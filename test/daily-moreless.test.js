import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {makeMoreLess} from '../dist/assets/daily-moreless.js';

test('More or Less has ten sourced, bilingual comparisons that change with the UTC day',()=>{
  const first=makeMoreLess('2026-12-04');
  assert.deepEqual(first,makeMoreLess('2026-12-04'));
  assert.notDeepEqual(first,makeMoreLess('2026-12-05'));
  assert.equal(first.length,10);
  for(const round of first){
    assert.ok(round.left.en&&round.left.tr&&round.right.en&&round.right.tr);
    assert.notEqual(round.left.value,round.right.value);
    assert.match(round.source,/^https:\/\/nssdc\.gsfc\.nasa\.gov\//);
  }
});

test('More or Less is playable through the daily catalog and route',()=>{
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  assert.match(html,/id:'moreless'.*group:'f'.*playable:true/);
  assert.match(html,/daily-moreless\.js(?:\?v=\d+)?','mountMoreLess'/);
  assert.match(html,/daily-moreless\.css/);
});
