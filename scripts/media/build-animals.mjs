// animals.records.json + GBIF taksonomisi → dist/assets/daily-animals-data.js
import {readFileSync,writeFileSync} from 'node:fs';
import {ANIMALS} from '../../dist/assets/daily-extra-e-engine.js';
import {picks} from './animal-picks.mjs';
import {fauna} from '../../dist/assets/daily-fauna-v1.js';
const photos=JSON.parse(readFileSync('scripts/media/animals.records.json','utf8'));
const rename={'Cygnus olor':['Mute swan','Kuğu'],'Oryctolagus cuniculus':['European rabbit','Ada tavşanı'],'Lepus europaeus':['European hare','Yaban tavşanı'],'Panthera leo':['Lion','Aslan'],'Canis lupus':['Grey wolf','Kurt'],'Aquila chrysaetos':['Golden eagle','Kaya kartalı']};
// Fotoğrafı tür tanımaya uygun olmayanlar: yayılım haritası, seçilmeyen kare, iğneli koleksiyon örneği.
const skip=new Set(['Pygoscelis papua','Bufo bufo','Vespa crabro']),taxonomy=JSON.parse(readFileSync('scripts/media/animal-taxonomy.json','utf8'));
const added=picks.filter(p=>taxonomy[p.species]).map(p=>({...p,...taxonomy[p.species]}));
const species=[...ANIMALS,...fauna,...added].filter(a=>photos[a.species]&&!skip.has(a.species)).map(a=>{
  const {file,width,height,source,creator,license,licenseUrl}=photos[a.species],[en,tr]=rename[a.species]||[a.en,a.tr];
  return {species:a.species,en,tr,key:a.key,class:a.class,order:a.order,family:a.family,genus:a.genus,photo:{file,width,height,source,creator,license,licenseUrl}};
});
writeFileSync('dist/assets/daily-animals-data.js','// Taxonomy: GBIF Backbone, DOI 10.15468/39omei, CC BY 4.0. Photos: Wikimedia Commons, licence per record, resized to 480 px WebP.\nexport const species='+JSON.stringify(species).replace(/\},\{"species"/g,'},\n{"species"')+';\n');
console.log(species.length+' tür');
