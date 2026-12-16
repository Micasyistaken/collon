import {dailyStorage} from './daily-storage.js';
import {loadTrivia,walk} from './daily-trivia.js?v=20261216';
import {localText} from './daily-factory.js';
import {lexicon} from './daily-lexicon-v1.js';
import {utcDayKey,dailyIndex,dailySample,normalizeWord} from './daily-core.js';
import {makeMines,revealMine,makeSudoku,validSudoku,makeMerge,mergeTiles,makeWeave,makePatches,placePatch,makeDomino,checkDomino,makeCaptures,legalCapture,CAPTURES2_START,makeLawn,moveLawn,oneLetterApart} from './daily-extra-d-engine.js?v=20261216y';
import {PATCH2_START,makePatchwork,patchworkHelp,patchworkInitial,patchworkState,renderPatchwork,playPatchwork} from './daily-patchwork-v2.js?v=20261216';

const ids=['mines','ladder','mini-sudoku','merge','weave','patches','domino','captures','lawn','trivia-walk'];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const locale=()=>window.collonI18n?.current()==='tr'?'tr':'en';
const TEXT={
 en:{back:'All daily games',weave7:'Swap letters to complete four across and four down words. Green is in place; yellow belongs to a word through that square but elsewhere. 24 swaps.',present:'In this word, wrong place',today:'Today’s challenge',reset:'Start over',undo:'Undo',done:'Solved',lost:'Today’s run ended',tomorrow:'A new puzzle arrives at 00:00 UTC.',saved:'Progress is saved on this device.',check:'Check',next:'Next question',wrong:'Not quite. Try another move.',help:{mines:'Open every safe square. You can mark suspected mines with flags. Your first reveal is always safe.',ladder:'Reach the target by changing exactly one letter per step. Each step must be a word in this game’s dictionary. Green letters already match the target.', 'mini-sudoku':'Fill each row, column and 2 × 3 box with 1 through 6 once.',merge:'Tap two adjacent equal tiles to merge them. Leave a single tile.',weave:'Swap letters to complete three horizontal and three vertical words in 15 moves.',patches:'Tap opposite corners to draw a rectangle. Match each area and shape clue exactly once.',domino:'Choose a domino, rotate or flip it, then tap the grid to place it. Match every row, column and numbered link clue.',captures:'Capture pieces with legal chess moves until only the king remains. The king cannot be captured.',lawn:'Travel in straight lines to mow every grass square, then return to the shed. Tap a square in the same row or column, or use arrow keys. Ponds block the route.','trivia-walk':'Answer twelve sourced questions. You have 15 seconds per question and three misses.'},flag:'Flag mode',reveal:'Reveal mode',mines:'Mines',flags:'Flags',steps:'Steps',target:'Target',word:'Word',add:'Add word',invalidWord:'That word is not in today’s dictionary.',oneLetter:'Change exactly one letter.',sudokuPick:'Select a square, then tap or type a number.',mergePick:'Pick an equal neighboring tile.',swaps:'Swaps',clues:'Patch clues',square:'square',wide:'wide',tall:'tall',choose:'Choose a tile',rotate:'Rotate',flip:'Flip',rows:'Rows',columns:'Columns',links:'Links',place:'Tap a square to place',pieces:'Pieces',king:'King',rook:'Rook',knight:'Knight',bishop:'Bishop',grass:'Grass mowed',shed:'Shed',pond:'Pond',time:'Time',misses:'Misses',question:'Question',source:'Fact source',correct:'Correct',incorrect:'Incorrect',timeout:'Time is up',continue:'Continue',finish:'View result',newDay:'New UTC day, new puzzle.'},
 tr:{back:'Tüm günlük oyunlar',weave7:'Harfleri yer değiştirerek dört yatay ve dört dikey kelimeyi tamamla. Yeşil doğru yerde; sarı, o kareden geçen kelimede ama başka yerde. 24 hamle.',present:'Bu kelimede, yeri yanlış',today:'Günün oyunu',reset:'Baştan başla',undo:'Geri al',done:'Çözüldü',lost:'Bugünkü oyun bitti',tomorrow:'Yeni bulmaca 00.00 UTC’de gelir.',saved:'İlerlemen bu cihazda saklanır.',check:'Kontrol et',next:'Sonraki soru',wrong:'Henüz değil. Başka bir hamle dene.',help:{mines:'Tüm güvenli kareleri aç. Mayınları bayrakla işaretleyebilirsin. İlk açtığın kare daima güvenlidir.',ladder:'Hedefe her adımda tam bir harf değiştirerek ulaş. Her adım oyunun sözlüğünde olmalı. Yeşil harfler hedefteki yerinde demektir.','mini-sudoku':'Her satırı, sütunu ve 2 × 3 kutuyu 1–6 sayılarıyla birer kez doldur.',merge:'Komşu ve eşit iki taşa dokunup birleştir. Tek taş bırak.',weave:'Harfleri değiştirerek üç yatay ve üç dikey kelimeyi 15 hamlede tamamla.',patches:'Dikdörtgenin karşılıklı iki köşesine dokun. Her alan ve biçim ipucunu bir kez eşleştir.',domino:'Bir domino seç, döndür veya ters çevir ve ızgaraya yerleştir. Satır, sütun ve numaralı bağlantı ipuçlarını tuttur.',captures:'Yalnızca kurallı satranç hamleleriyle taş al; geriye şah kalsın. Şah alınamaz.',lawn:'Düz hatlarda ilerleyerek tüm çimlerden geç ve kulübeye dön. Aynı satır veya sütundaki kareye dokun ya da okları kullan. Göletler yolu kapatır.','trivia-walk':'Kaynaklı on iki soruyu yanıtla. Her soru için 15 saniyen ve toplam üç hata hakkın var.'},flag:'Bayrak modu',reveal:'Açma modu',mines:'Mayın',flags:'Bayrak',steps:'Adım',target:'Hedef',word:'Kelime',add:'Kelime ekle',invalidWord:'Bu kelime bugünkü sözlükte yok.',oneLetter:'Tam bir harf değiştir.',sudokuPick:'Önce kareyi seç, sonra rakama dokun veya klavyeden gir.',mergePick:'Eşit bir komşu taş seç.',swaps:'Hamle',clues:'Alan ipuçları',square:'kare',wide:'yatay',tall:'dikey',choose:'Taş seç',rotate:'Döndür',flip:'Ters çevir',rows:'Satırlar',columns:'Sütunlar',links:'Bağlantılar',place:'Yerleştirmek için kareye dokun',pieces:'Taşlar',king:'Şah',rook:'Kale',knight:'At',bishop:'Fil',grass:'Biçilen çim',shed:'Kulübe',pond:'Gölet',time:'Süre',misses:'Hata',question:'Soru',source:'Bilgi kaynağı',correct:'Doğru',incorrect:'Yanlış',timeout:'Süre doldu',continue:'Devam et',finish:'Sonucu gör',newDay:'Yeni UTC günü, yeni bulmaca.'}
};
const names={mines:['Mayın Tarlası','Daily Mines'],ladder:['Kelime Merdiveni','Word Ladder'],'mini-sudoku':['Mini Sudoku','Mini Sudoku'],merge:['Sayı Birleştir','Sum Break'],weave:['Kelime Örgüsü','Word Weave'],patches:['Alan Parçaları','Patchwork'],domino:['Domino Mantığı','Domino Logic'],captures:['Son Taş','Last Piece'],lawn:['Çim Yolu','Lawn Route'],'trivia-walk':['Bilgi Yolu','Trivia Walk']};
TEXT.en.empty='Empty';TEXT.en.current='Current';TEXT.en.mowed='Mowed';TEXT.en.grassCell='Grass';
TEXT.tr.empty='Boş';TEXT.tr.current='Mevcut';TEXT.tr.mowed='Biçilmiş';TEXT.tr.grassCell='Çim';
import {LADDER3_START,makeLadder3} from './daily-ladder-v3.js';
export const ladderPaths={en:[['COLD','CORD','CARD','WARD','WARM'],['HEAD','HEAL','TEAL','TELL','TALL'],['CATS','BATS','BARS','BARN','BORN'],['LOVE','DOVE','DOME','HOME'],['HAND','BAND','BOND','BONE','CONE'],['SAND','BAND','BEND','SEND','SEED'],['MOON','MOOR','DOOR','DOUR','TOUR'],['DARK','DARE','DATE','GATE','GAME'],['LAMP','LIMP','LIME','LIKE','BIKE'],['BOAT','COAT','COST','CAST','CASE']],tr:[['KARA','KARE','KALE','KULE'],['KAPI','KARI','KARA','KARE'],['DARI','KARI','KARA','KARE'],['SARI','KARI','KARA','KARE'],['YARA','KARA','KARE','KALE'],['SARA','KARA','KARE','KALE'],['KALA','KARA','KARE','KALE'],['KULA','KULE','KALE','KARE'],['KURU','KURA','KARA','KARE'],['KATI','KARI','KARA','KARE']]};
const extraWords={en:'COLD CORD CARD WARD WARM HEAD HEAL TEAL TELL TALL CATS BATS BARS BARN BORN LOVE DOVE DOME HOME HAND BAND BOND BONE CONE SAND BEND SEND SEED MOON MOOR DOOR DOUR TOUR DARK DARE DATE GATE GAME LAMP LIMP LIME LIKE BIKE BOAT COAT COST CAST CASE CARS CARE CORE MORE MARE BARE BORE GONE TONE TUNE',tr:'KARA KARE KALE KULE KAPI KARI DARI SARI SARA YARA YARE YARI KALI KALA KULA KURU KURA KATI'};
export function longLadders(lang){
  const words=lexicon[lang].five;
  const edges=new Map();
  for(const w of words)for(let i=0;i<5;i++){
    const mask=w.slice(0,i)+'_'+w.slice(i+1);
    if(!edges.has(mask))edges.set(mask,[]);
    edges.get(mask).push(w);
  }
  const paths=[];
  function visit(path){
    if(path.length===4){paths.push(path);return true}
    const w=path.at(-1);
    for(let i=0;i<5;i++)for(const v of edges.get(w.slice(0,i)+'_'+w.slice(i+1))){
      if([...v].filter((ch,j)=>ch!==path[0][j]).length===path.length&&visit([...path,v]))return true;
    }
    return false;
  }
  for(const w of words)visit([w]);
  return paths;
}
function puzzleFor(id,date,lang,questions,dictionary,level){
  if(id==='mines')return null;
  if(id==='ladder'){const third=date>=LADDER3_START,long=!third&&Math.floor(Date.parse(date)/86400000)%2===1,paths=long?longLadders(lang):date>="2026-12-14"?lexicon[lang].ladder:ladderPaths[lang],path=third?makeLadder3(date,lang):paths[Math.floor(Date.parse(date)/172800000)%paths.length];return {start:path[0],target:path.at(-1),words:new Set((dictionary?.[lang]||[]).map(word=>normalizeWord(word,lang)).concat(extraWords[lang].split(' '),path))}}
  if(id==='mini-sudoku')return makeSudoku(date,level);
  if(id==='merge')return makeMerge(date);
  if(id==='weave')return makeWeave(date,lang);
  if(id==='patches')return date>=PATCH2_START?makePatchwork(date):makePatches(date);
  if(id==='domino')return makeDomino(date);
  if(id==='captures')return makeCaptures(date);
  if(id==='lawn')return makeLawn(date);
  if(id==='trivia-walk'){
    const rounds=walk(questions,date,4);
    if(rounds.some(q=>!q))throw Error('Verified trivia pool unavailable');return rounds;
  }
}
function initial(id,p){
  const common={status:'playing',notice:''};
  if(id==='mines')return {...common,first:null,visible:[],flags:[],flagMode:false};
  if(id==='ladder')return {...common,path:[p.start]};
  if(id==='mini-sudoku')return {...common,cells:p.givens.slice(),number:1};
  if(id==='merge')return {...common,tiles:p.tiles.slice(),selected:null,history:[]};
  if(id==='weave')return {...common,letters:p.start.slice(),selected:null,swaps:0};
  if(id==='patches'&&p.version===2)return patchworkInitial();
  if(id==='patches')return {...common,patches:[],selected:null};
  if(id==='domino')return {...common,placements:[],selected:0,vertical:false,reverse:false};
  if(id==='captures')return {...common,board:p.board.slice(),selected:null,history:[]};
  if(id==='lawn')return {...common,path:[p.start],history:[]};
  if(id==='trivia-walk')return {...common,total:12,round:0,misses:0,answered:null,deadline:Date.now()+15000};
}
function safeState(id,p,key){
  const fresh=initial(id,p),indexes=(a,max,length=500)=>Array.isArray(a)&&a.length<=length&&a.every(n=>Number.isInteger(n)&&n>=0&&n<max);
  try{
    const s=JSON.parse(dailyStorage.getItem(key));
    if(id==='patches'&&p.version===2)return patchworkState(p,s);
    if(!s||!['playing','won','lost'].includes(s.status))return fresh;
    let valid=false;
    if(id==='mines')valid=(s.first===null||Number.isInteger(s.first)&&s.first>=0&&s.first<36)&&indexes(s.visible,36,36)&&indexes(s.flags,36,8)&&typeof s.flagMode==='boolean';
    if(id==='ladder')valid=Array.isArray(s.path)&&s.path.length>=1&&s.path.length<=60&&s.path[0]===p.start&&s.path.every((w,i)=>p.words.has(w)&&(!i||oneLetterApart(s.path[i-1],w)));
    if(id==='mini-sudoku')valid=Array.isArray(s.cells)&&s.cells.length===36&&s.cells.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=6&&(!p.givens[i]||n===p.givens[i]))&&Number.isInteger(s.number)&&s.number>=0&&s.number<=6;
    if(id==='merge')valid=Array.isArray(s.tiles)&&s.tiles.length===16&&s.tiles.every(n=>Number.isInteger(n)&&n>=0&&n<=16)&&s.tiles.reduce((a,b)=>a+b,0)===16&&Array.isArray(s.history)&&s.history.length<=20&&(s.selected===null||Number.isInteger(s.selected)&&s.selected>=0&&s.selected<16);
    if(id==='weave')valid=Array.isArray(s.letters)&&s.letters.length===p.solution.length&&s.letters.every((v,i)=>typeof v==='string'&&v.length===1&&(!p.active.includes(i)?v===' ':true))&&Number.isInteger(s.swaps)&&s.swaps>=0&&s.swaps<=p.limit&&(s.selected===null||p.active.includes(s.selected));
    if(id==='patches')valid=Array.isArray(s.patches)&&s.patches.length<=6&&s.patches.every(x=>x&&indexes(x.cells,36,36)&&Number.isInteger(x.clue)&&x.clue>=0&&x.clue<6)&&(s.selected===null||Number.isInteger(s.selected)&&s.selected>=0&&s.selected<36);
    if(id==='domino')valid=Array.isArray(s.placements)&&s.placements.length<=8&&s.placements.every(x=>x&&Number.isInteger(x.piece)&&x.piece>=0&&x.piece<8&&indexes([x.a,x.b],16,2)&&typeof x.reverse==='boolean')&&(s.selected===null||Number.isInteger(s.selected)&&s.selected>=0&&s.selected<8)&&typeof s.vertical==='boolean'&&typeof s.reverse==='boolean';
    if(id==='captures')valid=Array.isArray(s.board)&&s.board.length===16&&s.board.every(x=>['','K','R','N','B'].includes(x))&&s.board.filter(x=>x==='K').length===1&&Array.isArray(s.history)&&s.history.length<=20&&(s.selected===null||Number.isInteger(s.selected)&&s.selected>=0&&s.selected<16);
    if(id==='lawn'){
      valid=indexes(s.path,16,100000)&&s.path.length>0&&s.path[0]===p.start&&s.path.every((x,i)=>!p.pond.includes(x)&&(!i||Math.abs(Math.floor(x/4)-Math.floor(s.path[i-1]/4))+Math.abs(x%4-s.path[i-1]%4)===1));
      // Legacy saves stored a full path per turn. Every undo is a prefix.
      const lengths=Array.isArray(s.history)?s.history.map(x=>Array.isArray(x)?x.length:x):[];
      s.history=valid&&lengths.every((n,i)=>Number.isInteger(n)&&n>=1&&n<s.path.length&&(!i||n>lengths[i-1]))?lengths:[];
    }
    if(id==='trivia-walk')valid=Number.isInteger(s.round)&&s.round>=0&&s.round<=12&&Number.isInteger(s.misses)&&s.misses>=0&&s.misses<=3&&(s.answered===null||Number.isInteger(s.answered)&&s.answered>=-1&&s.answered<4)&&Number.isFinite(s.deadline);
    if(!valid)return fresh;
    // Undo restores a full board. Ignore damaged snapshots without discarding a valid current board.
    if(id==='captures'||id==='merge'){
      const safe=board=>Array.isArray(board)&&board.length===16&&(id==='captures'
        ?board.every(piece=>['','K','R','N','B'].includes(piece))&&board.filter(piece=>piece==='K').length===1
        :board.every(value=>[0,1,2,4,8,16].includes(value))&&board.reduce((sum,value)=>sum+value,0)===16);
      if(!s.history.every(safe))s.history=[];
      if(id==='captures'&&p.version===2&&(s.history[0]||s.board).join()!==p.board.join())return fresh;
    }
    if(id==='trivia-walk'&&s.status==='playing'&&(s.round>=12||s.misses>=3))return fresh;
    return {...fresh,...s,notice:''};
  }catch{return fresh}
}
const badge=(label,value)=>`<span class="daily-d-stat"><small>${esc(label)}</small><strong>${esc(value)}</strong></span>`;
const cell=(i,body,classes='',label='')=>`<button type="button" class="daily-d-cell ${classes}" data-cell="${i}" aria-label="${esc(label||body||`Cell ${i+1}`)}">${body}</button>`;
const pos=(i,size)=>`${Math.floor(i/size)+1},${i%size+1}`;
const button=(act,label,extra='')=>`<button type="button" class="daily-d-action ${extra}" data-act="${act}">${esc(label)}</button>`;
const complete=(state,t)=>state.status==='playing'?'':`<div class="daily-d-result" role="status"><strong>${state.status==='won'?t.done:t.lost}</strong><p>${t.tomorrow}</p><a href="#/gunluk">${t.back} →</a></div>`;
function renderBody(id,p,s,t,count){
  const tr=locale()==='tr';
  const suggested=i=>s.selected!=null&&(id==='merge'?mergeTiles(s.tiles,s.selected,i):legalCapture(s.board,s.selected,i));
  const dead=board=>board.filter(Boolean).length>1&&!board.some((v,i)=>v&&board.some((w,j)=>w&&(id==='merge'?mergeTiles(board,i,j):legalCapture(board,i,j))));
  const stuck=board=>dead(board)?'<p class="daily-d-notice" role="status">'+(tr?'Hamle kalmadı. Son hamleni geri al.':'No moves left. Undo the last move.')+'</p>':'';
  const mark=i=>suggested(i)?' legal-target':'';
  const rowLabel=(i,size)=>tr?'Satır '+(1+Math.floor(i/size))+', sütun '+(i%size+1):'Row '+(1+Math.floor(i/size))+', column '+(i%size+1);

  if(id==='mines'){
    const mine=p&&new Set(p.mines),visible=new Set(s.status==='lost'?[...s.visible,...p.mines]:s.visible),flags=new Set(s.flags);
    return `<div class="daily-d-stats">${badge(t.mines,count)}${badge(t.flags,s.flags.length)}${badge(t.steps,s.visible.filter(i=>!mine?.has(i)).length+'/'+(36-count))}</div><div class="daily-d-grid cols-6 mines" role="group">${Array.from({length:36},(_,i)=>cell(i,visible.has(i)?mine?.has(i)?'✕':p?.counts[i]||'':flags.has(i)?'⚑':'',`${visible.has(i)?'is-open':''} ${flags.has(i)?'is-flag':''} ${mine?.has(i)&&visible.has(i)?'is-mine':''}`,`${i+1}: ${visible.has(i)?mine?.has(i)?(locale()==='tr'?'mayın':'mine'):p?.counts[i]||t.empty:flags.has(i)?(locale()==='tr'?'bayrak':'flag'):(locale()==='tr'?'kapalı':'hidden')}`)).join('')}</div><div class="daily-d-actions">${button('flag',s.flagMode?t.reveal:t.flag,s.flagMode?'is-active':'')}${button('reset',t.reset)}</div>`;
  }
  if(id==='ladder')return `<div class="ladder-target"><small>${t.target}</small><div class="ladder-log" role="img" aria-label="${t.target}: ${esc(p.target)}"><div>${[...p.target].map(ch=>`<span>${esc(ch)}</span>`).join('')}</div></div></div><div class="ladder-log ladder-path">${s.path.map((w,i)=>`<div>${[...w].map((ch,j)=>`<span class="${ch===[...p.target][j]?'changed':i&&ch!==[...s.path[i-1]][j]?'moved':''}">${esc(ch)}</span>`).join('')}</div>`).join('')}</div><p class="ladder-steps">${t.steps}: <b>${s.path.length-1}</b></p>${s.status==='playing'?`<form class="daily-d-word-form"><label for="daily-d-word">${t.word}</label><input id="daily-d-word" name="word" maxlength="${p.target.length}" autocomplete="off" autocapitalize="characters" spellcheck="false" required><button type="submit">${t.add}</button></form>`:''}<div class="daily-d-actions">${button('undo',t.undo)}${button('reset',t.reset)}</div>`;
  if(id==='mini-sudoku')return `<div class="daily-d-stats">${badge(locale()==='tr'?'Dolu kare':'Filled',s.cells.filter(Boolean).length+'/36')}</div><div class="daily-d-grid cols-6 sudoku" role="group">${s.cells.map((n,i)=>cell(i,n||'',`${p.givens[i]?'is-given':s.selected===i?'is-picked':''} ${n&&!p.givens[i]&&s.cells.some((v,j)=>i!==j&&n===v&&(i%6===j%6||Math.floor(i/6)===Math.floor(j/6)||(Math.floor(i/12)===Math.floor(j/12)&&Math.floor(i%6/3)===Math.floor(j%6/3))))?'is-checkable':''}`,`${Math.floor(i/6)+1},${i%6+1}: ${n||t.empty}`)).join('')}</div><div class="daily-d-numbers" ${Number.isInteger(s.selected)&&s.status==="playing"?"":"hidden"}>${[1,2,3,4,5,6].map(n=>button('number-'+n,n,s.cells[s.selected]===n?'is-active':'')).join('')}${button('number-0','⌫')}</div><p class="daily-d-hint">${t.sudokuPick}</p><div class="daily-d-actions">${button('reset',t.reset)}</div>`;
  if(id==='merge')return `<div class="daily-d-stats">${badge(t.target,1)}${badge(t.pieces,s.tiles.filter(Boolean).length)}</div><div class="daily-d-grid cols-4 merge" role="group">${s.tiles.map((n,i)=>cell(i,n||'',`${n?'has-number tile-'+n:''} ${s.selected===i?'is-selected':''}${mark(i)}`,`${pos(i,4)}: ${n||t.empty}`)).join('')}</div><p class="daily-d-hint">${t.mergePick}</p>${stuck(s.tiles)}<div class="daily-d-actions">${button('undo',t.undo)}${button('reset',t.reset)}</div>`;
  if(id==='weave'){
    const n=p.size||5,word=i=>{const r=Math.floor(i/n),c=i%n,lines=[];if(r%2===0)lines.push(Array.from({length:n},(_,k)=>r*n+k));if(c%2===0)lines.push(Array.from({length:n},(_,k)=>k*n+c));return lines};
    const present=i=>{const v=s.letters[i];if(v===p.solution[i])return false;return word(i).some(line=>{const need=line.filter(j=>s.letters[j]!==p.solution[j]&&p.solution[j]===v).length,placed=line.filter(j=>j!==i&&s.letters[j]!==p.solution[j]&&s.letters[j]===v&&j<i).length;return need>placed})};
    return `${s.status==='lost'?'<p role="status">'+esc([...p.rows,...p.cols].join(' · '))+'</p>':''}<div class="daily-d-stats">${badge(t.swaps,`${s.swaps}/${p.limit}`)}</div><div class="daily-d-grid cols-${n} weave" role="group">${s.letters.map((v,i)=>{if(!p.active.includes(i))return '<span class="daily-d-gap" aria-hidden="true"></span>';const ok=v===p.solution[i],near=n===7&&!ok&&present(i);return cell(i,esc(v)+(ok?'<sup aria-hidden="true">✓</sup>':near?'<sup aria-hidden="true">•</sup>':''),`${s.selected===i?'is-selected':''} ${ok?'is-correct':near?'is-present':''}`,`${rowLabel(i,n)}: ${v} ${ok?t.correct:near?t.present:''}`)}).join('')}</div><div class="daily-d-actions">${button('reset',t.reset)}</div>`;
  }
  if(id==='patches'&&p.version===2)return renderPatchwork(p,s,locale());
  if(id==='patches'){
    const filled=new Map(s.patches.flatMap((patch,n)=>patch.cells.map(i=>[i,n])));
    return `<div class="daily-d-stats">${badge(t.clues,`${s.patches.length}/6`)}</div><div class="daily-d-clues">${p.clues.map(c=>`<span class="${s.patches.some(x=>x.clue===c.id)?'is-done':''}">${c.area} · ${t[c.shape]}</span>`).join('')}</div><div class="daily-d-grid cols-6 patches" role="group">${Array.from({length:36},(_,i)=>cell(i,filled.has(i)?filled.get(i)+1:'',` ${filled.has(i)?'is-filled patch-'+filled.get(i):''} ${s.selected===i?'is-selected':''}`,`${pos(i,6)}: ${filled.has(i)?filled.get(i)+1:t.empty}`)).join('')}</div><div class="daily-d-actions">${button('undo',t.undo)}${button('reset',t.reset)}</div>`;
  }
  if(id==='domino'){
    const occupied=new Map(s.placements.flatMap(x=>[[x.a,p.pieces[x.piece][x.reverse?1:0]],[x.b,p.pieces[x.piece][x.reverse?0:1]]]));
    const lineSums=(limits,stride,step)=>limits.map((max,i)=>{
      const entries=[0,1,2,3].map(k=>occupied.get(i*stride+k*step)),sum=entries.reduce((n,x)=>n+(x??0),0);
      const status=sum>max?'×':entries.includes(undefined)?'':sum===max?'✓':'×';
      return '<b>'+sum+'/'+max+' '+status+'</b>';
    }).join(' · ');
    const pieces=`<div class="daily-d-pieces" role="group" aria-label="${t.choose}">${p.pieces.map((v,i)=>`<button type="button" data-piece="${i}" class="${s.selected===i?'is-active':''}" ${s.placements.some(x=>x.piece===i)?'disabled':''}>${v[0]} | ${v[1]}</button>`).join('')}</div>`;
    const board=`<div class="daily-d-domino-layout"><div class="daily-d-grid cols-4 domino" role="group">${Array.from({length:16},(_,i)=>cell(i,`<small>${i+1}</small><b>${occupied.has(i)?occupied.get(i):''}</b>`,occupied.has(i)?'is-filled':'',`${pos(i,4)}: ${occupied.has(i)?occupied.get(i):t.empty}`)).join('')}</div><div class="daily-d-totals"><span> ${t.rows}: ${lineSums(p.rows,4,1)}</span><span>${t.columns}: ${lineSums(p.columns,1,4)}</span><span>${t.links}: ${p.relations.map(c=>`${c.a+1} ${c.op} ${c.b+1}${c.op==='+'?` = ${c.value}`:''}`).join(' · ')}</span></div></div>`;
    return `<div class="daily-d-stats">${badge(t.pieces,`${s.placements.length}/8`)}</div>${pieces}<div class="daily-d-actions">${button('rotate',(s.vertical?'↓ ':'→ ')+t.rotate,s.vertical?'is-active':'')}${button('flip',(s.reverse?'⇄ ':'')+t.flip,s.reverse?'is-active':'')}</div>${board}<div class="daily-d-actions">${button('undo',t.undo)}${button('reset',t.reset)}</div>`;
  }
  if(id==='captures')return `<div class="daily-d-stats">${badge(t.pieces,s.board.filter(Boolean).length)}</div><div class="daily-d-grid cols-4 captures" role="group">${s.board.map((v,i)=>cell(i,({K:'♚',N:'♞',R:'♜',B:'♝'})[v]||'',`${v?'has-piece':''} ${v==='K'?'is-king':''}${mark(i)} ${s.selected===i?'is-selected':''}  ${(Math.floor(i/4)+i%4)%2?'is-dark':''}`,`${pos(i,4)}: ${v==="K"?t.king:v==="R"?t.rook:v==="N"?t.knight:v==="B"?t.bishop:t.empty}`)).join('')}</div>${stuck(s.board)}<div class="daily-d-actions">${button('undo',t.undo)}${button('reset',t.reset)}</div>`;
  if(id==='lawn'){
    const seen=new Set(s.path),current=s.path.at(-1);return `<div class="daily-d-stats">${badge(t.grass,`${p.grass.filter(i=>seen.has(i)).length}/${p.grass.length}`)}${badge(t.steps,s.path.length-1)}</div><div class="daily-d-grid cols-4 lawn" role="group">${Array.from({length:16},(_,i)=>cell(i,i===current?'●':p.pond.includes(i)?'≈':i===p.shed?'⌂':seen.has(i)?'·':'',`${p.pond.includes(i)?'is-pond':''} ${seen.has(i)?'is-mowed':''} ${i===current?'is-current':''}`,`${pos(i,4)}: ${i===p.shed?t.shed:p.pond.includes(i)?t.pond:i===current?t.current:seen.has(i)?t.mowed:t.grassCell}`)).join('')}</div><div class="daily-d-actions">${button('undo',t.undo)}${button('reset',t.reset)}</div>`;
  }
  if(id==='trivia-walk'){
    if(s.round>=12)return '';
    const q=p[s.round],translate=x=>localText(q,x,locale()),remaining=s.answered===null?Math.max(0,Math.ceil((s.deadline-Date.now())/1000)):0;
    return `<div class="daily-d-stats">${badge(t.question,`${s.round+1}/12`)}${badge(t.misses,`${s.misses}/3`)}<span class="daily-d-stat"><small>${t.time}</small><strong class="daily-d-digits" aria-label="${remaining} ${locale()==="tr"?"saniye":"seconds"}">${String(remaining).padStart(2,'0').split('').map((n,i)=>`<span data-digit="${i}">${n}</span>`).join('')}</strong></span></div><div class="daily-d-question"><h2>${esc(translate(q.question))}</h2><div class="daily-d-options">${q.options.map((v,i)=>`<button type="button" data-answer="${i}" ${s.answered!==null?'disabled':''} class="${s.answered!==null?(i===q.answer_index?'is-correct':i===s.answered?'is-wrong':''):''}">${esc(translate(v))}</button>`).join('')}</div>${s.answered!==null?`<div class="daily-d-feedback" role="status"><strong>${s.answered===q.answer_index?t.correct:s.answered===-1?t.timeout:t.incorrect}</strong> <span>${esc(translate(q.options[q.answer_index]))}</span><a href="${esc(q.source_url)}" target="_blank" rel="noopener noreferrer">${t.source} ↗</a></div>${s.status==='playing'?button('next',s.round===8?t.finish:t.continue):''}`:''}</div>`;
  }
}

export async function mountGroupD(id,element){
  if(!ids.includes(id))throw Error(`Unknown daily game: ${id}`);
  let date=utcDayKey(),lang=locale(),questions=[],dictionary=null;
  const practiceKey='collon-practice:merge';
  if(id==='merge'){
    const seed=dailyStorage.getItem(practiceKey);
    if(/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(seed||'')&&Number.isFinite(Date.parse(seed)))date=seed;
    else dailyStorage.setItem(practiceKey,date);
  }
  if(id==='ladder'){const response=await fetch(date<LADDER3_START&&Math.floor(Date.parse(date)/86400000)%2?'./assets/daily-allowed-words.json':'./assets/daily-ladder-words.json');if(!response.ok)throw Error('Word dictionary unavailable');dictionary=await response.json()}
  if(id==='trivia-walk')questions=await loadTrivia();
  const levels=['easy','medium','hard'];
  const graded=['mines','mini-sudoku'].includes(id);
  let level='';
  const preference=()=> 'collon-level:'+date+':'+id;
  function restoreLevel(){
    if(!graded)return;
    const saved=dailyStorage.getItem(preference());
    level=levels.includes(saved)?saved:'easy';
  }
  restoreLevel();
  const mineCount=()=>({easy:4,medium:6,hard:8})[level];
  const tabs=()=>levels.map((x,i)=>{
    const label=(lang==='tr'?['Kolay','Orta','Zor']:['Easy','Medium','Hard'])[i];
    const done=dailyStorage.getItem('collon-daily-d-v2:'+date+':'+x+':'+id)?.includes('"status":"won"');
    return `<button data-act="grade-${x}" aria-pressed="${x===level}">${label}${done?' ✓':''}</button>`;
  }).join('');
  const stateKey=()=>id==='merge'?practiceKey+':board':id==='ladder'&&date>=LADDER3_START?`collon-daily-d-v3:${date}:${lang}:ladder`:graded?'collon-daily-d-v2:'+date+':'+level+':'+id:`collon-daily-d-${['trivia-walk','ladder'].includes(id)||id==='patches'&&date>=PATCH2_START||id==='captures'&&date>=CAPTURES2_START?'v2':'v1'}:${date}:${id==='ladder'||id==='weave'?lang:'shared'}:${id}`;
  let puzzle=puzzleFor(id,date,lang,questions,dictionary,level),key=stateKey(),state=safeState(id,puzzle,key),disposed=false;
  const t=()=>TEXT[lang];
  const save=()=>{try{dailyStorage.setItem(key,JSON.stringify(state))}catch{}};
  const render=()=>{if(disposed||!element.isConnected)return;element.dataset.level=level;element.dataset.dailyGame=id;element.dataset.dailyStatus=state.status;const labels=t(),name=names[id][lang==='tr'?0:1];element.innerHTML=`<div class="daily-d-shell"><a class="daily-d-back" href="${id==='merge'?'#/modlar':'#/gunluk'}">← ${id==='merge'?(lang==='tr'?'Modlar':'Modes'):labels.back}</a><header class="daily-d-header"><span>${id==='merge'?(lang==='tr'?'Mini Oyunlar':'Mini Games'):labels.today+' · '+date}</span><h1>${esc(name)}</h1><p>${esc(id==='weave'&&puzzle?.size===7?labels.weave7:id==='patches'&&puzzle?.version===2?patchworkHelp(lang):labels.help[id])}</p></header><div class="daily-d-panel">${id==='merge'?button('new-board',lang==='tr'?'Yeni tahta':'New board'):''}${graded?`<div class="grade-tabs">${tabs()}</div>`:""}${renderBody(id,id==='mines'&&state.first!==null?makeMines(date,state.first,mineCount()):puzzle,state,labels,mineCount())}${state.notice?`<p class="daily-d-notice" role="status">${esc(state.notice)}</p>`:''}${complete(state,labels)}</div><p class="daily-d-foot">${labels.saved} ${id==='merge'?'':labels.tomorrow}</p></div>`};
  const update=()=>{
    const active=element.contains(document.activeElement)?document.activeElement:null;
    const cellIndex=active?.getAttribute('data-cell'),action=active?.getAttribute('data-act'),piece=active?.getAttribute('data-piece'),wordInput=active?.id==='daily-d-word';
    save();render();
    if(state.status!=='playing'){
      const done=element.querySelector('.daily-d-result');
      done.tabIndex=-1;done.focus({preventScroll:true});
      return;
    }
    if(id==='trivia-walk'&&state.answered!==null)element.querySelector('[data-act="next"]')?.focus({preventScroll:true});
    if(id==='ladder')element.querySelector('#daily-d-word')?.focus({preventScroll:true});
    const selector=cellIndex!==null&&cellIndex!==undefined?`[data-cell="${id==='lawn'?state.path.at(-1):cellIndex}"]`:action?`[data-act="${action}"]`:piece?`[data-piece="${piece}"]`:wordInput?'#daily-d-word':null;
    if(selector){
      const target=element.querySelector(selector);
      target?.focus({preventScroll:true});
      if(target?.matches('[data-cell]')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const move={merge:'scale(.79)',weave:'rotateY(70deg)',mines:'translateY(-4px)',lawn:'translateY(-9px)',captures:'translateY(-6px) rotate(-5deg)',patches:'scaleY(.8)'};
        target.animate([{transform:move[id]||'scale(.9)'},{transform:'none'}],{duration:180,easing:'ease-out'});
      }
    }
  };
  const reset=()=>{state=initial(id,puzzle);update()};
  const undo=()=>{
    if(id==='ladder'&&state.path.length>1)state.path.pop();
    if(id==='merge'&&state.history.length)state.tiles=state.history.pop();
    if(id==='patches'&&state.patches.length)state.patches.pop();
    if(id==='domino'&&state.placements.length)state.placements.pop();
    if(id==='captures'&&state.history.length)state.board=state.history.pop();
    if(id==='lawn'&&state.history.length)state.path.length=state.history.pop();
    state.selected=null;state.notice='';if(state.status!=='playing')state.status='playing';update();
  };
  const answer=index=>{
    if(state.status!=='playing'||state.answered!==null)return;
    if(Date.now()>=state.deadline)index=-1;state.answered=index;if(index!==puzzle[state.round].answer_index)state.misses++;
    if(state.misses>=3)state.status='lost';update();
  };
  const onClick=event=>{
    const act=event.target.closest('[data-act]')?.dataset.act,piece=event.target.closest('[data-piece]')?.dataset.piece,answerIndex=event.target.closest('[data-answer]')?.dataset.answer,rawCell=event.target.closest('[data-cell]')?.dataset.cell;
    if(id==='merge'&&act==='new-board'){
      date=new Date(Date.parse(date)+86400000).toISOString().slice(0,10);
      dailyStorage.setItem(practiceKey,date);
      puzzle=makeMerge(date);reset();return;
    }
    if(graded&&act?.startsWith('grade-')&&levels.includes(act.slice(6))){
      level=act.slice(6);dailyStorage.setItem(preference(),level);
      puzzle=puzzleFor(id,date,lang,questions,dictionary,level);
      key=stateKey();state=safeState(id,puzzle,key);render();
      element.querySelector('[data-act="'+act+'"]')?.focus({preventScroll:true});return;
    }
    if(act==='reset'){reset();return}if(state.status!=='playing')return;if(id==='patches'&&puzzle.version===2){if(playPatchwork(puzzle,state,{act,piece,cell:rawCell===undefined?undefined:Number(rawCell)}))update();return}
    if(act==='undo'){undo();return}
    if(id==='trivia-walk'&&answerIndex!==undefined){answer(Number(answerIndex));return}
    if(id==='trivia-walk'&&act==='next'&&state.answered!==null){state.round++;state.answered=null;state.deadline=Date.now()+15000;if(state.round>=12)state.status='won';update();return}
    if(state.status!=='playing')return;
    if(id==='mines'&&act==='flag'){state.flagMode=!state.flagMode;update();return}
    if(id==='mini-sudoku'&&act?.startsWith('number-')){if(Number.isInteger(state.selected)&&state.selected>=0&&state.selected<36&&!puzzle.givens[state.selected]){
      state.cells[state.selected]=Number(act.slice(7));if(validSudoku(state.cells))state.status='won';update()
    }return}
    if(id==='domino'&&act==='rotate'){state.vertical=!state.vertical;update();return}
    if(id==='domino'&&act==='flip'){state.reverse=!state.reverse;update();return}
    if(id==='domino'&&piece!==undefined){state.selected=Number(piece);update();return}
    if(rawCell===undefined)return;const i=Number(rawCell);state.notice='';
    if(id==='mines'){
      if(state.visible.includes(i))return;
      if(state.flagMode){state.flags=state.flags.includes(i)?state.flags.filter(x=>x!==i):state.flags.length<mineCount()?[...state.flags,i]:state.flags}
      else if(!state.flags.includes(i)){if(state.first===null)state.first=i;const outcome=revealMine(makeMines(date,state.first,mineCount()),state.visible,i,state.flags);state.visible=outcome.visible;if(outcome.exploded)state.status='lost';else if(state.visible.length===36-mineCount())state.status='won'}
    }else if(id==='mini-sudoku'){
      if(puzzle.givens[i])return;state.selected=i
    }else if(id==='merge'){
      if(state.selected===null){if(state.tiles[i])state.selected=i}
      else{const next=mergeTiles(state.tiles,state.selected,i);if(next){state.history.push(state.tiles.slice());state.tiles=next;if(next.filter(Boolean).length===1)state.status='won'}else if(state.tiles[i]){state.selected=state.selected===i?null:i;update();return}state.selected=null}
    }else if(id==='weave'){
      if(!puzzle.active.includes(i))return;if(state.selected===null)state.selected=i;
      else if(state.letters[state.selected]===state.letters[i])state.selected=null;
      else if(state.selected!==i){[state.letters[state.selected],state.letters[i]]=[state.letters[i],state.letters[state.selected]];state.swaps++;state.selected=null;if(state.letters.every((v,j)=>v===puzzle.solution[j]))state.status='won';else if(state.swaps>=puzzle.limit)state.status='lost'}else state.selected=null;
    }else if(id==='patches'){
      if(state.selected===null)state.selected=i;else{const result=placePatch(puzzle,state.patches,state.selected,i);if(result.ok){state.patches.push(result.patch);if(state.patches.length===6)state.status='won'}else state.notice=t().wrong;state.selected=null}
    }else if(id==='domino'){
      const used=state.placements.find(x=>x.a===i||x.b===i);if(used){state.selected=used.piece;state.placements=state.placements.filter(x=>x!==used)}
      else if(state.selected!==null&&!state.placements.some(x=>x.piece===state.selected)){
        const j=i+(state.vertical?4:1),available=j<16&&(state.vertical||Math.floor(j/4)===Math.floor(i/4))&&!state.placements.some(x=>x.a===j||x.b===j);
        if(available){state.placements.push({piece:state.selected,a:i,b:j,reverse:state.reverse});state.selected=puzzle.pieces.findIndex((_,n)=>!state.placements.some(x=>x.piece===n));if(state.selected<0)state.selected=null;if(checkDomino(puzzle,state.placements))state.status='won';else if(state.placements.length===8)state.notice=lang==='tr'?'Toplamları ve bağlantıları kontrol et. Kaldırmak için taşa dokun.':'Check sums and links. Tap a piece to remove it.'}else state.notice=t().wrong;
      }
    }else if(id==='captures'){
      if(state.selected===null){if(state.board[i])state.selected=i}
      else if(legalCapture(state.board,state.selected,i)){state.history.push(state.board.slice());state.board[i]=state.board[state.selected];state.board[state.selected]='';state.selected=null;if(state.board.filter(Boolean).length===1)state.status='won'}else state.selected=state.board[i]&&state.selected!==i?i:null;
    }else if(id==='lawn'){
      const result=moveLawn(puzzle,state.path,i);if(result.ok){state.history.push(state.path.length);state.path=result.path;if(i===puzzle.shed&&puzzle.grass.every(x=>state.path.includes(x)))state.status='won'}
    }
    update();
  };
  const onSubmit=event=>{
    if(!event.target.matches('.daily-d-word-form'))return;event.preventDefault();if(state.status!=='playing')return;
    const word=normalizeWord(event.target.elements.word.value,lang),previous=state.path.at(-1);
    if(!puzzle.words.has(word))state.notice=t().invalidWord;
    else if(!oneLetterApart(previous,word))state.notice=t().oneLetter;
    else if(state.path.includes(word))state.notice=t().wrong;
    else{state.path.push(word);state.notice='';if(word===puzzle.target)state.status='won'}update();
  };
  const onKey=event=>{
    if(state.status!=='playing'||!element.isConnected||!element.contains(document.activeElement)||event.target.closest('input,textarea,select'))return;
    if(id==='mini-sudoku'&&/^(?:[0-6]|Backspace|Delete)$/.test(event.key)){
      event.preventDefault();
      state.number=Number(event.key)||0;
      const i=Number(event.target.closest('[data-cell]')?.dataset.cell??state.selected);
      if(Number.isInteger(i)&&i>=0&&i<36&&!puzzle.givens[i]){
        state.cells[i]=state.number;
        if(validSudoku(state.cells))state.status='won';
      }
      update();return;
    }
    if(id==='patches'&&puzzle.version===2&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&/^[rf]$/i.test(event.key)){if(playPatchwork(puzzle,state,{act:event.key.toLowerCase()==='r'?'turn':'mirror'})){event.preventDefault();update()}return}
    const cell=event.target.closest('[data-cell]');
    if(cell&&id!=='lawn'&&event.key.startsWith('Arrow')){
      const size=cell.parentElement.classList.contains('cols-6')?6:id==='weave'?(puzzle.size||5):4;
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-size,ArrowDown:size}[event.key];
      if(!delta)return;
      event.preventDefault();
      const origin=Number(cell.dataset.cell);
      for(let i=origin+delta;i>=0&&i<size*size;i+=delta){
        if(Math.abs(delta)===1&&Math.floor(i/size)!==Math.floor(origin/size))break;
        const next=element.querySelector('[data-cell="'+i+'"]');
        if(next){next.focus();break}
      }
    }
    if(id==='lawn'&&event.key.startsWith('Arrow')){const current=state.path.at(-1),delta={ArrowUp:-4,ArrowDown:4,ArrowLeft:-1,ArrowRight:1}[event.key];if(delta){event.preventDefault();const result=moveLawn(puzzle,state.path,current+delta);if(result.ok){state.history.push(state.path.length);state.path=result.path;checkLawnFinish();update()}}}
  };
  const checkLawnFinish=()=>{if(state.path.at(-1)===puzzle.shed&&puzzle.grass.every(x=>state.path.includes(x)))state.status='won'};
  const onLanguage=()=>{lang=locale();puzzle=puzzleFor(id,date,lang,questions,dictionary,level);key=stateKey();state=safeState(id,puzzle,key);render()};
  element.addEventListener('click',onClick);element.addEventListener('submit',onSubmit);document.addEventListener('keydown',onKey);window.addEventListener('collon:languagechange',onLanguage);
  const ticker=setInterval(()=>{if(disposed||!element.isConnected)return;const now=utcDayKey();if(now!==date&&id!=='merge'){if(id==='ladder'){disposed=true;location.reload();return}date=now;restoreLevel();puzzle=puzzleFor(id,date,lang,questions,dictionary,level);key=stateKey();state=safeState(id,puzzle,key);render();return}if(id==='trivia-walk'&&state.status==='playing'&&state.answered===null){if(Date.now()>=state.deadline)answer(-1);else{const holder=element.querySelector('.daily-d-digits');if(holder){const value=String(Math.ceil((state.deadline-Date.now())/1000)).padStart(2,'0');holder.setAttribute('aria-label',`${value} ${locale()==="tr"?"saniye":"seconds"}`);holder.querySelectorAll('[data-digit]').forEach((digit,i)=>{if(digit.textContent!==value[i]){if(matchMedia('(prefers-reduced-motion: reduce)').matches)digit.textContent=value[i];else{digit.classList.remove('tick');digit.textContent=value[i];void digit.offsetWidth;digit.classList.add('tick')}}})}}}},500);
  if(id==='trivia-walk'){try{if(!dailyStorage.getItem(key))save()}catch{}}
  render();return ()=>{disposed=true;clearInterval(ticker);element.removeEventListener('click',onClick);element.removeEventListener('submit',onSubmit);document.removeEventListener('keydown',onKey);window.removeEventListener('collon:languagechange',onLanguage)};
}
