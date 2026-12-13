import { createBot } from '../src/bot.js';
import { exportQuestionPool } from '../src/core/export.js';
import { localizeHistorySubject } from '../src/core/history-labels.js';

const bot = createBot();
const db = await bot.store.load();
const history = db.categories.find(category => category.name === 'Tarih' && !category.parent_id);
if (!history) throw new Error('Tarih kategorisi yok.');
const categoryIds = new Set(db.categories.filter(category => category.parent_id === history.id).map(category => category.id));
const facts = new Map(db.knowledge_items.map(fact => [fact.id, fact]));
let changed = 0;
await bot.store.transaction(state => {
  for (const question of state.questions.filter(item => categoryIds.has(item.category_id))) {
    const fact = facts.get(question.knowledge_item_id);
    if (!fact?.entity) continue;
    const revised = localizeHistorySubject(question.question, fact.entity);
    if (revised === question.question) continue;
    question.question = revised;
    question.updated_at = new Date().toISOString();
    changed += 1;
  }
});
await exportQuestionPool(bot.store);
console.log(`history labels localized: ${changed}`);
