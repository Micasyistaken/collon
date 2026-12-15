export function hydrateVerifiedPool(payload, categories) {
  const byName = new Map(categories.map(category => [category.n, category]));
  const byId = new Map(categories.map(category => [category.id, category]));
  // Capital and currency rows are filed under Geography itself; they belong to its countries topic.
  const countries = byName.get('Ülkeler ve başkentler');
  const ids = new Set();
  const result = [];
  for (const row of payload?.questions || []) {
    const category = byName.get(row.category_name);
    if (!category || !row.id || ids.has(row.id) || !row.source_knowledge_item_id ||
        !/^https:\/\//.test(row.source_url || '') || !row.question ||
        !Array.isArray(row.options) || row.options.length !== 4 ||
        new Set(row.options).size !== 4 || !Number.isInteger(row.answer_index) ||
        row.answer_index < 0 || row.answer_index > 3) continue;
    const main = category.p ? byId.get(category.p) : category;
    if (!main) continue;
    ids.add(row.id);
    result.push({ id: row.id, q: row.question, o: row.options, a: row.answer_index,
      e: row.explanation || `Kaynak: ${row.source_url}`,
      d: { easy: 1, medium: 2, hard: 3 }[row.difficulty] || 2,
      cat: main.id, sub: countries && category.n === 'Coğrafya' ? countries.id : category.id, source_url: row.source_url });
  }
  return result;
}

export function poolForCategory(pool, categoryId) {
  return pool.filter(question => question.sub === categoryId || question.cat === categoryId);
}

export function drawQuestions(pool, count, random = Math.random) {
  const remaining = [...pool];
  const selected = [];
  while (selected.length < count && remaining.length) {
    const index = Math.max(0, Math.min(remaining.length - 1, Math.floor(random() * remaining.length)));
    selected.push(remaining.splice(index, 1)[0]);
  }
  return selected;
}

export function makeVerifiedQuiz(category, available, random = Math.random) {
  if (!category || available.length < 10) return null;
  return { id: `pool-${category.id}`, t: `${category.n} ${category.p ? 'Bilgi Testi' : 'Karma Testi'}`,
    cat: category.id, ver: 1, feat: false, plays: 0, at: Date.now(), st: 'yayin',
    qs: drawQuestions(available, 10, random) };
}

// Ready quizzes are stored in the browser: corrected records replace their old copy, withdrawn ones give way to another question.
export function refreshVerifiedQuiz(quiz, available, random = Math.random) {
  const byId = new Map(available.map(question => [question.id, question]));
  const used = new Set(quiz.qs.map(question => question.id));
  const spare = drawQuestions(available.filter(question => !used.has(question.id)), quiz.qs.length, random);
  quiz.qs = quiz.qs.map(question => byId.get(question.id) || spare.shift()).filter(Boolean);
  return quiz;
}

export const makeSportQuiz = makeVerifiedQuiz;

export function drawAvoidingSeen(pool, count, seen = {}, random = Math.random) {
  const unused = pool.filter(question => !seen[question.id]);
  const first = drawQuestions(unused, count, random);
  if (first.length >= count) return first;
  const oldest = pool.filter(question => seen[question.id])
    .sort((a, b) => seen[a.id] - seen[b.id]);
  return first.concat(drawQuestions(oldest.slice(0, count - first.length), count - first.length, random));
}

// General knowledge borrows every geography question and the easy ones from topics that are not local to one league or country.
const LOCAL = new Set(['Süper Lig', 'Osmanlı tarihi', 'Türkiye Cumhuriyeti tarihi', 'Tarihi şahsiyetler', 'Yakın dönem tarihi']);
export function generalMix(pool, categories) {
  const name = new Map(categories.map(category => [category.id, category.n]));
  return pool.filter(question => name.get(question.cat) === 'Coğrafya' || (question.d === 1 && !LOCAL.has(name.get(question.sub))));
}

// A quiz whose title promises one kind of question only gets that kind.
const TITLE_RULES = { q5: question => /başkent/.test(question.q) };
export const quizPool = (quiz, available) => TITLE_RULES[quiz.id] ? available.filter(TITLE_RULES[quiz.id]) : available;

// Catalogue quizzes get sourced questions as soon as their topic has ten; the rest stay hidden.
export function fillCatalogQuizzes(quizzes, poolOfQuiz, isPlaceholder, random = Math.random) {
  const filled = [];
  for (const quiz of quizzes) {
    if (quiz.qs.length && !quiz.qs.some(isPlaceholder)) continue;
    const available = quizPool(quiz, poolOfQuiz(quiz));
    if (available.length < 10) continue;
    quiz.qs = drawQuestions(available, 10, random);
    quiz.ver = (quiz.ver || 0) + 1;
    filled.push(quiz.id);
  }
  return filled;
}
