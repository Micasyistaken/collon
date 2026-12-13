import test from 'node:test';
import assert from 'node:assert/strict';
import { hydrateVerifiedPool, poolForCategory, drawQuestions, drawAvoidingSeen, makeSportQuiz } from '../dist/assets/question-pool.js';

const categories = [
  { id: 'c1', n: 'Spor', p: null },
  { id: 'c2', n: 'Futbol', p: 'c1' },
  { id: 'c3', n: 'Basketbol', p: 'c1' },
  { id: 'c4', n: 'Coğrafya', p: null }
];
const item = (id, name) => ({
  id, category_name: name, question: `${id} hakkında hangi bilgi doğrudur?`,
  options: ['A', 'B', 'C', 'D'], answer_index: 1, difficulty: 'medium',
  source_url: `https://www.wikidata.org/wiki/${id}`, source_knowledge_item_id: `ki_${id}`
});

test('sports parent draws from children while a child sees only its own verified questions', () => {
  const hydrated = hydrateVerifiedPool({ questions: [item('q1', 'Futbol'), item('q2', 'Basketbol'), item('q3', 'Futbol'), item('q4', 'Coğrafya')] }, categories);
  assert.deepEqual(poolForCategory(hydrated, 'c1').map(q => q.id), ['q1', 'q2', 'q3']);
  assert.deepEqual(poolForCategory(hydrated, 'c2').map(q => q.id), ['q1', 'q3']);
  assert.deepEqual(poolForCategory(hydrated, 'c3').map(q => q.id), ['q2']);
  assert.deepEqual(poolForCategory(hydrated, 'c4').map(q => q.id), ['q4']);
  assert.equal(hydrated[0].cat, 'c1');
  assert.equal(hydrated[0].sub, 'c2');
});

test('unsupported or unsourced export rows never become playable questions', () => {
  const bad = { ...item('bad', 'Futbol'), source_url: '' };
  const unknown = item('unknown', 'Varsayılan kategori');
  const hydrated = hydrateVerifiedPool({ questions: [bad, unknown, item('good', 'Futbol')] }, categories);
  assert.deepEqual(hydrated.map(q => q.id), ['good']);
});

test('draw chooses without replacement and can yield different sets', () => {
  const pool = [1, 2, 3, 4, 5].map(id => ({ id }));
  assert.deepEqual(drawQuestions(pool, 3, () => 0).map(q => q.id), [1, 2, 3]);
  assert.deepEqual(drawQuestions(pool, 3, () => 0.99).map(q => q.id), [5, 4, 3]);
  assert.equal(new Set(drawQuestions(pool, 5, () => 0.42).map(q => q.id)).size, 5);
});

test('a sports category gets a real ten-question entry card, including the parent category', () => {
  const available = Array.from({ length: 12 }, (_, index) => ({ id: `q${index}`, q: `Kaynaklı ${index}` }));
  const quiz = makeSportQuiz(categories[0], available, () => 0);
  assert.equal(quiz.id, 'pool-c1');
  assert.equal(quiz.cat, 'c1');
  assert.equal(quiz.qs.length, 10);
  assert.equal(quiz.qs[0].q, 'Kaynaklı 0');
  assert.equal(makeSportQuiz(categories[1], available.slice(0, 2)), null);
});

test('repeated quizzes draw unseen questions first and only recycle the oldest after exhaustion', () => {
  const pool = [1, 2, 3, 4].map(id => ({ id: `q${id}` }));
  assert.deepEqual(drawAvoidingSeen(pool, 2, { q1: 1, q2: 2 }, () => 0).map(q => q.id), ['q3', 'q4']);
  assert.deepEqual(drawAvoidingSeen(pool, 2, { q1: 1, q2: 2, q3: 3, q4: 4 }, () => 0).map(q => q.id), ['q1', 'q2']);
});
