// node scripts/games-check/server.cjs : dist klasörünü 3000'de sunar; yarıda kesilen istekte çökmez
const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../../dist');
const T={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2',ico:'image/x-icon',webmanifest:'application/manifest+json'};
http.createServer((q,r)=>{
  let f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root)){r.writeHead(403).end();return}
  try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html')}catch{}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404).end();return}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream','cache-control':'no-cache'});r.end(b)});
}).on('clientError',(e,s)=>s.destroy()).listen(3000,'127.0.0.1');
