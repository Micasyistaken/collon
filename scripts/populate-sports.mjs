import { createBot } from '../src/bot.js';
import { exportQuestionPool } from '../src/core/export.js';
import { SPORTS_PLANS, sportsCandidates, sportsQuery } from '../src/sources/sports-wikidata.js';

const flag = name => { const at = process.argv.indexOf(name); return at < 0 ? null : process.argv[at + 1]; };
const selectedSlug = flag('--category');
const target = Number(flag('--target') || 200);
if (!Number.isInteger(target) || target < 1 || target > 500) throw new Error('--target 1 ile 500 arasında olmalıdır.');
const bot = createBot();
await bot.categories.sync();
const categories = await bot.categories.list();
const sport = categories.find(category => category.name === 'Spor' && !category.parent_id);
if (!sport) throw new Error('Spor ana kategorisi bulunamadı.');
const children = categories.filter(category => category.parent_id === sport.id);
if (children.length !== SPORTS_PLANS.length || SPORTS_PLANS.some(plan => !children.some(child => child.slug === plan.slug))) {
  throw new Error('Kaynak planı güncel Spor alt kategorileriyle eşleşmiyor; kategori uydurulmayacak.');
}
const plans = selectedSlug ? SPORTS_PLANS.filter(plan => plan.slug === selectedSlug) : SPORTS_PLANS;
if (!plans.length) throw new Error('Bilinmeyen Spor alt kategorisi.');

const reports = [];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
for (const plan of plans) {
  const category = children.find(child => child.slug === plan.slug);
  await bot.categories.configure(plan.slug, {
    knowledgeDescription: `${plan.label}: yalnızca Wikidata üzerinde doğrulanabilen tarihsel sporcu ilişkileri.`,
    sourceQueries: [plan.label]
  });
  const report = { category: plan.label, slug: plan.slug, target, source_queries: 0, source_errors: [], accepted_facts: 0,
    duplicate_facts: 0, rejected_facts: 0, approved: 0, review: 0, rejected: 0, duplicate: 0, remaining: target };
  report.distractor_refresh = await bot.questions.refreshDistractors(category);
  let existing = await bot.questions.stats(category.id);
  if (existing.approved < target) {
    const generated = await bot.questions.generate(category, { count: target - existing.approved });
    report.approved += generated.approved; report.review += generated.review;
    report.rejected += generated.rejected; report.duplicate += generated.duplicate;
  }
  const properties = ['P19', 'P569', 'P27', ...(plan.kind === 'league' || ['futbol', 'basketbol', 'voleybol', 'olimpiyatlar', 'dunya-kupasi'].includes(plan.slug) ? ['P413', 'P1532'] : [])];
  for (let page = 0; page < 3; page += 1) {
    if ((await bot.questions.stats(category.id)).approved >= target) break;
    for (const property of properties) {
      const query = sportsQuery(plan, property, 100, page * 100);
      try {
        const response = await bot.knowledge.adapters.sparql.execute(query);
        const bindings = response.results?.bindings || [];
        const candidates = sportsCandidates(plan, bindings);
        const ingestion = await bot.knowledge.addCandidates(category, candidates);
        await bot.store.transaction(db => db.source_records.push({ adapter: 'wikidata-sparql', category_id: category.id,
          property, query, source_url: 'https://query.wikidata.org/', rows: bindings.length, imported: ingestion.accepted.length,
          retrieved_at: new Date().toISOString() }));
        report.source_queries += 1;
        report.accepted_facts += ingestion.accepted.length;
        report.duplicate_facts += ingestion.duplicate.length;
        report.rejected_facts += ingestion.rejected.length;
        console.log(JSON.stringify({ category: plan.slug, property, page, rows: bindings.length, accepted: ingestion.accepted.length }));
      } catch (error) {
        report.source_errors.push({ property, page, error: error.message });
        console.error(JSON.stringify({ category: plan.slug, property, page, error: error.message }));
      }
      await wait(1200);
    }
    // Familiar names supply the easy tier; date/place details and lesser-known names supply harder tiers.
    if (page === 0) {
      try {
        const query = sportsQuery(plan, 'P27', 60, 0, 80);
        const response = await bot.knowledge.adapters.sparql.execute(query);
        const ingestion = await bot.knowledge.addCandidates(category, sportsCandidates(plan, response.results?.bindings || []));
        report.source_queries += 1;
        report.accepted_facts += ingestion.accepted.length;
        report.duplicate_facts += ingestion.duplicate.length;
        report.rejected_facts += ingestion.rejected.length;
        console.log(JSON.stringify({ category: plan.slug, property: 'P27-easy', accepted: ingestion.accepted.length }));
      } catch (error) {
        report.source_errors.push({ property: 'P27-easy', page, error: error.message });
      }
    }
    const before = await bot.questions.stats(category.id);
    const generation = await bot.questions.generate(category, { count: Math.max(0, target - before.approved) });
    report.approved += generation.approved;
    report.review += generation.review;
    report.rejected += generation.rejected;
    report.duplicate += generation.duplicate;
    await bot.questions.deduplicate(category);
    const after = await bot.questions.stats(category.id);
    report.remaining = Math.max(0, target - after.approved);
    if (!report.remaining) break;
  }
  const finalRefresh = await bot.questions.refreshDistractors(category);
  report.distractor_refresh.repaired += finalRefresh.repaired;
  report.distractor_refresh.review = finalRefresh.review;
  report.difficulty = await bot.questions.rebalanceDifficulty(category);
  const stats = await bot.questions.stats(category.id);
  report.pool_approved = stats.approved;
  report.remaining = Math.max(0, target - stats.approved);
  reports.push(report);
  await exportQuestionPool(bot.store);
  console.log(JSON.stringify({ completed_category: report }));
}
console.log(JSON.stringify({ target_per_category: target, reports }, null, 2));
