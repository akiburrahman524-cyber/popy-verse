import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const [route,w,lang,name] of [['#/buy',390,'bn','LC-buy'],['#/',390,'en','LC-home-en']]){
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage(); await p.setViewport({width:w,height:900});
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,60))});
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_lang',l)},lang);
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,4500));
  const r=await p.evaluate(()=>({promo:!!document.getElementById('promoCard'),promoText:(document.getElementById('promoCard')||{}).innerText,now:(document.querySelector('.price-now')||{}).textContent,btn:(document.querySelector('#buyBtn')||{}).textContent,warn:!!document.querySelector('.paywarn'),steps:document.querySelectorAll('.paysteps li').length,scrollW:document.documentElement.scrollWidth}));
  console.log(name,JSON.stringify(r),errs.length?JSON.stringify(errs):'');
  await p.screenshot({path:'/tmp/'+name+'.png'});
  await p.close(); await ctx.close();
}
await br.close();
