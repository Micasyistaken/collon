import { createReadStream } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import path from 'node:path';

// One-time filtering of MIT word lists. The Turkish CSV must be downloaded
// from https://github.com/csariyildiz/turkish-wordlist and extracted first.
const turkishCsv=process.argv[2];
if(!turkishCsv)throw new Error('Pass the extracted Turkish CSV path');
const enText=await readFile('node_modules/word-list/words.txt','utf8');
const en=[...new Set(enText.split(/\r?\n/).filter(word=>/^[a-z]{5}$/.test(word)))].sort();
const tr=new Set();
const lines=createInterface({input:createReadStream(path.resolve(turkishCsv),{encoding:'utf8'}),crlfDelay:Infinity});
for await(const line of lines){
  const word=line.slice(0,line.lastIndexOf(',')).normalize('NFC').toLocaleLowerCase('tr-TR');
  if(/^[a-zçğıöşü]{5}$/u.test(word))tr.add(word);
}
if(en.length<5000||tr.size<5000)throw new Error(`Dictionary too small: EN ${en.length}, TR ${tr.size}`);
const payload={en,tr:[...tr].sort((a,b)=>a.localeCompare(b,'tr'))};
await writeFile('dist/assets/daily-allowed-words.json',JSON.stringify(payload));
console.log(`Prepared guess dictionaries: ${en.length} EN, ${tr.size} TR`);
