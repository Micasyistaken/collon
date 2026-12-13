/* Collon language projection. The Turkish source remains the canonical data layer. */
(() => {
  'use strict';
  const DATA=window.COLLON_TRANSLATIONS||{ui:{},questionText:{},options:{}};
  const textState=new WeakMap();
  const attributeState=new WeakMap();
  const ATTRS=['aria-label','title','placeholder','alt'];
  let savedLanguage=null;
  try{savedLanguage=localStorage.getItem('collon_language')}catch{}
  let locale=savedLanguage==='tr'?'tr':'en';
  function english(raw){
    const value=String(raw).trim();
    if(!value)return value;
    const reviewQuestion=value.match(/^(\d+)\. (.+)$/);
    if(reviewQuestion&&DATA.questionText[reviewQuestion[2]])return `${reviewQuestion[1]}. ${DATA.questionText[reviewQuestion[2]]}`;
    const quizTitle=value.match(/^(.+) (Bilgi Testi|Karma Testi)$/);
    if(quizTitle)return `${english(quizTitle[1])} ${quizTitle[2]==='Bilgi Testi'?'Quiz':'Mixed Quiz'}`;
    const dailyAction=value.match(/^(.+) (başlat|önizle)$/);
    if(dailyAction)return `${english(dailyAction[1])} ${dailyAction[2]==='başlat'?'start':'preview'}`;
    const direct=DATA.ui[value]||DATA.questionText[value]||DATA.options[value];
    if(direct)return direct;
    const blankCount=value.match(/^Boş bırakılan:\s*(\d+)$/);
    if(blankCount)return `Skipped: ${blankCount[1]}`;
    const waitingQuestions=value.match(/^(\d+) soru seni bekliyor\. Seçtiğin şık cevap olarak kaydedilir\.$/);
    if(waitingQuestions)return `${waitingQuestions[1]} questions await you. Your choice is recorded as your answer.`;
    const categoryOverview=value.match(/^(\d+) ana kategori, yüzlerce alt başlık\. Aramaya başla ya da bir kategori seç\.$/);
    if(categoryOverview)return `${categoryOverview[1]} main categories and hundreds of topics. Search or choose a category.`;
    const categoryQuizCount=value.match(/^(\d+) alt kategori[ ·,]+(\d+) quiz$/);
    if(categoryQuizCount)return `${categoryQuizCount[1]} subcategories · ${categoryQuizCount[2]} quizzes`;
    const topicDive=value.match(/^(.+) konusuna kısa bir dalış yap\.$/);
    if(topicDive)return `Take a quick dive into ${english(topicDive[1])}.`;
    const seasonInProgress=value.match(/^(.+) sürüyor$/);
    if(seasonInProgress)return `${english(seasonInProgress[1])} is in progress`;
    const taskReward=value.match(/^Kazanılabilir: \+(\d+) kredi(?: · (.+) rozet)?$/);
    if(taskReward)return `Available: +${taskReward[1]} credits${taskReward[2]?` · ${english(taskReward[2])} badge`:''}`;
    const readyRewards=value.match(/^(\d+) görevin ödülü seni bekliyor\.$/);
    if(readyRewards)return `Rewards from ${readyRewards[1]} tasks are waiting for you.`;
    const creditsEarned=value.match(/^İlk kez doğru bildiğin sorulardan (\d+) kredi kazandın\.$/);
    if(creditsEarned)return `You earned ${creditsEarned[1]} credits from newly answered questions.`;
    const leaderboardScore=value.match(/^(\d+) puan$/);
    if(leaderboardScore)return `${leaderboardScore[1]} points`;
    const streak=value.match(/^(\d+) gün$/);
    if(streak)return `${streak[1]} ${streak[1]==='1'?'day':'days'}`;
    const startOfLevel=value.match(/^Seviye (\d+) · Taş (\d+)$/);
    if(startOfLevel)return `Level ${startOfLevel[1]} · Stone ${startOfLevel[2]}`;
    const levelComplete=value.match(/^Seviye (\d+) tamamlandı!$/);
    if(levelComplete)return `Level ${levelComplete[1]} complete!`;
    const nextLevel=value.match(/^Seviye (\d+) seni bekliyor\.$/);
    if(nextLevel)return `Level ${nextLevel[1]} awaits you.`;
    const stone=value.match(/^Taş (\d+)$/);
    if(stone)return `Stone ${stone[1]}`;
    const level=value.match(/^Seviye (\d+)$/);
    if(level)return `Level ${level[1]}`;
    const score=value.match(/^Doğruluk %(\d+)$/);
    if(score)return `Accuracy ${score[1]}%`;
    const answer=value.match(/^(Senin cevabın|Doğru cevap):\s*(.*)$/);
    if(answer)return `${answer[1]==='Senin cevabın'?'Your answer':'Correct answer'}: ${answer[2]?english(answer[2]):''}`.trimEnd();
    const credit=value.match(/^\+(\d+) kredi$/);
    if(credit)return `+${credit[1]} credits`;
    const unanswered=value.match(/^(\d+) soru boş kaldı\. Bitirmek istiyor musun\?$/);
    if(unanswered)return `${unanswered[1]} questions are blank. Finish anyway?`;
    const clock=value.match(/^Türkiye saati (\d{2}:\d{2}:\d{2})$/);
    if(clock)return `Turkey time ${clock[1]}`;
    const numbered=value.match(/^Soru (\d+)(.*)$/);
    if(numbered)return `Question ${numbered[1]}${numbered[2]}`;
    const counts=value.match(/^(\d+) (soru|alt kategori|kategori|quiz|çözüm|test|puan|kredi)$/i);
    if(counts){const words={'soru':'question','alt kategori':'subcategory','kategori':'category','quiz':'quiz','çözüm':'completion','test':'test','puan':'point','kredi':'credit'};const word=words[counts[2].toLocaleLowerCase('tr')];return `${counts[1]} ${word}${counts[1]==='1'?'':'s'}`}
    if(value.includes(' · '))return value.split(' · ').map(english).join(' · ');
    const source=value.match(/^Kaynak: (.+)$/);
    if(source)return `Source: ${source[1]}`;
    const left=value.match(/^(\d+) sa (\d+) dk (\d+) sn$/);
    if(left)return `${left[1]}h ${left[2]}m ${left[3]}s`;
    const short=value.match(/^(\d+) dk (\d+) sn$/);
    if(short)return `${short[1]}m ${short[2]}s`;
    const months={Ocak:'January',Şubat:'February',Mart:'March',Nisan:'April',Mayıs:'May',Haziran:'June',Temmuz:'July',Ağustos:'August',Eylül:'September',Ekim:'October',Kasım:'November',Aralık:'December',Oca:'Jan',Şub:'Feb',Mar:'Mar',Nis:'Apr',May:'May',Haz:'Jun',Tem:'Jul',Ağu:'Aug',Eyl:'Sep',Eki:'Oct',Kas:'Nov',Ara:'Dec'};
    const dated=value.match(/^(\d{1,2}) ([\p{L}]+) (\d{4})$/u);
    if(dated&&months[dated[2]])return `${dated[1]} ${months[dated[2]]} ${dated[3]}`;
    return value;
  }
  function project(raw){
    if(locale==='tr')return raw;
    const match=String(raw).match(/^(\s*)([\s\S]*?)(\s*)$/);
    return match[1]+english(match[2])+match[3];
  }
  function textNode(node){
    const parent=node.parentElement;
    if(!parent||parent.closest('script,style,[contenteditable="true"],[data-i18n-ignore]'))return;
    let state=textState.get(node);
    if(!state||state.last!==node.data)state={source:node.data,last:node.data};
    const translated=project(state.source);
    state.last=translated;textState.set(node,state);
    if(node.data!==translated)node.data=translated;
  }
  function attributes(element){
    if(element.closest('svg,[data-i18n-ignore]'))return;
    let state=attributeState.get(element);
    if(!state){state=new Map();attributeState.set(element,state)}
    for(const attr of ATTRS){
      const current=element.getAttribute(attr);if(current==null)continue;
      let entry=state.get(attr);
      if(!entry||entry.last!==current)entry={source:current,last:current};
      const translated=project(entry.source);entry.last=translated;state.set(attr,entry);
      if(current!==translated)element.setAttribute(attr,translated);
    }
  }
  function sync(root=document.body){
    if(!root)return;
    if(root.nodeType===Node.TEXT_NODE){textNode(root);return}
    if(root.nodeType!==Node.ELEMENT_NODE)return;
    attributes(root);
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const node=walker.currentNode;
      if(node.nodeType===Node.TEXT_NODE)textNode(node);else attributes(node);
    }
    document.documentElement.lang=locale;
    document.querySelectorAll('[data-language]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.language===locale)));
  }
  function setLocale(next){
    if(next!=='en'&&next!=='tr')return;
    locale=next;
    try{localStorage.setItem('collon_language',next)}catch{}
    document.documentElement.lang=next;
    const description=next==='en'?'Collon: Play, learn, compete.':'Collon: Çöz, öğren, yarış.';
    document.querySelector('meta[name="description"]')?.setAttribute('content',description);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content',description);
    sync();
    window.dispatchEvent(new CustomEvent('collon:languagechange',{detail:{language:next}}));
  }
  const observer=new MutationObserver(records=>{
    for(const record of records){
      if(record.type==='characterData')textNode(record.target);
      else if(record.type==='attributes')attributes(record.target);
      else for(const node of record.addedNodes)sync(node);
    }
    document.querySelectorAll('[data-language]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.language===locale)));
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  window.collonI18n={current:()=>locale,setLocale,sync,english};
  setLocale(locale);
})();
