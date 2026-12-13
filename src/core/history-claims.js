/** Keeps the first approved use of each Wikidata entity/property claim. */
export function pruneDuplicateHistoryClaims(db, categoryIds) {
  const facts = new Map(db.knowledge_items.map(fact => [fact.id, fact]));
  const canonical = new Map();
  let archived = 0;
  for (const question of db.questions) {
    if (question.status !== 'approved' || !categoryIds.has(question.category_id)) continue;
    const fact = facts.get(question.knowledge_item_id);
    if (!fact?.external_id || !fact.predicate) continue;
    const key = `${fact.external_id}|${fact.predicate}`;
    if (!canonical.has(key)) { canonical.set(key, fact.id); continue; }
    question.status = 'archived';
    question.updated_at = new Date().toISOString();
    archived += 1;
  }
  let inactiveFacts = 0;
  for (const fact of db.knowledge_items) {
    if (!categoryIds.has(fact.category_id) || !fact.external_id || !fact.predicate) continue;
    const key = `${fact.external_id}|${fact.predicate}`;
    if (!canonical.has(key)) { canonical.set(key, fact.id); continue; }
    if (canonical.get(key) === fact.id || !fact.is_active) continue;
    fact.is_active = false;
    fact.updated_at = new Date().toISOString();
    inactiveFacts += 1;
  }
  return { archived, inactiveFacts };
}
