import test from 'node:test';
import assert from 'node:assert/strict';
import { hydrateVerifiedPool, poolForCategory, makeVerifiedQuiz, refreshVerifiedQuiz } from '../dist/assets/question-pool.js';

const categories = [
  { id: 'h', n: 'Tarih', p: null },
  { id: 'ancient', n: 'İlk Çağ', p: 'h' },
  { id: 'medieval', n: 'Orta Çağ', p: 'h' },
  { id: 'sport', n: 'Spor', p: null },
  { id: 'football', n: 'Futbol', p: 'sport' }
];
const item = (id, category_name) => ({
  id, category_name, question: `${id} için kaynaklı soru?`, options: ['A', 'B', 'C', 'D'],
  answer_index: 0, source_knowledge_item_id: `ki_${id}`,
  source_url: `https://www.wikidata.org/wiki/Q${id}`
});

test('history parent combines children, while a child excludes siblings and sports', () => {
  const pool = hydrateVerifiedPool({ questions: [item('1', 'İlk Çağ'), item('2', 'Orta Çağ'), item('3', 'Futbol')] }, categories);
  assert.deepEqual(poolForCategory(pool, 'h').map(q => q.id), ['1', '2']);
  assert.deepEqual(poolForCategory(pool, 'ancient').map(q => q.id), ['1']);
  assert.deepEqual(poolForCategory(pool, 'sport').map(q => q.id), ['3']);
});

test('history gets playable parent and child entries from verified questions only', () => {
  const available = Array.from({ length: 12 }, (_, index) => ({ id: `q${index}`, q: `Tarih ${index}` }));
  const parent = makeVerifiedQuiz(categories[0], available, () => 0);
  const child = makeVerifiedQuiz(categories[1], available, () => 0);
  assert.equal(parent.id, 'pool-h');
  assert.equal(parent.qs.length, 10);
  assert.equal(child.id, 'pool-ancient');
  assert.equal(child.qs.length, 10);
  assert.equal(makeVerifiedQuiz(categories[2], available.slice(0, 9)), null);
});

test('stored ready quizzes take corrected records and drop withdrawn ones', () => {
  const available = Array.from({ length: 12 }, (_, i) => ({ id: `q${i}`, o: ['MÖ 490'] }));
  const quiz = { id: 'pool-x', plays: 3, qs: [{ id: 'q1', o: ['MÖ 489'] }, { id: 'gone', o: ['MÖ 500'] }, { id: 'q2', o: [] }] };
  refreshVerifiedQuiz(quiz, available, () => 0);
  assert.equal(quiz.qs.length, 3); assert.equal(quiz.plays, 3);
  assert.equal(quiz.qs[0], available[1]); assert.equal(quiz.qs[2], available[2]);
  assert.equal(new Set(quiz.qs.map(q => q.id)).size, 3);
  assert.ok(!quiz.qs.some(q => q.id === 'gone'));
});
