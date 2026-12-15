// Editorial selection and translations only. Countries come from Wikidata P495, ingredient lists from Wikibooks Cookbook.
const rows=text=>text.trim().split('\n').map(line=>line.split('|'));

// Wikidata label | English name shown | Turkish name
export const dishes=rows(`
lasagna|Lasagna|Lazanya
risotto|Risotto|Risotto
panna cotta|Panna cotta|Panna cotta
panettone|Panettone|Panettone
tortellini|Tortellini|Tortellini
cannoli|Cannoli|Cannoli
Caprese salad|Caprese salad|Kapreze salatası
ossobuco|Ossobuco|Ossobuco
burrata|Burrata|Burrata
calzone|Calzone|Calzone
spaghetti aglio e olio|Spaghetti aglio e olio|Spaghetti aglio e olio
Saltimbocca|Saltimbocca|Saltimbocca
spaghetti alla puttanesca|Spaghetti alla puttanesca|Spaghetti alla puttanesca
bruschetta|Bruschetta|Bruschetta
sashimi|Sashimi|Saşimi
miso soup|Miso soup|Miso çorbası
okonomiyaki|Okonomiyaki|Okonomiyaki
takoyaki|Takoyaki|Takoyaki
dango|Dango|Dango
yakitori|Yakitori|Yakitori
nattō|Natto|Natto
sukiyaki|Sukiyaki|Sukiyaki
tonkatsu|Tonkatsu|Tonkatsu
shabu-shabu|Shabu-shabu|Şabu-şabu
taiyaki|Taiyaki|Taiyaki
oden|Oden|Oden
daifuku|Daifuku|Daifuku
omurice|Omurice|Omurice
tamagoyaki|Tamagoyaki|Tamagoyaki
Yakisoba|Yakisoba|Yakisoba
katsudon|Katsudon|Katsudon
karaage|Karaage|Karaage
gyūdon|Gyudon|Gyudon
oyakodon|Oyakodon|Oyakodon
banana split|Banana split|Banana split
gumbo|Gumbo|Gumbo
Waldorf salad|Waldorf salad|Waldorf salatası
Buffalo wings|Buffalo wings|Buffalo kanatları
corn dog|Corn dog|Corn dog
s'more|S’more|S’more
red velvet cake|Red velvet cake|Kırmızı kadife kek
pumpkin pie|Pumpkin pie|Balkabaklı turta
Loco moco|Loco moco|Loco moco
key lime pie|Key lime pie|Key lime turtası
clam chowder|Clam chowder|Deniz taraklı chowder
Chicago-style pizza|Chicago-style pizza|Chicago usulü pizza
ratatouille|Ratatouille|Ratatuy
crème brûlée|Crème brûlée|Krem brüle
quiche|Quiche|Kiş
bouillabaisse|Bouillabaisse|Bouillabaisse
mille-feuille|Mille-feuille|Milföy
French onion soup|French onion soup|Fransız soğan çorbası
beef bourguignon|Beef bourguignon|Burgonya usulü dana yahni
profiterole|Profiterole|Profiterol
Yule log|Yule log cake|Noel kütüğü pastası
coq au vin|Coq au vin|Coq au vin
croque-monsieur|Croque-monsieur|Croque-monsieur
cassoulet|Cassoulet|Cassoulet
tarte Tatin|Tarte Tatin|Tarte Tatin
pot-au-feu|Pot-au-feu|Pot-au-feu
clafoutis|Clafoutis|Clafoutis
vol-au-vent|Vol-au-vent|Volovan
kouign-amann|Kouign-amann|Kouign-amann
macaron|Macaron|Makaron
Aligot|Aligot|Aligot
Crêpe Suzette|Crêpe Suzette|Krep Suzette
soufflé|Soufflé|Sufle
idli|Idli|İdli
vindaloo|Vindaloo|Vindaloo
Panipuri|Panipuri|Panipuri
butter chicken|Butter chicken|Tereyağlı tavuk (murgh makhani)
tandoori chicken|Tandoori chicken|Tandır tavuğu (tandoori)
sambar|Sambar|Sambar
rosogolla|Rasgulla|Rasgulla
chana masala|Chana masala|Chana masala
Vada pav|Vada pav|Vada pav
dhokla|Dhokla|Dhokla
gajar ka halwa|Gajar ka halwa|Havuç helvası (gajar ka halwa)
Dal makhani|Dal makhani|Dal makhani
Chole bhature|Chole bhature|Chole bhature
medu vada|Medu vada|Medu vada
laddu|Laddu|Laddu
bebinca|Bebinca|Bebinca
Peking duck|Peking duck|Pekin ördeği
zongzi|Zongzi|Zongzi
jiaozi|Jiaozi|Jiaozi
Kung Pao chicken|Kung Pao chicken|Kung Pao tavuğu
tangyuan|Tangyuan|Tangyuan
nian gao|Nian gao|Nian gao
biangbiang noodles|Biangbiang noodles|Biangbiang eriştesi
youtiao|Youtiao|Youtiao
char siu|Char siu|Char siu
xiaolongbao|Xiaolongbao|Xiaolongbao
Tanghulu|Tanghulu|Tanghulu
shumai|Shumai|Shumai
roujiamo|Roujiamo|Roujiamo
wonton|Wonton|Wonton
Yorkshire pudding|Yorkshire pudding|Yorkshire pudingi
pasty|Pasty|Pasty
Scotch egg|Scotch egg|İskoç yumurtası
Battenberg cake|Battenberg cake|Battenberg keki
mince pie|Mince pie|Mince pie
Banoffee pie|Banoffee pie|Banoffee turtası
spotted dick|Spotted dick|Spotted dick
bubble and squeak|Bubble and squeak|Bubble and squeak
scone|Scone|Scone
trifle|Trifle|Trifle
Beef Wellington|Beef Wellington|Beef Wellington
haggis|Haggis|Haggis
cranachan|Cranachan|Cranachan
menemen|Menemen|Menemen
gözleme|Gözleme|Gözleme
keşkek|Keşkek|Keşkek
İskender kebap|İskender kebab|İskender kebap
kısır|Kısır|Kısır
çiğ köfte|Çiğ köfte|Çiğ köfte
çoban salad|Shepherd’s salad|Çoban salatası
pişmaniye|Pişmaniye|Pişmaniye
currywurst|Currywurst|Currywurst
Black Forest cake|Black Forest cake|Kara Orman pastası
stollen|Stollen|Stollen
Baumkuchen|Baumkuchen|Baumkuchen
rollmops|Rollmops|Rollmops
lebkuchen|Lebkuchen|Lebkuchen
Maultasche|Maultaschen|Maultaschen
Käsespätzle|Käsespätzle|Käsespätzle
Zwiebelkuchen|Zwiebelkuchen|Zwiebelkuchen
gazpacho|Gazpacho|Gazpacho
turrón|Turrón|Turrón
Fabada asturiana|Fabada asturiana|Fabada asturiana
crema catalana|Crema catalana|Crema catalana
Arròs negre|Arròs negre|Arròs negre
Patatas bravas|Patatas bravas|Patatas bravas
salmorejo|Salmorejo|Salmorejo
ajoblanco|Ajoblanco|Ajoblanco
Tempeh|Tempeh|Tempeh
rendang|Rendang|Rendang
gado-gado|Gado-gado|Gado-gado
rawon|Rawon|Rawon
bakso|Bakso|Bakso
tumpeng|Tumpeng|Tumpeng
soto|Soto|Soto
Kimchi|Kimchi|Kimçi
tteokbokki|Tteokbokki|Tteokbokki
japchae|Japchae|Japchae
Galbi|Galbi|Galbi
bingsu|Bingsu|Bingsu
tteokguk|Tteokguk|Tteokguk
Kimchi-jjigae|Kimchi-jjigae|Kimchi-jjigae
Samgyetang|Samgyetang|Samgyetang
Miyeok-guk|Miyeok-guk|Miyeok-guk
gyros|Gyros|Gyros
avgolemono|Avgolemono|Avgolemono
spanakopita|Spanakopita|Spanakopita
Pastitsio|Pastitsio|Pastitsio
bougatsa|Bougatsa|Bougatsa
Greek salad|Greek salad|Yunan salatası
bigos|Bigos|Bigos
zapiekanka|Zapiekanka|Zapiekanka
pączki|Pączki|Pączki
Oscypek|Oscypek|Oscypek
zupa ogórkowa|Polish cucumber soup|Polonya salatalık çorbası
nachos|Nachos|Nachos
quesadilla|Quesadilla|Quesadilla
enchilada|Enchilada|Enchilada
pozole|Pozole|Pozole
ghormeh sabzi|Ghormeh sabzi|Gorme sebzi
Sangak|Sangak bread|Sengek ekmeği
Sachertorte|Sachertorte|Sachertorte
Kaiserschmarrn|Kaiserschmarrn|Kaiserschmarrn
Mozartkugel|Mozartkugel|Mozartkugel
Linzertorte|Linzertorte|Linzertorte
Tafelspitz|Tafelspitz|Tafelspitz
Vanillekipferl|Vanillekipferl|Vanillekipferl
khachapuri|Khachapuri|Haçapuri
Churchkhela|Churchkhela|Çurçhela
kharcho|Kharcho|Harço
lobio|Lobio|Lobio
ukha|Ukha|Uha
Vinegret|Vinegret|Vinegret
rassolnik|Rassolnik|Rassolnik
stroganina|Stroganina|Stroganina
Vatrushka|Vatrushka|Vatruşka
coulibiac|Coulibiac|Kulebyaka
stroopwafel|Stroopwafel|Stroopwafel
oliebol|Oliebol|Oliebol
poffertjes|Poffertjes|Poffertjes
hutspot|Hutspot|Hutspot
tompouce|Tompouce|Tompouce
tom yum|Tom yum|Tom yum
tom kha kai|Tom kha kai|Tom kha kai
green curry|Green curry|Yeşil köri
massaman curry|Massaman curry|Massaman köri
phat kaphrao|Phat kaphrao|Phat kaphrao
rösti|Rösti|Rösti
lángos|Lángos|Lángos
Dobos torte|Dobos torte|Dobos pastası
lecsó|Lecsó|Lecsó
pörkölt|Pörkölt|Pörkölt
Esterházy torte|Esterházy torte|Esterházy pastası
fisherman's soup|Fisherman’s soup|Macar balık çorbası
koshari|Koshari|Koşari
ful medames|Ful medames|Ful medames
Waterzooi|Waterzooi|Waterzooi
carbonade flamande|Carbonade flamande|Carbonade flamande
moules-frites|Moules-frites|Moules-frites
mitraillette|Mitraillette|Mitraillette
moqueca|Moqueca|Moqueca
brigadeiro|Brigadeiro|Brigadeiro
coxinha|Coxinha|Coxinha
farofa|Farofa|Farofa
pão de queijo|Pão de queijo|Pão de queijo
Janssons frestelse|Jansson’s temptation|Janssons frestelse
ostkaka|Ostkaka|Ostkaka
princess cake|Princess cake|Prenses pastası
brunost|Brunost|Brunost
Fårikål|Fårikål|Fårikål
Halo-halo|Halo-halo|Halo-halo
adobo|Adobo|Adobo
Francesinha|Francesinha|Francesinha
bánh xèo|Bánh xèo|Bánh xèo
Bun cha|Bún chả|Bún chả
kalakukko|Kalakukko|Kalakukko
mämmi|Mämmi|Mämmi
Runeberg's torte|Runeberg torte|Runeberg pastası
smørrebrød|Smørrebrød|Smørrebrød
rødgrød|Rødgrød|Rødgrød
bobotie|Bobotie|Bobotie
bunny chow|Bunny chow|Bunny chow
vetkoek|Vetkoek|Vetkoek
Mititei|Mititei|Mititei
Ghapama|Ghapama|Ğapama
banitsa|Banitsa|Banitsa
Bryndzové halušky|Bryndzové halušky|Bryndzové halušky
Thieboudienne|Thieboudienne|Thieboudienne
Yassa (edziban)|Yassa|Yassa
smažený sýr|Smažený sýr|Smažený sýr
Hákarl|Hákarl|Hákarl
cepelinai|Cepelinai|Cepelinai
Mansaf|Mansaf|Mansaf
bak kut teh|Bak kut teh|Bak kut teh
Mohinga|Mohinga|Mohinga
lamington|Lamington|Lamington
Tavë Kosi|Tavë kosi|Tavë kosi
soup joumou|Soup joumou|Soup joumou
Ajiaco|Ajiaco|Ajiaco
Ema datshi|Ema datshi|Ema datshi
Cachupa|Cachupa|Cachupa
chilli crab|Chilli crab|Acılı yengeç (chilli crab)
chipa|Chipa|Chipa
Kiribath|Kiribath|Kiribath
colcannon|Colcannon|Colcannon
piti|Piti|Piti
dovga|Dovga|Dovğa
pampushka|Pampushka|Pampuşka
`);

export const countries={Q38:['Italy','İtalya'],Q17:['Japan','Japonya'],Q30:['United States','Amerika Birleşik Devletleri'],Q142:['France','Fransa'],Q668:['India','Hindistan'],Q148:['China','Çin'],Q145:['United Kingdom','Birleşik Krallık'],Q21:['United Kingdom','Birleşik Krallık'],Q22:['United Kingdom','Birleşik Krallık'],Q43:['Türkiye','Türkiye'],Q183:['Germany','Almanya'],Q29:['Spain','İspanya'],Q252:['Indonesia','Endonezya'],Q18097:['Korea','Kore'],Q41:['Greece','Yunanistan'],Q36:['Poland','Polonya'],Q96:['Mexico','Meksika'],Q794:['Iran','İran'],Q40:['Austria','Avusturya'],Q230:['Georgia','Gürcistan'],Q159:['Russia','Rusya'],Q55:['Netherlands','Hollanda'],Q869:['Thailand','Tayland'],Q39:['Switzerland','İsviçre'],Q28:['Hungary','Macaristan'],Q79:['Egypt','Mısır'],Q31:['Belgium','Belçika'],Q155:['Brazil','Brezilya'],Q34:['Sweden','İsveç'],Q20:['Norway','Norveç'],Q928:['Philippines','Filipinler'],Q45:['Portugal','Portekiz'],Q881:['Vietnam','Vietnam'],Q33:['Finland','Finlandiya'],Q35:['Denmark','Danimarka'],Q258:['South Africa','Güney Afrika'],Q218:['Romania','Romanya'],Q399:['Armenia','Ermenistan'],Q219:['Bulgaria','Bulgaristan'],Q214:['Slovakia','Slovakya'],Q1041:['Senegal','Senegal'],Q213:['Czechia','Çekya'],Q189:['Iceland','İzlanda'],Q37:['Lithuania','Litvanya'],Q810:['Jordan','Ürdün'],Q833:['Malaysia','Malezya'],Q836:['Myanmar','Myanmar'],Q408:['Australia','Avustralya'],Q222:['Albania','Arnavutluk'],Q790:['Haiti','Haiti'],Q739:['Colombia','Kolombiya'],Q917:['Bhutan','Butan'],Q1011:['Cape Verde','Yeşil Burun Adaları'],Q334:['Singapore','Singapur'],Q733:['Paraguay','Paraguay'],Q854:['Sri Lanka','Sri Lanka'],Q27:['Ireland','İrlanda'],Q227:['Azerbaijan','Azerbaycan'],Q212:['Ukraine','Ukrayna']};

// Wikibooks page | English name | Turkish name
export const recipes=rows(`
1-2-3-4 Cake|1-2-3-4 cake|1-2-3-4 keki
Adobo Chicken (Philippine)|Chicken adobo|Tavuk adobo
Apple Crisp I|Apple crisp|Çıtır elmalı tatlı
Apple Cake|Apple cake|Elmalı kek
Barbecue Sauce I|Barbecue sauce|Barbekü sosu
BLT Sandwich|BLT sandwich|BLT sandviç
Blueberry Muffin|Blueberry muffins|Yaban mersinli muffin
Banana Chip Muffins|Banana chocolate chip muffins|Muzlu çikolatalı muffin
Banoffee Pie|Banoffee pie|Banoffee turtası
Beef Stew I|Beef stew|Dana yahni
Bangers and Mash|Bangers and mash|Sosisli patates püresi
Bean Balls|Bean balls|Fasulye topları
Behari Kabab|Bihari kebab|Bihari kebabı
Bulgarian Tripe Soup (Shkembe Chorba)|Bulgarian tripe soup|Bulgar işkembe çorbası
Buttermilk Ranch Dressing|Ranch dressing|Ranch sos
Butter Tea|Butter tea|Tereyağlı çay
Chess Pie|Chess pie|Chess turtası
Buckeyes|Buckeye candy|Buckeye şekerlemesi
Chicken Sopas|Chicken sopas|Tavuklu sopas çorbası
Cazuela Gallega (Egg, Ham, and Cheese Casserole)|Cazuela gallega|Cazuela gallega
Butternut Squash Soup|Butternut squash soup|Bal kabağı çorbası
Cheese Egg Toast|Cheese and egg toast|Peynirli yumurtalı tost
Cauliflower Cheese|Cauliflower cheese|Peynirli karnabahar
Chakalaka (South African Vegetable Stew)|Chakalaka|Chakalaka
Crispy Gingerbread Cookies|Crispy gingerbread cookies|Çıtır zencefilli kurabiye
Chocolate Chocolate Chip Muffins|Double chocolate muffins|Çift çikolatalı muffin
Chocolate Chip Cookies (Gluten-Free)|Gluten-free chocolate chip cookies|Glütensiz damla çikolatalı kurabiye
Chokladboll (Swedish Chocolate Balls)|Chokladboll|İsveç çikolata topu
Corn Chowder I|Corn chowder|Mısırlı chowder
Daifuku (Sweet Filled Mochi)|Daifuku|Daifuku
Consommé|Consommé|Konsome
Crème Anglaise|Crème anglaise|İngiliz kreması
Corned Beef Pie|Corned beef pie|Konserve etli börek
Cocoa-Coconut Bites|Cocoa coconut bites|Kakaolu hindistan cevizli toplar
Christmas Cinnamon Cookies|Christmas cinnamon cookies|Tarçınlı yılbaşı kurabiyesi
Chickpea Omelette|Chickpea omelette|Nohut unlu omlet
Fabes con Almejas (Spanish Beans with Clams)|Beans with clams|Deniz taraklı fasulye
Ensalada Rusa (Uruguayan Potato Salad)|Ensalada rusa|Uruguay usulü Rus salatası
Egyptian Grilled Pigeon (Fattah Meshaltet)|Egyptian grilled pigeon|Mısır usulü ızgara güvercin
Egyptian Stuffed Grape Leaves (Warak Enab Mahshi)|Egyptian stuffed grape leaves|Mısır usulü yaprak sarması
Egyptian Roast Lamb (Kharouf Mahshi)|Egyptian roast lamb|Mısır usulü kuzu kızartma
Egyptian Cabbage Rolls (Mahshi Malfoof)|Egyptian cabbage rolls|Mısır usulü lahana sarması
Fresh Mozzarella Bruschetta|Mozzarella bruschetta|Mozzarellalı bruschetta
Gajjar Halwa (Carrot Pudding)|Carrot halwa|Hint havuç helvası
Fried Green Tomatoes|Fried green tomatoes|Yeşil domates kızartması
Gambas al Ajillo (Garlic Shrimp)|Garlic shrimp|Sarımsaklı karides
Fried Plantain and Egg|Fried plantain and egg|Yumurtalı plantain kızartması
Fribourg Omelet|Fribourg omelette|Fribourg omleti
Guacamole I|Guacamole|Guacamole
Gingerbread|Gingerbread|Zencefilli kek
Gözleme (Turkish Flatbread)|Gözleme|Gözleme
Grilled Aubergine|Grilled aubergine|Izgara patlıcan
Haupia (Hawaiian Coconut Pudding)|Haupia|Haupia
Herrencreme (German Custard Dessert)|Herrencreme|Herrencreme
Glorified Mac and Cheese|Loaded mac and cheese|Zengin peynirli makarna
Gullisuwa (Nigerian Milk Balls)|Gullisuwa|Gullisuwa
Khara Pongal (Rice and Mung Bean Porridge)|Khara pongal|Khara pongal
Iced Tea|Iced tea|Buzlu çay
Hyderabadi Fried Bread with Syrup and Nuts (Double ka meetha)|Double ka meetha|Double ka meetha
Kasnocken (Austrian Cheese Dumplings)|Kasnocken|Kasnocken
Kesra (Algerian Semolina Flatbread)|Kesra|Kesra ekmeği
Kanafeh (Egyptian Sweet Cheese Pastry)|Egyptian kunafa|Mısır usulü künefe
Kuih Lapis (Malaysian Layered Steamed Confection)|Kuih lapis|Kuih lapis
Kyopulo (Eggplant with Peppers and Tomatoes)|Kyopolou|Köpoğlu (kyopolou)
Lomo Saltado (Peruvian Steak Stir-fry)|Lomo saltado|Lomo saltado
Lady Finger Cookies (Savoiardi)|Ladyfingers|Kedi dili
Lemon Poppy Seed Muffins (Glazed)|Lemon poppy seed muffins|Limonlu haşhaşlı muffin
Lemon Pickle I|Lemon pickle|Limon turşusu
Mango Chutney (Chunky)|Mango chutney|Mango çatni
Liverpool Lamb and Vegetable Soup (Scouse)|Scouse|Scouse
Lefse (Norwegian Potato Flatbread)|Lefse|Lefse
Lentil Burgers|Lentil burgers|Mercimek burgeri
Mango Avocado Salsa|Mango avocado salsa|Mangolu avokadolu salsa
Kwek-Kwek (Deep-Fried Quail Eggs)|Kwek-kwek|Kwek-kwek
Molasses Cookies|Molasses cookies|Melaslı kurabiye
New England Potato Salad|New England potato salad|New England patates salatası
Mushroom Soup|Mushroom soup|Mantar çorbası
New England Clam Chowder|New England clam chowder|New England deniz taraklı çorba
Meringue Cookies with Chocolate Chips|Chocolate chip meringues|Damla çikolatalı beze
Nigerian Egg Stew|Nigerian egg stew|Nijerya usulü yumurta yahnisi
Nigerian Barbecued Chicken Wings|Barbecued chicken wings|Mangalda tavuk kanadı
Nigerian Pancakes|Nigerian pancakes|Nijerya krebi
Msemmen|Msemmen|Msemmen
Mukimo|Mukimo|Mukimo
Oatmeal Chocolate Chip Cookies III|Oatmeal chocolate chip cookies|Yulaflı damla çikolatalı kurabiye
Pancakes (Vegan)|Vegan pancakes|Vegan pankek
Ossobuco Alla Milanese|Ossobuco alla milanese|Milano usulü ossobuco
Papadam (Black Gram Flatbread)|Papadam|Papadam
Niçoise Salad|Niçoise salad|Niçoise salatası
Omelette of Breadcrumbs|Breadcrumb omelette|Galeta unlu omlet
Nigerian Puff Puff|Puff-puff|Puff-puff
Nigerian Tomato Omelette|Tomato omelette|Domatesli omlet
Po' Boy|Po’ boy|Po’ boy sandviç
Potato and Cauliflower Curry (Aloo Gobi)|Aloo gobi|Aloo gobi
Pohe (Spiced Flattened Rice)|Pohe|Pohe
Penne with Hearty Meat Sauce|Penne with meat sauce|Et soslu penne
Pesto II|Pesto|Pesto
Pastries Filled with Jam (Marmeladetascherl)|Jam-filled pastries|Reçelli hamur işi
Pattaya Fried Rice|Pattaya fried rice|Pattaya kızarmış pilavı
Peanut Butter Cookies (Egg-Free)|Peanut butter cookies|Fıstık ezmeli kurabiye
Red Lentil Soup|Red lentil soup|Kırmızı mercimek çorbası
Raisin Oatmeal Muffins|Raisin oatmeal muffins|Üzümlü yulaflı muffin
Rhubarb Pie|Rhubarb pie|Raventli turta
Rich Brownies|Brownies|Brownie
Puff Pastry with Nuts and Whipped Cream (Om Ali)|Om Ali|Ümmü Ali
Puri (Indian Fried Flatbread)|Puri|Puri ekmeği
Radish Pie|Radish pie|Turplu börek
Radish Tart|Radish tart|Turplu tart
Risotto (Basic)|Basic risotto|Sade risotto
Risotto ai Funghi|Mushroom risotto|Mantarlı risotto
Queen of Puddings|Queen of puddings|Queen of puddings
Roasted Pork with Potatoes and Onions (Schweinsbraten)|Schweinsbraten|Schweinsbraten
Roasted Spiced Chicken Drumsticks|Spiced chicken drumsticks|Baharatlı tavuk baget
Shashlik (Russian Skewered Meat)|Shashlik|Şaşlık
Simple Tarragon Quiche|Tarragon quiche|Tarhunlu kiş
Snickerdoodles IV|Snickerdoodles|Snickerdoodle kurabiyesi
Socca (Italian Chickpea Flatbread)|Socca|Socca
Shortbread|Shortbread|Shortbread kurabiyesi
Shakshuka I|Shakshuka|Şakşuka (shakshuka)
Seafood Risotto|Seafood risotto|Deniz mahsullü risotto
Semolina Pudding|Semolina pudding|İrmik tatlısı
Seblak|Seblak|Seblak
Spritzgeback (German Spritz Butter Cookies)|Spritzgebäck|Spritzgebäck
Spanakopita|Spanakopita|Spanakopita
Soft Sugar Cookies|Soft sugar cookies|Yumuşak şekerli kurabiye
Spelt Burger|Spelt burger|Kavuzlu buğday burgeri
Summer Rolls|Summer rolls|Vietnam yaz ruloları
Stargazy Pie|Stargazy pie|Stargazy turtası
Strawberry and Yogurt Eton Mess|Strawberry Eton mess|Çilekli Eton mess
Springerle|Springerle|Springerle
Steak and Ale Pie|Steak and ale pie|Biralı etli turta
Stir Fried Seafood with Noodles|Seafood noodles|Deniz mahsullü erişte
Spinach Fritters|Spinach fritters|Ispanak mücveri
Strawberry Milkshake|Strawberry milkshake|Çilekli milkshake
Tartiflette|Tartiflette|Tartiflette
Tiramisù|Tiramisu|Tiramisu
Tapenade|Tapenade|Zeytin ezmesi (tapenade)
Tortilla de Patatas|Tortilla de patatas|İspanyol patatesli omleti
Toum (Lebanese Garlic Sauce)|Toum|Toum (sarımsak sosu)
Tattie Scones|Tattie scones|Patatesli scone
Traditional Finnish Lemon Mead (Sima)|Sima|Sima
Tempe Mendoan I|Tempe mendoan|Tempe mendoan
Szegedin Goulash|Szegedin goulash|Szeged gulaşı
Tamina (Algerian Semolina Honey Dessert)|Tamina|Tamina
Tarta de Santiago|Tarta de Santiago|Tarta de Santiago
Welsh Rarebit|Welsh rarebit|Welsh rarebit
Welsh Fruit Bread (Bara Brith) I|Bara brith|Bara brith
Wakeup Sausage Casserole|Sausage breakfast casserole|Sosisli kahvaltı güveci
Waterzooi|Waterzooi|Waterzooi
Welsh Cakes|Welsh cakes|Galler keki
Vedhmi (Sweet Stuffed Flatbread)|Vedhmi|Vedhmi
Zimtsterne (German Cinnamon Star Cookies)|Zimtsterne|Zimtsterne
Yassa Poulet (Senegalese Chicken)|Chicken yassa|Tavuk yassa
`);

// English shown | Turkish | Cookbook pages that mean it. A recipe with any other page is left out.
export const ingredients=rows(`
salt|tuz|Salt
butter|tereyağı|Butter
eggs|yumurta|Egg,Eggs
sugar|şeker|Sugar,White Sugar,Granulated Sugar
pepper|karabiber|Pepper,Black pepper,Black Pepper,Peppercorn
onion|soğan|Onion
flour|un|Flour,All-purpose flour,Wheat Flour
garlic|sarımsak|Garlic
milk|süt|Milk
water|su|Water
olive oil|zeytinyağı|Olive Oil,Olive oil
potato|patates|Potato,Potatoes
baking powder|kabartma tozu|Baking Powder
vanilla|vanilya|Vanilla,Vanilla Extract
vegetable oil|bitkisel yağ|Vegetable oil,Vegetable Oil,Oil
tomato|domates|Tomato
cinnamon|tarçın|Cinnamon
paprika|toz kırmızı biber|Paprika
stock|et veya sebze suyu|Stock,Broth,Broth and Stock
lemon|limon|Lemon
parsley|maydanoz|Parsley
cumin|kimyon|Cumin
carrot|havuç|Carrot
cream|krema|Cream
bay leaf|defne yaprağı|Bay Leaf
brown sugar|esmer şeker|Brown Sugar
chilli|acı biber|Chiles,Chile,Chili peppers,Chile Pepper,Chilli pepper,Chili Pepper,Chilli,Chili
ginger|zencefil|Ginger
turmeric|zerdeçal|Turmeric
rice|pirinç|Rice
chicken|tavuk|Chicken
vinegar|sirke|Vinegar
coriander|kişniş|Coriander
fresh coriander|taze kişniş|Cilantro
baking soda|karbonat|Baking Soda
beef|dana eti|Beef
mustard|hardal|Mustard
lemon juice|limon suyu|Lemon Juice,Lemon juice
Parmesan|parmesan|Parmesan Cheese
nutmeg|muskat|Nutmeg
bread|ekmek|Bread
cooking fat|yemeklik yağ|Oil and Fat
tomato paste|domates salçası|Tomato Paste
cheese|peynir|Cheese
egg white|yumurta akı|Egg White
egg yolk|yumurta sarısı|Egg Yolk,Egg yolk
raisins|kuru üzüm|Raisin
yeast|maya|Yeast
wine|şarap|Wine
white wine|beyaz şarap|White Wine
pork|domuz eti|Pork
rice flour|pirinç unu|Rice Flour
ghee|sade yağ (ghee)|Ghee,Clarified Butter
celery|kereviz sapı|Celery
bell pepper|dolmalık biber|Bell Pepper
powdered sugar|pudra şekeri|Powdered Sugar,Powdered sugar,Icing Sugar,Icing sugar,Confectioners' sugar
caster sugar|ince toz şeker|Caster Sugar,Castor sugar,Superfine Sugar
stock cube|bulyon|Dehydrated Broth,Stock Cube,Bouillon Cube
semolina|irmik|Semolina
honey|bal|Honey
whipped cream|çırpılmış krema|Whipped Cream
sour cream|ekşi krema|Sour Cream
coconut|hindistan cevizi|Coconut
bacon|domuz pastırması|Bacon
mayonnaise|mayonez|Mayonnaise
ham|jambon|Ham
breadcrumbs|galeta unu|Bread Crumb,Breadcrumbs
strawberry|çilek|Strawberry
mango|mango|Mango
cornstarch|mısır nişastası|Cornstarch
apple|elma|Apple
coffee|kahve|Coffee
ketchup|ketçap|Ketchup
lettuce|marul|Lettuce
banana|muz|Banana
oregano|yabani mercanköşk (oregano)|Oregano
sausage|sosis|Sausage
yogurt|yoğurt|Yogurt
chocolate chips|damla çikolata|Chocolate chip,Chocolate chips,Chocolate Chips
cabbage|lahana|Cabbage
peas|bezelye|Pea,Peas
sherry|şeri|Sherry
corn|mısır|Corn,Maize
thyme|kekik|Thyme
cocoa|kakao|Cocoa Powder,Cocoa
clams|deniz tarağı|Clam
mozzarella|mozzarella|Mozzarella Cheese
basil|fesleğen|Basil
cashews|kaju|Cashew
cardamom|kakule|Cardamom
shrimp|karides|Shrimp,Prawn
jalapeño|jalapeno biberi|Jalapeño,Jalapeno
chocolate|çikolata|Chocolate
spinach|ıspanak|Spinach
walnuts|ceviz|Walnut,Walnuts
Worcestershire sauce|Worcestershire sosu|Worcestershire Sauce
shortening|katı bitkisel yağ|Shortening
margarine|margarin|Margarine
anchovies|ançüez|Anchovy
shallot|arpacık soğanı|Shallot
beer|bira|Beer
tea|çay|Tea,Tea Leaf
grapes|üzüm|Grape
soy sauce|soya sosu|Soy Sauce,Soy sauce
oats|yulaf|Rolled oats,Rolled Oats,Oats,Oatmeal
marjoram|mercanköşk|Marjoram
garam masala|garam masala|Garam Masala
peanut butter|fıstık ezmesi|Peanut Butter
macaroni|boru makarna|Macaroni
cauliflower|karnabahar|Cauliflower
molasses|melas|Molasses
lard|domuz yağı|Lard
chickpea flour|nohut unu|Chickpea Flour
soy milk|soya sütü|Soy Milk
beans|fasulye|Beans
dill|dereotu|Dill
mint|nane|Mint
lamb|kuzu eti|Lamb
cornmeal|mısır unu|Cornmeal
plantain|plantain muzu|Plantain
avocado|avokado|Avocado
lime|misket limonu|Lime
mixed spice|karışık baharat|Mixed Spice
aubergine|patlıcan|Eggplant
coconut milk|hindistan cevizi sütü|Coconut Milk
almonds|badem|Almond
ground almonds|badem unu|Almond Flour,Almond Meal
cream cheese|krem peynir|Cream Cheese
orange flower water|portakal çiçeği suyu|Orange Flower Water
food colouring|gıda boyası|Food Coloring
fenugreek|çemen otu|Fenugreek
asafoetida|şeytantersi|Asafoetida
cayenne pepper|acı toz biber|Cayenne Pepper,Cayenne pepper,Chile Powder,Chili Powder
lentils|mercimek|Lentil
hard-boiled eggs|haşlanmış yumurta|Hard Cooked Eggs,Hard Boiled Eggs
cream of tartar|krem tartar|Cream of Tartar
black gram|siyah maş fasulyesi|Urad Bean
cucumber|salatalık|Cucumber
olives|zeytin|Olive,Black Olive
capers|kapari|Caper
jam|reçel|Jam
spring onion|taze soğan|Scallion,Green onion,Green Onion
whole wheat flour|tam buğday unu|Whole Wheat
puff pastry|milföy hamuru|Puff Pastry
radish|turp|Radish
onion powder|soğan tozu|Onion Powder
garlic powder|sarımsak tozu|Garlic Powder,Garlic powder
tarragon|tarhun|Tarragon
leek|pırasa|Leek
fish|balık|Fish
Dijon mustard|Dijon hardalı|Dijon Mustard
Cheddar|çedar peyniri|Cheddar Cheese
whiskey|viski|Whiskey
blueberries|yaban mersini|Blueberry
digestive biscuits|yulaflı bisküvi|Digestive Biscuit
condensed milk|yoğunlaştırılmış şekerli süt|Sweetened Condensed Milk,Condensed Milk
evaporated milk|buharlaştırılmış süt|Evaporated milk
double cream|yoğun krema|Double Cream
peanut oil|yer fıstığı yağı|Peanut Oil
fennel|rezene|Fennel
chilli flakes|pul biber|Red pepper flakes
tripe|işkembe|Tripe
buttermilk|yayık ayranı|Buttermilk
butternut squash|bal kabağı|Butternut Squash
white sauce|beşamel sos|White Sauce
curry powder|köri tozu|Curry Powder
xanthan gum|ksantan gam|Xanthan gum
vanilla sugar|vanilyalı şeker|Vanilla Sugar
red bean paste|kırmızı fasulye ezmesi|Red Bean Paste
potato starch|patates nişastası|Potato Starch
corned beef|konserve dana eti|Corned Beef
coconut oil|hindistan cevizi yağı|Coconut oil
maple syrup|akçaağaç şurubu|Maple Syrup
saffron|safran|Saffron
pigeon|güvercin|Pigeon
grape leaves|asma yaprağı|Grape Leaf
Gruyère|gravyer peyniri|Gruyère Cheese
sesame|susam|Sesame Seed
custard powder|puding tozu|Custard Powder
rum|rom|Rum
powdered milk|süt tozu|Powdered Milk
mung beans|maş fasulyesi|Mung Bean
curry leaves|köri yaprağı|Curry Leaf
mustard seeds|hardal tohumu|Mustard Seed
khoa|khoa (koyulaştırılmış süt)|Khoa
pistachios|Antep fıstığı|Pistachio
chives|frenk soğanı|Chive
kataifi pastry|tel kadayıf|Kataifi Pastry
rosewater|gül suyu|Rosewater
sunflower oil|ayçiçek yağı|Sunflower Oil
aji amarillo|aji amarillo biberi|Aji amarillo
culantro|uzun kişniş (culantro)|Culantro
poppy seeds|haşhaş tohumu|Poppy Seed
lemon zest|limon kabuğu rendesi|Lemon zest
lemon extract|limon özütü|Lemon extract
star anise|yıldız anason|Star Anise
cider vinegar|elma sirkesi|Cider vinegar
pickles|turşu|Pickle
celery seeds|kereviz tohumu|Celery Seed
button mushrooms|kültür mantarı|Button Mushroom
mushrooms|mantar|Mushroom
habanero|habanero biberi|Habanero
pumpkin|balkabağı|Pumpkin
veal|süt danası eti|Veal
broad beans|bakla|Broad Bean
artichoke|enginar|Artichoke
meat|et|Meat and Poultry
spaghetti sauce|makarna sosu|Spaghetti Sauce
pasta|makarna|Pasta
pine nuts|çam fıstığı|Pine Nut
quark|quark peyniri|Quark
tomato sauce|domates sosu|Tomato Sauce
fish sauce|balık sosu|Fish Sauce
pie crust|turta hamuru|Flaky Pie Crust,Pie Crust,Pastry Dough
rhubarb|ravent|Rhubarb
pecans|pikan cevizi|Pecan
hazelnuts|fındık|Hazelnut
filo pastry|yufka|Phyllo Dough,Phyllo dough
caraway|frenk kimyonu|Caraway
Swiss cheese|İsviçre peyniri|Swiss Cheese
squid|kalamar|Squid
scallops|tarak|Scallop
instant noodles|hazır erişte|Instant Noodles
almond extract|badem özütü|Almond Extract
feta|feta peyniri|Feta Cheese
cottage cheese|lor peyniri|Cottage Cheese
spelt|kavuzlu buğday|Spelt
rice paper|pirinç yufkası|Rice Wafer
vermicelli|tel şehriye|Vermicelli
napa cabbage|Çin lahanası|Nappa Cabbage
meringue|beze|Meringue
anise|anason|Anise
noodles|erişte|Noodle
fish balls|balık köftesi|Fishball
bean sprouts|fasulye filizi|Bean Sprout
Reblochon|Reblochon peyniri|Reblochon Cheese
mascarpone|mascarpone peyniri|Mascarpone Cheese
ladyfingers|kedi dili|Lady Finger Cookies (Savoiardi)
tempeh|tempeh|Tempeh
sauerkraut|lahana turşusu (sauerkraut)|Sauerkraut
citrus zest|narenciye kabuğu|Zest
toast|kızarmış ekmek|Toast
dried fruit|kuru meyve|Dried Fruit
French bread|baget ekmek|French Bread
currants|kuş üzümü|Currant
pigeon peas|güvercin bezelyesi|Pigeon Pea
jaggery|jaggery (kamış şekeri)|Jaggery
chicken broth|tavuk suyu|Chicken Broth
`).map(([en,tr,pages])=>[en,tr,pages.split(',')]);
