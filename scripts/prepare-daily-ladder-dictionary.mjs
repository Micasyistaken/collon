import {createReadStream} from 'node:fs';
import {readFile,writeFile} from 'node:fs/promises';
import {createInterface} from 'node:readline';
import path from 'node:path';

// One-time extraction from the same MIT sources as daily-allowed-words.json.
// Turkish CSV: https://github.com/csariyildiz/turkish-wordlist
const source=process.argv[2];
if(!source)throw Error('Pass the extracted Turkish CSV path');
const english=(await readFile('node_modules/word-list/words.txt','utf8')).split(/\r?\n/).filter(word=>/^[a-z]{4}$/.test(word));
const turkish=new Set(),lines=createInterface({input:createReadStream(path.resolve(source),{encoding:'utf8'}),crlfDelay:Infinity});
for await(const line of lines){
  const word=line.slice(0,line.lastIndexOf(',')).normalize('NFC').toLocaleLowerCase('tr-TR');
  if(/^[a-zçğıöşü]{4}$/u.test(word))turkish.add(word);
}
const payload={en:[...new Set(english)].sort(),tr:[...turkish].sort((a,b)=>a.localeCompare(b,'tr'))};
if(payload.en.length<1000||payload.tr.length<1000)throw Error(`Dictionary too small: ${payload.en.length} EN / ${payload.tr.length} TR`);
await writeFile('dist/assets/daily-ladder-words.json',JSON.stringify(payload));
console.log(`Prepared four-letter ladder dictionaries: ${payload.en.length} EN / ${payload.tr.length} TR`);
