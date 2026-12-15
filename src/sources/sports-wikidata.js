// Editorially pinned Wikidata entities. The category names themselves come from categories:sync.
export const SPORTS_PLANS = [
  { slug: 'futbol', label: 'Futbol', kind: 'sport', entities: ['Q937857'] },
  { slug: 'basketbol', label: 'Basketbol', kind: 'sport', entities: ['Q3665646'] },
  { slug: 'voleybol', label: 'Voleybol', kind: 'sport', entities: ['Q15117302'] },
  { slug: 'olimpiyatlar', label: 'Olimpiyatlar', kind: 'event', entities: ['Q8577'], context: '2012 Yaz Olimpiyatları katılımcısı' },
  { slug: 'motor-sporlari', label: 'Motor sporları', kind: 'sport', entities: ['Q378622', 'Q3014296'] },
  { slug: 'tenis', label: 'Tenis', kind: 'sport', entities: ['Q10833314'] },
  { slug: 'super-lig', label: 'Süper Lig', kind: 'league', entities: ['Q485568'] },
  { slug: 'premier-league', label: 'Premier League', kind: 'league', entities: ['Q9448'] },
  { slug: 'la-liga', label: 'La Liga', kind: 'league', entities: ['Q324867'] },
  { slug: 'serie-a', label: 'Serie A', kind: 'league', entities: ['Q15804'] },
  { slug: 'bundesliga', label: 'Bundesliga', kind: 'league', entities: ['Q82595'] },
  { slug: 'ligue-1', label: 'Ligue 1', kind: 'league', entities: ['Q13394'] },
  { slug: 'dunya-kupasi', label: 'Dünya Kupası', kind: 'event', entities: ['Q176883'], context: '2010 FIFA Dünya Kupası katılımcısı' }
];

const PREDICATES = {
  P19: 'doğum yeri', P27: 'vatandaşı olduğu ülke', P413: 'oynadığı mevki',
  P1532: 'temsil ettiği millî takım', P569: 'doğum yılı'
};
const idOf = value => String(value || '').split('/').pop();
const qid = value => /^Q\d+$/.test(idOf(value));

export function sportsQuery(plan, property, limit = 100, offset = 0, minSitelinks = 8) {
  if (!['sport', 'event', 'league'].includes(plan.kind) || !plan.entities?.every(qid) || !PREDICATES[property]) throw new Error('Geçersiz Spor kaynak planı.');
  if (!Number.isInteger(limit) || limit < 1 || limit > 500 || !Number.isInteger(offset) || offset < 0 || !Number.isInteger(minSitelinks) || minSitelinks < 0) throw new Error('Geçersiz sorgu sınırı.');
  const values = plan.entities.map(value => `wd:${value}`).join(' ');
  const scope = plan.kind === 'league'
    ? `VALUES ?league { ${values} } ?club wdt:P118 ?league. ?person wdt:P54 ?club; wdt:P106 wd:Q937857; wdt:P21 wd:Q6581097.`
    : plan.kind === 'event'
      ? `VALUES ?event { ${values} } ?person wdt:P1344 ?event.${plan.slug === 'dunya-kupasi' ? ' ?person wdt:P106 wd:Q937857.' : ''}`
      : plan.entities.length === 1 ? `?person wdt:P106 ${values}.`
        : `VALUES ?occupation { ${values} } ?person wdt:P106 ?occupation.`;
  return `SELECT ?person ?personLabel ?property ?object ?objectLabel ?sitelinks ?clubLabel WHERE {
    ${scope}
    ?person wdt:P31 wd:Q5; wdt:${property} ?object; wikibase:sitelinks ?sitelinks.
    FILTER(?sitelinks >= ${minSitelinks})
    BIND(wdt:${property} AS ?property)
    SERVICE wikibase:label { bd:serviceParam wikibase:language "tr,en". }
  } LIMIT ${limit} OFFSET ${offset}`;
}

function difficultyFor(sitelinks, property) {
  const obscurity = sitelinks < 25 ? 2 : sitelinks < 80 ? 1 : 0;
  const specificity = property === 'P19' || property === 'P569' ? 1 : 0;
  const score = obscurity + specificity;
  return score >= 3 ? 'hard' : score >= 1 ? 'medium' : 'easy';
}

export function sportsCandidates(plan, bindings) {
  const grouped = new Map();
  for (const row of bindings) {
    const personId = idOf(row.person?.value);
    const property = idOf(row.property?.value);
    if (!qid(personId) || !PREDICATES[property]) continue;
    const name = row.personLabel?.value;
    if (!name || qid(name)) continue;
    const objectId = row.object?.value;
    const rawAnswer = property === 'P569' ? String(objectId || '').match(/[+-]?(\d{4})/)?.[1] : row.objectLabel?.value;
    if (!rawAnswer || qid(rawAnswer) || /^https?:/.test(rawAnswer)) continue;
    const club = row.clubLabel?.value;
    if (plan.kind === 'league' && (!club || qid(club))) continue;
    const key = `${personId}|${property}`;
    const group = grouped.get(key) || { answers: new Set(), personId, property, name, club, sitelinks: Number(row.sitelinks?.value || 0) };
    group.answers.add(rawAnswer);
    grouped.set(key, group);
  }
  const facts = [];
  for (const entry of grouped.values()) {
    if (entry.answers.size !== 1) continue;
    const subject = plan.kind === 'league' ? `${entry.club} forması giymiş ${entry.name}`
      : plan.kind === 'event' ? `${plan.context} ${entry.name}` : entry.name;
    const object = [...entry.answers][0];
    if (subject.toLocaleLowerCase('tr-TR').includes(object.toLocaleLowerCase('tr-TR'))) continue;
    facts.push({ entity: entry.name, subject, predicate: PREDICATES[entry.property], object,
      source_name: 'Wikidata', source_type: 'wikidata-sparql',
      source_url: `https://www.wikidata.org/wiki/${entry.personId}`,
      external_id: entry.personId, confidence_score: 0.97, fact_type: 'static',
      difficulty: difficultyFor(entry.sitelinks, entry.property),
      tags: [plan.slug, entry.property] });
  }
  return facts;
}
