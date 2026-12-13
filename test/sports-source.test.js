import test from 'node:test';
import assert from 'node:assert/strict';
import { sportsCandidates, sportsQuery, SPORTS_PLANS } from '../src/sources/sports-wikidata.js';

const row = (person, property, object, extra = {}) => ({
  person: { value: `http://www.wikidata.org/entity/${person}` },
  personLabel: { value: extra.personLabel || 'Örnek sporcu' },
  property: { value: `http://www.wikidata.org/prop/direct/${property}` },
  object: { value: object }, objectLabel: { value: extra.objectLabel || object },
  sitelinks: { value: String(extra.sitelinks ?? 40) },
  ...(extra.clubLabel ? { clubLabel: { value: extra.clubLabel } } : {})
});

test('sports plans cover exactly the thirteen synced sports children', () => {
  assert.deepEqual(SPORTS_PLANS.map(plan => plan.slug), [
    'futbol', 'basketbol', 'voleybol', 'olimpiyatlar', 'motor-sporlari', 'tenis',
    'super-lig', 'premier-league', 'la-liga', 'serie-a', 'bundesliga', 'ligue-1', 'dunya-kupasi'
  ]);
});

test('sports facts reject ambiguous values and carry claim provenance and graded difficulty', () => {
  const plan = { slug: 'premier-league', kind: 'league', label: 'Premier League' };
  const candidates = sportsCandidates(plan, [
    row('Q10', 'P19', 'Paris', { clubLabel: 'Arsenal', sitelinks: 120 }),
    row('Q10', 'P27', 'France', { clubLabel: 'Arsenal', objectLabel: 'Fransa', sitelinks: 120 }),
    row('Q10', 'P27', 'England', { clubLabel: 'Arsenal', objectLabel: 'İngiltere', sitelinks: 120 }),
    row('Q10', 'P569', '1980-08-18T00:00:00Z', { clubLabel: 'Arsenal', sitelinks: 120 }),
    row('Q11', 'P19', 'London', { personLabel: 'Q11', clubLabel: 'Chelsea' })
  ]);
  assert.equal(candidates.length, 2);
  assert.deepEqual(candidates.map(candidate => candidate.predicate), ['doğum yeri', 'doğum yılı']);
  assert.equal(candidates[0].subject, 'Arsenal forması giymiş Örnek sporcu');
  assert.equal(candidates[0].source_url, 'https://www.wikidata.org/wiki/Q10');
  assert.equal(candidates[1].object, '1980');
  assert.ok(['easy', 'medium', 'hard'].includes(candidates[0].difficulty));
});

test('Wikidata query pins an editorial occupation and one reviewed claim property', () => {
  const query = sportsQuery(SPORTS_PLANS[5], 'P19', 100, 0);
  assert.match(query, /wdt:P106 wd:Q10833314/);
  assert.match(query, /wdt:P19 \?object/);
  assert.doesNotMatch(query, /VALUES \?property/);
});
