import test from 'node:test';
import assert from 'node:assert/strict';
import {foodPairs,scoreEstimate,jarPhase} from '../dist/assets/daily-extra-a.js';
import {generatePath,countPathSolutions,isPathMove,generateMix,blendedHex,generateQueens,queenConflicts} from '../dist/assets/daily-extra-b.js';

test('only exact estimates have a perfect ratio',()=>{
 assert.equal(scoreEstimate(1000,1000),1);
 assert.ok(scoreEstimate(1001,1000)>1);
});
test('jar exposure and countdown have the same deadline after reload',()=>{
 assert.equal(jarPhase(100,17201),'show');
 assert.equal(jarPhase(2201,17201),'answer');
 assert.equal(jarPhase(17201,17201),'expired');
 assert.equal(jarPhase(100,undefined),'idle');
});
test('fresh routes have branches but preserve a unique solution',()=>{
 assert.equal(generatePath('2026-12-14').walls.length,16);
 for(let d=0;d<365;d++){
  const day=new Date(Date.UTC(2027,0,d+1)).toISOString().slice(0,10);
  const p=generatePath(day);
  assert.ok(p.walls.length<16);
  assert.equal(countPathSolutions(p),1);
  assert.ok(p.solution.slice(1).every((n,i)=>isPathMove(p,p.solution[i],n)));
  assert.ok(!isPathMove(p,0,-1));
  assert.equal(foodPairs(day).length,10);
  const m=generateMix(day);
  assert.equal(blendedHex(m.palette,m.sources),m.hex);
 }
});
test('queen feedback flags touching pieces and repeated regions without leaking the solution',()=>{
 const p=generateQueens('2027-01-01');
 const marks=Array.from({length:36},(_,i)=>+(p.solution[Math.floor(i/6)]===i%6)*2);
 assert.equal(queenConflicts(p,marks).size,0);
 marks.fill(0);marks[0]=2;marks[7]=2;
 assert.equal(queenConflicts(p,marks).size,2);
});
