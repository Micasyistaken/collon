import { createBot } from '../src/bot.js';
import { exportQuestionPool } from '../src/core/export.js';
import { pruneDuplicateHistoryClaims } from '../src/core/history-claims.js';

const target = 200;
const bot = createBot();
const categories = await bot.categories.list();
const history = categories.find(category => category.name === 'Tarih' && !category.parent_id);
if (!history) throw new Error('Tarih kategorisi bulunamadı.');
const children = categories.filter(category => category.parent_id === history.id && category.is_active);
const categoryIds = new Set(children.map(category => category.id));
const pruned = await bot.store.transaction(db => pruneDuplicateHistoryClaims(db, categoryIds));
const reports = [];
for (const category of children) {
  const before = await bot.questions.stats(category.id);
  const generated = before.approved < target ? await bot.questions.generate(category, { count: target - before.approved }) : null;
  const refreshed = await bot.questions.refreshDistractors(category);
  const afterRefresh = await bot.questions.stats(category.id);
  const toppedUp = afterRefresh.approved < target ? await bot.questions.generate(category, { count: target - afterRefresh.approved }) : null;
  const difficulty = await bot.questions.rebalanceDifficulty(category);
  const after = await bot.questions.stats(category.id);
  reports.push({ category: category.name, approved: after.approved, remaining: Math.max(0, target - after.approved),
    generated: (generated?.approved || 0) + (toppedUp?.approved || 0), duplicate: (generated?.duplicate || 0) + (toppedUp?.duplicate || 0),
    review: after.review, refreshed, difficulty });
}
await exportQuestionPool(bot.store);
console.log(JSON.stringify({ pruned, reports }, null, 2));
