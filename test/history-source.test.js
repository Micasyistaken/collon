import test from 'node:test';
import assert from 'node:assert/strict';
import { HISTORY_PLANS, historyCandidates, historyQuery } from '../src/sources/history-wikidata.js';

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
  assert.match(query, /wdt:P585 \?object/);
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
    row('Q100', 'P585', '-0049-03-17T00:00:00Z', { itemLabel: 'Örnek çatışma' }),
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
