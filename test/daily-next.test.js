import test from 'node:test';
import assert from 'node:assert/strict';
import {nextGames} from '../dist/assets/daily-next.js';
const games=['five','flag','map','mines','jar','ladder'].map(id=>({id}));
test('suggest three unfinished games, prioritizing progress and skipping completed replays',()=>{
  const items=nextGames(games,new Set(['flag']),new Set(['flag','ladder']),'five');
  assert.deepEqual(items.map(m=>m.id),['ladder','map','mines']);
});
test('never repeat games to fill the last slots',()=>{
  for(const n of [0,1,2])assert.equal(nextGames(games,new Set(games.slice(n).map(m=>m.id)),new Set(),'ladder').length,n);
});
