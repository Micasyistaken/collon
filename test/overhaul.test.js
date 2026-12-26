import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {outcome,priorBest,improves} from '../dist/assets/daily-records.js';
import {countryFromInput} from '../dist/assets/daily-games.js';
test('hub order includes each game once',()=>{
 const page=readFileSync('dist/index.html','utf8');
 const order=page.match(/const dailyOrder='([^']+)'/)[1].split(' ');
 assert.equal(order.length,30);
 assert.equal(new Set(order).size,30);
 assert.equal(order[0],'tango');
 for(const id of ['time','tempo','putt','perception','border','population','magnitude','mix'])assert.ok(order.includes(id));
 for(const id of ['animals','wend','revealed','mystery','one-up'])assert.ok(!order.includes(id));
 for(const id of order)assert.ok(page.includes("id:'"+id+"'"),id);
});
test('number search record preserves legacy, rejects impossible score, no spoiler',()=>{
 assert.equal(outcome('rng',{roll:98765,status:'won'}).display,'');
 assert.equal(outcome('rng',{roll:null,status:'won',score:16,guesses:['2','98765']}).display,'2/17');
 assert.equal(outcome('rng',{roll:null,status:'won',score:16,guesses:['2']}),null);
 assert.equal(priorBest('rng',[{status:'won',display:'4/17'}]),'4/17');
});
test('country synonyms and invalid names',()=>{
 const world=JSON.parse(readFileSync('dist/assets/daily-world.json')).countries;
 assert.equal(countryFromInput('South Korea',world).code,'KR');
 assert.equal(countryFromInput('U.K.',world).code,'GB');
 assert.equal(countryFromInput('Holland',world).code,'NL');
 assert.equal(countryFromInput('unknown',world),undefined);
});

test('keep best restart and never revoke a perfect mark',()=>{
 const win={version:1,status:'won',display:'12/17'};
 assert.ok(improves('rng',{version:1,status:'lost',display:'17/17'},win));
 assert.ok(!improves('rng',win,{...win,display:'13/17'}));
 assert.ok(improves('rng',win,{...win,display:'8/17'}));
 assert.ok(!improves('map',{...win,perfect:true},win));
});
