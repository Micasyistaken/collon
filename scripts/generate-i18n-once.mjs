import { readFileSync, writeFileSync } from 'node:fs';
import {translateVerifiedQuestion} from './translate-verified-question.mjs';

const observed=JSON.parse(readFileSync('scripts/i18n-observed.json','utf8')).map(([text])=>text).filter(text=>!/i18nproof|example\.com/i.test(text));
const pool=JSON.parse(readFileSync('dist/question-pool.json','utf8')).questions;
const html=readFileSync('dist/index.html','utf8');
const sourceStrings=[...html.matchAll(/'([^'\\\n]{2,300})'|"([^"\\\n]{2,300})"/g)]
  .map(match=>match[1]||match[2])
  .filter(value=>/[ğüşöçıİĞÜŞÖÇ]/.test(value)&&!/[<>$#\\]/.test(value));
const tablePart=html.slice(html.indexOf('const TREE=['),html.indexOf('function paletteCategoryColor'));
const {TREE,QZ}=new Function(`${tablePart};return {TREE,QZ}`)();
const ui=[...new Set([...observed,...sourceStrings,...TREE.flatMap(([name,,,children])=>[name,...children]),...QZ.map(x=>x[0])])]
  .filter(x=>x.length>1&&x.length<350&&!/^[:/·?A-D0-9.,% -]+$/.test(x)&&!/^Türkiye saati \d/.test(x));
const questions=[...new Set(pool.map(x=>x.question))];
const countryOptions=new Set(pool.filter(x=>/hangi ülkenin vatandaşıdır|hangi millî takımı temsil etmiştir|hangi ülkede gerçekleşmiştir/.test(x.question)).flatMap(x=>x.options));
const placeOptions=new Set(pool.filter(x=>/nerede (?:doğmuştur|ölmüştür|gerçekleşmiştir)/.test(x.question)).flatMap(x=>x.options));
const countryOrPosition=pool.filter(x=>/hangi ülkenin vatandaşıdır|hangi millî takımı temsil etmiştir|hangi ülkede gerçekleşmiştir|hangi mevkide/.test(x.question)).flatMap(x=>x.options);
const capitalCountries=pool.map(x=>x.question.match(/^(.+) ülkesinin (?:başkenti|para birimi) hangisidir\?$/)?.[1]).filter(Boolean);
const options=[...new Set([...pool.flatMap(x=>x.options),...countryOrPosition,...capitalCountries])];
const cachePath='scripts/i18n-translation-cache.json';
let cache={};try{cache=JSON.parse(readFileSync(cachePath,'utf8'))}catch{}
const all=[...new Set([...ui,...questions,...options])].filter(x=>!(x in cache));
let next=0,failed=[];
const batches=[];
for(let i=0;i<all.length;i+=16)batches.push(all.slice(i,i+16));
async function google(input){
  const url='https://translate.googleapis.com/translate_a/single?client=gtx&sl=tr&tl=en&dt=t&q='+encodeURIComponent(input);
  for(let attempt=0;attempt<4;attempt++){
    try{
      const response=await fetch(url,{signal:AbortSignal.timeout(18000)});
      if(!response.ok)throw new Error('HTTP '+response.status);
      const body=await response.json();return body[0].map(row=>row[0]).join('');
    }catch(error){if(attempt===3)throw error;await new Promise(resolve=>setTimeout(resolve,700*(attempt+1)))}
  }
}
async function work(){
  while(next<batches.length){
    const i=next++,batch=batches[i];
    try{
      const output=(await google(batch.join('\n'))).trimEnd().split('\n');
      if(output.length===batch.length)batch.forEach((s,j)=>cache[s]=output[j].trim());
      else for(const s of batch)cache[s]=(await google(s)).trim();
    }catch(error){failed.push(...batch);console.error('failed batch',i,error.message)}
    if(i%20===0){writeFileSync(cachePath,JSON.stringify(cache));console.log('batch',i,'/',batches.length,'cached',Object.keys(cache).length)}
  }
}
console.log({ui:ui.length,questions:questions.length,options:options.length,batches:batches.length});
await Promise.all(Array.from({length:7},work));
writeFileSync(cachePath,JSON.stringify(cache));
const overrides={
  'Ana Sayfa':'Home','Günlük':'Daily','Modlar':'Modes','Sıralamalar':'Leaderboard',
  'Tarih':'History','Oyuncu':'Player','Karakter':'Character','Karma bilgi':'Mixed knowledge',
  'Genel Kültür':'General Knowledge','Spor':'Sports','Müzik':'Music','Bilim':'Science',
  'Coğrafya':'Geography','Mantık':'Logic','Teknoloji':'Technology',
  '3N 1K':'Who, Where, When & What','İnsan ve Toplum':'People & Society',
  'Film ve Diziler':'Film & TV','Diller ve Edebiyat':'Languages & Literature',
  'Yaşam ve Hobiler':'Life & Hobbies','Yeme ve İçme':'Food & Drink',
  'Oyunlar ve E-spor':'Gaming & Esports','Kültür ve Sanat':'Arts & Culture',
  'Anime, Manga ve Çizgi Roman':'Anime, Manga & Comics',
  'Süper Lig':'Süper Lig','Premier League':'Premier League','La Liga':'La Liga',
  'Serie A':'Serie A','Bundesliga':'Bundesliga','Ligue 1':'Ligue 1',
  'Giriş Yap':'Log In','Giriş yap':'Log In','Hesap aç':'Create account',
  'Quiz ara':'Search quizzes','Teste başla':'Start quiz','Geri':'Back',
  'Açık temaya geç':'Switch to light mode','Koyu temaya geç':'Switch to dark mode',
  'Günlük Parolla':'Daily Password','Günlük Kelime Oyunu':'Daily Word Game',
  'Günlük Kelime Zinciri':'Daily Word Chain','Günlük Harita':'Daily Map',
  'Günlük Dünya':'Daily Globe','Günlük Bayrak':'Daily Flag','Günlük Beş Harf':'Daily Five',
  'Bugün oynanabilir':'Play today','Yakında':'Coming soon',
  'Bugün oyna':'Play today','Sıradaki oyunlar':'Coming next',
  'Önizle':'Preview',
  'Beş farklı oyun, her gün yenilenen bulmacalar.':'Five different games, new puzzles every day.',
  'Geliştirme aşamasındaki günlük deneyimler.':'More daily games in development.',
  'Her gün yeni bir meydan okuma. Bugünün oyunlarını keşfet, çöz ve yarın tekrar gel.':'A new challenge every day. Play today’s games and come back tomorrow.',
  'Beş bağlantı, beş tahmin. İpuçlarını birleştiren kelimeyi bul.':'Five links, five guesses. Find the word that connects the clues.',
  'Beş konumu haritada işaretle ve hedefe ne kadar yaklaşabildiğini gör.':'Place five pins on the map and see how close you get.',
  'Gizli ülkeyi sıcaklık ipuçlarıyla keşfet.':'Find the hidden country using warmer and cooler clues.',
  'Açılan bayrağı ve yön ipuçlarını kullanarak ülkeyi bul.':'Reveal the flag and follow direction clues to find the country.',
  'Altı tahminde beş harfli günün kelimesini çöz.':'Solve today’s five-letter word in six tries.',
  'Günlük Pixel Quiz':'Daily Pixel Quiz','Günlük Film Quiz':'Daily Film Quiz',
  'Süreli sınav':'Timed Quiz','1’e 1 düello':'Head-to-Head',
  'Yolculuk':'Journey','Mini oyun':'Mini Game','Başlat':'Start',
  'Bu oyun henüz hazır değil':'This game is not available yet',
  'Türkiye saati':'Turkey time','Türkçe':'Turkish','İngilizce':'English',
  'Ana gezinme':'Main navigation','Üst gezinme':'Top navigation',
  'KONU HARİTASI':'TOPIC MAP','NADİR':'RARE','YENİ':'NEW','PREMİUM':'PREMIUM',
  'Dünya Kupası':'World Cup','İlk Çağ':'Ancient History','Orta Çağ':'Medieval History',
  'Türkiye Cumhuriyeti tarihi':'History of the Turkish Republic',
  'Tarihi şahsiyetler':'Historical Figures','Yakın dönem tarihi':'Modern History',
  'Türkiye coğrafyası':'Geography of Turkey','Türkiye coğrafyası · 10 soru':'Geography of Turkey · 10 questions',
  'Bilgini':'Put your knowledge','konuştur.':'to work.',
  'Merak ettiğin konuyu':'Find your next','bul':'favorite topic',', hemen çöz.':' and start playing.',
  'Kredinle':'Use credits to','tarzını':'make your style','kur':'your own',
  'Antik Roma':'Ancient Rome','Bulmaca':'Puzzles','İlkler':'Firsts',
  'Oyun tarihi':'Gaming History','Filmler':'Films','Diziler':'TV Series',
  'Tüy rengi':'Fur Color','kaldı':'remaining','Usta Oyuncu':'Quiz Master',
  'Yola çık':'Start Journey','Düelloya gir':'Enter a duel',
  'SORU':'QUESTIONS','SEVİYE ATLA':'LEVEL UP',
  'GÜNÜN ÖNERİSİ':'TODAY’S PICK','Yeni eklenen':'Recently added',
  'Yeni eklenenler':'Recently added','Günlük oyun':'Daily game',
  'Sınav 25 sorudan oluşur. Standart süre 10 dakikadır; zorluğa göre değişir.':'The quiz has 25 questions. The standard time is 10 minutes and varies with difficulty.',
  'Kullanıcı cevap verip sonraki soruya geçebilir veya pas diyerek soruyu boş bırakabilir.':'Answer and move on, or skip a question to leave it blank.',
  'Oyuncu taşlardan oluşan tek bir yolda adım adım ilerler. Bir taşta 5 soru vardır ve her soru farklı bir ana alandan gelir. Beş taş geçildiğinde bir seviye tamamlanır. İlk dört taş süresizdir. Beşinci taş seviye atlama taşıdır ve süresi seviyenin zorluğuna göre değişir.':'Move along one path, one stone at a time. Each stone has five questions from different subjects. Complete five stones to reach the next level. The first four have no time limit; the fifth is timed according to the level.',
  'Yeni denemede 5 sorunun tamamı değişir. Sorular ayrı bir yolculuk listesinden değil, sürekli büyüyen ortak havuzdan seçilir.':'Each new attempt brings five different questions from the growing shared question pool.',
  'Avatar, çerçeve, efekt ve daha fazlası. Hiçbir ürün oyun avantajı vermez.':'Avatars, frames, effects and more. Cosmetic items do not affect gameplay.',
  '10 Soruda Genel Kültür':'10-Question General Knowledge',
  'Diğer video oyunları':'Other Video Games',
  'Eğlenceli · Öğretici · Rekabetçi · Her seviyeye açık':'Fun · Educational · Competitive · Open to everyone',
  'Avrupa tarihi':'European History','Osmanlı tarihi':'Ottoman History',
  'İcatlar ve mucitler':'Inventions & Inventors','Sitcomlar':'Sitcoms','Naruto':'Naruto',
  'Günlük Pixel Quiz':'Daily Pixel Quiz','Günlük Film Quiz':'Daily Film Quiz',
  'Bu oyun henüz hazır değil':'This game is coming soon',
  'Süreli sınavla çöz':'Play as a timed quiz','Modları gör':'Explore modes',
  'Tüm kategoriler':'All categories','Tüm modlar':'All modes',
  'Soru Koleksiyoncusu':'Question Collector','Yolcu':'Traveler','Şampiyon':'Champion',
  'Yüzlük':'Century Club','Kusursuz':'Flawless','Düellocu':'Duelist',
  'Bilge':'Sage','Hız Ustası':'Speed Master','Efsane':'Legend',
  'Koleksiyoncu':'Collector','Kütüphaneci':'Librarian','Kaşif':'Explorer',
  'Kusursuz Hafta':'Perfect Week','Seri Efsanesi':'Streak Legend',
  'Seri Tutkunu':'Streak Seeker','Günün Serisi':'Daily Streak',
  'İlk Adım':'First Step','Doğruluk Avcısı':'Accuracy Hunter',
  'Yeni Ufuklar':'New Horizons','Dünya Gezgini':'World Explorer',
  'Kurt':'Wolf','Tüy rengi':'Fur color','Kedi':'Cat','Tilki':'Fox',
  'Görevlerle':'Complete quests,','kredi kazan':'earn credits',
  'Quiz çöz,':'Play quizzes,','kredi topla':'collect credits',
  'Düelloda':'Face off,','yarış':'climb the leaderboard',
  'SORU':'QUESTIONS','SEVİYE ATLA':'LEVEL UP',
  'Günlük':'Daily','Haftalık':'Weekly','Özel':'Special',
  'Yüzde Yüz':'Perfect Accuracy','Binlik Bilgi':'Knowledge 1,000',
  'Usta Oyuncu':'Quiz Master','Düello Ustası':'Duel Master',
  'Çok Yönlü Zihin':'Versatile Mind','Bilgi Maratonu':'Knowledge Marathon',
  'Yolun Fatihi':'Pathfinder','Sınav Canavarı':'Quiz Ace',
  'Efsanevi Bilgin':'Legendary Scholar',
  'Soru öner':'Suggest a question','Konu':'Topic','Zorluk':'Difficulty',
  'Günlük oyunlara dön':'Back to daily games',
  'Ana kategori':'Main category',
  'Quiz tamamlandı':'Quiz completed',
  'Tekrar çöz':'Play again','Quiz sayfası':'Quiz page',
  'Doğru cevaplar ve açıklamalar':'Answers and explanations',
  'Doğru':'Correct','Yanlış':'Incorrect','Boş':'Blank',
  'Hatalı soruyu bildir':'Report a question issue',
  'En az 10 farklı kategoride quiz tamamla.':'Complete quizzes in at least 10 different categories.',
  'Misafir olarak çözdün. Tamamlanma bilgisi yalnızca bu açık oturumda tutulur. Kredi ve arşiv için hesap aç.':'You played as a guest. Your result is saved only for this session. Create an account to keep your credits and history.',
  'Doğru cevabın olmadığı için kredi yok.':'No credits earned because there were no correct answers.',
  'Tekrar çözümler kredi vermez; sonucun arşive eklendi.':'Replays do not earn credits. Your result was added to your history.',
  'Sınavı bitir':'Finish quiz','Evet, bitir':'Yes, finish',
  'Cevap A':'Answer A','Cevap B':'Answer B','Cevap C':'Answer C','Cevap D':'Answer D',
  'Açıklama':'Explanation','Soru':'Question','Sorular':'Questions'
};
const translation=s=>overrides[s]||cache[s]||s;
const properCountry=s=>{const value=translation(s);return value.charAt(0).toLocaleUpperCase('en')+value.slice(1)};
const cityExonyms={'Londra':'London','Kahire':'Cairo','Atina':'Athens','Antik Atina':'Ancient Athens','Moskova':'Moscow','Barselona':'Barcelona','Roma':'Rome','Seul':'Seoul','Şikago':'Chicago','Münih':'Munich','Varşova':'Warsaw','Viyana':'Vienna','Köln':'Cologne','Zürih':'Zurich','Kudüs':'Jerusalem','Bakü':'Baku','Taşkent':'Tashkent','Budapeşte':'Budapest'};
const optionTranslation=s=>{
  if(countryOptions.has(s))return properCountry(s);
  if(cityExonyms[s])return cityExonyms[s];
  if(placeOptions.has(s)&&/^[\p{Lu}][\p{L}.'-]+$/u.test(s))return s;
  return translation(s);
};
const questionOverrides={
  'Dünya savaşları kapsamındaki St. Quentin Canal Muharebesi nerede gerçekleşmiştir?':'Where did the Battle of St. Quentin Canal take place during the World Wars?',
  'Dünya savaşları kapsamındaki St. Quentin Canal Muharebesi hangi ülkede gerçekleşmiştir?':'In which country did the Battle of St. Quentin Canal take place during the World Wars?',
  "Dünya savaşları kapsamındaki II. Dünya Savaşı'nda Arnavut direnişi hangi yılda gerçekleşmiştir?":'In what year did the Albanian resistance during World War II take place?',
  'Yakın dönemdeki II. Felluce Muharebesi hangi ülkede gerçekleşmiştir?':'In which country did the Second Battle of Fallujah take place?'
};
const translated={ui:Object.fromEntries([...new Set([...ui,...Object.keys(overrides)])].map(s=>[s,translation(s)])),questionText:Object.fromEntries(questions.map(s=>[s,questionOverrides[s]||translateVerifiedQuestion(s,properCountry)||translation(s)])),options:Object.fromEntries(options.map(s=>[s,optionTranslation(s)]))};
writeFileSync('dist/assets/i18n-en.js','window.COLLON_TRANSLATIONS='+JSON.stringify(translated)+';\n');
console.log('failed',failed.length,'file bytes',readFileSync('dist/assets/i18n-en.js').length);
if(failed.length)process.exitCode=1;
