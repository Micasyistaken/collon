// artifacts/foods/{dishes,recipes}.json + fotoğraf kayıtları → dist/assets/daily-dishes-data.js, daily-recipes-data.js
// Fotoğrafı lisans denetiminden geçmeyen ya da elle elenen kayıt yayına girmez.
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {countries,ingredients} from './food-picks.mjs';
const read=f=>JSON.parse(readFileSync(f,'utf8')),source='scripts/media/food-sources.json';
// Kaynak eşlemesi depoda saklanır; artifacts klasörü geçicidir.
if(existsSync('artifacts/foods/dishes.json'))writeFileSync(source,JSON.stringify({checked:'2026-12-15',dishes:read('artifacts/foods/dishes.json'),recipes:read('artifacts/foods/recipes.json')},null,1)+'\n');
const {dishes,recipes}=read(source),reject=new Set(existsSync('scripts/media/food-rejects.json')?read('scripts/media/food-rejects.json'):[]);
const photo=r=>{const {file,width,height,source,creator,license,licenseUrl}=r;return {file,width,height,source,creator,license,licenseUrl}};
const lines=list=>'[\n'+list.map(x=>JSON.stringify(x)).join(',\n')+'\n]';
const dr=read('scripts/media/dishes.records.json'),rr=read('scripts/media/recipes.records.json');
const atlas=dishes.filter(d=>dr[d.id]&&!reject.has(d.id)).map(d=>({id:d.id,name:{en:d.en,tr:d.tr},country:{en:countries[d.country][0],tr:countries[d.country][1]},factSource:'https://www.wikidata.org/wiki/'+d.id,photo:photo(dr[d.id])}));
writeFileSync('dist/assets/daily-dishes-data.js',`// Country of origin: Wikidata P495 (CC0), one recorded country per dish. Photos: Wikimedia Commons, licence per record.\nexport const dishes=${lines(atlas)};\n`);
const duel=recipes.filter(r=>rr[r.en]&&!reject.has(r.en)),used=[...new Set(duel.flatMap(r=>r.ingredients))].sort((a,b)=>a-b);
writeFileSync('dist/assets/daily-recipes-data.js',`// Ingredient lists: Wikibooks Cookbook, CC BY-SA 4.0, fixed revision per recipe. Photos: Wikimedia Commons, licence per record.\nexport const ingredientList=${lines(used.map(i=>ingredients[i].slice(0,2)))};\nexport const recipes=${lines(duel.map(r=>({en:r.en,tr:r.tr,ingredients:r.ingredients.map(i=>used.indexOf(i)),recipe:'https://en.wikibooks.org/w/index.php?title='+encodeURIComponent(r.page.replaceAll(' ','_'))+'&oldid='+r.rev,photo:photo(rr[r.en])})))};\n`);
console.log(atlas.length+' yemek, '+duel.length+' tarif, '+used.length+' malzeme');
