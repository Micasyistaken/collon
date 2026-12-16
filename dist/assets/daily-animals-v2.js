// Animal Trivia: six photo rounds built only from reviewed taxonomy and licensed photos.
import {editionKey} from './daily-switch.js';
import {species} from './daily-animals-data.js?v=20261216';
import {dailySample,dailyIndex} from './daily-core.js';
import {deal,rested} from './daily-deck.js?v=20261216';
import {mountKit,esc,btn} from './daily-kit.js?v=20261216';
export const ANIMALS2_START='2026-12-16',ROUNDS=6;
// From this day the animals being asked about rest before they return. Earlier boards keep the original draw.
export const ANIMALS_REST='2026-12-16';
export {species};
const GROUPS={Mammalia:['Mammals','Memeliler'],Aves:['Birds','Kuşlar'],Amphibia:['Amphibians','Amfibiler'],Insecta:['Insects','Böcekler'],Cephalopoda:['Cephalopods','Kafadanbacaklılar'],
 Carnivora:['carnivorans','etçiller'],Proboscidea:['elephants and kin','hortumlular'],Rodentia:['rodents','kemirgenler'],Lagomorpha:['rabbits and hares','tavşanımsılar'],Falconiformes:['falcons','doğanlar takımı'],Accipitriformes:['eagles and hawks','yırtıcı kuşlar takımı'],Perissodactyla:['odd-toed ungulates','tek toynaklılar'],Artiodactyla:['even-toed ungulates','çift toynaklılar'],Primates:['primates','primatlar'],Cetacea:['whales and dolphins','balinalar ve yunuslar'],Strigiformes:['owls','baykuşlar takımı'],Ciconiiformes:['storks','leylekler takımı'],Passeriformes:['perching birds','ötücü kuşlar'],Anseriformes:['waterfowl','kaz ve ördekler takımı'],Sphenisciformes:['penguins','penguenler takımı'],Struthioniformes:['ostriches','deve kuşları takımı'],Anura:['frogs and toads','kurbağalar'],Caudata:['salamanders','semenderler'],Hymenoptera:['bees, wasps and ants','zar kanatlılar'],Lepidoptera:['butterflies and moths','kelebekler ve güveler'],Coleoptera:['beetles','kın kanatlılar'],Octopoda:['octopuses','ahtapotlar'],Sepiida:['cuttlefish','mürekkep balıkları'],
 Felidae:['cat family','kedigiller'],Canidae:['dog family','köpekgiller'],Ursidae:['bear family','ayıgiller'],Elephantidae:['elephant family','filgiller'],Muridae:['mouse family','faregiller'],Leporidae:['rabbit family','tavşangiller'],Falconidae:['falcon family','doğangiller'],Accipitridae:['hawk family','atmacagiller'],Equidae:['horse family','atgiller'],Hippopotamidae:['hippo family','su aygırıgiller'],Bovidae:['cattle family','boynuzlugiller'],Cervidae:['deer family','geyikgiller'],Castoridae:['beaver family','kunduzgiller'],Sciuridae:['squirrel family','sincapgiller'],Hominidae:['great ape family','insansı maymungiller'],Balaenopteridae:['rorqual family','oluklu balinagiller'],Delphinidae:['dolphin family','yunusgiller'],Strigidae:['owl family','baykuşgiller'],Ciconiidae:['stork family','leylekgiller'],Passeridae:['sparrow family','serçegiller'],Corvidae:['crow family','kargagiller'],Anatidae:['duck family','ördekgiller'],Spheniscidae:['penguin family','penguengiller'],Struthionidae:['ostrich family','deve kuşugiller'],Ranidae:['true frog family','su kurbağasıgiller'],Salamandridae:['salamander family','semendergiller'],Ambystomatidae:['mole salamander family','köstebek semenderigiller'],Apidae:['bee family','arıgiller'],Nymphalidae:['brush-footed butterfly family','fırça ayaklı kelebekler ailesi'],Papilionidae:['swallowtail family','kırlangıçkuyruklugiller'],Coccinellidae:['ladybird family','uğur böceğigiller'],Octopodidae:['octopus family','ahtapotgiller'],Sepiidae:['cuttlefish family','mürekkep balığıgiller'],
 Elasmobranchii:['Sharks and rays','Köpek balıkları ve vatozlar'],Diprotodontia:['kangaroos and kin','kangurular ve akrabaları'],Monotremata:['egg-laying mammals','tek delikliler'],Pilosa:['anteaters and sloths','karıncayiyenler ve tembel hayvanlar'],Psittaciformes:['parrots','papağanlar takımı'],Pelecaniformes:['pelicans and herons','pelikanlar ve balıkçıllar takımı'],
 Phoenicopteriformes:['flamingos','flamingolar takımı'],Piciformes:['woodpeckers and toucans','ağaçkakanlar ve tukanlar takımı'],Coraciiformes:['kingfishers and bee-eaters','yalıçapkınları ve arı kuşları takımı'],Galliformes:['game birds','tavuksular takımı'],Charadriiformes:['shorebirds and gulls','yağmur kuşları ve martılar takımı'],Gruiformes:['cranes and rails','turnalar takımı'],
 Columbiformes:['pigeons and doves','güvercinler takımı'],Bucerotiformes:['hoopoes and hornbills','ibibikler ve boynuzgagalar takımı'],Casuariiformes:['emus and cassowaries','emular ve kasuarlar takımı'],Lamniformes:['mackerel sharks','uskumru köpek balıkları'],Carcharhiniformes:['ground sharks','zemin köpek balıkları'],Orectolobiformes:['carpet sharks','halı köpek balıkları'],
 Mustelidae:['weasel family','sansargiller'],Hyaenidae:['hyena family','sırtlangiller'],Procyonidae:['raccoon family','rakungiller'],Phocidae:['true seal family','fokgiller'],Otariidae:['eared seal family','deniz aslanıgiller'],Herpestidae:['mongoose family','firavunfaresigiller'],
 Giraffidae:['giraffe family','zürafagiller'],Camelidae:['camel family','devegiller'],Suidae:['pig family','domuzgiller'],Rhinocerotidae:['rhinoceros family','gergedangiller'],Tapiridae:['tapir family','tapirgiller'],Hystricidae:['Old World porcupine family','oklu kirpigiller'],
 Caviidae:['cavy family','kobaygiller'],Cercopithecidae:['Old World monkey family','Eski Dünya maymunları ailesi'],Lemuridae:['lemur family','lemurgiller'],Hylobatidae:['gibbon family','gibongiller'],Macropodidae:['kangaroo family','kangurugiller'],Phascolarctidae:['koala family','koalagiller'],
 Vombatidae:['wombat family','vombatgiller'],Ornithorhynchidae:['platypus family','ornitorenkgiller'],Monodontidae:['narwhal and beluga family','narval ve beluga ailesi'],Myrmecophagidae:['anteater family','karıncayiyengiller'],Tytonidae:['barn owl family','peçeli baykuşgiller'],Pandionidae:['osprey family','balık kartalıgiller'],
 Muscicapidae:['Old World flycatcher family','sinekkapangiller'],Fringillidae:['finch family','ispinozgiller'],Paridae:['tit family','baştankaragiller'],Hirundinidae:['swallow family','kırlangıçgiller'],Turdidae:['thrush family','ardıçgiller'],Sturnidae:['starling family','sığırcıkgiller'],
 Psittacidae:['parrot family','papağangiller'],Ardeidae:['heron family','balıkçılgiller'],Pelecanidae:['pelican family','pelikangiller'],Balaenicipitidae:['shoebill family','pabuçgagagiller'],Phoenicopteridae:['flamingo family','flamingogiller'],Ramphastidae:['toucan family','tukangiller'],
 Picidae:['woodpecker family','ağaçkakangiller'],Alcedinidae:['kingfisher family','yalıçapkınıgiller'],Meropidae:['bee-eater family','arı kuşugiller'],Phasianidae:['pheasant family','sülüngiller'],Alcidae:['auk family','alkgiller'],Laridae:['gull family','martıgiller'],
 Charadriidae:['plover family','yağmur kuşugiller'],Recurvirostridae:['avocet family','kılıçgagagiller'],Gruidae:['crane family','turnagiller'],Rallidae:['rail family','su tavuğugiller'],Columbidae:['pigeon family','güvercingiller'],Upupidae:['hoopoe family','ibibikgiller'],
 Casuariidae:['cassowary family','kasuargiller'],Dromaiidae:['emu family','emugiller'],Hylidae:['tree frog family','ağaç kurbağasıgiller'],Phyllomedusidae:['leaf frog family','yaprak kurbağasıgiller'],Lucanidae:['stag beetle family','geyik böceğigiller'],Lamnidae:['mackerel shark family','dev köpek balığıgiller'],
 Carcharhinidae:['requiem shark family','harharyasgiller'],Sphyrnidae:['hammerhead family','çekiç başlıgiller'],Rhincodontidae:['whale shark family','balina köpek balığıgiller']};
export const groupName=(key,l)=>GROUPS[key]?.[l==='tr'?1:0];
// Whales sit inside the even-toed group in newer work, so never contrast the two.
const disputed=(a,b)=>['Cetacea','Artiodactyla'].includes(a.order)&&['Cetacea','Artiodactyla'].includes(b.order)&&a.order!==b.order;
const rank=(a,b)=>a.genus===b.genus?4:a.family===b.family?3:a.order===b.order?2:a.class===b.class?1:0;
// Boards before the resting deck were drawn from the first 67 species.
const first=species.slice(0,67),deck=dailySample(first,'v2','safari',first.length);
const kinTargets=deck.filter(a=>first.some(b=>b!==a&&rank(a,b)>=3));
const ordersOf=list=>[...new Set(list.map(a=>a.order))].filter(o=>list.filter(a=>a.order===o).length>=3);
const ORDERS=ordersOf(species),firstOrders=ordersOf(first);
const mixed=(list,day,salt)=>dailySample(list,day,salt,list.length);
const plans=new Map();
function restedRounds(order,day){
  const place=new Map(order.map((a,i)=>[a,i])),at=a=>place.get(a)??species.length,used=new Set(),rounds=[],asked=[];
  const free=ok=>species.filter(a=>!used.has(a)&&ok(a)),due=list=>list.slice().sort((a,b)=>at(a)-at(b));
  const near=(list,a,salt)=>mixed(list,day,salt).sort((x,y)=>rank(y,a)-rank(x,a));
  const add=(type,answer,others,extra={})=>{
    const options=mixed([answer,...others],day,`safari3-${rounds.length}`);options.forEach(a=>used.add(a));if(extra.subject)used.add(extra.subject);
    asked.push(extra.subject||answer);rounds.push({type,options,answer:options.indexOf(answer),...extra});
  };
  const groups=deal(ORDERS,day,'safari-orders',2,ANIMALS_REST);
  for(let pair=0;pair<2;pair++){
    const subject=due(free(()=>true))[0],pool=near(free(a=>a!==subject&&rank(a,subject)<4),subject,'near3'+pair),close=pool.slice(0,2);
    add('name',subject,[...close,pool.find(a=>!close.includes(a)&&rank(a,subject)<=1)]);
    const kin=due(free(a=>species.some(b=>b!==a&&!used.has(b)&&rank(a,b)>=3)))[0];
    const relative=near(free(b=>b!==kin&&rank(kin,b)>=3),kin,'kin3'+pair)[0];
    add('kin',relative,near(free(b=>rank(kin,b)<3&&!disputed(kin,b)),kin,'other3'+pair).slice(0,3),{subject:kin});
    const enough=o=>free(a=>a.order===o).length>=3,group=[groups[pair],...mixed(ORDERS,day,'order3'+pair).filter(o=>o!==groups[1-pair]),groups[1-pair]].find(enough);
    const trio=mixed(free(a=>a.order===group),day,'trio3'+pair).slice(0,3),strange=free(a=>a.order!==group&&!disputed(a,trio[0])),rest=strange.filter(a=>at(a)<species.length-ROUNDS*10),others=rest.length?rest:strange;
    const best=Math.max(...others.map(a=>rank(a,trio[0])));
    add('odd',due(others.filter(a=>rank(a,trio[0])===best))[0],trio,{order:group});
  }
  plans.set(day,{rounds});return asked;
}
export function makeSafari(day){
  if(day>=ANIMALS_REST){rested(species,day,'safari',ROUNDS,restedRounds,ANIMALS_REST);return plans.get(day)}
  const ordinal=Math.floor(Date.parse(day)/86400000),used=new Set(),rounds=[];
  const at=(list,n,ok)=>{for(let i=0;i<list.length;i++){const a=list[(ordinal*2+n+i)%list.length];if(!used.has(a.species)&&ok(a))return a}throw Error('Animal deck exhausted')};
  const add=(type,answer,others,extra={})=>{const options=mixed([answer,...others],day,`safari-${rounds.length}`);options.forEach(a=>used.add(a.species));if(extra.subject)used.add(extra.subject.species);rounds.push({type,options,answer:options.indexOf(answer),...extra})};
  for(let pair=0;pair<2;pair++){
    const subject=at(deck,pair,()=>true),pool=mixed(first.filter(a=>rank(a,subject)<4),day,'near'+pair).sort((a,b)=>rank(b,subject)-rank(a,subject));
    // Two close look-alikes and one stranger; same-genus animals can be impossible to tell apart.
    const near=pool.slice(0,2),far=pool.find(a=>!near.includes(a)&&rank(a,subject)<=1);
    used.add(subject.species);add('name',subject,[...near,far]);
    const kin=at(kinTargets,pair+7,a=>first.some(b=>b!==a&&!used.has(b.species)&&rank(a,b)>=3));
    const relatives=mixed(first.filter(b=>b!==kin&&!used.has(b.species)&&rank(kin,b)>=3),day,'kin'+pair).sort((a,b)=>rank(b,kin)-rank(a,kin)),relative=relatives[0];
    const strangers=mixed(first.filter(b=>rank(kin,b)<3&&!disputed(kin,b)&&!used.has(b.species)),day,'other'+pair).sort((a,b)=>rank(b,kin)-rank(a,kin));
    add('kin',relative,strangers.slice(0,3),{subject:kin});
    const orders=mixed(firstOrders,day,'order'+pair).filter(o=>first.filter(a=>a.order===o&&!used.has(a.species)).length>=3),order=orders[0];
    const trio=mixed(first.filter(a=>a.order===order&&!used.has(a.species)),day,'trio'+pair).slice(0,3);
    const odd=mixed(first.filter(a=>a.order!==order&&!disputed(a,trio[0])&&!used.has(a.species)),day,'odd'+pair).sort((a,b)=>rank(b,trio[0])-rank(a,trio[0]))[0];
    add('odd',odd,trio,{order});
  }
  return {rounds};
}
export const safariInitial=()=>({version:2,status:'playing',answers:[],seen:false});
export function safariState(p,raw){
  const fresh=safariInitial(),a=raw?.answers;
  if(raw?.version!==2||!Array.isArray(a)||a.length>ROUNDS||a.some(n=>!Number.isInteger(n)||n<0||n>3))return fresh;
  const done=a.length===ROUNDS&&raw.seen===false;
  return {version:2,answers:a.slice(),seen:raw.seen===true&&a.length>0,status:done?'completed':'playing',...(done?{score:a.filter((n,i)=>n===p.rounds[i].answer).length}:{})};
}
export function safariAct(p,s,act){
  if(s.status!=='playing')return false;
  if(act==='next'){if(!s.seen)return false;s.seen=false;if(s.answers.length===ROUNDS){s.status='completed';s.score=s.answers.filter((n,i)=>n===p.rounds[i].answer).length}return true}
  const m=/^pick-([0-3])$/.exec(act);if(!m||s.seen||s.answers.length>=ROUNDS)return false;
  s.answers.push(Number(m[1]));s.seen=true;return true;
}
const T={
 en:{round:'Round',score:'Correct',right:'Correct',wrong:'Not quite',answer:'Answer',next:'Next animal',end:'See results',name:'Which animal is this?',kin:a=>`Which is the closest relative of the ${a}?`,odd:g=>`Three of these are ${g}. Which one is not?`,done:'Animals you met today',photo:'Photo',tax:'Classification',source:'Sources',
  why:{kinGenus:(a,b,g)=>`${a} and ${b} share the genus ${g}.`,kinFamily:(a,b,g)=>`${a} and ${b} both belong to the ${g}.`,odd:(a,g)=>`${a} belongs to another order: ${g}.`}},
 tr:{round:'Tur',score:'Doğru',right:'Doğru',wrong:'Olmadı',answer:'Doğru cevap',next:'Sonraki hayvan',end:'Sonuçları gör',name:'Bu hangi hayvan?',kin:a=>`En yakın akrabası hangisi: ${a}?`,odd:g=>`Üçü aynı gruptan: ${g}. Hangisi değil?`,done:'Bugün tanıştığın hayvanlar',photo:'Fotoğraf',tax:'Sınıflandırma',source:'Kaynaklar',
  why:{kinGenus:(a,b,g)=>`${a} ve ${b} aynı cinsten: ${g}.`,kinFamily:(a,b,g)=>`${a} ve ${b} aynı aileden: ${g}.`,odd:(a,g)=>`${a} başka bir takımdan: ${g}.`}}
};
const img=(a,alt,eager)=>`<img src="assets/daily-animals/${a.photo.file}" width="${a.photo.width}" height="${a.photo.height}" ${a.photo.height>a.photo.width?'class="is-tall"':''} alt="${esc(alt)}" ${eager?'':'loading="lazy"'} decoding="async">`;
const credit=(a,l)=>`<li>${esc(a[l])} · <a href="${esc(a.photo.source)}" target="_blank" rel="noopener noreferrer">${esc(a.photo.creator)}, ${esc(a.photo.license)}</a> · <a href="https://www.gbif.org/species/${a.key}" target="_blank" rel="noopener noreferrer">GBIF</a></li>`;
const lineage=(a,l)=>`${groupName(a.class,l)} › ${groupName(a.order,l)} › ${groupName(a.family,l)}`;
const branch=(a,l)=>`<ol class="zoo3-branch" aria-label="${T[l].tax}">${[a.class,a.order,a.family].map(g=>`<li>${esc(groupName(g,l))}</li>`).join('')}<li><i>${esc(a.species)}</i></li></ol>`;
export function safariView(p,s,l){
  const t=T[l],right=s.answers.filter((n,i)=>n===p.rounds[i].answer).length;
  const pips=`<ol class="v3-pips" aria-label="${t.score}: ${right}">${p.rounds.map((r,i)=>{const told=i<s.answers.length,ok=told&&s.answers[i]===r.answer;return `<li class="${told?(ok?'hit':'miss'):i===s.answers.length?'now':''}">${told?(ok?'✓':'×'):i+1}</li>`}).join('')}</ol>`;
  if(s.status!=='playing'){
    const met=p.rounds.map(r=>r.options[r.answer]);
    return `${pips}<div class="v3-result ${s.score===ROUNDS?'won':''}" role="status"><strong>${s.score}/${ROUNDS}</strong><p>${t.done}</p></div><ul class="zoo3-met">${met.map((a,i)=>`<li>${img(a,'')}<b>${s.answers[i]===p.rounds[i].answer?'✓':'×'} ${esc(a[l])}</b><small>${esc(lineage(a,l))}</small></li>`).join('')}</ul><details class="safari-credit"><summary>${t.source}</summary><ul>${met.map(a=>credit(a,l)).join('')}</ul><p>GBIF Backbone Taxonomy, <a href="https://doi.org/10.15468/39omei" target="_blank" rel="noopener noreferrer">10.15468/39omei</a>, CC BY 4.0</p></details>`;
  }
  const n=s.seen?s.answers.length-1:s.answers.length,r=p.rounds[n],picked=s.seen?s.answers[n]:null,good=r.options[r.answer],shown=r.type==='name'?good:r.subject;
  const ask=r.type==='name'?t.name:r.type==='kin'?t.kin(l==='en'?r.subject.en.toLowerCase().replace(/\b(african|asian|american|european|eurasian|arctic|sumatran)\b/g,c=>c[0].toUpperCase()+c.slice(1)):r.subject.tr):t.odd(groupName(r.order,l));
  const why=r.type==='kin'?(r.subject.genus===good.genus?t.why.kinGenus(r.subject[l],good[l],good.genus):t.why.kinFamily(r.subject[l],good[l],groupName(good.family,l))):r.type==='odd'?t.why.odd(good[l],groupName(good.order,l)):'';
  const pics=r.type!=='name';
  const option=(a,i)=>`<button type="button" class="safari-option ${picked===null?'':i===r.answer?'is-right':i===picked?'is-wrong':'is-rest'}" data-act="pick-${i}" ${picked===null?'':'disabled'}>${pics?img(a,'',true):''}<span><kbd aria-hidden="true">${picked===null?i+1:i===r.answer?'✓':i===picked?'×':i+1}</kbd>${esc(a[l])}</span></button>`;
  const photos=[...new Set([...(shown?[shown]:[]),...(pics?r.options:[])])];
  return `${pips}<div class="zoo3 is-${r.type}">${shown?`<div class="safari-photo">${img(shown,r.type==='name'?t.name:r.subject[l],true)}</div>`:''}<div class="zoo3-ask"><h2>${esc(ask)}</h2>${pics?'</div>':''}
  <div class="safari-options${pics?' has-pics':''}">${r.options.map(option).join('')}</div>${pics?'':'</div>'}</div>
  ${picked===null?'':`<div class="zoo3-told"><div role="status"><strong>${picked===r.answer?t.right:`${t.wrong}. ${t.answer}: ${esc(good[l])}`}</strong>${why?`<p>${esc(why)}</p>`:''}</div>${btn('next',s.answers.length===ROUNDS?t.end:t.next,{primary:true}).replace('<button','<button data-focus')}${branch(good,l)}</div>
  <details class="safari-credit"><summary>${t.source}</summary><ul>${photos.map(a=>credit(a,l)).join('')}</ul></details>`}`;
}
export const mountAnimals2=element=>mountKit(element,{id:'animals',title:{en:'Animal Trivia',tr:'Hayvan Bilgisi'},
  help:{en:'Six photo questions: name the animal, find its closest relative, spot the one that does not belong. Each answer shows where the animal sits in the family tree.',tr:'Fotoğraflı altı soru: hayvanı tanı, en yakın akrabasını bul, gruba ait olmayanı seç. Her cevap hayvanın akrabalık ağacındaki yerini gösterir.'},
  key:day=>editionKey(`collon-daily-e-v2:${day}:shared:animals`),make:makeSafari,load:safariState,view:safariView,act:safariAct,
  keys:(p,s,e)=>/^[1-4]$/.test(e.key)&&!s.seen?'pick-'+(e.key-1):null});
