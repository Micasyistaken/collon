// Lichess puzzles, CC0. Keep the published order stable. Node 24.
import {createZstdDecompress} from 'node:zlib';
import {writeFileSync} from 'node:fs';
import {Chess} from '../dist/assets/chess-1.4.0.js';
const source='https://database.lichess.org/lichess_db_puzzle.csv.zst';
const response=await fetch(source,{headers:{Range:'bytes=0-2097151'}});
if(response.status!==206)throw Error('Expected partial archive');
const data=Buffer.from(await response.arrayBuffer()),z=createZstdDecompress();
let csv='';
z.on('data',b=>csv+=b.toString());
await new Promise((resolve,reject)=>{z.on('error',reject);z.write(data.subarray(data.indexOf(Buffer.from('28b52ffd','hex'))),resolve)});
z.destroy();
const rows=[],seen=new Set();
for(const line of csv.split('\n').slice(1,-1)){
 const [id,fen,moves,rating,,likes,plays,tags]=line.split(',');
 if(!/mateIn[23]\b/.test(tags)||+rating<700||+rating>1750||+plays<100||+likes<85)continue;
 const game=new Chess(fen),seq=moves.split(' ');
 if(![4,6].includes(seq.length)||seq.some(m=>m.length!==4))continue;
 game.move(seq.shift());
 const start=game.fen();
 if(seen.has(start.split(' ')[0]))continue;
 for(const m of seq)game.move(m);
 if(!game.isCheckmate())continue;
 rows.push([id,start,seq]);seen.add(start.split(' ')[0]);
 if(rows.length===730)break;
}
console.log(rows.length);
if(rows.length!==730)throw Error('Incomplete pool');
writeFileSync('dist/assets/daily-tactics-bank.js','// CC0 · '+source+' · '+new Date().toISOString().slice(0,10)+' · puzzle ID, FEN, UCI moves\nexport default [\n'+rows.map(row=>JSON.stringify(row)).join(',\n')+'\n];\n');
