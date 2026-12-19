import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSudoku9,sudokuInitial,playSudoku,loadSudoku} from '../dist/assets/daily-sudoku-v3.js';

test('Pencil marks stay separate from answers across 365 UTC days and all grades',()=>{
 for(let day=0;day<365;day++)for(const level of ['easy','medium','hard']){
  const midnight=Date.UTC(2027,0,1+day);
  const date=ms=>new Date(ms).toISOString().slice(0,10);
  const p=makeSudoku9(date(midnight-1),level),s=sudokuInitial(p);
  const i=p.givens.indexOf(0);
  const act=a=>playSudoku(p,s,a);
  act('s-'+i);act('pencil');act('n-2');act('n-8');
  assert.equal(s.cells[i],0);assert.equal(s.notes[i],260);
  assert.equal(loadSudoku(p,JSON.parse(JSON.stringify(s))).notes[i],260);
  act('n-8');assert.equal(s.notes[i],4);
  act('ink');act('n-1');assert.equal(s.cells[i],1);assert.equal(s.notes[i],0);
  act('pencil');assert.equal(act('n-3'),false);
  const fresh=sudokuInitial(makeSudoku9(date(midnight),level));
  assert(!fresh.notes.some(Boolean));
 }
});
