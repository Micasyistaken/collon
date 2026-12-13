import test from 'node:test';
import assert from 'node:assert/strict';
import { localizeHistoryLabel, localizeHistorySubject } from '../src/core/history-labels.js';

test('English fallback battle labels are presented in Turkish without changing proper names', () => {
  assert.equal(localizeHistoryLabel('Battle of Satala'), 'Satala Muharebesi');
  assert.equal(localizeHistoryLabel('Battle of Lake Vadimo'), 'Vadimo Gölü Muharebesi');
  assert.equal(localizeHistoryLabel('Battle of the Silarius River'), 'Silarius Nehri Muharebesi');
  assert.equal(localizeHistoryLabel('First Battle of Bedriacum'), 'Birinci Bedriacum Muharebesi');
  assert.equal(localizeHistoryLabel('Siege of Constantinople'), 'Constantinople Kuşatması');
  assert.equal(localizeHistoryLabel('Battle off Texel'), 'Texel Açıkları Muharebesi');
  assert.equal(localizeHistoryLabel('Air Battle of El Mansoura'), 'El Mansoura Hava Muharebesi');
  assert.equal(localizeHistoryLabel('Utika Muharebesi'), 'Utika Muharebesi');
});

test('history context does not repeat the event type before a localized name', () => {
  assert.equal(localizeHistorySubject('İlk Çağ savaşı Battle of Satala', 'Battle of Satala'), "İlk Çağ'daki Satala Muharebesi");
  assert.equal(localizeHistorySubject('dünya savaşı olayı Normandy landings', 'Normandy landings'), 'Dünya savaşları kapsamındaki Normandy landings');
  assert.equal(localizeHistorySubject('Yakın dönem savaşı Air Battle of El Mansoura', 'Air Battle of El Mansoura'), 'Yakın dönemdeki El Mansoura Hava Muharebesi');
});
