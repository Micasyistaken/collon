import records from './football-records.js';
const {sources,players,leagues,finals,goals,at}=records;
const countries={
 Algeria:'Cezayir',Argentina:'Arjantin',Australia:'Avustralya',Bolivia:'Bolivya',Brazil:'Brezilya',Bulgaria:'Bulgaristan',Cameroon:'Kamerun',Canada:'Kanada',Chile:'Şili',China:'Çin',Colombia:'Kolombiya',Croatia:'Hırvatistan','Czech Republic':'Çekya',Denmark:'Danimarka',Ecuador:'Ekvador',Egypt:'Mısır',England:'İngiltere',France:'Fransa',Germany:'Almanya','West Germany':'Batı Almanya',Ghana:'Gana',Greece:'Yunanistan',Honduras:'Honduras',Iraq:'Irak',Italy:'İtalya','Ivory Coast':'Fildişi Sahili',Jamaica:'Jamaika',Japan:'Japonya',Jordan:'Ürdün',Mexico:'Meksika',Morocco:'Fas',Netherlands:'Hollanda','New Caledonia':'Yeni Kaledonya','New Zealand':'Yeni Zelanda',Nigeria:'Nijerya',Norway:'Norveç',Paraguay:'Paraguay',Peru:'Peru',Poland:'Polonya',Portugal:'Portekiz',Qatar:'Katar','Saudi Arabia':'Suudi Arabistan',Senegal:'Senegal','South Africa':'Güney Afrika','South Korea':'Güney Kore',Spain:'İspanya',Sweden:'İsveç',Tunisia:'Tunus',Turkey:'Türkiye','United Arab Emirates':'Birleşik Arap Emirlikleri','United States':'ABD',Uruguay:'Uruguay',Vanuatu:'Vanuatu',Wales:'Galler',Zambia:'Zambiya','Costa Rica':'Kosta Rika','Papua New Guinea':'Papua Yeni Gine'
};
const names={'Copa América':'Copa América','African Cup of Nations':'Afrika Uluslar Kupası','AFC Asian Cup':'AFC Asya Kupası','Gold Cup':'CONCACAF Altın Kupa','Oceania Nations Cup':'OFC Uluslar Kupası','FIFA World Cup':'FIFA Dünya Kupası','UEFA Euro':'Avrupa Futbol Şampiyonası',Women:'FIFA Kadınlar Dünya Kupası'};
const league={es:'La Liga',it:'Serie A',de:'Bundesliga',fr:'Ligue 1',pt:'Primeira Liga',nl:'Eredivisie'};
const known={'Ronaldo':'Ronaldo Nazário','Raúl':'Raúl González','Luis Suárez':'Luis Suárez Díaz'};
const historic=(team,year)=>team==='Germany'&&year<1990?'West Germany':team;
const local=x=>countries[x]||x;
const out=[];
function add(topic,key,level,src,tr,en,answer,choices,refs=[]){
 const id='global-football-'+topic+'-'+key;
 let seed=Array.from(id).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
 const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
 const pool=[...new Set(choices)].filter(x=>x!==answer),o=[];
 if(!answer||pool.length<3||!src)throw Error(id);
 while(o.length<3)o.push(pool.splice(random(pool.length),1)[0]);
 const a=random(4);o.splice(a,0,answer);
 out.push({id,sport:'football',cat:'spor',family:'football',topic,level,at,src,refs,
   lic:src===sources.women?'Unlicense':topic==='rules'?'IFAB · factual measurements, original wording':'CC0 1.0',
   a,tr:{q:tr,o:o.map(local)},en:{q:en,o}});
}
const askedSides=new Set();
const teams=Object.values(players).map(([team])=>team);
for(const [i,[name,[team,day]]] of Object.entries(players).entries()){
 const year=+day.slice(0,4),player=known[name]||name,side=historic(team,year);
 const options=teams.map(x=>historic(x,year));
 if(i%3===1&&!askedSides.has(side)){
   askedSides.add(side);
   const others=Object.entries(players).filter(([,p])=>p[0]!==team).map(([n])=>known[n]||n);
   add('stars',name,1,sources.goalscorers,`Bu oyunculardan hangisi Dünya Kupası’nda ${local(side)} adına gol attı?`,`Which player scored for ${side} at a World Cup?`,player,others,[sources.results]);
 }else add('stars',name,1+i%2,sources.goalscorers,`${player}, ${year} Dünya Kupası’nda hangi millî takım adına gol attı?`,`Which national team did ${player} score for at the ${year} World Cup?`,side,options,[sources.results]);
}
for(const [code,clubs] of Object.entries(leagues)){
 for(const [i,club] of clubs.entries()){
  const other=Object.keys(leagues).filter(k=>k!==code);
  if(i%2===0)add('leagues',club,1,sources[code],`${club}, 2023/24 sezonunda hangi ligde oynadı?`,`Which league did ${club} play in during 2023/24?`,league[code],Object.values(league));
  else{
    const rival=clubs[i-1];
    add('leagues',club,2,sources[code],`2023/24 sezonunda ${rival} ile aynı ulusal ligde hangi kulüp oynadı?`,`Which club played in the same domestic league as ${rival} in 2023/24?`,club,other.flatMap(k=>leagues[k]),other.map(k=>sources[k]));
  }
 }
}
for(const [i,[cup,day,w,l,pens]] of finals.entries()){
 const year=+day.slice(0,4),win=historic(w,year),lose=historic(l,year);
 const title=cup==='Women'?"FIFA Women's World Cup":cup==='Gold Cup'?'CONCACAF Gold Cup':cup==='Oceania Nations Cup'?'OFC Nations Cup':cup==='African Cup of Nations'?'Africa Cup of Nations':cup;
 const src=cup==='Women'?sources.women:sources.results;
 const refs=pens?[cup==='Women'?sources.womenPens:sources.shootouts]:[];
 const options=finals.filter(x=>x[0]===cup).flatMap(x=>x.slice(2,4)).map(t=>historic(t,year));
 const runner=cup==='FIFA World Cup'||cup==='UEFA Euro'||i%2===0;
 const topic=cup==='Women'?'women':cup==='FIFA World Cup'?'world-final':'continental';
 const level=cup==='Oceania Nations Cup'?4:year>=2014&&['FIFA World Cup','UEFA Euro','Copa América','Women'].includes(cup)?1:year>=2010?2:3;
 if(runner)add(topic,cup+year,level,src,`${year} yılında oynanan ${names[cup]} finalinde ${local(win)} hangi takımı yendi?`,`Which team did ${win} beat in the ${title} final played in ${year}?`,lose,options.filter(x=>x!==win),refs);
 else add(topic,cup+year,level,src,`${year} yılında oynanan ${names[cup]} finalinde ${local(lose)} karşısında kupayı kim kazandı?`,`Who beat ${lose} in the ${title} final played in ${year}?`,win,options.filter(x=>x!==lose),refs);
}
for(const [day,events] of Object.entries(goals)){
 const year=day.slice(0,4),last=events.at(-1),name=known[last[0]]||last[0];
 const others=Object.values(goals).flat().map(([n])=>known[n]||n).filter(n=>!events.some(([p])=>(known[p]||p)===n));
 const hat=events.filter(([p])=>p===last[0]).length===3;
 add('moments',year,year>=1998?2:3,sources.goalscorers,`${year} Dünya Kupası finalinde ${hat?'hat-trick yapan':'maçın son golünü atan'} futbolcu kimdi?`,`Who ${hat?'scored a hat-trick':'scored the last goal of the match'} in the ${year} World Cup final?`,name,others,[sources.results]);
}
const regulations=[
 ['the-players','starting','bir takımın sahadaki azami oyuncu sayısı','maximum players per team on the pitch','11',['10','12','9']],
 ['the-players','minimum','bir takımın maça başlayabilmesi için gereken en az oyuncu sayısı','minimum players per team to start a match','7',['6','8','9']],
 ['the-duration-of-the-match','half','standart devre süresi (dakika)','normal length of one half (minutes)','45',['30','40','50']],
 ['the-duration-of-the-match','break','devre arası için izin verilen en uzun süre (dakika)','maximum half-time interval (minutes)','15',['10','20','25']],
 ['determining-the-outcome-of-a-match','shootout','seri penaltılarda ilk seride takım başına planlanan vuruş sayısı','scheduled kicks per team in the initial shootout series','5',['3','4','6']],
 ['the-field-of-play','penalty','penaltı noktası ile kale çizgisi arasındaki uzaklık','distance from the penalty mark to the goal line','11 m',['9 m','10 m','12 m']],
 ['the-field-of-play','goal','iki kale direğinin iç kenarları arasındaki mesafe','distance between the inside edges of the goalposts','7.32 m',['6.50 m','8.25 m','7.50 m']],
 ['the-field-of-play','box','ceza sahasının kale çizgisinden sahaya doğru derinliği','depth of the penalty area from the goal line','16.5 m',['11 m','18 m','20 m']],
 ['the-field-of-play','circle','orta yuvarlağın yarıçapı','radius of the centre circle','9.15 m',['7.32 m','11 m','5.5 m']]
];
for(const [i,[path,key,tr,en,a,opts]] of regulations.entries()){
 add('rules',key,i<6?1:2,'https://www.theifab.com/laws/latest/'+path+'/',`Standart futbolda ${tr} kaçtır?`,`In standard football, what is the ${en}?`,a,opts);
 out.at(-1).tr.o=out.at(-1).tr.o.map(x=>x.replace('.',','));
}
export default out;
