import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createBot } from '../src/bot.js';
import { WikidataSourceAdapter } from '../src/sources/wikidata.js';
import { exportQuestionPool } from '../src/core/export.js';
import { questionText } from '../src/core/questions.js';

const workspace = async () => mkdtemp(join(tmpdir(), 'quizlora-bot-'));
const sourceFile = resolve('dist', 'index.html');
async function botFor(folder) {
  const bot = createBot({ dataFile: join(folder, 'store.json'), categories: { sourceUrl: 'http://127.0.0.1:1/unavailable', localFile: sourceFile } });
  await bot.categories.sync(); return bot;
}
const fact = (subject, object, predicate = 'başkent') => ({ subject, entity: subject, predicate, object, source_name: 'Test primary source', source_url: `https://example.test/${encodeURIComponent(subject)}`, source_type: 'manual', confidence_score: 0.99 });

test('a year already present in the subject is removed from the question, not the fact', () => {
  const item=fact('Örnek Muharebe (MÖ 338)','MÖ 338','olay yılı');
  assert.equal(questionText(item),'Örnek Muharebe hangi yılda gerçekleşmiştir?');
  assert.equal(item.subject,'Örnek Muharebe (MÖ 338)');
});

test('current Quizlora categories are discovered from the public bundle', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const categories = await bot.categories.list();
  assert.ok(categories.some((category) => category.name === 'Coğrafya'));
  assert.ok(categories.some((category) => category.name === 'Ülkeler ve başkentler'));
});

test('same relation is idempotent and facts without provenance are rejected', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const category = await bot.categories.bySlug('coğrafya');
  const first = await bot.knowledge.addCandidates(category, [fact('Türkiye', 'Ankara'), fact('Türkiye', 'Ankara'), { subject: 'X', predicate: 'başkent', object: 'Y' }]);
  assert.equal(first.accepted.length, 1); assert.equal(first.duplicate.length, 1); assert.equal(first.rejected.length, 1);
});

test('only verified, non-expired facts make approved questions with same-class distractors', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const category = await bot.categories.bySlug('coğrafya');
  await bot.knowledge.addCandidates(category, [fact('Türkiye', 'Ankara'), fact('Fransa', 'Paris'), fact('İtalya', 'Roma'), fact('Japonya', 'Tokyo')]);
  const generated = await bot.questions.generate(category, { count: 2 });
  assert.equal(generated.approved, 2);
  const generatedAgain = await bot.questions.generate(category, { count: 2 });
  assert.equal(generatedAgain.approved, 2, 'other relations may still be produced, but no relation is repeated');
  const db = await bot.store.load();
  assert.equal(new Set(db.questions.map((question) => question.question_key)).size, db.questions.length);
  db.knowledge_items.forEach((item) => { item.expires_at = '2000-01-01T00:00:00.000Z'; }); await bot.store.save();
  assert.equal((await bot.questions.generate(category, { count: 1 })).approved, 0);
});

test('quiz selection favors the requested difficulty and tracks usage', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const category = await bot.categories.bySlug('coğrafya');
  await bot.knowledge.addCandidates(category, [fact('Türkiye', 'Ankara'), fact('Fransa', 'Paris'), fact('İtalya', 'Roma'), fact('Japonya', 'Tokyo')]);
  await bot.questions.generate(category, { count: 4 });
  const db = await bot.store.load(); db.questions.forEach((question, index) => { question.difficulty = index < 2 ? 'easy' : 'medium'; }); await bot.store.save();
  const quiz = await bot.quizzes.generate(category, { count: 2, difficultyDistribution: { easy: 2 } });
  assert.equal(quiz.actual_count, 2); assert.ok(quiz.questions.every((question) => question.difficulty === 'easy'));
  assert.ok((await bot.store.load()).questions.some((question) => question.times_used > 0));
});

test('ambiguous multi-valued Wikidata claims are not turned into quiz facts', async () => {
  const adapter = new WikidataSourceAdapter();
  adapter.labels = async (ids) => Object.fromEntries(ids.map((value) => [value, value]));
  const facts = await adapter.extractFacts({ id: 'QX', labels: { tr: { value: 'Örnek ülke' } }, claims: { P36: [
    { rank: 'normal', mainsnak: { snaktype: 'value', datavalue: { value: { id: 'Qold' } } } },
    { rank: 'normal', mainsnak: { snaktype: 'value', datavalue: { value: { id: 'Qnew' } } } }
  ] } });
  assert.equal(facts.length, 0);
});

test('browser export carries the verified fact source URL and category identity', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const category = await bot.categories.bySlug('futbol');
  await bot.knowledge.addCandidates(category, [fact('A', 'X'), fact('B', 'Y'), fact('C', 'Z'), fact('D', 'W')]);
  await bot.questions.generate(category, { count: 1 });
  const output = join(folder, 'pool.json');
  await exportQuestionPool(bot.store, output);
  const payload = JSON.parse(await readFile(output, 'utf8'));
  const db = await bot.store.load();
  const linkedFact = db.knowledge_items.find(item => item.id === payload.questions[0].source_knowledge_item_id);
  assert.equal(payload.questions.length, 1);
  assert.equal(payload.questions[0].category_name, 'Futbol');
  assert.equal(payload.questions[0].source_url, linkedFact.source_url);
});

test('sports source difficulty survives ingestion and reaches approved question', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const category = await bot.categories.bySlug('futbol');
  await bot.knowledge.addCandidates(category, ['A', 'B', 'C', 'D'].map((subject, index) => ({ ...fact(subject, String(index), 'doğum yılı'), difficulty: 'hard' })));
  await bot.questions.generate(category, { count: 1 });
  const db = await bot.store.load();
  assert.equal(db.questions[0].difficulty, 'hard');
  assert.match(db.questions[0].question, /hangi yılda doğmuştur\?/);
});

test('birth-year distractors stay near the sourced year instead of spanning centuries', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const category = await bot.categories.bySlug('tenis');
  const years = [1980, 1981, 1982, 1983, 1900, 1901, 1902, 1903];
  await bot.knowledge.addCandidates(category, years.map((year, index) => fact(`Oyuncu ${index}`, String(year), 'doğum yılı')));
  await bot.questions.generate(category, { count: years.length });
  const db = await bot.store.load();
  const questions = db.questions.filter(item => item.category_id === category.id);
  assert.equal(questions.length, years.length);
  for (const question of questions) {
    assert.ok(question.wrong_answers.every(answer => Math.abs(Number(answer) - Number(question.correct_answer)) <= 15), question.question);
  }
});

test('historical event years use sourced, era-plausible distractors', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const category = await bot.categories.bySlug('ilk-cag');
  const years = ['MÖ 49', 'MÖ 48', 'MÖ 47', 'MÖ 46', '1200', '1201', '1202', '1203'];
  await bot.knowledge.addCandidates(category, years.map((year, index) => fact(`Savaş ${index}`, year, 'olay yılı')));
  await bot.questions.generate(category, { count: years.length });
  const db = await bot.store.load();
  const questions = db.questions.filter(item => item.category_id === category.id);
  assert.equal(questions.length, years.length);
  for (const question of questions) {
    assert.match(question.question, /hangi yılda gerçekleşmiştir\?/);
    assert.ok(question.wrong_answers.every(answer => answer.startsWith('MÖ ') === question.correct_answer.startsWith('MÖ ')), question.question);
  }
});

test('source-backed history questions start as a properly capitalized sentence', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const category = await bot.categories.bySlug('kesifler-tarihi');
  await bot.knowledge.addCandidates(category, ['Paris', 'Londra', 'Roma', 'Berlin'].map((city, index) =>
    fact(`tarihî kâşif Örnek ${index}`, city, 'ölüm yeri')));
  await bot.questions.generate(category, { count: 1 });
  const db = await bot.store.load();
  assert.match(db.questions.find(item => item.category_id === category.id).question, /^Tarihî kâşif/);
});

test('targeted generation can choose a reviewed history scope while retaining sourced distractors', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const category = await bot.categories.bySlug('yakin-donem-tarihi');
  const candidates = ['Paris', 'Londra', 'Roma', 'Berlin'].flatMap((city, index) => [
    { ...fact(`Lider ${index}`, city, 'doğum yeri'), tags: ['leader'] },
    { ...fact(`Savaşçı ${index}`, city, 'doğum yeri'), tags: ['battle'] }
  ]);
  await bot.knowledge.addCandidates(category, candidates);
  const result = await bot.questions.generate(category, { count: 4, tag: 'leader' });
  assert.equal(result.approved, 4);
  const db = await bot.store.load();
  assert.ok(db.questions.every(question => question.question.startsWith('Lider ')));
});

test('existing birth-year questions can refresh implausible distractors without losing their fact link', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const category = await bot.categories.bySlug('tenis');
  await bot.knowledge.addCandidates(category, [1980, 1981, 1982, 1983, 1900].map((year, index) => fact(`Oyuncu ${index}`, String(year), 'doğum yılı')));
  await bot.questions.generate(category, { count: 4 });
  const db = await bot.store.load();
  const original = db.questions.find(question => question.correct_answer === '1980');
  const linkedFactId = original.knowledge_item_id;
  original.wrong_answers = ['1900', '1901', '1902'];
  await bot.store.save();
  const result = await bot.questions.refreshDistractors(category);
  assert.ok(result.repaired >= 1);
  assert.equal(original.knowledge_item_id, linkedFactId);
  assert.equal(original.status, 'approved');
  assert.ok(original.wrong_answers.every(answer => Math.abs(Number(answer) - 1980) <= 15));
});

test('difficulty calibration gives every populated sports pool meaningful easy and hard coverage', async (t) => {
  const folder = await workspace(); t.after(() => rm(folder, { recursive: true, force: true }));
  const bot = await botFor(folder); const category = await bot.categories.bySlug('voleybol');
  const candidates = Array.from({ length: 20 }, (_, index) => fact(`Sporcu ${index}`, `Yanıt ${index}`,
    index < 10 ? 'vatandaşı olduğu ülke' : 'doğum yeri'));
  const added = await bot.knowledge.addCandidates(category, candidates);
  const db = await bot.store.load();
  db.questions.push(...added.accepted.map((item, index) => ({ id: `q${index}`, category_id: category.id,
    knowledge_item_id: item.id, status: 'approved', difficulty: 'medium' })));
  await bot.store.save();
  const report = await bot.questions.rebalanceDifficulty(category);
  assert.deepEqual(report, { easy: 2, medium: 15, hard: 3 });
  const byId = new Map(db.knowledge_items.map(item => [item.id, item]));
  assert.ok(db.questions.filter(question => question.difficulty === 'easy').every(question => byId.get(question.knowledge_item_id).predicate === 'vatandaşı olduğu ülke'));
  assert.ok(db.questions.filter(question => question.difficulty === 'hard').every(question => byId.get(question.knowledge_item_id).predicate === 'doğum yeri'));
});
