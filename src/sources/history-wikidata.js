// Editorial scopes use only pinned Wikidata entities; category names come from categories:sync.
export const HISTORY_PLANS = [
  { slug: 'ilk-cag', label: 'İlk Çağ', scopes: [
    { key: 'battle', kind: 'battle', until: 500, context: 'İlk Çağ savaşı' },
    { key: 'thinker', kind: 'person', occupation: ['Q4964182'], until: 500, context: 'İlk Çağ düşünürü' }
  ] },
  { slug: 'orta-cag', label: 'Orta Çağ', scopes: [
    { key: 'battle', kind: 'battle', from: 500, until: 1500, context: 'Orta Çağ savaşı' },
    { key: 'ruler', kind: 'person', occupation: ['Q116'], from: 500, until: 1500, context: 'Orta Çağ hükümdarı' }
  ] },
  { slug: 'osmanli-tarihi', label: 'Osmanlı tarihi', scopes: [
    { key: 'sultan', kind: 'person', position: ['Q15315411'], context: 'Osmanlı padişahı' },
    { key: 'statesman', kind: 'person', occupation: ['Q82955', 'Q47064'], country: ['Q12560'], from: 1300, until: 1900, context: 'Osmanlı devlet insanı' },
    { key: 'battle', kind: 'battle', country: ['Q12560'], from: 1299, until: 1923, context: 'Osmanlı dönemi savaşı' }
  ] },
  { slug: 'turkiye-cumhuriyeti-tarihi', label: 'Türkiye Cumhuriyeti tarihi', scopes: [
    { key: 'president', kind: 'person', position: ['Q1922067'], context: 'Türkiye Cumhuriyeti cumhurbaşkanı' },
    { key: 'politician', kind: 'person', occupation: ['Q82955'], country: ['Q43'], from: 1870, until: 1950, context: 'Cumhuriyet döneminin Türk siyasetçisi' },
    { key: 'battle', kind: 'battle', country: ['Q43'], from: 1923, until: 2020, context: 'Cumhuriyet dönemi savaşı' }
  ] },
  { slug: 'dunya-savaslari', label: 'Dünya savaşları', scopes: [
    { key: 'world-war', kind: 'part-of-war', wars: ['Q361', 'Q362'], from: 1914, until: 1946, context: 'dünya savaşı olayı' }
  ] },
  { slug: 'yakin-donem-tarihi', label: 'Yakın dönem tarihi', scopes: [
    { key: 'battle', kind: 'battle', from: 1946, until: 2020, context: 'yakın dönem savaşı' },
    { key: 'leader', kind: 'person', entities: ['Q9696', 'Q8016', 'Q30487', 'Q1001', 'Q5816', 'Q855', 'Q352', 'Q8007', 'Q8023', 'Q7416', 'Q2042', 'Q9960', 'Q1047'], context: 'yakın dönem siyasetçisi' }
  ] },
  { slug: 'kesifler-tarihi', label: 'Keşifler tarihi', scopes: [
    { key: 'explorer', kind: 'person', occupation: ['Q11900058'], from: 1200, until: 1900, context: 'tarihî kâşif' }
  ] },
  { slug: 'tarihi-sahsiyetler', label: 'Tarihi şahsiyetler', scopes: [
    { key: 'thinker', kind: 'person', occupation: ['Q4964182'], from: 1400, until: 1900, context: 'tarihî düşünür' },
    { key: 'ruler', kind: 'person', occupation: ['Q116'], from: 1400, until: 1900, context: 'tarihî hükümdar' }
  ] },
  { slug: 'avrupa-tarihi', label: 'Avrupa tarihi', scopes: [
    { key: 'battle', kind: 'battle', country: ['Q142', 'Q145', 'Q183', 'Q38', 'Q29', 'Q55'], from: 1500, until: 1946, context: 'Avrupa savaşı' },
    { key: 'ruler', kind: 'person', occupation: ['Q116'], country: ['Q142', 'Q145', 'Q183', 'Q38', 'Q29'], from: 1500, until: 1900, context: 'Avrupa hükümdarı' }
  ] }
];

const PROPERTY = { P585: 'olay yılı', P276: 'gerçekleştiği yer', P17: 'gerçekleştiği ülke',
  P19: 'doğum yeri', P20: 'ölüm yeri', P569: 'doğum yılı', P570: 'ölüm yılı', P27: 'vatandaşı olduğu ülke' };
const EVENT_PROPERTIES = ['P585', 'P276', 'P17'];
const PERSON_PROPERTIES = ['P19', 'P20', 'P569', 'P570', 'P27'];
const DATE_PROPERTIES = ['P585', 'P569', 'P570'];
const idOf = value => String(value || '').split('/').pop();
const qid = value => /^Q\d+$/.test(idOf(value));
const values = (variable, ids) => `VALUES ?${variable} { ${ids.map(id => `wd:${id}`).join(' ')} }`;
const yearFilter = scope => `${Number.isInteger(scope.from) ? `FILTER(YEAR(?date) >= ${scope.from})` : ''} ${Number.isInteger(scope.until) ? `FILTER(YEAR(?date) < ${scope.until})` : ''}`;

export function historyQuery(plan, scopeKey, property, limit = 100, offset = 0, minSitelinks = 5) {
  const scope = plan.scopes?.find(item => item.key === scopeKey);
  if (!scope || !PROPERTY[property] || !Number.isInteger(limit) || limit < 1 || limit > 500 || !Number.isInteger(offset) || offset < 0 || !Number.isInteger(minSitelinks) || minSitelinks < 0) throw new Error('Geçersiz Tarih kaynak sorgusu.');
  if (!(scope.kind === 'person' ? PERSON_PROPERTIES : EVENT_PROPERTIES).includes(property)) throw new Error('Kaynak türüne uygun olmayan özellik.');
  for (const ids of [scope.entities, scope.occupation, scope.position, scope.country, scope.wars].filter(Boolean)) if (!ids.every(qid)) throw new Error('Sabitlenmemiş Wikidata varlığı.');
  let source;
  if (scope.kind === 'person') {
    source = `${scope.entities ? values('item', scope.entities) : ''} ?item wdt:P31 wd:Q5; wdt:P569 ?date. ${scope.occupation ? `${values('occupation', scope.occupation)} ?item wdt:P106 ?occupation.` : ''} ${scope.position ? `${values('position', scope.position)} ?item wdt:P39 ?position.` : ''} ${scope.country ? `${values('area', scope.country)} ?item wdt:P27 ?area.` : ''}`;
  } else if (scope.kind === 'part-of-war') {
    source = `${values('war', scope.wars)} ?item wdt:P361 ?war; wdt:P585 ?date.`;
  } else if (scope.kind === 'battle') {
    source = `?item wdt:P31 wd:Q178561; wdt:P585 ?date. ${scope.country ? `${values('area', scope.country)} ?item wdt:P17 ?area.` : ''}`;
  } else throw new Error('Geçersiz Tarih kaynak türü.');
  // Dates carry precision and calendar: without them a decade looks like a year and a Julian 3 January moves to the year before.
  const dated = DATE_PROPERTIES.includes(property);
  const object = dated
    ? `?item p:${property} ?statement. ?statement a wikibase:BestRank; psv:${property} ?node. ?node wikibase:timeValue ?object; wikibase:timePrecision ?precision; wikibase:timeCalendarModel ?calendar. FILTER(?precision >= 9)`
    : `?item wdt:${property} ?object.`;
  return `SELECT ?item ?itemLabel ?property ?object ?objectLabel ?sitelinks${dated ? ' ?precision ?calendar' : ''} WHERE {
    ${source} ${yearFilter(scope)}
    ${object} ?item wikibase:sitelinks ?sitelinks.
    FILTER(?sitelinks >= ${minSitelinks})
    BIND(wdt:${property} AS ?property)
    SERVICE wikibase:label { bd:serviceParam wikibase:language "tr,en". }
  } LIMIT ${limit} OFFSET ${offset}`;
}

// Proleptic Gregorian date (astronomical year) to the Julian calendar year.
function julianYear(year, month, day) {
  const a = Math.floor((14 - month) / 12), y = year + 4800 - a, m = month + 12 * a - 3;
  const jdn = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  const c = jdn + 32082, d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), n = Math.floor((5 * e + 2) / 153);
  return d - 4800 + Math.floor(n / 10);
}

/**
 * Year label from a Wikidata SPARQL dateTime. SPARQL counts astronomically (0000 = 1 BC, -0489 = 490 BC)
 * and converts exact Julian dates to Gregorian; both are undone here. Dates vaguer than a year give null.
 */
export function yearOf(value, { precision, calendar } = {}) {
  const match = String(value || '').match(/^([+-]?)(\d{4,})(?:-(\d{2})-(\d{2}))?/);
  if (!match || (precision != null && Number(precision) < 9)) return null;
  let year = Number(match[2]) * (match[1] === '-' ? -1 : 1);
  if (Number(precision) >= 11 && idOf(calendar) === 'Q1985786' && match[3]) year = julianYear(year, Number(match[3]), Number(match[4]));
  return year <= 0 ? `MÖ ${1 - year}` : String(year);
}

function difficultyFor(sitelinks, property) {
  const score = (sitelinks < 20 ? 2 : sitelinks < 80 ? 1 : 0) + (['P276', 'P19', 'P20', 'P569', 'P570'].includes(property) ? 1 : 0);
  return score >= 3 ? 'hard' : score >= 1 ? 'medium' : 'easy';
}

export function historyCandidates(plan, scopeKey, bindings) {
  const scope = plan.scopes?.find(item => item.key === scopeKey);
  if (!scope) throw new Error('Bilinmeyen Tarih kaynak kapsamı.');
  const groups = new Map();
  for (const row of bindings) {
    const itemId = idOf(row.item?.value);
    const property = idOf(row.property?.value);
    if (!qid(itemId) || !PROPERTY[property]) continue;
    const name = row.itemLabel?.value;
    if (!name || qid(name)) continue;
    const answer = DATE_PROPERTIES.includes(property) ? yearOf(row.object?.value, { precision: row.precision?.value, calendar: row.calendar?.value }) : row.objectLabel?.value;
    if (!answer || qid(answer) || /^https?:/.test(answer)) continue; // "unknown value" comes back as a genid address
    const key = `${itemId}|${property}`;
    const group = groups.get(key) || { itemId, property, name, sitelinks: Number(row.sitelinks?.value || 0), answers: new Set() };
    group.answers.add(answer);
    groups.set(key, group);
  }
  const facts = [];
  for (const group of groups.values()) {
    if (group.answers.size !== 1) continue;
    const subject = `${scope.context} ${group.name}`;
    const object = [...group.answers][0];
    if (subject.toLocaleLowerCase('tr-TR').includes(object.toLocaleLowerCase('tr-TR'))) continue;
    facts.push({ entity: group.name, subject, predicate: PROPERTY[group.property], object,
      source_name: 'Wikidata', source_type: 'wikidata-sparql',
      source_url: `https://www.wikidata.org/wiki/${group.itemId}`,
      external_id: group.itemId, confidence_score: 0.97, fact_type: 'static',
      difficulty: difficultyFor(group.sitelinks, group.property), tags: [plan.slug, scopeKey, group.property] });
  }
  return facts;
}
