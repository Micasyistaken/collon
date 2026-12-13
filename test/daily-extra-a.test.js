import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync,readFileSync} from 'node:fs';
import {foodPairs,perceptionTargets,estimateSet,gradientPuzzle,jarTargets,scoreEstimate} from '../dist/assets/daily-extra-a.js';
import {verifiedEvents,editorialRecipes} from '../dist/assets/daily-extra-a-data.js';

const day='2026-12-03';

test('food comparisons use original disclosed recipe counts and never tie',()=>{
  assert.ok(editorialRecipes.length>=20);
  const pairs=foodPairs(day);
  assert.equal(pairs.length,10);
  assert.deepEqual(pairs,foodPairs(day));
  assert.notDeepEqual(pairs,foodPairs('2026-12-04'));
  assert.ok(pairs.every(([a,b])=>a.ingredients.length!==b.ingredients.length));
  assert.ok(pairs.every(([a,b])=>a.en&&a.tr&&b.en&&b.tr));
});

test('five perception rounds have bounded deterministic targets',()=>{
  const targets=perceptionTargets(day);
  assert.deepEqual(targets,perceptionTargets(day));
  assert.equal(targets.length,5);
  assert.deepEqual(targets.map(t=>t.kind),['count','track','angle','tempo','split']);
  assert.ok(targets.every(t=>Number.isFinite(t.answer)));
  assert.notDeepEqual(targets,perceptionTargets('2026-12-04'));
});

test('estimation facts come from active verified knowledge items with provenance',()=>{
  const db=new URL('../data/quizlora-bot.json',import.meta.url);
  const source=JSON.parse(readFileSync(existsSync(db)?db:new URL('./fixtures/verified-events.json',import.meta.url),'utf8'));
  const byId=new Map(source.knowledge_items.map(item=>[item.id,item]));
  assert.ok(verifiedEvents.length>=15);
  for(const event of verifiedEvents){
    const item=byId.get(event.knowledgeItemId);
    assert.ok(item,`Missing ${event.knowledgeItemId}`);
    assert.equal(item.verification_status,'verified');
    assert.equal(item.is_active,true);
    assert.equal(item.predicate,'olay yılı');
    assert.equal(Number(item.object),event.year);
    assert.equal(item.source_url,event.source);
    assert.ok(event.en&&event.tr);
  }
  assert.equal(estimateSet(day).length,3);
  assert.deepEqual(estimateSet(day),estimateSet(day));
  assert.ok(scoreEstimate(100,100)<scoreEstimate(200,100));
});

test('gradient puzzle is a permutation with a solvable canonical order',()=>{
  const puzzle=gradientPuzzle(day);
  assert.equal(puzzle.length,9);
  assert.equal(new Set(puzzle).size,9);
  assert.ok(puzzle.every(index=>index>=0&&index<9));
  assert.notDeepEqual(puzzle,[0,1,2,3,4,5,6,7,8]);
});

test('jar counts are distinct, bounded and deterministic',()=>{
  const counts=jarTargets(day);
  assert.equal(counts.length,5);
  assert.equal(new Set(counts).size,5);
  assert.ok(counts.every(count=>count>=25&&count<=70));
  assert.deepEqual(counts,jarTargets(day));
});
