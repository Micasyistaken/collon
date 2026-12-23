import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeMines,revealMine,makeSudoku,validSudoku,countSudokuSolutions,makeMerge,mergeTiles,makeWeave,makePatches,placePatch,makeDomino,checkDomino,makeCaptures,legalCapture,makeLawn,moveLawn,oneLetterApart} from '../dist/assets/daily-extra-d-engine.js';
import {ladderPaths} from '../dist/assets/daily-extra-d.js';

const day='2026-12-03';
test('daily puzzles are stable and playable',()=>{
  assert.deepEqual(makeMines(day,0),makeMines(day,0));
  const mines=makeMines(day,0);assert.equal(mines.mines.includes(0),false);assert.equal(revealMine(mines,[],0).exploded,false);
  const sudoku=makeSudoku(day);assert.equal(validSudoku(sudoku.solution),true);assert.equal(sudoku.givens.length,36);assert.equal(countSudokuSolutions(sudoku.givens),1);
  const merge=makeMerge(day);assert.equal(merge.tiles.reduce((a,b)=>a+b,0),merge.total);assert.equal(mergeTiles([2,2,0,0],0,1,2)[1],4);
  for(const locale of ['en','tr']){const weave=makeWeave(day,locale);assert.equal(weave.solution.length,25);assert.equal(weave.start.length,25);assert.notDeepEqual(weave.start,weave.solution)}
  const patches=makePatches(day);assert.equal(patches.clues.reduce((n,c)=>n+c.area,0),36);assert.equal(placePatch(patches,[],0,patches.solution[0].end).ok,true);
  const domino=makeDomino(day);assert.equal(domino.pieces.length,8);assert.equal(checkDomino(domino,domino.solution),true);
  const captures=makeCaptures(day);assert.equal(legalCapture(captures.board,1,5),false);assert.equal(captures.solution.length>0,true);
  const lawn=makeLawn(day);assert.equal(moveLawn(lawn,[lawn.start],lawn.start).ok,false);
  assert.equal(oneLetterApart('COLD','CORD'),true);assert.equal(oneLetterApart('COLD','WARM'),false);
});
test('every December puzzle has a reachable verified solution',()=>{
  for(let dayNumber=1;dayNumber<=31;dayNumber++){
    const date=`2026-12-${String(dayNumber).padStart(2,'0')}`;
    const sudoku=makeSudoku(date);assert.equal(validSudoku(sudoku.solution),true,date);assert.equal(countSudokuSolutions(sudoku.givens),1,date);
    const merge=makeMerge(date);let tiles=merge.tiles;for(const [from,to] of merge.solution){tiles=mergeTiles(tiles,from,to);assert.ok(tiles,date)}assert.equal(tiles.filter(Boolean).length,1,date);
    for(const lang of ['en','tr']){const weave=makeWeave(date,lang);assert.notDeepEqual(weave.start,weave.solution,date)}
    const patches=makePatches(date);let placed=[];for(const rect of patches.solution){const result=placePatch(patches,placed,rect.start,rect.end);assert.equal(result.ok,true,date);placed.push(result.patch)}assert.equal(new Set(placed.flatMap(p=>p.cells)).size,36,date);
    const domino=makeDomino(date);assert.equal(checkDomino(domino,domino.solution),true,date);
    const captures=makeCaptures(date);let board=captures.board;for(const [from,to] of captures.solution){assert.equal(legalCapture(board,from,to),true,date);board=board.slice();board[to]=board[from];board[from]=''}assert.equal(board.filter(Boolean).length,1,date);
  }
});
test('both daily word ladders have valid one-letter routes',()=>{
  for(const paths of Object.values(ladderPaths))for(const path of paths){assert.ok(path.length>=4);assert.ok(path.every(word=>[...word].length===4));for(let i=1;i<path.length;i++)assert.equal(oneLetterApart(path[i-1],path[i]),true,`${path[i-1]} → ${path[i]}`)}
});
test('ten games are playable catalog routes with a dedicated loader',()=>{
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  for(const id of ['mines','ladder','mini-sudoku','merge','weave','patches','domino','captures','lawn','trivia-walk'])assert.match(html,new RegExp(`id:'${id}'.*group:'d'.*playable:true`));
  assert.match(html,/daily-extra-d\.js(?:\?v=\w+)?','mountGroupD'/);
});
test('word ladder accepts a broad licensed four-letter dictionary',()=>{
  const words=JSON.parse(readFileSync(new URL('../dist/assets/daily-ladder-words.json',import.meta.url),'utf8'));
  assert.ok(words.en.length>5000);assert.ok(words.tr.length>40000);
  assert.ok(words.en.includes('cold'));assert.ok(words.tr.includes('kara'));
});
test('lawn and capture boards vary across the month',()=>{
  const lawns=new Set(),captures=new Set();
  for(let n=1;n<=31;n++){
    const date=`2026-12-${String(n).padStart(2,'0')}`,lawn=makeLawn(date),capture=makeCaptures(date);
    lawns.add(lawn.pond.join(','));captures.add(capture.board.map((v,i)=>v?`${i}:${v}`:'').join('|'));
  }
  assert.equal(lawns.size,31);assert.equal(captures.size,31);
});

test('daily merge: three solvable grades with 400 unique boards each',()=>{
  for(const [grade,count] of [['easy',6],['medium',9],['hard',12]]){
    const seen=new Set();
    for(let i=0;i<400;i++){
      const date=new Date(Date.UTC(2026,11,20+i)).toISOString().slice(0,10);
      const board=makeMerge(date,grade);
      let tiles=board.tiles;
      assert.equal(tiles.filter(Boolean).length,count);
      seen.add(tiles.join(','));
      for(const pair of board.solution)tiles=mergeTiles(tiles,...pair);
      assert.equal(tiles.filter(Boolean).length,1);
    }
    assert.equal(seen.size,400);
  }
});
