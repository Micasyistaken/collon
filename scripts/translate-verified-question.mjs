const ENDINGS=[
  ['hangi yılda doğmuştur?',subject=>`In what year was ${subject} born?`],
  ['hangi yılda ölmüştür?',subject=>`In what year did ${subject} die?`],
  ['nerede doğmuştur?',subject=>`Where was ${subject} born?`],
  ['nerede ölmüştür?',subject=>`Where did ${subject} die?`],
  ['hangi ülkenin vatandaşıdır?',subject=>`Which country is ${subject} a citizen of?`],
  ['hangi millî takımı temsil etmiştir?',subject=>`Which national team did ${subject} represent?`],
  ['hangi mevkide oynamıştır?',subject=>`What position did ${subject} play?`]
];

export function translateVerifiedQuestion(source,translateName=value=>value){
  const capital=source.match(/^(.+) ülkesinin başkenti hangisidir\?$/);
  if(capital)return `What is the capital of ${translateName(capital[1])}?`;
  const currency=source.match(/^(.+) ülkesinin para birimi hangisidir\?$/);
  if(currency)return `What is the currency of ${translateName(currency[1])}?`;
  if(source.includes('Muharebesi')||source.includes('Savaşı'))return null;
  const ending=ENDINGS.find(([tail])=>source.endsWith(tail));
  if(!ending)return null;
  let subject=source.slice(0,-ending[0].length).trim();
  const league=subject.match(/^(.+) forması giymiş (.+)$/);
  if(league)subject=`${league[2]}, who played for ${league[1]},`;
  else {
    const olympic=subject.match(/^(\d{4}) Yaz Olimpiyatları katılımcısı (.+)$/);
    const cup=subject.match(/^(\d{4}) FIFA Dünya Kupası katılımcısı (.+)$/);
    if(olympic)subject=`${olympic[2]}, a participant in the ${olympic[1]} Summer Olympics,`;
    else if(cup)subject=`${cup[2]}, a participant in the ${cup[1]} FIFA World Cup,`;
    else {
      for(const [prefix,english] of [
        ['İlk Çağ düşünürü','ancient philosopher'],
        ['Orta Çağ hükümdarı','medieval ruler'],
        ['Osmanlı padişahı','Ottoman sultan'],
        ['Cumhuriyet döneminin Türk siyasetçisi','Turkish politician of the Republican era'],
        ['Tarihî kâşif','historical explorer'],
        ['Tarihî düşünür','historical thinker']
      ])if(subject.startsWith(prefix+' ')){
        subject=`${english} ${subject.slice(prefix.length+1)}`;
        break;
      }
    }
  }
  return ending[1](subject);
}
