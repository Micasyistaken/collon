import { EVENTS } from './labels-tr.js';

const ordinal = { First: 'Birinci', Second: 'İkinci', Third: 'Üçüncü' };

function battlePlace(label) {
  return label.replace(/^Lake (.+)$/, '$1 Gölü').replace(/^Mount (.+)$/, '$1 Dağı').replace(/^Strait of (.+)$/, '$1 Boğazı')
    .replace(/^(.+) River$/, '$1 Nehri').replace(/^(.+) Strait$/, '$1 Boğazı').replace(/^(.+) Islands$/, '$1 Adaları').replace(/^(.+) Island$/, '$1 Adası')
    .replace(/^(.+) Sea$/, '$1 Denizi').replace(/^(.+) Wood$/, '$1 Ormanı').replace(/^(.+) Pass$/, '$1 Geçidi').replace(/^(.+) Bridge$/, '$1 Köprüsü')
    .replace(/^(.+) Bight$/, '$1 Körfezi').replace(/^(.+) Canal$/, '$1 Kanalı');
}

export function localizeHistoryLabel(label) {
  if (Object.hasOwn(EVENTS, label)) return EVENTS[label];
  const operation = String(label).match(/^Operation (.+)$/);
  if (operation) return `${operation[1]} Operasyonu`;
  const offshore = String(label).match(/^Battle off (.+)$/);
  if (offshore) return `${offshore[1]} Açıkları Muharebesi`;
  const air = String(label).match(/^Air Battle of (.+)$/);
  if (air) return `${air[1]} Hava Muharebesi`;
  const numbered = String(label).match(/^(First|Second|Third) Battle of (?:the )?(.+)$/);
  if (numbered) return `${ordinal[numbered[1]]} ${battlePlace(numbered[2])} Muharebesi`;
  const battle = String(label).match(/^Battle of (?:the )?(.+)$/);
  if (battle) return `${battlePlace(battle[1])} Muharebesi`;
  const siege = String(label).match(/^Siege of (.+)$/);
  if (siege) return `${siege[1]} Kuşatması`;
  return label;
}

export function localizeHistorySubject(subject, entity) {
  let result = entity ? String(subject).replace(entity, localizeHistoryLabel(entity)) : String(subject);
  const contexts = [
    [/^İlk Çağ savaşı /, "İlk Çağ'daki "],
    [/^Orta Çağ savaşı /, "Orta Çağ'daki "],
    [/^Osmanlı dönemi savaşı /, 'Osmanlı dönemindeki '],
    [/^[Dd]ünya savaşı olayı /, 'Dünya savaşları kapsamındaki '],
    [/^[Yy]akın dönem savaşı /, 'Yakın dönemdeki '],
    [/^Avrupa savaşı /, 'Avrupa tarihindeki ']
  ];
  for (const [pattern, replacement] of contexts) result = result.replace(pattern, replacement);
  return result[0].toLocaleUpperCase('tr-TR') + result.slice(1);
}
