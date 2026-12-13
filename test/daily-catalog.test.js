import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const newIds=['food-duel','perception','estimate','gradient','jar','mix','enclose','path','tango','queens','history','border','food-atlas','one-up','putt'];

test('all fifteen original daily games have catalog entries and dedicated group loaders',()=>{
  for(const id of newIds)assert.match(html,new RegExp(`id:'${id}'`));
  assert.match(html,/daily-extra-a\.js/);
  assert.match(html,/daily-extra-b\.js/);
  assert.match(html,/daily-extra-c\.js/);
  assert.match(html,/mountGroupA/);
  assert.match(html,/mountGroupB/);
  assert.match(html,/mountGroupC/);
});

test('daily navigation stays concise and the full catalog remains reachable',()=>{
  const featured=html.match(/DAILY_FEATURED_IDS=\[([^\]]+)\]/)?.[1].match(/'[^']+'/g)?.map(id=>id.slice(1,-1));
  assert.equal(featured?.length,5);
  assert.equal(new Set(featured).size,5);
  for(const id of featured)assert.match(html,new RegExp(`id:'${id}'`));
  assert.match(html,/'All daily games'/);
  assert.match(html,/daily-filter/);
});
