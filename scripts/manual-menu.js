import {createInterface} from 'node:readline/promises';
import {spawn,spawnSync} from 'node:child_process';
const ui=createInterface({input:process.stdin,output:process.stdout});
const ask=s=>ui.question(s+' > ');
let profile='balanced';
function run(...args){
 const a=['scripts/factory.js',...args];
 if(['start','resume'].includes(args[0]))spawn(process.execPath,a,{stdio:['ignore','inherit','inherit']}).once('error',e=>console.error(e.message));
 else spawnSync(process.execPath,a,{stdio:'inherit'});
}
try{
 for(;;){
  console.log('Collon • '+profile+'\n1 Tümü   2 En zayıflar   3 Oyun   4 Kategori   5 Profil\n6 Durum  7 Duraklat  8 Sürdür  9 Durdur  10 Doğrula  11 Karantina\n12 Kapasite   13 Yerel yayın hazırlığı   14 Çıkış');
  const n=Number(await ask('Seç'));
  if(n===14)break;
  if(!Number.isInteger(n)||n<1||n>14)continue;
  if(n<=4){
   const args=[['--all'],['--weakest'],['--game'],['--category']][n-1];
   if(n>=3){run('games');args.push(await ask('Kimlik'))}
   run('start',...args,'--profile',profile);
  }else if(n===5){
   const p=await ask('quick / balanced / deep');
   if(['quick','balanced','deep'].includes(p))profile=p;
  }else if(n===13){
   run('status');
   const cmd=await ask('Yalnız yerel dosya için publish veya publish-words, iptal için Enter');
   if(['publish','publish-words'].includes(cmd))run(cmd,await ask('Tam hash'),await ask('Gelecek UTC tarihi YYYY-MM-DD'));
  }else run(['status','pause','resume','stop','verify','quarantine','report'][n-6]);
 }
}finally{ui.close()}
