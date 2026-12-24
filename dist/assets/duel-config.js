// 1v1 medallion duel: one place for categories, difficulty and timings. The server and the page both read this file.
export const DUEL={
  // Order is the order shown on the board. Each id is also the medallion id.
  categories:[
    {id:'genel',tr:'Genel Kültür',en:'General Knowledge',tone:'#f2b33d'},
    {id:'spor',tr:'Spor',en:'Sports',tone:'#2fb36b'},
    {id:'cografya',tr:'Coğrafya',en:'Geography',tone:'#1f9bd1'},
    {id:'tarih',tr:'Tarih',en:'History',tone:'#b8783a'},
    {id:'eglence',tr:'Eğlence',en:'Entertainment',tone:'#e2539b'},
    {id:'film',tr:'Filmler ve TV Şovları',en:'Films and TV Shows',tone:'#7a5cf0'},
    {id:'bilim',tr:'Bilim',en:'Science',tone:'#16b5a4'},
    {id:'sanat',tr:'Kültür ve Sanat',en:'Culture and Arts',tone:'#d9603b'},
    {id:'yemek',tr:'Yeme İçme',en:'Food and Drink',tone:'#8db33a'}
  ],
  // Two ways to win, whichever comes first: a medallion in every category, or this many medallions in total.
  winEvery:true,
  winTotal:12,
  // A player's level in a category is their medallions there + 1, up to maxLevel. Level 1 is the normal duel level:
  // a well-known subject, not a giveaway. A wrong answer leaves the level where it was.
  maxLevel:4,
  // The starter has had one turn more when they finish a route: if one medallion could still finish a route for the
  // second player, that player gets a last turn. Matching it leads to a tiebreak question for both, at tieLevel, up to
  // tieRounds times; then the match is a draw.
  tieRounds:5,
  tieLevel:2,
  answerMs:20000,   // time to answer a question
  pickMs:15000,     // time to choose a category; when it runs out a random open category is chosen
  coinMs:3600,      // the coin flip shown to both players
  revealMs:3800,    // the answer stays on screen before the turn passes
  awayMs:45000,     // a player who has not been seen for this long during a match loses it
  waitMs:600000,    // an open room or a search with nobody joining closes after this
  doneMs:900000,    // a finished room is kept this long for a rematch
  pollMs:900,       // how often the page asks the server for news
  tabMs:20000,      // another tab of the same player can take over after this long without news
  seenMs:10000      // presence is written at most this often; a poll that changes nothing only reads
};
export const CATEGORY=Object.fromEntries(DUEL.categories.map(c=>[c.id,c]));

export const SHORT_CATS=['spor','tarih','cografya','sanat','eglence'];
export const MODES=['classic','short','sync'];
export const LENGTHS=[5,10,15];
