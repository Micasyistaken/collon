import test from 'node:test';
import assert from 'node:assert/strict';
import { pruneDuplicateHistoryClaims } from '../src/core/history-claims.js';

test('same sourced history claim is playable in only one subcategory', () => {
  const db = {
    knowledge_items: [
      { id: 'f1', category_id: 'c1', external_id: 'Q1', predicate: 'olay yılı', is_active: true },
      { id: 'f2', category_id: 'c2', external_id: 'Q1', predicate: 'olay yılı', is_active: true },
      { id: 'f3', category_id: 'c2', external_id: 'Q1', predicate: 'gerçekleştiği yer', is_active: true },
      { id: 'f4', category_id: 'c2', external_id: 'Q1', predicate: 'olay yılı', is_active: true }
    ],
    questions: [
      { id: 'q1', category_id: 'c1', knowledge_item_id: 'f1', status: 'approved' },
      { id: 'q2', category_id: 'c2', knowledge_item_id: 'f2', status: 'approved' },
      { id: 'q3', category_id: 'c2', knowledge_item_id: 'f3', status: 'approved' }
    ]
  };
  const report = pruneDuplicateHistoryClaims(db, new Set(['c1', 'c2']));
  assert.equal(report.archived, 1);
  assert.equal(db.questions[0].status, 'approved');
  assert.equal(db.questions[1].status, 'archived');
  assert.equal(db.knowledge_items[1].is_active, false);
  assert.equal(db.knowledge_items[3].is_active, false, 'unused duplicate facts must not regenerate the claim');
  assert.equal(db.questions[2].status, 'approved');
});
