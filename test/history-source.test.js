import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HISTORY_PLANS, historyCandidates, historyQuery, yearOf } from '../src/sources/history-wikidata.js';

const row = (entity, property, object, extra = {}) => ({
  item: { value: `http://www.wikidata.org/entity/${entity}` },
  itemLabel: { value: extra.itemLabel || 'Örnek savaş' },
  property: { value: `http://www.wikidata.org/prop/direct/${property}` },
  object: { value: object }, objectLabel: { value: extra.objectLabel || object },
  sitelinks: { value: String(extra.sitelinks ?? 30) }
});

test('history plan matches the nine synced subcategories', () => {
  assert.deepEqual(HISTORY_PLANS.map(plan => plan.slug), [
    'ilk-cag', 'orta-cag', 'osmanli-tarihi', 'turkiye-cumhuriyeti-tarihi',
    'dunya-savaslari', 'yakin-donem-tarihi', 'kesifler-tarihi',
    'tarihi-sahsiyetler', 'avrupa-tarihi'
  ]);
});

test('history query pins an editorial scope and one allowed property', () => {
  const query = historyQuery(HISTORY_PLANS[0], 'battle', 'P585', 100, 0);
  assert.match(query, /wdt:P31 wd:Q178561/);
  assert.match(query, /YEAR\(\?date\) < 500/);
  assert.match(query, /psv:P585 \?node/);
  assert.match(query, /\?precision >= 9/);
  assert.doesNotMatch(query, /VALUES \?property/);
  assert.throws(() => historyQuery(HISTORY_PLANS[0], 'battle', 'P999999'));
});

test('Ottoman pool includes non-sultan figures to avoid a 45-person ceiling', () => {
  const plan = HISTORY_PLANS.find(item => item.slug === 'osmanli-tarihi');
  const query = historyQuery(plan, 'statesman', 'P19', 100, 0);
  assert.match(query, /wdt:P106 \?occupation/);
  assert.match(query, /wd:Q12560/);
});

test('modern-history leaders come from a pinned entity list, not a global politician scan', () => {
  const plan = HISTORY_PLANS.find(item => item.slug === 'yakin-donem-tarihi');
  const query = historyQuery(plan, 'leader', 'P19', 100, 0);
  assert.match(query, /VALUES \?item \{ wd:Q9696/);
  assert.doesNotMatch(query, /wdt:P106 \?occupation/);
});

test('history candidates preserve source and reject ambiguous or QID-only answers', () => {
  const plan = HISTORY_PLANS[0];
  const candidates = historyCandidates(plan, 'battle', [
    row('Q100', 'P585', '-0048-03-17T00:00:00Z', { itemLabel: 'Örnek çatışma' }),
    row('Q101', 'P17', 'http://www.wikidata.org/entity/Q43', { itemLabel: 'Başka çatışma', objectLabel: 'Türkiye' }),
    row('Q101', 'P17', 'http://www.wikidata.org/entity/Q142', { itemLabel: 'Başka çatışma', objectLabel: 'Fransa' }),
    row('Q102', 'P276', 'http://www.wikidata.org/entity/Q90', { itemLabel: 'Bir savaş', objectLabel: 'Q90' })
  ]);
  assert.equal(candidates.length, 1);
  assert.equal(candidates[0].object, 'MÖ 49');
  assert.equal(candidates[0].predicate, 'olay yılı');
  assert.equal(candidates[0].source_url, 'https://www.wikidata.org/wiki/Q100');
  assert.ok(['easy', 'medium', 'hard'].includes(candidates[0].difficulty));
});

test('SPARQL years become civil BC years, undo calendar conversion and refuse vague dates', () => {
  const julian = 'http://www.wikidata.org/entity/Q1985786', year = { precision: 9, calendar: julian }, exact = { precision: 11, calendar: julian };
  assert.equal(yearOf('-0489-09-07T00:00:00Z', exact), 'MÖ 490'); // Maraton
  assert.equal(yearOf('-0309-01-01T00:00:00Z', year), 'MÖ 310');
  assert.equal(yearOf('0000-06-01T00:00:00Z', year), 'MÖ 1');
  assert.equal(yearOf('0001-06-01T00:00:00Z', year), '1');
  assert.equal(yearOf('-0106-12-31T00:00:00Z', exact), 'MÖ 106'); // Cicero: 3 Ocak MÖ 106 (Jülyen)
  assert.equal(yearOf('-0042-12-05T00:00:00Z', exact), 'MÖ 43');
  assert.equal(yearOf('1453-06-07T00:00:00Z', exact), '1453');
  assert.equal(yearOf('-0480-01-01T00:00:00Z', { precision: 8, calendar: julian }), null);
  assert.equal(yearOf('2001-01-01T00:00:00Z'), '2001');
});

test('published BC answers match the reviewed source years', () => {
  const pool = JSON.parse(readFileSync(new URL('../dist/question-pool.json', import.meta.url), 'utf8')).questions;
  const reviewed = JSON.parse(readFileSync(new URL('./fixtures/bc-years.json', import.meta.url), 'utf8'));
  const bc = pool.filter(q => /^MÖ \d+$/.test(q.options[q.answer_index]));
  assert.ok(bc.length >= 40);
  for (const q of bc) {
    const want = reviewed[q.source_knowledge_item_id];
    assert.ok(want, `kaynakla karşılaştırılmamış MÖ sorusu: ${q.question}`);
    assert.equal(q.options[q.answer_index], want.year, q.question);
    assert.equal(new Set(q.options).size, 4, q.question);
  }
});
