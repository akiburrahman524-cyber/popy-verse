import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const [route,w,lang,name] of [['#/',390,'bn','LO-home390'],['#/',1440,'bn','LO-home1440'],['#/buy',390,'bn','LO-buy390'],['#/buy',390,'en','LO-buy390en'],['#/lesson/1',390,'bn','LO-lesson']]){
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage(); await p.setViewport({width:w,height:900});
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,60))});
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_lang',l)},lang);
  await p.goto(B+'/'+route,{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,4500));
  const r=await p.evaluate(()=>{
    const c=document.getElementById('promoCard');
    const btn=document.querySelector('#buyBtn');
    const rows=[...document.querySelectorAll('.payrow')].map(x=>x.querySelector('dt').textContent+'='+x.querySelector('dd').textContent.trim().slice(0,28));
    return {promo:!!c,promoText:c?c.innerText.replace(/\s+/g,' ').slice(0,90):null,
      now:(document.querySelector('.price-now')||{}).textContent,was:(document.querySelector('.price-was')||{}).textContent,
      btn:btn&&btn.textContent,disabled:btn&&btn.disabled,warn:(document.querySelector('.paywarn')||{}).textContent,rows,scrollW:document.documentElement.scrollWidth};
  });
  console.log(name,JSON.stringify(r),errs.length?JSON.stringify(errs):'');
  await p.screenshot({path:'/tmp/'+name+'.png'});
  await p.close(); await ctx.close();
}
await br.close();
