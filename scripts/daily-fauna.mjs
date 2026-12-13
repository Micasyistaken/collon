import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {SourceAdapter} from '../src/sources/base.js';
import {KnowledgeService} from '../src/core/knowledge.js';
import {makeAnimals} from '../dist/assets/daily-extra-e-engine.js';
const names=`Panthera onca|Jaguar|Jaguar
Panthera uncia|Snow leopard|Kar leoparı
Acinonyx jubatus|Cheetah|Çita
Lynx lynx|Eurasian lynx|Avrasya vaşağı
Canis latrans|Coyote|Kır kurdu
Vulpes lagopus|Arctic fox|Kutup tilkisi
Ursus americanus|American black bear|Amerikan kara ayısı
Ailuropoda melanoleuca|Giant panda|Dev panda
Elephas maximus|Asian elephant|Asya fili
Loxodonta cyclotis|African forest elephant|Afrika orman fili
Equus zebra|Mountain zebra|Dağ zebrası
Equus quagga|Plains zebra|Ova zebrası
Hippopotamus amphibius|Common hippopotamus|Su aygırı
Bison bison|American bison|Amerikan bizonu
Bison bonasus|European bison|Avrupa bizonu
Cervus elaphus|Red deer|Kızıl geyik
Capreolus capreolus|European roe deer|Avrupa karacası
Lepus europaeus|European hare|Avrupa tavşanı (yaban)
Castor fiber|Eurasian beaver|Avrasya kunduzu
Castor canadensis|North American beaver|Kuzey Amerika kunduzu
Sciurus vulgaris|Eurasian red squirrel|Kızıl sincap
Pongo abelii|Sumatran orangutan|Sumatra orangutanı
Gorilla gorilla|Western gorilla|Batı gorili
Pan troglodytes|Chimpanzee|Şempanze
Pan paniscus|Bonobo|Bonobo
Balaenoptera musculus|Blue whale|Mavi balina
Orcinus orca|Orca|Katil balina
Tursiops truncatus|Common bottlenose dolphin|Afalina
Delphinus delphis|Common dolphin|Tırtak
Falco tinnunculus|Common kestrel|Kerkenez
Falco subbuteo|Eurasian hobby|Delice doğan
Haliaeetus albicilla|White-tailed eagle|Akkuyruklu kartal
Aquila chrysaetos|Golden eagle|Kaya kartalı
Bubo bubo|Eurasian eagle-owl|Puhu
Strix aluco|Tawny owl|Alaca baykuş
Ciconia ciconia|White stork|Ak leylek
Ciconia nigra|Black stork|Kara leylek
Passer domesticus|House sparrow|Ev serçesi
Passer montanus|Eurasian tree sparrow|Ağaç serçesi
Corvus corax|Common raven|Kuzgun
Corvus cornix|Hooded crow|Leş kargası
Cygnus olor|Mute swan|Kuğu (sessiz)
Cygnus cygnus|Whooper swan|Ötücü kuğu
Aptenodytes forsteri|Emperor penguin|İmparator penguen
Aptenodytes patagonicus|King penguin|Kral penguen
Struthio camelus|Common ostrich|Deve kuşu
Crocodylus niloticus|Nile crocodile|Nil timsahı
Crocodylus porosus|Saltwater crocodile|Tuzlu su timsahı
Alligator mississippiensis|American alligator|Amerikan aligatörü
Chelonia mydas|Green sea turtle|Yeşil deniz kaplumbağası
Caretta caretta|Loggerhead sea turtle|İribaş deniz kaplumbağası
Varanus komodoensis|Komodo dragon|Komodo ejderi
Iguana iguana|Green iguana|Yeşil iguana
Rana temporaria|Common frog|Çayır kurbağası
Salamandra salamandra|Fire salamander|Ateş semenderi
Ambystoma mexicanum|Axolotl|Aksolotl
Apis mellifera|Western honey bee|Batı bal arısı
Bombus terrestris|Buff-tailed bumblebee|Toprak bombus arısı
Danaus plexippus|Monarch butterfly|Kral kelebeği
Papilio machaon|Swallowtail|Kırlangıçkuyruk kelebeği
Coccinella septempunctata|Seven-spot ladybird|Yedi benekli uğur böceği
Octopus vulgaris|Common octopus|Adi ahtapot
Sepia officinalis|Common cuttlefish|Mürekkep balığı`.split('\n').map(s=>s.split('|'));
const file='dist/assets/daily-fauna-v1.js';
const base=makeAnimals('2026-12-10');
const category=JSON.parse(readFileSync(process.env.QUIZLORA_DATA_FILE||'data/quizlora-bot.json')).categories.find(c=>c.slug==='hayvanlar-alemi');
assert.ok(category);
const records={knowledge_items:[]};
const service=new KnowledgeService({transaction:fn=>fn(records)},{});
class Backbone extends SourceAdapter{
 async fetchEntity(name){
  const response=await fetch('https://api.gbif.org/v1/species/match?name='+encodeURIComponent(name)+'&strict=true',{signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error('GBIF '+response.status);
  return response.json();
 }
 async extractFacts(r){
  return [{subject:r.species,predicate:'gbifTaxonomy',object:[r.class,r.order,r.family,r.genus].join(' / '),source_name:this.name,source_url:'https://www.gbif.org/species/'+r.key,external_id:String(r.key)}];
 }
}
const source=new Backbone('GBIF Secretariat, Backbone Taxonomy, DOI 10.15468/39omei, CC BY 4.0');
let fauna=[];
if(process.argv.includes('--fetch')){
 for(const [species,en,tr] of names){
  const r=await source.fetchEntity(species);
  if(!['class','order','family','genus'].every(k=>typeof r[k]==='string'&&/^[A-Z][a-z]+$/.test(r[k])))continue;
  if(r.canonicalName!==species||r.species!==species||r.kingdom!=='Animalia'||r.status!=='ACCEPTED'||r.rank!=='SPECIES'||r.matchType!=='EXACT'||r.confidence<95)continue;
  fauna.push({species,en,tr,key:r.usageKey,class:r.class,order:r.order,family:r.family,genus:r.genus});
 }
}else ({fauna}=await import('../'+file));
for(const row of fauna){
 assert.ok(names.some(([s,e,t])=>s===row.species&&e===row.en&&t===row.tr));
 assert.ok(Number.isInteger(row.key)&&row.key>0);
 for(const f of ['class','order','family','genus'])assert.match(row[f],/^[A-Z][a-z]+$/);
 const {accepted}=await service.addCandidates(category,await source.extractFacts(row));
 assert.equal(accepted[0]?.verification_status,'verified');
}
assert.ok(fauna.length>20);
for(const field of ['key','species','en','tr'])assert.equal(new Set([...base,...fauna].map(r=>r[field])).size,base.length+fauna.length);
if(process.argv.includes('--fetch'))writeFileSync('daily-fauna-candidate.js','// '+source.name+' · '+new Date().toISOString().slice(0,10)+' UTC · selected taxonomy, Collon labels\nexport const fauna='+JSON.stringify(fauna)+';\n',{flag:'wx'});
console.log({approved:fauna.length,excluded:names.length-fauna.length});
