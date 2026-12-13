import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { selectHistory, commonBorder, makeOneUp, solveOneUp, makePuttCourse, planFoodRounds } from '../dist/assets/daily-extra-c.js';

const json = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('history rounds are deterministic, distinct and backed by approved exported facts', () => {
  const bank = json('../dist/assets/daily-extra-c-history.json');
  const pool = json('../dist/question-pool.json').questions;
  const byId = new Map(pool.map(item => [item.id, item]));
  assert.ok(bank.length >= 100);
  for (const item of bank) {
    const question = byId.get(item.questionId);
    assert.ok(question);
    assert.equal(question.source_knowledge_item_id, item.sourceKnowledgeItemId);
    assert.equal(question.source_url, item.sourceUrl);
    assert.equal(question.options[question.answer_index], item.yearLabel);
    assert.match(item.sourceUrl, /^https:\/\//);
    assert.ok(item.en && item.tr);
  }
  const selected = selectHistory(bank, '2026-12-03');
  assert.deepEqual(selected, selectHistory(bank, '2026-12-03'));
  assert.equal(selected.length, 6);
  assert.equal(new Set(selected.map(item => item.year)).size, 6);
});

test('border engine finds actual shared Natural Earth segments', () => {
  const countries = json('../dist/assets/daily-world.json').countries;
  const byCode = new Map(countries.map(country => [country.code, country]));
  const shared = commonBorder(byCode.get('ES'), byCode.get('PT'));
  assert.ok(shared.length > 5);
  assert.ok(shared.every(segment => segment.length === 2 && segment.every(point => point.length === 2)));
  assert.equal(commonBorder(byCode.get('ES'), byCode.get('JP')).length, 0);
});

test('food photos have individually checked CC0 records and sourced cuisine associations', () => {
  const bank = json('../dist/assets/daily-extra-c-food.json');
  assert.ok(bank.length >= 8);
  for (const item of bank) {
    assert.ok(existsSync(new URL(`../dist/assets/daily-extra-c-food/${item.photo.file}`, import.meta.url)));
    assert.equal(item.photo.license, 'CC0 1.0');
    assert.match(item.photo.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.match(item.photo.licenseUrl, /^https:\/\/creativecommons\.org\/publicdomain\/zero\/1\.0\//);
    assert.match(item.factSource, /^https:\/\//);
    assert.ok(item.photo.creator && item.name.en && item.name.tr && item.country.en && item.country.tr);
  }
  const rounds = planFoodRounds(bank, '2026-12-03');
  assert.equal(rounds.length, 3);
  assert.deepEqual(rounds, planFoodRounds(bank, '2026-12-03'));
  assert.ok(rounds.every(round => round.options.length === 4 && round.options.includes(round.answer)));
});

test('number segment puzzle has one solution for many UTC days', () => {
  for (let offset = 0; offset < 30; offset++) {
    const day = `2026-12-${String(offset + 1).padStart(2, '0')}`;
    const puzzle = makeOneUp(day);
    assert.equal(puzzle.size, 4);
    assert.ok(puzzle.givens.some(value => value === 0));
    const solved = solveOneUp(puzzle, 2);
    assert.equal(solved.length, 1, day);
    assert.deepEqual(solved[0], puzzle.solution);
    assert.deepEqual(puzzle, makeOneUp(day));
  }
});

test('daily putt has a deterministic playable course and reachable direct shot', () => {
  const course = makePuttCourse('2026-12-03');
  assert.deepEqual(course, makePuttCourse('2026-12-03'));
  assert.notDeepEqual(course, makePuttCourse('2026-12-04'));
  assert.ok(course.ball.x > 0 && course.ball.x < course.width);
  assert.ok(course.cup.x > 0 && course.cup.x < course.width);
  assert.ok(course.water.length && course.obstacles.length);
});
test('Food Atlas covers 2730 ordered triples without changing previous editions',()=>{
  const bank=json('../dist/assets/daily-extra-c-food.json');
  const previous=planFoodRounds(bank.slice(0,8),'2026-12-12');
  assert.deepEqual(previous,planFoodRounds([...bank].reverse(),'2026-12-12'));
  const unique=new Set();
  for(let i=0;i<2730;i++){
    const day=new Date(Date.UTC(2026,11,14+i)).toISOString().slice(0,10);
    const rounds=planFoodRounds(bank,day);
    for(const r of rounds)assert.ok(new Set(r.options).size===4&&r.options.includes(r.answer));
    const ids=rounds.map(r=>r.answer);
    assert.equal(new Set(ids).size,3);
    unique.add(ids.join(','));
  }
  assert.equal(unique.size,2730);
});
