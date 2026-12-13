async page=>{
  const ids=['food-duel','perception','estimate','gradient','jar','mix','enclose','path','tango','queens','history','border','food-atlas','one-up','putt'];
  const labels={
    'food-duel':['Food Faceoff','Yemek Düellosu'],perception:['Perception Five','Beş Algı Oyunu'],estimate:['Estimate Three','Üç Tahmin'],gradient:['Gradient Order','Renk Sırası'],jar:['Count the Jar','Kavanozu Say'],
    mix:['Color Mix','Renk Karışımı'],enclose:['Fence the Field','Alanı Çevir'],path:['Number Path','Sayı Yolu'],tango:['Sun & Moon','Güneş ve Ay'],queens:['Queen Regions','Vezir Bölgeleri'],
    history:['History Order','Tarih Sıralaması'],border:['Border Trace','Sınırı Çiz'],'food-atlas':['Food Atlas','Lezzet Atlası'],'one-up':['Number Segments','Sayı Dizileri'],putt:['Daily Putt','Günlük Putt']
  };
  const result=[];
  await page.goto('http://localhost:3000/?locale=2#/gunluk');
  for(const [lang,col] of [['TR',1],['EN',0]]){
    await page.getByRole('group',{name:'Language'}).getByRole('button',{name:lang}).click();
    for(const id of ids){
      await page.goto(`http://localhost:3000/?locale=2#/gunluk/${id}`);
      await page.waitForFunction(id=>!!document.querySelector(`[data-daily-game="${id}"]`),id);
      const actual=await page.locator('[data-daily-game] h1').textContent();
      result.push({id,lang,expected:labels[id][col],actual,pass:actual===labels[id][col]});
    }
  }
  return result;
}
