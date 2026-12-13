import { createBot } from '../src/bot.js';
import { exportQuestionPool } from '../src/core/export.js';
import { HISTORY_PLANS, historyCandidates, historyQuery } from '../src/sources/history-wikidata.js';

const bot = createBot();
const category = await bot.categories.bySlug('yakin-donem-tarihi');
const plan = HISTORY_PLANS.find(item => item.slug === category?.slug);
if (!category || !plan) throw new Error('Yakın dönem tarihi kategorisi bulunamadı.');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
for (const property of ['P19', 'P20', 'P569', 'P570', 'P27']) {
  const query = historyQuery(plan, 'leader', property, 100, 0);
  const response = await bot.knowledge.adapters.sparql.execute(query);
  const candidates = historyCandidates(plan, 'leader', response.results?.bindings || []);
  const result = await bot.knowledge.addCandidates(category, candidates);
  await bot.store.transaction(db => db.source_records.push({ adapter: 'wikidata-sparql', category_id: category.id,
    scope: 'leader', property, query, source_url: 'https://query.wikidata.org/', rows: candidates.length,
    imported: result.accepted.length, retrieved_at: new Date().toISOString() }));
  console.log(JSON.stringify({ property, accepted: result.accepted.length, duplicate: result.duplicate.length }));
  await wait(1200);
}
const current = await bot.store.load();
const byId = new Map(current.knowledge_items.map(fact => [fact.id, fact]));
const approved = current.questions.filter(question => question.category_id === category.id && question.status === 'approved');
const leaderCount = approved.filter(question => byId.get(question.knowledge_item_id)?.tags?.includes('leader')).length;
const desired = Math.max(0, 30 - leaderCount);
const replacedIds = approved.filter(question => question.difficulty === 'medium' && byId.get(question.knowledge_item_id)?.tags?.includes('battle'))
  .slice(0, desired).map(question => question.id);
await bot.store.transaction(db => {
  const facts = new Map(db.knowledge_items.map(fact => [fact.id, fact]));
  for (const question of db.questions.filter(item => replacedIds.includes(item.id))) {
    question.status = 'archived'; question.updated_at = new Date().toISOString();
    const fact = facts.get(question.knowledge_item_id);
    if (fact) { fact.is_active = false; fact.updated_at = question.updated_at; }
  }
});
const generated = await bot.questions.generate(category, { count: replacedIds.length, tag: 'leader' });
if (generated.approved < replacedIds.length) {
  const restoreIds = replacedIds.slice(generated.approved);
  await bot.store.transaction(db => {
    const facts = new Map(db.knowledge_items.map(fact => [fact.id, fact]));
    for (const question of db.questions.filter(item => restoreIds.includes(item.id))) {
      question.status = 'approved'; question.updated_at = new Date().toISOString();
      const fact = facts.get(question.knowledge_item_id);
      if (fact) { fact.is_active = true; fact.updated_at = question.updated_at; }
    }
  });
}
const refreshed = await bot.questions.refreshDistractors(category);
const difficulty = await bot.questions.rebalanceDifficulty(category);
const stats = await bot.questions.stats(category.id);
await exportQuestionPool(bot.store);
console.log(JSON.stringify({ replaced: replacedIds.length, generated: generated.approved, refreshed, difficulty, approved: stats.approved }));
