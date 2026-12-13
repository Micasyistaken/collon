import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateMix,mixScore,generateEnclosure,scoreEnclosure,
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

test('enclosure has a valid horse, unique water and a known enclosed solution',()=>{
  for(const day of days){
    const puzzle=generateEnclosure(day);
    assert.deepEqual(puzzle,generateEnclosure(day));
    assert.equal(new Set(puzzle.water).size,puzzle.water.length);
    assert.equal(puzzle.water.includes(puzzle.horse),false);
    const r=Math.floor(puzzle.horse/puzzle.size),c=puzzle.horse%puzzle.size;
    const walls=[puzzle.horse-puzzle.size,puzzle.horse+puzzle.size,puzzle.horse-1,puzzle.horse+1];
    assert.ok(r>0&&r<puzzle.size-1&&c>0&&c<puzzle.size-1);
    assert.ok(scoreEnclosure(puzzle,walls)>0);
    assert.equal(scoreEnclosure(puzzle,[]),0);
  }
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
