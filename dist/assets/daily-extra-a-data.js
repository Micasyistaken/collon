// Collon editorial recipes. The game compares the number of distinct ingredients
// in these specific recipes, not popularity, nutrition or a universal recipe.
export const ingredientNames={
  flour:['flour','un'],tomato:['tomato','domates'],cheese:['cheese','peynir'],basil:['basil','fesleğen'],oil:['olive oil','zeytinyağı'],
  pasta:['pasta','makarna'],garlic:['garlic','sarımsak'],chickpea:['chickpeas','nohut'],parsley:['parsley','maydanoz'],onion:['onion','soğan'],
  cumin:['cumin','kimyon'],lemon:['lemon','limon'],bread:['bread','ekmek'],lettuce:['lettuce','marul'],cucumber:['cucumber','salatalık'],
  pepper:['pepper','biber'],olive:['olives','zeytin'],milk:['milk','süt'],butter:['butter','tereyağı'],egg:['egg','yumurta'],
  mushroom:['mushrooms','mantar'],stock:['stock','et suyu'],potato:['potato','patates'],fish:['fish','balık'],tortilla:['tortilla','tortilla'],
  cabbage:['cabbage','lahana'],lime:['lime','misket limonu'],yogurt:['yogurt','yoğurt'],chili:['chili','acı biber'],berries:['berries','orman meyveleri'],
  oats:['oats','yulaf'],honey:['honey','bal'],rice:['rice','pirinç'],carrot:['carrot','havuç'],peas:['peas','bezelye'],
  coconut:['coconut milk','hindistan cevizi sütü'],ginger:['ginger','zencefil'],spinach:['spinach','ıspanak'],lentil:['lentils','mercimek'],
  broth:['vegetable broth','sebze suyu'],corn:['corn','mısır'],beans:['beans','fasulye'],avocado:['avocado','avokado'],
  chicken:['chicken','tavuk'],beef:['beef','dana eti'],celery:['celery','kereviz'],paprika:['paprika','toz biber'],
  zucchini:['zucchini','kabak'],eggplant:['eggplant','patlıcan'],thyme:['thyme','kekik'],sesame:['sesame','susam']
};

export const editorialRecipes=[
  {en:'Tomato pasta',tr:'Domatesli makarna',ingredients:['pasta','tomato','garlic','basil','oil']},
  {en:'Falafel wrap',tr:'Falafel dürüm',ingredients:['chickpea','parsley','onion','cumin','lemon','bread','lettuce']},
  {en:'Mushroom soup',tr:'Mantar çorbası',ingredients:['mushroom','stock','onion','garlic','milk','butter']},
  {en:'Fish tacos',tr:'Balık taco',ingredients:['fish','tortilla','cabbage','lime','yogurt','chili','tomato','oil']},
  {en:'Cheese toast',tr:'Peynirli tost',ingredients:['bread','cheese','butter']},
  {en:'Greek salad',tr:'Yunan salatası',ingredients:['tomato','cucumber','onion','olive','cheese','oil','lemon']},
  {en:'Pancakes',tr:'Pankek',ingredients:['flour','milk','egg','butter','honey']},
  {en:'Berry porridge',tr:'Meyveli yulaf lapası',ingredients:['oats','milk','berries','honey','butter','sesame']},
  {en:'Egg sandwich',tr:'Yumurtalı sandviç',ingredients:['egg','bread','lettuce','tomato']},
  {en:'Vegetable curry',tr:'Sebzeli köri',ingredients:['potato','carrot','peas','coconut','ginger','onion','garlic','spinach','rice']},
  {en:'Margherita pizza',tr:'Margarita pizza',ingredients:['flour','tomato','cheese','basil']},
  {en:'Lentil soup',tr:'Mercimek çorbası',ingredients:['lentil','onion','carrot','broth','oil','lemon']},
  {en:'Rice pilaf',tr:'Pirinç pilavı',ingredients:['rice','stock','butter','onion','peas']},
  {en:'Burrito bowl',tr:'Burrito kasesi',ingredients:['rice','beans','corn','tomato','avocado','lettuce','cheese','lime','chili']},
  {en:'Caprese salad',tr:'Caprese salatası',ingredients:['tomato','cheese','basil','oil']},
  {en:'Shepherd’s pie',tr:'Çoban böreği',ingredients:['beef','potato','onion','carrot','peas','stock','butter','thyme']},
  {en:'Omelette',tr:'Omlet',ingredients:['egg','milk','butter','cheese','parsley']},
  {en:'Shakshuka',tr:'Şakşuka yumurta',ingredients:['egg','tomato','pepper','onion','garlic','cumin','oil']},
  {en:'Guacamole',tr:'Guakamole',ingredients:['avocado','lime','onion','tomato','chili']},
  {en:'Hummus plate',tr:'Humus tabağı',ingredients:['chickpea','lemon','garlic','oil','cumin','sesame']},
  {en:'Chicken noodle bowl',tr:'Tavuklu erişte kasesi',ingredients:['chicken','pasta','carrot','celery','onion','stock','parsley','pepper']},
  {en:'Grilled cheese',tr:'Izgara peynirli ekmek',ingredients:['bread','cheese','butter']},
  {en:'Baked potato',tr:'Fırın patates',ingredients:['potato','butter','cheese','yogurt','parsley']},
  {en:'Ratatouille',tr:'Ratatuy',ingredients:['zucchini','eggplant','tomato','pepper','onion','garlic','oil','thyme']}
];

// Curated from active, verified `olay yılı` knowledge_items in the local bot DB.
// The identifiers and URLs allow regeneration and provenance checks.
export const verifiedEvents=[
  {en:'Battle of the Milvian Bridge',tr:'Milvian Köprüsü Muharebesi',year:312,knowledgeItemId:'ki_0df48596-e22e-46ed-8d30-b54f73230f27',source:'https://www.wikidata.org/wiki/Q339321'},
  {en:'Battle of Adrianople',tr:'Edirne Savaşı',year:378,knowledgeItemId:'ki_3357cf0f-edfd-457b-b332-2f8dfe9af9ed',source:'https://www.wikidata.org/wiki/Q192473'},
  {en:'Battle of Lechfeld',tr:'Lechfeld Muharebesi',year:955,knowledgeItemId:'ki_8b40de39-df4e-49db-b44c-dcbf466fd713',source:'https://www.wikidata.org/wiki/Q273069'},
  {en:'Battle of Agincourt',tr:'Agincourt Muharebesi',year:1415,knowledgeItemId:'ki_f067fa3e-ffa4-4d36-9d3f-38055c71950a',source:'https://www.wikidata.org/wiki/Q188495'},
  {en:'Battle of Manzikert',tr:'Malazgirt Zaferi',year:1071,knowledgeItemId:'ki_de580874-297a-4587-bc39-0949ab6a37f5',source:'https://www.wikidata.org/wiki/Q200032'},
  {en:'Battle of Poitiers',tr:'Poitiers Muharebesi',year:1356,knowledgeItemId:'ki_63779388-9825-49ae-acda-b66c2f5cf39e',source:'https://www.wikidata.org/wiki/Q201692'},
  {en:'Battle of Stamford Bridge',tr:'Stamford Bridge Muharebesi',year:1066,knowledgeItemId:'ki_fc4a87a6-0a50-4165-bc04-6c5d6997805f',source:'https://www.wikidata.org/wiki/Q203225'},
  {en:'Battle of Ankara',tr:'Ankara Muharebesi',year:1402,knowledgeItemId:'ki_70328ded-bec2-41d0-82fb-93a112525805',source:'https://www.wikidata.org/wiki/Q209387'},
  {en:'Battle of Bosworth Field',tr:'Bosworth Muharebesi',year:1485,knowledgeItemId:'ki_cd4f62e0-eb31-42b3-9d4f-acc2f2a2baef',source:'https://www.wikidata.org/wiki/Q222013'},
  {en:'Battle of Dandanaqan',tr:'Dandanakan Muharebesi',year:1040,knowledgeItemId:'ki_729242ae-b041-4ce3-bbcf-e26a63a038ef',source:'https://www.wikidata.org/wiki/Q26493'},
  {en:'Battle of Crécy',tr:'Crécy Muharebesi',year:1346,knowledgeItemId:'ki_373d9775-acde-4a27-ab9e-ad07cd13b1f2',source:'https://www.wikidata.org/wiki/Q27759'},
  {en:'Battle of Varna',tr:'Varna Muharebesi',year:1444,knowledgeItemId:'ki_59bb0aa5-c156-4ff5-aaae-10496d28e5dd',source:'https://www.wikidata.org/wiki/Q32832'},
  {en:'Battle of Grunwald',tr:'Grunwald Savaşı',year:1410,knowledgeItemId:'ki_b92fcd34-3e6a-4557-b241-504a80c4bb57',source:'https://www.wikidata.org/wiki/Q33570'},
  {en:'Battle of Hastings',tr:'Hastings Muharebesi',year:1066,knowledgeItemId:'ki_41545545-b567-4c1d-b901-e9fff8f55fde',source:'https://www.wikidata.org/wiki/Q83224'},
  {en:'Battle of Köse Dağ',tr:'Kösedağ Muharebesi',year:1243,knowledgeItemId:'ki_767e7cb7-88be-4d81-8d59-8b27ebc74c47',source:'https://www.wikidata.org/wiki/Q136344'},
  {en:'Battle of Dornach',tr:'Dornach Muharebesi',year:1499,knowledgeItemId:'ki_e5cde0b4-7a4f-4285-82ad-19777eee0ffd',source:'https://www.wikidata.org/wiki/Q251597'}
];
