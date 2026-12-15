// foods.records.json → dist/assets/daily-foods-data.js
import {readFileSync,writeFileSync} from 'node:fs';
import {editorialRecipes} from '../../dist/assets/daily-extra-a-data.js';
const r=JSON.parse(readFileSync('scripts/media/foods.records.json','utf8')),out={};
for(const {en} of editorialRecipes){if(!r[en]){console.log('EKSİK',en);continue}const {file,width,height,source,creator,license,licenseUrl}=r[en];out[en]={file,width,height,source,creator,license,licenseUrl}}
writeFileSync('dist/assets/daily-foods-data.js','// Photos: Wikimedia Commons, licence per record, resized to 480 px WebP.\nexport const foodPhotos='+JSON.stringify(out).replace(/\},"/g,'},\n"')+';\n');
console.log(Object.keys(out).length+' yemek');
