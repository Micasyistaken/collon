import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateMix,mixScore,
  generatePath,countPathSolutions,isPathMove,
  generateTango,countTangoSolutions,validateTango,
  generateQueens,countQueenSolutions,validateQueens
} from '../dist/assets/daily-extra-b.js';

const days=['2026-12-03','2026-12-04','2027-01-01','2030-06-15'];

test('color mixes are daily, deterministic, unique source triplets and bounded feedback',()=>{
  for(const day of days){
    assert.deepEqual(generateMix(day),generateMix(day));
    const puzzle=generateMix(day);
    assert.equal(new Set(puzzle.sources).size,3);
    assert.match(puzzle.hex,/^#[0-9A-F]{6}$/);
    assert.equal(mixScore(puzzle.sources,puzzle.sources),3);
    assert.ok(mixScore(puzzle.sources,puzzle.sources.toReversed())>=1);
  }
});

test('retired field has no entry, tutorial or empty lab section',async()=>{
  const {readFileSync}=await import('node:fs');
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  assert.doesNotMatch(html,/\benclose\b|game-lab|Alanı Çevir|Fence the Field/);
  const {DEMOS}=await import('../dist/assets/daily-intro-demos.js');
  assert.ok(!Object.hasOwn(DEMOS,'enclose'));
});

test('number path boards have a complete unique ordered route',()=>{
  for(const day of days){
    const puzzle=generatePath(day);
    assert.deepEqual(puzzle,generatePath(day));
    assert.equal(new Set(puzzle.solution).size,puzzle.size**2);
    assert.equal(countPathSolutions(puzzle,2),1);
    for(let i=1;i<puzzle.solution.length;i++)assert.ok(isPathMove(puzzle,puzzle.solution[i-1],puzzle.solution[i]));
  }
});

test('sun and moon boards obey counts and constraints and solve uniquely',()=>{
  for(const day of days){
    const puzzle=generateTango(day);
    assert.deepEqual(puzzle,generateTango(day));
    assert.equal(validateTango(puzzle,puzzle.solution),true);
    assert.equal(countTangoSolutions(puzzle,2),1);
    assert.ok(puzzle.givens.filter(value=>value===null).length>=8);
  }
});

test('queen regions are valid and have one solution',()=>{
  for(const day of days){
    const puzzle=generateQueens(day);
    assert.deepEqual(puzzle,generateQueens(day));
    assert.equal(validateQueens(puzzle,puzzle.solution),true);
    assert.equal(countQueenSolutions(puzzle,2),1);
    assert.equal(new Set(puzzle.regions).size,puzzle.size);
  }
});
