// Render the public unfurl with Collon's existing wordmark and game icons.
async page=>{
 await page.setViewportSize({width:1200,height:630});
 await page.goto('http://localhost:3000/#/gunluk');
 await page.locator('.daily-tile').first().waitFor();
 await page.evaluate(async()=>{
   await document.fonts.ready;
   const tiles=['orbs','nodes','tango','mystery'].map(id=>document.querySelector('.daily-tile[href$="/'+id+'"] .daily-tile-art svg').cloneNode(true));
   document.body.innerHTML='<main id="social"><div><img src="/assets/collon-wordmark.svg" alt="Collon"><h1>A new puzzle<br>every day<span>.</span></h1><p>Words, maps, logic & more</p></div><section></section></main>';
   const style=document.createElement('style');
   style.textContent=`
   body::before,body::after{display:none}
   #social{width:1200px;height:630px;color:#d7e8fa;background:#292b3a;display:flex;justify-content:space-between;align-items:center;padding:70px;overflow:hidden;font-family:inherit}
   #social img{width:190px;filter:brightness(0) invert(1)}
   #social h1{color:inherit;font-size:91px;letter-spacing:-.055em;font-weight:760;line-height:1.02;margin:60px 0 36px}
   #social span{color:#5dfbc2}
   #social p{color:inherit;font-size:33px;margin:0}
   #social section{display:grid;grid-template-columns:repeat(2,208px);gap:14px;transform:rotate(-9deg);padding-right:18px}
   #social svg{width:208px;height:223px;padding:20px;border-radius:34px;background:#5dfbc2;color:#292b3a;fill:none;stroke:currentColor;stroke-width:4;stroke-linejoin:round;stroke-linecap:round}
   #social svg:nth-child(2){background:#d7e8fa}
   #social svg:nth-child(3){background:#3b1eff;color:#d7e8fa}
   #social svg:nth-child(4){background:#ffba76}
   `;
   document.head.append(style);
   document.querySelector('#social section').append(...tiles);
   await document.querySelector('#social img').decode();
 });
 await page.locator('#social').screenshot({path:'dist/assets/collon-daily-preview.png',animations:'disabled'});
}
