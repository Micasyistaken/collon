export function utcDayKey(date=new Date()){
  return date.toISOString().slice(0,10);
}

export function dailyIndex(day,key,length){
  if(!Number.isInteger(length)||length<1)throw new RangeError('Daily bank must be nonempty');
  const ordinal=Math.floor(Date.parse(`${day}T00:00:00Z`)/86400000);
  if(!Number.isFinite(ordinal))throw new RangeError('Invalid UTC day');
  let hash=2166136261;
  for(const char of key){hash^=char.codePointAt(0);hash=Math.imul(hash,16777619)}
  return ((ordinal+(hash>>>0))%length+length)%length;
}

export function dailySample(items,day,key,count){
  if(!Array.isArray(items)||items.length<count||count<0)throw new RangeError('Not enough daily items');
  let seed=2166136261;
  for(const char of `${day}:${key}`){seed^=char.codePointAt(0);seed=Math.imul(seed,16777619)}
  const shuffled=items.slice();
  for(let i=shuffled.length-1;i>0;i--){
    seed=(seed+0x6D2B79F5)|0;
    let value=Math.imul(seed^(seed>>>15),1|seed);
    value^=value+Math.imul(value^(value>>>7),61|value);
    const random=((value^(value>>>14))>>>0)/4294967296;
    const j=Math.floor(random*(i+1));
    [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  return shuffled.slice(0,count);
}

export function normalizeWord(raw,locale='en'){
  return String(raw).trim().normalize('NFC').toLocaleUpperCase(locale==='tr'?'tr-TR':'en-US');
}

export function evaluateFive(guess,answer,locale='en'){
  const g=[...normalizeWord(guess,locale)],a=[...normalizeWord(answer,locale)];
  if(g.length!==5||a.length!==5)throw new RangeError('Five letters are required');
  const result=Array(5).fill('absent'),remaining=new Map();
  for(let i=0;i<5;i++){
    if(g[i]===a[i])result[i]='correct';
    else remaining.set(a[i],(remaining.get(a[i])||0)+1);
  }
  for(let i=0;i<5;i++){
    if(result[i]==='correct')continue;
    const left=remaining.get(g[i])||0;
    if(left){result[i]='present';remaining.set(g[i],left-1)}
  }
  return result;
}

export function fiveKeyGrades(guesses,answer,locale='en'){
  const strength={absent:1,present:2,correct:3},grades={};
  for(const guess of guesses){
    const letters=[...normalizeWord(guess,locale)],result=evaluateFive(guess,answer,locale);
    result.forEach((grade,index)=>{
      const letter=letters[index];
      if(strength[grade]>(strength[grades[letter]]||0))grades[letter]=grade;
    });
  }
  return grades;
}

export function haversineKm(lat1,lon1,lat2,lon2){
  const rad=Math.PI/180;
  const dLat=(lat2-lat1)*rad,dLon=(lon2-lon1)*rad;
  const a=Math.sin(dLat/2)**2+Math.cos(lat1*rad)*Math.cos(lat2*rad)*Math.sin(dLon/2)**2;
  return 6371.0088*2*Math.asin(Math.min(1,Math.sqrt(a)));
}

export function bearingDirection(lat1,lon1,lat2,lon2){
  const rad=Math.PI/180,dLon=(lon2-lon1)*rad;
  const y=Math.sin(dLon)*Math.cos(lat2*rad);
  const x=Math.cos(lat1*rad)*Math.sin(lat2*rad)-Math.sin(lat1*rad)*Math.cos(lat2*rad)*Math.cos(dLon);
  const degrees=(Math.atan2(y,x)*180/Math.PI+360)%360;
  return ['N','NE','E','SE','S','SW','W','NW'][Math.round(degrees/45)%8];
}

export function mapScore(km){
  return Math.max(0,Math.min(1000,Math.round(1000*Math.exp(-Math.max(0,km)/2600))));
}
// Anchor alternating dates to edition day 0. Resample only on neighbour collisions.
export function distinctDaily(day,generate,signature){
  const current=generate(day),ordinal=Date.parse(day)/86400000;
  if(day<'2026-12-15'||!Number.isInteger(ordinal)||(ordinal-20801)%2===0)return current;
  const offset=n=>utcDayKey(new Date((ordinal+n)*86400000));
  const neighbours=new Set([-1,1].map(n=>JSON.stringify(signature(generate(offset(n))))));
  if(!neighbours.has(JSON.stringify(signature(current))))return current;
  for(let n=1;n<=12;n++){
    const candidate=generate(offset(20000+n));
    if(!neighbours.has(JSON.stringify(signature(candidate))))return candidate;
  }
  return current;
}
// Freeze geographical membership and shuffle the ISO-sorted source. The flag
// and globe rounds never give away each other's answer on the same date.
const regionCodes='AE AF AL AM AO AQ AR AT AU AZ BA BD BE BF BG BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CY CZ DE DJ DK DO DZ EC EE EG EH ER ES ET FI FJ FK FR GA GB GE GH GL GM GN GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KP KR KW KZ LA LB LK LR LS LT LU LV LY MA MD ME MG MK ML MM MN MR MW MX MY MZ NA NC NE NG NI NL NO NP NZ OM PA PE PG PH PK PL PR PS PT PY QA RO RS RU RW SA SB SD SE SI SK SL SN SO SR SS SV SY SZ TD TF TG TH TJ TL TM TN TR TT TW TZ UA UG US UY UZ VE VN VU XK YE ZA ZM ZW'.split(' ');
const geoDeck=dailySample(regionCodes,'v1','atlas',regionCodes.length);
export function dailyRegion(day,id,countries){
  if(day<'2026-12-14')return countries[dailyIndex(day,id+'-0',countries.length)];
  const i=dailyIndex(day,'geo-v1',geoDeck.length);
  const code=geoDeck[(i+(id==='flag'?81:0))%geoDeck.length];
  const answer=countries.find(c=>c.code===code);
  if(!answer)throw Error('Region missing from geographical edition');
  return answer;
}
