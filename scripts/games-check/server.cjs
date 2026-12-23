// node scripts/games-check/server.cjs : dist klasörünü 3000'de sunar; yarıda kesilen istekte çökmez
const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../../dist');
const T={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2',ico:'image/x-icon',webmanifest:'application/manifest+json'};
// POST /api/duel runs the 1v1 duel server in memory, as api/duel.js does on Vercel. DUEL_TIMERS='{"answerMs":4000}'
// shortens timers for browser tests.
let duel=null;
const duelApi=(q,r)=>{let body='';q.on('data',c=>{body+=c;if(body.length>4096)q.destroy()});q.on('end',async()=>{
  try{
    duel=duel||await (async()=>{const s=await import('../../server/duel/service.js'),{DUEL}=await import('../../dist/assets/duel-config.js');return {s,store:s.memoryStore(),cfg:{...DUEL,...JSON.parse(process.env.DUEL_TIMERS||'{}')}}})();
    const out=await duel.s.handle(duel.store,JSON.parse(body||'{}'),Date.now(),duel.cfg);
    r.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});r.end(JSON.stringify(out));
  }catch(e){console.error(e);r.writeHead(500,{'content-type':'application/json'});r.end('{"error":"server"}')}
})};
http.createServer((q,r)=>{
  if(q.method==='POST'&&q.url.split('?')[0]==='/api/duel')return duelApi(q,r);
  let f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root)){r.writeHead(403).end();return}
  try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html')}catch{}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404).end();return}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream','cache-control':'no-cache'});r.end(b)});
}).on('clientError',(e,s)=>s.destroy()).listen(+process.env.PORT||3000,'127.0.0.1');
