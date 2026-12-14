import test from 'node:test';
import assert from 'node:assert/strict';
import {makeDomino,checkDomino,makeMines,revealMine,makeSudoku,validSudoku} from '../dist/assets/daily-extra-d-engine.js';
import {makeOneUp,solveOneUp} from '../dist/assets/daily-extra-c.js';

const days=Array.from({length:365},(_,n)=>new Date(Date.UTC(2027,0,n+1)).toISOString().slice(0,10));
test('Mixed walls create unique 2/4-length puzzles while legacy challenges stay binary',()=>{
 assert.ok(makeOneUp('2026-12-12').solution.every(n=>n<=2));
 const boards=new Set();
 for(const day of days){
  const p=makeOneUp(day);
  assert.deepEqual(solveOneUp(p),[p.solution]);
  assert.equal(Math.max(...p.solution),4);
  boards.add(JSON.stringify(p.solution));
 }
 assert.ok(boards.size>45);
 assert.deepEqual(solveOneUp({size:4,givens:Array(16).fill(1)}),[]);
});
test('Domino tray does not reveal solution and invalid piece cannot crash evaluation',()=>{
 for(const d of days){
  const p=makeDomino(d);
  assert.ok(checkDomino(p,p.solution));
  assert.ok(p.solution.some((s,i)=>s.piece!==i));
  assert.equal(checkDomino(p,p.solution.map((x,i)=>i?x:{...x,piece:8})),false);
 }
});
test('Daily mines never fill flagged squares, including first flood',()=>{
 for(const d of days){
  const p=makeMines(d,7);
  assert.equal(p.counts[7],0);
  assert.equal(revealMine(p,[],7,[1]).visible.includes(1),false);
  assert.equal(p.mines.length,6);
 }
});
test('Sudoku rejects illegal values and incomplete boards',()=>{
 const p=makeSudoku('2027-01-01');
 assert.equal(validSudoku(p.solution),true);
 assert.equal(validSudoku(p.solution.map(n=>n+1)),false);
 assert.equal(validSudoku(p.givens),false);
})
