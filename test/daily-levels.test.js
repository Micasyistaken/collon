import test from 'node:test';
import assert from 'node:assert/strict';
import {makeMines,makeSudoku,countSudokuSolutions,validSudoku} from '../dist/assets/daily-extra-d-engine.js';
test('three distinct daily boards, decreasing clues, safe start and mine counts',()=>{
 for(let n=0;n<365;n++){
  const day=new Date(Date.UTC(2026,11,15+n)).toISOString().slice(0,10);
  const levels=['easy','medium','hard'].map(l=>makeSudoku(day,l));
  const clues=levels.map(p=>p.givens.filter(Boolean).length);
  assert(clues[0]>clues[1]&&clues[1]>clues[2]);
  assert.equal(new Set(levels.map(p=>p.solution.join(''))).size,3);
  for(const p of levels){assert(validSudoku(p.solution));assert.equal(countSudokuSolutions(p.givens),1)}
  for(const count of [4,6,8]){
   const p=makeMines(day,n%36,count);
   assert.equal(p.mines.length,count);assert(!p.mines.includes(n%36));
  }
 }
});
