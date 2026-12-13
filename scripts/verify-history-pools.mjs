import { readFile } from 'node:fs/promises';
import { createBot } from '../src/bot.js';
import { HISTORY_PLANS } from '../src/sources/history-wikidata.js';

const bot = createBot();
const db = await bot.store.load();
const history = db.categories.find(category => category.name === 'Tarih' && !category.parent_id && category.is_active);
if (!history) throw new Error('Aktif Tarih ana kategorisi yok.');
const children = db.categories.filter(category => category.parent_id === history.id && category.is_active);
if (children.length !== HISTORY_PLANS.length || HISTORY_PLANS.some(plan => !children.some(child => child.slug === plan.slug))) {
  throw new Error('Tarih kategori ağacı kaynak planından sapmış.');
}
const facts = new Map(db.knowledge_items.map(item => [item.id, item]));
const seen = new Set();
const seenClaims = new Set();
const reports = [];
const historicalYear = value => String(value).startsWith('MÖ ') ? -Number(String(value).slice(3)) : Number(value);
for (const child of children) {
  const questions = db.questions.filter(question => question.category_id === child.id && question.status === 'approved');
  const difficulty = { easy: 0, medium: 0, hard: 0 };
  const predicates = {};
  const scopes = {};
  for (const question of questions) {
    const fact = facts.get(question.knowledge_item_id);
    if (!fact || fact.category_id !== child.id || fact.verification_status !== 'verified' || !fact.is_active ||
        !/^https:\/\/(www\.)?wikidata\.org\/wiki\/Q\d+$/.test(fact.source_url) ||
        (fact.expires_at && Date.parse(fact.expires_at) <= Date.now())) throw new Error(`${child.name}: kaynaksız veya geçersiz olgu: ${question.id}`);
    const key = `${question.question.toLocaleLowerCase('tr-TR').trim()}|${question.correct_answer.toLocaleLowerCase('tr-TR').trim()}`;
    if (seen.has(key)) throw new Error(`${child.name}: yinelenen soru-cevap: ${question.id}`);
    seen.add(key);
    const claimKey = `${fact.external_id}|${fact.predicate}`;
    if (seenClaims.has(claimKey)) throw new Error(`${child.name}: kategoriler arası aynı tarihsel olgu: ${question.id}`);
    seenClaims.add(claimKey);
    const options = [question.correct_answer, ...question.wrong_answers];
    if (options.length !== 4 || new Set(options).size !== 4) throw new Error(`${child.name}: yinelenen veya eksik şık: ${question.id}`);
    if (/Battle of|Battle off|Siege of/.test(question.question) || /^\p{Ll}/u.test(question.question)) throw new Error(`${child.name}: yerelleştirilmemiş soru: ${question.id}`);
    const yearWindow = { 'doğum yılı': 15, 'ölüm yılı': 30, 'olay yılı': 100 }[fact.predicate];
    if (yearWindow && question.wrong_answers.some(answer => !Number.isInteger(historicalYear(answer)) ||
      Math.sign(historicalYear(answer)) !== Math.sign(historicalYear(question.correct_answer)) ||
      Math.abs(historicalYear(answer) - historicalYear(question.correct_answer)) > yearWindow)) {
      throw new Error(`${child.name}: bariz yıl şıkkı: ${question.id}`);
    }
    difficulty[question.difficulty] = (difficulty[question.difficulty] || 0) + 1;
    predicates[fact.predicate] = (predicates[fact.predicate] || 0) + 1;
    scopes[fact.tags?.[1] || 'unknown'] = (scopes[fact.tags?.[1] || 'unknown'] || 0) + 1;
  }
  reports.push({ category: child.name, count: questions.length, difficulty, predicates, scopes });
}
const insufficient = reports.filter(report => report.count !== 200);
if (insufficient.length) {
  console.log(JSON.stringify(reports, null, 2));
  throw new Error(`200 soru hedefi eksik: ${insufficient.map(report => `${report.category} ${report.count}`).join(', ')}`);
}
console.log('history pool audit passed');
const narrow = reports.filter(report => {
  const plan = HISTORY_PLANS.find(item => item.label === report.category);
  return report.difficulty.easy < 20 || report.difficulty.medium < 50 || report.difficulty.hard < 30 ||
    Object.keys(report.predicates).length < 3 || Math.max(...Object.values(report.predicates)) > report.count * 0.55 ||
    (plan.scopes.length > 1 && Object.values(report.scopes).filter(count => count >= 10).length < 2) ||
    (plan.slug === 'yakin-donem-tarihi' && (report.scopes.leader || 0) < 20);
});
if (narrow.length) {
  console.log(JSON.stringify(reports, null, 2));
  throw new Error(`Zorluk veya ilişki çeşitliliği eksik: ${narrow.map(report => report.category).join(', ')}`);
}
const exported = JSON.parse(await readFile(new URL('../dist/question-pool.json', import.meta.url), 'utf8'));
const exportIds = new Set(exported.questions.map(question => question.id));
for (const child of children) {
  for (const question of db.questions.filter(item => item.category_id === child.id && item.status === 'approved')) {
    if (!exportIds.has(question.id)) throw new Error(`${child.name}: soru statik havuzda yok: ${question.id}`);
  }
}
console.log('history provenance and diversity passed');
console.log(JSON.stringify(reports));
