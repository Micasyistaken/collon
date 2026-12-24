// node scripts/duel/fetch-extra.mjs [fdc] [nasa] [pubchem] [mb]
// Facts from sources other than Wikidata, each cross-checked where a second source exists. Terms read 2026-12-24:
// - USDA FoodData Central: "in the public domain ... published under CC0 1.0" (https://fdc.nal.usda.gov/api-guide).
//   Bulk files, no key: set FDC_DIR to a folder holding the unzipped SR Legacy (2018-04) and Foundation Foods
//   (2026-10-29) JSON files from https://fdc.nal.usda.gov/download-datasets. Two separate USDA analyses must agree.
// - NASA NSSDC Planetary Fact Sheet: US government work, not copyrighted (https://www.nasa.gov/nasa-brand-center/images-and-media/).
//   Mass, radius and orbital period are checked against Wikidata.
// - PubChem: computed by NCBI, a US government work in the public domain (https://www.ncbi.nlm.nih.gov/home/about/policies/).
//   Molecular formulas must match Wikidata P274.
// - MusicBrainz core data: CC0 (https://musicbrainz.org/doc/About/Data_License). Album years must match Wikidata P577.
import fs from 'node:fs';
const here=new URL('./',import.meta.url),save=(f,d)=>fs.writeFileSync(new URL(f,here),JSON.stringify(d));
const UA='collon-duel-bank/1.0'+(process.env.WIKI_CONTACT?` (${process.env.WIKI_CONTACT})`:'');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const get=async(u,type='json')=>{for(let i=0;;i++){const r=await fetch(u,{headers:{'user-agent':UA,accept:type==='json'?'application/json':'text/html'},signal:AbortSignal.timeout(20000)}).catch(e=>({ok:false,status:599}));if(r.ok)return type==='json'?r.json():r.text();if(i>3||r.status<500&&r.status!==429)throw Error(r.status+' '+u);await sleep(2000*(i+1))}};
const sparql=async q=>{for(let i=0;;i++){const r=await fetch('https://query.wikidata.org/sparql',{method:'POST',headers:{'user-agent':UA,accept:'application/sparql-results+json','content-type':'application/x-www-form-urlencoded'},body:'query='+encodeURIComponent(q)});if(r.ok)return (await r.json()).results.bindings;if(i>3)throw Error('sparql '+r.status);await sleep(3000*(i+1))}};
const id=u=>u.split('/').pop();
const want=process.argv.slice(2),on=k=>!want.length||want.includes(k);
const today=new Date().toISOString().slice(0,10);

// Well-known foods: [id, Turkish, English, SR Legacy description, Foundation Foods description or null]. Names are ours.
const FOODS=[
 ['broccoli','Brokoli','Broccoli','Broccoli, raw','Broccoli, raw'],
 ['spinach','Ispanak','Spinach','Spinach, raw','Spinach, mature'],
 ['carrot','Havuç','Carrot','Carrots, raw','Carrots, mature, raw'],
 ['tomato','Domates','Tomato','Tomatoes, red, ripe, raw, year round average',null],
 ['garlic','Sarımsak','Garlic','Garlic, raw','Garlic, raw'],
 ['onion','Soğan','Onion','Onions, raw','Onions, yellow, raw'],
 ['banana','Muz','Banana','Bananas, raw','Bananas, ripe and slightly ripe, raw'],
 ['apple','Elma','Apple','Apples, raw, with skin (Includes foods for USDA\'s Food Distribution Program)','Apples, gala, with skin, raw'],
 ['orange','Portakal','Orange','Oranges, raw, navels (Includes foods for USDA\'s Food Distribution Program)','Oranges, raw, navels'],
 ['kiwi','Kivi','Kiwi','Kiwifruit, green, raw','Kiwifruit, green, raw'],
 ['strawberry','Çilek','Strawberry','Strawberries, raw','Strawberries, raw'],
 ['almond','Badem','Almond','Nuts, almonds',null],
 ['walnut','Ceviz','Walnut','Nuts, walnuts, english','Nuts, walnuts, English, halves, raw'],
 ['hazelnut','Fındık','Hazelnut','Nuts, hazelnuts or filberts','Nuts, hazelnuts or filberts, raw'],
 ['peanut','Yer fıstığı','Peanut','Peanuts, all types, raw','Peanuts, raw'],
 ['pistachio','Antep fıstığı','Pistachio','Nuts, pistachio nuts, raw','Nuts, pistachio nuts, raw'],
 ['egg','Yumurta','Egg','Egg, whole, raw, fresh',null],
 ['salmon','Somon','Salmon','Fish, salmon, Atlantic, farmed, raw','Fish, salmon, Atlantic, farm raised, raw'],
 ['milk','Süt','Milk','Milk, whole, 3.25% milkfat, with added vitamin D','Milk, whole, 3.25% milkfat, with added vitamin D'],
 ['yogurt','Yoğurt','Yogurt','Yogurt, plain, whole milk','Yogurt, plain, whole milk'],
 ['parmesan','Parmesan peyniri','Parmesan','Cheese, parmesan, hard',null],
 ['butter','Tereyağı','Butter','Butter, salted','Butter, stick, salted'],
 ['lentil','Mercimek (kuru)','Lentils (dry)','Lentils, raw','Lentils, dry'],
 ['chickpea','Nohut (kuru)','Chickpeas (dry)','Chickpeas (garbanzo beans, bengal gram), mature seeds, raw','Chickpeas, (garbanzo beans, bengal gram), dry'],
 ['rice','Pirinç (çiğ)','Rice (uncooked)','Rice, white, long-grain, regular, raw, enriched','Rice, white, long grain, unenriched, raw'],
 ['oats','Yulaf (kuru)','Oats (dry)','Cereals, oats, regular and quick, not fortified, dry','Oats, whole grain, rolled, old fashioned'],
 ['potato','Patates (çiğ)','Potato (raw)','Potatoes, flesh and skin, raw',null],
 ['avocado','Avokado','Avocado','Avocados, raw, all commercial varieties','Avocado, Hass, peeled, raw'],
 ['cabbage','Lahana','Cabbage','Cabbage, raw','Cabbage, green, raw'],
 ['redpepper','Kırmızı biber','Red bell pepper','Peppers, sweet, red, raw','Peppers, bell, red, raw'],
 ['mushroom','Mantar','Mushroom','Mushrooms, white, raw','Mushrooms, white button'],
 ['honey','Bal','Honey','Honey',null],
 ['watermelon','Karpuz','Watermelon','Watermelon, raw','Watermelon, seedless, flesh only, raw'],
 ['grape','Üzüm','Grapes','Grapes, red or green (European type, such as Thompson seedless), raw',null],
 ['lemon','Limon','Lemon','Lemons, raw, without peel',null],
 ['date','Hurma','Dates','Dates, medjool',null],
 ['fig','Kuru incir','Dried figs','Figs, dried, uncooked','Figs, dried, uncooked'],
 ['sunflower','Ay çekirdeği','Sunflower seeds','Seeds, sunflower seed kernels, dried','Seeds, sunflower seed, kernel, raw'],
 ['quinoa','Kinoa (çiğ)','Quinoa (uncooked)','Quinoa, uncooked',null],
 ['chocolate','Bitter çikolata','Dark chocolate','Chocolate, dark, 70-85% cacao solids',null],
 ['cucumber','Salatalık','Cucumber','Cucumber, with peel, raw','Cucumber, with peel, raw'],
 ['pineapple','Ananas','Pineapple','Pineapple, raw, all varieties','Pineapple, raw'],
 ['blueberry','Yaban mersini','Blueberries','Blueberries, raw','Blueberries, raw'],
 ['cherry','Kiraz','Cherries','Cherries, sweet, raw','Cherries, sweet, dark red, raw'],
 ['oliveoil','Zeytinyağı','Olive oil','Oil, olive, salad or cooking','Oil, olive, extra virgin']
];
const NUTRIENT={protein:['Protein'],fat:['Total lipid (fat)'],fiber:['Fiber, total dietary'],vitc:['Vitamin C, total ascorbic acid'],potassium:['Potassium, K'],calcium:['Calcium, Ca'],iron:['Iron, Fe'],sugar:['Sugars, total including NLEA','Sugars, Total','Total Sugars'],kcal:['Energy','Energy (Atwater General Factors)','Energy (Atwater Specific Factors)'],water:['Water']};
if(on('fdc')){
  const dir=process.env.FDC_DIR;if(!dir)throw Error('set FDC_DIR');
  const load=re=>{const f=fs.readdirSync(dir).find(x=>re.test(x));const j=JSON.parse(fs.readFileSync(dir+'/'+f));return Object.values(j)[0]};
  const sr=load(/sr_legacy.*\.json$/),fo=load(/foundation.*\.json$/);
  const values=food=>{const v={};for(const [k,names] of Object.entries(NUTRIENT))for(const n of names){const x=food.foodNutrients.find(y=>y.nutrient?.name===n&&(k!=='kcal'||y.nutrient.unitName==='kcal')&&y.amount!=null);if(x){v[k]=x.amount;break}}return v};
  const foods=[];
  for(const [key,tr,en,srd,fod] of FOODS){
    const a=sr.find(x=>x.description===srd);if(!a)throw Error('SR missing: '+srd);
    const b=fod&&fo.find(x=>x.description===fod);if(fod&&!b)throw Error('Foundation missing: '+fod);
    foods.push({id:key,tr,en,sr:{fdcId:a.fdcId,v:values(a)},fo:b?{fdcId:b.fdcId,v:values(b)}:null});
  }
  save('fdc.json',{read:today,licence:'CC0 1.0 (USDA FoodData Central)',source:'https://fdc.nal.usda.gov/download-datasets',datasets:['SR Legacy 2018-04','Foundation Foods 2026-10-29'],foods});
  console.log('fdc foods',foods.length,'with a second analysis',foods.filter(f=>f.fo).length);
}

const PLANETS=[['MERCURY','Q308','Merkür','Mercury'],['VENUS','Q313','Venüs','Venus'],['EARTH','Q2','Dünya','Earth'],['MARS','Q111','Mars','Mars'],['JUPITER','Q319','Jüpiter','Jupiter'],['SATURN','Q193','Satürn','Saturn'],['URANUS','Q324','Uranüs','Uranus'],['NEPTUNE','Q332','Neptün','Neptune']];
if(on('nasa')){
  const url='https://nssdc.gsfc.nasa.gov/planetary/factsheet/';
  const cells=(await get(url,'html')).replace(/<[^>]*>/g,'|').replace(/&nbsp;/g,' ').split('|').map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean);
  const head=['MERCURY','VENUS','EARTH','MOON','MARS','JUPITER','SATURN','URANUS','NEPTUNE','PLUTO'];
  const row=label=>{let i=cells.findIndex(c=>c.startsWith(label));if(i<0)throw Error('no row '+label);while(!cells[i].includes(')'))i++;return cells.slice(i+1).filter(c=>/^-?[\d,.]+\*?$/.test(c)).slice(0,10).map(c=>+c.replace(/[,*]/g,''))};
  const ROWS={mass:'Mass',diameter:'Diameter',density:'Density',gravity:'Gravity',day:'Length of Day',distance:'Distance from Sun',period:'Orbital Period',temp:'Mean Temperature'};
  const data={};for(const [k,l] of Object.entries(ROWS)){const r=row(l);data[k]=Object.fromEntries(head.map((p,i)=>[p,r[i]]))}
  // Wikidata, normalised to SI: mass (kg), mean radius (m), orbital period (s). Order must agree with NASA's.
  const wd=await sparql(`SELECT ?p (MAX(?m) AS ?mass) (MAX(?r) AS ?radius) (MAX(?t) AS ?period) WHERE { VALUES ?p {${PLANETS.map(p=>'wd:'+p[1]).join(' ')}} OPTIONAL{?p p:P2067/psn:P2067/wikibase:quantityAmount ?m} OPTIONAL{?p p:P2120/psn:P2120/wikibase:quantityAmount ?r} OPTIONAL{?p p:P2146/psn:P2146/wikibase:quantityAmount ?t} } GROUP BY ?p`);
  const W=Object.fromEntries(wd.map(b=>[id(b.p.value),{mass:+b.mass?.value,diameter:+b.radius?.value,period:+b.period?.value}]));
  const checked={};
  for(const k of ['mass','diameter','period']){
    const nasa=PLANETS.map(p=>p[0]).sort((a,b)=>data[k][a]-data[k][b]).join();
    const w=PLANETS.slice().sort((a,b)=>W[a[1]][k]-W[b[1]][k]).map(p=>p[0]).join();
    checked[k]=nasa===w;console.log('nasa',k,'order agrees with Wikidata:',checked[k]);
  }
  save('nasa.json',{read:today,licence:'US government work (NASA NSSDC), public domain',source:url,planets:PLANETS,data,checked});
}

// Well-known compounds, chosen by name only; the formula comes from PubChem and must equal Wikidata's.
const COMPOUNDS=['water','carbon dioxide','carbon monoxide','methane','ethane','propane','butane','ethanol','methanol','glucose','fructose','sucrose','lactose','caffeine','aspirin','acetaminophen','ibuprofen','nicotine','ammonia','hydrogen peroxide','sulfuric acid','hydrochloric acid','nitric acid','sodium chloride','sodium bicarbonate','calcium carbonate','ozone','acetic acid','citric acid','benzene','toluene','acetone','formaldehyde','ethylene','acetylene','urea','glycerol','cholesterol','epinephrine','dopamine','serotonin','melatonin','testosterone','morphine','ascorbic acid','capsaicin','menthol','vanillin','nitrous oxide','sulfur dioxide','hydrogen sulfide','trinitrotoluene','nitroglycerin','silicon dioxide','sodium hydroxide','potassium nitrate','calcium hydroxide','quinine','theobromine','saccharin','aspartame','monosodium glutamate','salicylic acid','lactic acid','ethylene glycol','histamine','insulin','cortisol','estradiol','oxytocin','adenosine triphosphate','chloroform','phenol','naphthalene','sodium hypochlorite','potassium permanganate','magnesium sulfate','calcium sulfate','iron(III) oxide','aluminium oxide','nitrogen dioxide','hydrogen cyanide','sodium fluoride','penicillin G','paclitaxel','dimethyl sulfoxide','tetrahydrocannabinol','limonene','caffeic acid','oleic acid','beta-carotene','retinol','cholecalciferol','folic acid','thiamine','riboflavin','niacin'];
if(on('pubchem')){
  const pc={};
  for(const name of COMPOUNDS){
    const j=await get(`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(name)}/property/MolecularFormula,Title/JSON`).catch(()=>null);await sleep(300);
    const p=j?.PropertyTable?.Properties?.[0];if(p)pc[p.CID]={name,formula:p.MolecularFormula};
  }
  const rows=await sparql(`SELECT ?c ?cid ?f ?n ?en ?tr WHERE { VALUES ?cid {${Object.keys(pc).map(c=>'"'+c+'"').join(' ')}} ?c wdt:P662 ?cid; wikibase:sitelinks ?n. OPTIONAL{?c wdt:P274 ?f} OPTIONAL{?c rdfs:label ?en FILTER(lang(?en)='en')} OPTIONAL{?c rdfs:label ?tr FILTER(lang(?tr)='tr')} }`);
  const sub=s=>s.replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/\s/g,'');
  const by=new Map();for(const b of rows){const cid=b.cid.value,m=by.get(cid)||{q:id(b.c.value),en:b.en?.value,tr:b.tr?.value,links:+b.n.value,wd:new Set(),items:new Set()};m.items.add(id(b.c.value));if(b.f)m.wd.add(b.f.value.replace(/\s/g,''));by.set(cid,m)}
  const out=[],off=[];
  for(const [cid,p] of Object.entries(pc)){const m=by.get(cid);
    // Same atoms in the same numbers; the order differs between Hill notation (ClNa) and the usual one (NaCl).
    const atoms=f=>{const c={};for(const [,e,n] of sub(f).replace(/[+-]$/,'').matchAll(/([A-Z][a-z]?)(\d*)/g))c[e]=(c[e]||0)+(+n||1);return JSON.stringify(Object.entries(c).sort())};
    if(!m||m.items.size!==1||m.wd.size!==1||atoms([...m.wd][0])!==atoms(p.formula)||/[()·.]/.test([...m.wd][0])||!m.en){off.push(p.name);continue}
    out.push({q:m.q,cid:+cid,en:m.en,tr:m.tr||null,links:m.links,formula:[...m.wd][0]});
  }
  save('pubchem.json',{read:today,licence:'Public domain (NCBI PubChem computed property), checked against Wikidata P274 (CC0)',source:'https://pubchem.ncbi.nlm.nih.gov/',compounds:out});
  console.log('pubchem compounds',out.length,'dropped',off.length,off.join(', '));
}

if(on('mb')){
  const W=JSON.parse(fs.readFileSync(new URL('wikidata.json',here)));
  const albums=[...new Map(W.album.filter(r=>+r.links>=32).map(r=>[r.item,r])).values()];
  const rows=await sparql(`SELECT ?a ?rg (MIN(YEAR(?d)) AS ?y) WHERE { VALUES ?a {${albums.map(r=>'wd:'+r.item).join(' ')}} ?a wdt:P436 ?rg; wdt:P577 ?d } GROUP BY ?a ?rg`);
  const wd=new Map();for(const b of rows){const a=id(b.a.value);(wd.get(a)||wd.set(a,[]).get(a)).push({rg:b.rg.value,y:+b.y.value})}
  // Resumable: albums already checked are kept from the last run.
  const prev=fs.existsSync(new URL('musicbrainz.json',here))?JSON.parse(fs.readFileSync(new URL('musicbrainz.json',here))):{albums:[],checked:[]};
  const out=prev.albums,checked=new Set(prev.checked||[]);let off=0,n=0;
  const keep=()=>save('musicbrainz.json',{read:today,licence:'CC0 1.0 (MusicBrainz core data), checked against Wikidata P577 (CC0)',source:'https://musicbrainz.org/',albums:out,checked:[...checked]});
  for(const r of albums){const w=wd.get(r.item);if(!w||w.length!==1){off++;continue}
    if(checked.has(r.item))continue;
    const j=await Promise.race([get(`https://musicbrainz.org/ws/2/release-group/${w[0].rg}?fmt=json`).catch(()=>null),sleep(30000).then(()=>null)]);await sleep(1100);n++;checked.add(r.item);if(n%10===0)keep();
    const y=+(j?.['first-release-date']||'').slice(0,4);
    if(!y||y!==w[0].y){off++;continue}
    out.push({item:r.item,rg:w[0].rg,en:r.en,tr:r.tr,artistEn:r.ansEn,artistTr:r.ansTr,links:+r.links,year:y});
    if(n%25===0)console.log('mb',n,'checked',out.length,'kept');
  }
  keep();
  console.log('musicbrainz albums',out.length,'dropped (no single release group or year disagrees)',off);
}

// Continents of sovereign countries (Wikidata P30), so wrong answers about places can come from the same part of the world.
if(on('continent')){
  const W=JSON.parse(fs.readFileSync(new URL('wikidata.json',here)));
  const qs=[...new Set(W.capital.map(r=>r.item))];
  const rows=await sparql(`SELECT ?c ?k WHERE { VALUES ?c {${qs.map(q=>'wd:'+q).join(' ')}} ?c wdt:P30 ?k }`);
  const out={};for(const b of rows)(out[id(b.c.value)]||=[]).push(id(b.k.value));
  save('continents.json',{read:today,licence:'CC0 1.0 (Wikidata P30)',continents:out});
  console.log('continents for',Object.keys(out).length,'of',qs.length,'countries');
}

// Sport (Wikidata, CC0): tournament hosts and winners, Olympic hosts, club grounds and founding years, where sports began.
// Only statements without an end date, and only subjects with a Wikipedia article in many languages.
if(on('sport')){
    const Q={
    wc:`SELECT ?e   ?n ?y ?host   ?win   WHERE { ?e wdt:P3450 wd:Q19317; wikibase:sitelinks ?n. OPTIONAL{?e wdt:P17 ?host} OPTIONAL{?e wdt:P1346 ?t. ?t wdt:P17 ?win} {?e wdt:P580 ?d} UNION {?e wdt:P585 ?d} BIND(YEAR(?d) AS ?y)    }`,
    euro:`SELECT ?e   ?n ?y ?host   ?win   WHERE { ?e wdt:P3450 wd:Q260858; wikibase:sitelinks ?n. OPTIONAL{?e wdt:P17 ?host} OPTIONAL{?e wdt:P1346 ?t. ?t wdt:P17 ?win} {?e wdt:P580 ?d} UNION {?e wdt:P585 ?d} BIND(YEAR(?d) AS ?y)    }`,
    summer:`SELECT ?e   ?n ?y ?host   WHERE { ?e wdt:P3450 wd:Q159821; wikibase:sitelinks ?n; wdt:P276 ?host. ?host wdt:P1082 []. {?e wdt:P580 ?d} UNION {?e wdt:P585 ?d} BIND(YEAR(?d) AS ?y)   }`,
    winter:`SELECT ?e   ?n ?y ?host   WHERE { ?e wdt:P3450 wd:Q82414; wikibase:sitelinks ?n; wdt:P276 ?host. ?host wdt:P1082 []. {?e wdt:P580 ?d} UNION {?e wdt:P585 ?d} BIND(YEAR(?d) AS ?y)   }`,
    ucl:`SELECT ?e   ?n ?win   ?wn WHERE { ?e wdt:P3450 wd:Q18756; wikibase:sitelinks ?n; wdt:P1346 ?win. ?win wdt:P31 wd:Q476028; wikibase:sitelinks ?wn.   }`,
    nba:`SELECT ?e   ?n ?win   ?wn WHERE { ?e wdt:P3450 wd:Q155223; wikibase:sitelinks ?n; wdt:P1346 ?win. ?win wdt:P31 wd:Q13393265; wikibase:sitelinks ?wn.   }`,
    f1:`SELECT ?e   ?n ?y ?win   ?wn WHERE { ?e wdt:P3450 wd:Q1968; wikibase:sitelinks ?n; wdt:P1346 ?win. ?win wdt:P31 wd:Q5; wikibase:sitelinks ?wn. {?e wdt:P580 ?d} UNION {?e wdt:P585 ?d} BIND(YEAR(?d) AS ?y)   }`,
    club:`SELECT ?e   ?n ?st   ?sn ?y WHERE { ?e wdt:P31 wd:Q476028; wikibase:sitelinks ?n. FILTER(?n>=55) OPTIONAL{?e p:P115 ?s. ?s ps:P115 ?st. FILTER NOT EXISTS{?s pq:P582 []} ?st wikibase:sitelinks ?sn} OPTIONAL{?e wdt:P571 ?d BIND(YEAR(?d) AS ?y)}   }`,
    origin:`SELECT ?e   ?n ?c   WHERE { VALUES ?k {wd:Q349 wd:Q31629} ?e wdt:P31 ?k; wikibase:sitelinks ?n; wdt:P495 ?c. FILTER(?n>=45)   }`
  };
    const out={read:today,licence:'CC0 1.0 (Wikidata)'};
  const prev=fs.existsSync(new URL('sport.json',here))?JSON.parse(fs.readFileSync(new URL('sport.json',here))):{};
  for(const [k,q] of Object.entries(Q)){
    let rows;try{rows=await sparql(q)}catch(e){console.log('sport',k,'failed',e.message);out[k]=prev[k]||[];continue}
    out[k]=rows.map(b=>Object.fromEntries(Object.entries(b).map(([x,v])=>[x,v.type==='uri'?id(v.value):v.value])));
    console.log('sport',k,out[k].length);await sleep(1500);
  }
  // Labels in English and Turkish for every item named.
  const ids=new Set();for(const k of Object.keys(Q))for(const r of out[k])for(const v of Object.values(r))if(/^Q\d+$/.test(v))ids.add(v);
  const lab={},list=[...ids];
  for(let i=0;i<list.length;i+=250){const rows=await sparql(`SELECT ?x ?l WHERE { VALUES ?x {${list.slice(i,i+250).map(q=>'wd:'+q).join(' ')}} ?x rdfs:label ?l FILTER(lang(?l)='en'||lang(?l)='tr') }`);
    for(const b of rows){const x=id(b.x.value);(lab[x]||={})[b.l['xml:lang']]=b.l.value}await sleep(800)}
  out.labels=lab;
  save('sport.json',out);
}

// English Wikipedia page views (Wikimedia Pageviews API, CC0) for places: sitelink counts overrate small places that
// have bot-made articles in many languages. Views of 2025, user agents only. At most 2 requests at a time.
if(on('views')){
  const W=JSON.parse(fs.readFileSync(new URL('wikidata.json',here)));
  const {dishes}=await import(new URL('../../dist/assets/daily-dishes-data.js',import.meta.url));
  const old=fs.existsSync(new URL('views.json',here))?JSON.parse(fs.readFileSync(new URL('views.json',here))).views:{};
  const qs=[...new Set([...['city','heritage','island','drink','cheese'].flatMap(k=>W[k].map(r=>r.item)),...dishes.map(d=>d.id)])].filter(q=>!(q in old));
  const titles={};
  for(let i=0;i<qs.length;i+=200){const rows=await sparql(`SELECT ?x ?t WHERE { VALUES ?x {${qs.slice(i,i+200).map(q=>'wd:'+q).join(' ')}} ?a schema:about ?x; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?t }`);for(const b of rows)titles[id(b.x.value)]=b.t.value;await sleep(800)}
  const views={...old};let n=0;
  const one=async q=>{const t=titles[q];if(!t)return;const u=`https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/${encodeURIComponent(t.replace(/ /g,'_'))}/monthly/20250101/20251231`;
    const j=await get(u).catch(()=>null);views[q]=j?j.items.reduce((s,x)=>s+x.views,0):0;if(++n%200===0)console.log('views',n)};
  const list=qs.filter(q=>titles[q]);
  for(let i=0;i<list.length;i+=2){await Promise.all(list.slice(i,i+2).map(one));await sleep(850)}
  save('views.json',{read:today,licence:'CC0 1.0 (Wikimedia Pageviews API)',period:'2025, en.wikipedia, user',views});
  console.log('views for',Object.keys(views).length,'new',qs.length);
}
