import { readFile } from 'node:fs/promises';
import { createBot } from '../src/bot.js';
import { SPORTS_PLANS } from '../src/sources/sports-wikidata.js';

const bot = createBot();
const db = await bot.store.load();
const sport = db.categories.find(category => category.name === 'Spor' && !category.parent_id && category.is_active);
if (!sport) throw new Error('Aktif Spor ana kategorisi yok.');
const children = db.categories.filter(category => category.parent_id === sport.id && category.is_active);
if (children.length !== 13 || SPORTS_PLANS.some(plan => !children.some(child => child.slug === plan.slug))) {
  throw new Error('Spor kategori ağacı kaynak planından sapmış.');
}
const facts = new Map(db.knowledge_items.map(item => [item.id, item]));
const seen = new Set();
const reports = [];
for (const child of children) {
  const questions = db.questions.filter(question => question.category_id === child.id && question.status === 'approved');
  const difficulty = { easy: 0, medium: 0, hard: 0 };
  const predicates = {};
  for (const question of questions) {
    const fact = facts.get(question.knowledge_item_id);
    if (!fact || fact.category_id !== child.id || fact.verification_status !== 'verified' || !fact.is_active ||
        !/^https:\/\/(www\.)?wikidata\.org\/wiki\/Q\d+$/.test(fact.source_url) ||
        (fact.expires_at && Date.parse(fact.expires_at) <= Date.now())) throw new Error(`${child.name}: kaynaksız veya geçersiz fact: ${question.id}`);
    const key = `${question.question.toLocaleLowerCase('tr-TR').trim()}|${question.correct_answer.toLocaleLowerCase('tr-TR').trim()}`;
    if (seen.has(key)) throw new Error(`${child.name}: yinelenen soru-cevap: ${question.id}`);
    seen.add(key);
    const options = [question.correct_answer, ...question.wrong_answers];
    if (options.length !== 4 || new Set(options).size !== 4) throw new Error(`${child.name}: yinelenen veya eksik şık: ${question.id}`);
    if (fact.predicate === 'doğum yılı' && question.wrong_answers.some(answer => Math.abs(Number(answer) - Number(question.correct_answer)) > 15)) {
      throw new Error(`${child.name}: bariz doğum yılı şıkkı: ${question.id}`);
    }
    difficulty[question.difficulty] = (difficulty[question.difficulty] || 0) + 1;
    predicates[fact.predicate] = (predicates[fact.predicate] || 0) + 1;
  }
  reports.push({ category: child.name, count: questions.length, difficulty, predicates });
}
console.log('sports provenance and uniqueness passed');
const insufficient = reports.filter(report => report.count < 200);
if (insufficient.length) {
  console.log(JSON.stringify(reports, null, 2));
  throw new Error(`200 soru hedefi eksik: ${insufficient.map(report => `${report.category} ${report.count}`).join(', ')}`);
}
console.log('sports pool audit passed');
const narrow = reports.filter(report => report.difficulty.easy < 20 || report.difficulty.medium < 50 || report.difficulty.hard < 30 ||
  Object.keys(report.predicates).length < 3 || Math.max(...Object.values(report.predicates)) > report.count * 0.55);
if (narrow.length) {
  console.log(JSON.stringify(reports, null, 2));
  throw new Error(`Zorluk veya ilişki çeşitliliği eksik: ${narrow.map(report => report.category).join(', ')}`);
}
console.log('sports diversity audit passed');
const exported = JSON.parse(await readFile(new URL('../dist/question-pool.json', import.meta.url), 'utf8'));
const exportIds = new Set(exported.questions.map(question => question.id));
for (const child of children) {
  for (const question of db.questions.filter(item => item.category_id === child.id && item.status === 'approved')) {
    if (!exportIds.has(question.id)) throw new Error(`${child.name}: soru statik havuzda yok: ${question.id}`);
  }
}
console.log('sports export audit passed');
