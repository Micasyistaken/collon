import test from 'node:test';
import assert from 'node:assert/strict';
import {outcome} from '../dist/assets/daily-records.js';

test('Estimate requires three exact ratios, not a rounded perfect display',()=>{
 const result=ratio=>outcome('estimate',{round:3,results:[{ratio:1},{ratio:1},{ratio}]});
 assert.equal(result(1).perfect,true);
 assert.equal(result(1.001).perfect,false);
 assert.equal(result(0.99),null);
});
