// Original bilingual word associations. Each line is one indivisible group.
const bank=`On a film set|Film setinde|Slate Boom Dolly Lens|Klaket Mikrofon Şaryo Objektif
Musical directions|Müzik yönergeleri|Forte Largo Presto Piano|Forte Largo Presto Piyano
Fiction genres|Kurgu türleri|Mystery Fantasy Romance Horror|Polisiye Fantastik Romantik Korku
Editing transitions|Kurgu geçişleri|Cut Fade Wipe Dissolve|Kesme Kararma Silme Zincirleme
Parts of a book|Kitabın parçaları|Spine Index Cover Appendix|Sırt Dizin Kapak Ek
Dance styles|Dans türleri|Swing Tango Salsa Waltz|Swing Tango Salsa Vals
Stage terminology|Sahne terimleri|Cue Wings Curtain Spotlight|Replik Kulis Perde Spot
Art techniques|Sanat teknikleri|Collage Etching Fresco Mosaic|Kolaj Gravür Fresk Mozaik
Coffee drinks|Kahveli içecekler|Flat-white Mocha Latte Espresso|Flat-white Moka Latte Espresso
Pasta shapes|Makarna biçimleri|Bowtie Shell Penne Spiral|Kelebek Midye Kalem Burgu
Baking staples|Hamur işi malzemeleri|Flour Yeast Butter Sugar|Un Maya Tereyağı Şeker
Sushi bar|Suşi barında|Ginger Wasabi Nori Rice|Zencefil Vasabi Nori Pirinç
Spices|Baharatlar|Clove Pepper Cumin Saffron|Karanfil Biber Kimyon Safran
Ways to cook|Pişirme yöntemleri|Steam Grill Roast Poach|Buhar Izgara Fırın Poşe
Cheeses|Peynirler|Brie Gouda Feta Cheddar|Bri Gouda Feta Çedar
Cocktail glasses|Kokteyl kadehleri|Flute Coupe Highball Hurricane|Flüt Kup Highball Hurricane
Computer interfaces|Bilgisayar arayüzü|Window Tab Menu Cursor|Pencere Sekme Menü İmleç
At the harbor|Limanda|Anchor Dock Buoy Rope|Çapa Rıhtım Şamandıra Halat
At the airport|Havalimanında|Gate Runway Terminal Hangar|Kapı Pist Terminal Hangar
Playing cards|İskambil kartları|Jack Ace King Queen|Vale As Papaz Kız
Tennis terms|Tenis terimleri|Love Break Set Volley|Sıfır Mola Set Vole
In a workshop|Atölyede|Plane File Vice Drill|Rende Eğe Mengene Matkap
On a bicycle|Bisiklette|Chain Bell Saddle Pedal|Zincir Zil Sele Pedal
Clock parts|Saat parçaları|Hand Dial Spring Gear|Akrep Kadran Yay Dişli
River features|Akarsu şekilleri|Mouth Bank Delta Bend|Ağız Kıyı Delta Menderes
Sky phenomena|Gökyüzü olayları|Halo Eclipse Aurora Rainbow|Hale Tutulma Kutup-ışığı Gökkuşağı
Plant parts|Bitki parçaları|Root Stem Leaf Bud|Kök Gövde Yaprak Tomurcuk
Geometric terms|Geometri terimleri|Chord Ray Arc Tangent|Kiriş Işın Yay-parçası Teğet
Rocks|Kayaçlar|Granite Marble Basalt Quartzite|Granit Mermer Bazalt Kuvarsit
Units of measurement|Ölçü birimleri|Yard Knot Pound Foot|Yarda Knot Libre Fit
Cloud types|Bulut türleri|Cirrus Cumulus Stratus Nimbus|Sirüs Kümülüs Stratüs Nimbüs
Celestial objects|Gök cisimleri|Comet Moon Asteroid Star|Kuyrukluyıldız Uydu Asteroit Yıldız`.split('\n').map(row=>row.split('|'));

export function board(day,lang){
 const offset=Number(lang==='tr'), n=Date.parse(day)/86400000;
 // Invertible permutation of 4096 combinations, with varying intervals per lane.
 const code=(n*1741+117)&4095;
 const groups=[0,1,2,3].map(i=>bank[i*8+((code>>(3*i))&7)]);
 const order=Array.from({length:16},(_,i)=>i);
 let seed=n;
 for(let i=15;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const j=Math.floor(seed/4294967296*(i+1));
  [order[i],order[j]]=[order[j],order[i]];
 }
 return {order,labels:groups.map(g=>g[offset]),words:groups.flatMap(g=>g[2+offset].split(' ').map(x=>x.replaceAll('-',' ')))};
}
export function select(s,key,lang){
 if(s.status!=='playing')return;
 s.notice='';
 if(key==='clear'){s.route=[];return}
 if(key==='check'){
  if(s.route.length!==4)return;
  const group=Math.floor(s.route[0]/4);
  if(s.route.every(i=>Math.floor(i/4)===group)){
   s.matches.push(group);s.score=25*s.matches.length;s.route=[];
   if(s.matches.length===4)s.status='won';
  }else{
   const near=s.route.some(i=>s.route.filter(j=>(i>>2)===(j>>2)).length===3);
   s.notice=lang==='tr'?(near?'Bir kelimeyi değiştir.':'Başka bir bağlantı dene.'):(near?'One word away.':'Try another connection.');
  }
  return;
 }
 if(!Number.isInteger(key)||key<0||key>15||s.matches.includes(key>>2))return;
 if(s.route.includes(key))s.route=s.route.filter(i=>i!==key);
 else if(s.route.length<4)s.route.push(key);
}
export function groupView(p,s,t,l){
 const tr=l==='tr';
 const solved=s.matches.map(g=>`<div class="wg-found"><strong>${p.labels[g]}</strong><br>${p.words.slice(g*4,g*4+4).join(' · ')}</div>`).join('');
 const tiles=p.order.filter(i=>!s.matches.includes(i>>2)).map(i=>`<button type="button" class="daily-e-option" data-left="${p.order.indexOf(i)}" aria-pressed="${s.route.includes(i)}">${p.words[i]}</button>`).join('');
 return `<div class="wg-count" role="status">${tr?'Bulunan grup':'Groups found'} · ${s.matches.length}/4</div>${solved}`+(tiles?`<div class="wg-board">${tiles}</div><div class="wg-tools"><button data-action="clear">${tr?'Temizle':'Clear'}</button><button data-action="check" ${s.route.length!==4?'disabled':''}>${t.check} · ${s.route.length}/4</button></div>`:'');
}
