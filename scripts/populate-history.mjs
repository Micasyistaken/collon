import { createBot } from '../src/bot.js';
import { exportQuestionPool } from '../src/core/export.js';
import { HISTORY_PLANS, historyCandidates, historyQuery } from '../src/sources/history-wikidata.js';

const flag = name => { const at = process.argv.indexOf(name); return at < 0 ? null : process.argv[at + 1]; };
const selectedSlug = flag('--category');
const target = Number(flag('--target') || 200);
if (!Number.isInteger(target) || target < 1 || target > 500) throw new Error('--target 1 ile 500 arasında olmalıdır.');
const bot = createBot();
await bot.categories.sync();
const categories = await bot.categories.list();
const history = categories.find(category => category.name === 'Tarih' && !category.parent_id && category.is_active);
if (!history) throw new Error('Tarih ana kategorisi bulunamadı.');
const children = categories.filter(category => category.parent_id === history.id && category.is_active);
if (children.length !== HISTORY_PLANS.length || HISTORY_PLANS.some(plan => !children.some(child => child.slug === plan.slug))) {
  throw new Error('Kaynak planı güncel Tarih alt kategorileriyle eşleşmiyor; kategori uydurulmayacak.');
}
const plans = selectedSlug ? HISTORY_PLANS.filter(plan => plan.slug === selectedSlug) : HISTORY_PLANS;
if (!plans.length) throw new Error('Bilinmeyen Tarih alt kategorisi.');

const reports = [];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
for (const plan of plans) {
  const category = children.find(child => child.slug === plan.slug);
  await bot.categories.configure(plan.slug, {
    knowledgeDescription: `${plan.label}: editoryal olarak sabitlenmiş Wikidata tarihî olay veya kişi ilişkileri.`,
    sourceQueries: [plan.label]
  });
  const report = { category: plan.label, slug: plan.slug, target, source_queries: 0, source_errors: [], accepted_facts: 0,
    duplicate_facts: 0, rejected_facts: 0, approved: 0, review: 0, rejected: 0, duplicate: 0, remaining: target };
  report.distractor_refresh = await bot.questions.refreshDistractors(category);
  const original = await bot.questions.stats(category.id);
  if (original.approved < target) {
    const generated = await bot.questions.generate(category, { count: target - original.approved });
    report.approved += generated.approved; report.review += generated.review;
    report.rejected += generated.rejected; report.duplicate += generated.duplicate;
  }
  const exhausted = new Set();
  for (let page = 0; page < 5; page += 1) {
    if ((await bot.questions.stats(category.id)).approved >= target) break;
    for (const scope of plan.scopes) {
      const properties = scope.kind === 'person' ? ['P19', 'P20', 'P569', 'P570', 'P27'] : ['P585', 'P276', 'P17'];
      for (const property of properties) {
        if (exhausted.has(`${scope.key}:${property}`)) continue;
        if ((await bot.questions.stats(category.id)).approved >= target && page > 0) break;
        const query = historyQuery(plan, scope.key, property, 100, page * 100);
        try {
          const response = await bot.knowledge.adapters.sparql.execute(query);
          const bindings = response.results?.bindings || [];
          if (bindings.length < 100) exhausted.add(`${scope.key}:${property}`);
          const candidates = historyCandidates(plan, scope.key, bindings);
          const ingestion = await bot.knowledge.addCandidates(category, candidates);
          await bot.store.transaction(db => db.source_records.push({ adapter: 'wikidata-sparql', category_id: category.id,
            scope: scope.key, property, query, source_url: 'https://query.wikidata.org/', rows: bindings.length,
            imported: ingestion.accepted.length, retrieved_at: new Date().toISOString() }));
          report.source_queries += 1;
          report.accepted_facts += ingestion.accepted.length;
          report.duplicate_facts += ingestion.duplicate.length;
          report.rejected_facts += ingestion.rejected.length;
          console.log(JSON.stringify({ category: plan.slug, scope: scope.key, property, page, rows: bindings.length, accepted: ingestion.accepted.length }));
        } catch (error) {
          report.source_errors.push({ scope: scope.key, property, page, error: error.message });
          console.error(JSON.stringify({ category: plan.slug, scope: scope.key, property, page, error: error.message }));
        }
        await wait(1200);
      }
    }
    const before = await bot.questions.stats(category.id);
    const generated = await bot.questions.generate(category, { count: Math.max(0, target - before.approved) });
    report.approved += generated.approved; report.review += generated.review;
    report.rejected += generated.rejected; report.duplicate += generated.duplicate;
    await bot.questions.deduplicate(category);
    const after = await bot.questions.stats(category.id);
    report.remaining = Math.max(0, target - after.approved);
    if (!report.remaining) break;
  }
  const refreshed = await bot.questions.refreshDistractors(category);
  report.distractor_refresh.repaired += refreshed.repaired;
  report.distractor_refresh.review = refreshed.review;
  report.difficulty = await bot.questions.rebalanceDifficulty(category);
  const stats = await bot.questions.stats(category.id);
  report.pool_approved = stats.approved;
  report.remaining = Math.max(0, target - stats.approved);
  reports.push(report);
  await exportQuestionPool(bot.store);
  console.log(JSON.stringify({ completed_category: report }));
}
console.log(JSON.stringify({ target_per_category: target, reports }, null, 2));
