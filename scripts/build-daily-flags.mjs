import { copyFile, mkdir, readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const world=JSON.parse(await readFile(path.join(root,'dist/assets/daily-world.json'),'utf8'));
const out=path.join(root,'dist/assets/daily-flags');
await mkdir(out,{recursive:true});
for(const country of world.countries){
  const source=path.join(root,'node_modules/flag-icons/flags/4x3',`${country.code.toLowerCase()}.svg`);
  await stat(source);
  await copyFile(source,path.join(out,`${country.code.toLowerCase()}.svg`));
}
await copyFile(path.join(root,'node_modules/flag-icons/LICENSE'),path.join(out,'LICENSE'));
console.log(`Copied ${world.countries.length} licensed country flags`);
