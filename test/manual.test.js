import test from 'node:test';
import assert from 'node:assert/strict';
import {games,parse} from '../src/factory/manual.js';
test('manual selectors are closed and bounded',()=>{
 assert.equal(new Set(games.map(g=>g.id)).size,41);
 assert.equal(parse(['--game','More or Less']).ids[0],'moreless');
 assert.deepEqual(parse(['--category','animals']).ids,['animals']);
 for(const a of [['--all','--weakest'],['--game','xx'],['--limit','-1'],['--duration','121'],['--profile','auto']])assert.throws(()=>parse(a));
});
