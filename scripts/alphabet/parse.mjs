// raw-*.json → candidates-*.txt: the first usable senses of every picked word, as plain text. Read by build.mjs and by the editor.
import {readFileSync,writeFileSync} from 'node:fs';
const here=f=>new URL(f,import.meta.url);
export const fold=(s,l)=>s.toLocaleLowerCase(l);
const plain=(s,l)=>{
  s=s.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g,'').replace(/&nbsp;/g,' ');
  for(let n=0;n<6&&/\{\{/.test(s);n++)s=s.replace(/\{\{([^{}]*)\}\}/g,(_,x)=>{
    const p=x.split('|').map(y=>y.trim()),a=p.slice(1).filter(y=>!/^[\w-]+=/.test(y));
    if(l==='en'&&['l','m','link','mention','ll'].includes(p[0]))return a[2]||a[1]||'';
    if(l==='en'&&['w','pedia','vern','taxlink','taxfmt'].includes(p[0]))return a[1]&&p[0]==='w'?a[1]:a[0]||'';
    if(l==='en'&&['gloss','gl','non-gloss','n-g','ngd','non-gloss definition','q','qualifier'].includes(p[0]))return p[0][0]==='q'?'':a[0]||'';
    if(l==='tr'&&['b','k','l','m','bağlantı'].includes(p[0]))return a.at(-1)||'';
    if(['lb','lbl','label','t','terim','term-label','senseid','sid','anchor','c','C','topics','top','cln','belirtici','rfex','rfd-sense','defdate','attention','cite'].includes(p[0]))return '';
    return '\u0001';
  });
  return s.replace(/\[\[(?:File|Image|Dosya|Resim)[^\]]*\]\]/gi,'').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/'{2,}/g,'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').replace(/\s+([.,;:)])/g,'$1').replace(/\(\s*\)/g,'').trim();
};
export function senses(text,l){
  const part=l==='tr'?text.match(/==\s*Türkçe\s*==([\s\S]*?)(?=\n==[^=]|$)/):text.match(/==\s*English\s*==([\s\S]*?)(?=\n==[^=]|$)/);if(!part)return [];
  const out=[];let noun=false;
  for(const line of part[1].split('\n')){const h=line.match(/^=+\s*([^=]+?)\s*=+/);if(h){noun=l==='tr'?/^(Ad|İsim|Sıfat)/.test(h[1]):/^(Noun|Proper noun)/.test(h[1]);continue}
    const d=noun&&line.match(/^#\s*([^*:#].*)/);if(d){const s=plain(d[1],l);if(s&&!s.includes('\u0001')&&!/obsolete|archaic|slang|argo|eskimiş/.test(d[1].slice(0,90)))out.push(s)}}
  return out;
}
/** True when a sense gives its own word away. */
export const leaks=(word,s,l)=>{const t=fold(s,l),w=fold(word,l),stem=w.length<=4?w:w.slice(0,Math.max(4,w.length-2));return t.split(/[^\p{L}]+/u).some(x=>x.startsWith(stem)||w.length>5&&x.length>=4&&w.startsWith(x))};
if(process.argv[1]?.endsWith('parse.mjs'))for(const l of ['tr','en']){
  const raw=JSON.parse(readFileSync(here(`raw-${l}.json`),'utf8')),rows=[];
  for(const line of readFileSync(here(`words-${l}.txt`),'utf8').trim().split(/\r?\n/)){const k=line[0];for(const w of new Set(line.slice(2).split(',').map(x=>x.trim()))){if(!raw[w]||/[\s-]/.test(w))continue;
    const s=senses(raw[w].text,l).map((x,i)=>[i,x]).filter(([,x])=>x.length>=14&&x.length<=130&&!leaks(w,x,l)).slice(0,2);if(s.length)rows.push(`${w}\t${s.map(([i,x])=>i+'='+x).join('\t')}`)}}
  writeFileSync(here(`candidates-${l}.txt`),rows.join('\n')+'\n');const c={};for(const r of rows)c[fold(r[0],l)]=(c[fold(r[0],l)]||0)+1;console.log(l,rows.length,JSON.stringify(c));
}
