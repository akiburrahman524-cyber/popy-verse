import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
{
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
  await p.setViewport({width:390,height:900,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/#/buy',{waitUntil:'domcontentloaded',timeout:40000});
  await new Promise(x=>setTimeout(x,4000));
  console.log('band on buy:',await p.evaluate(()=>!!document.getElementById('promoCard')),
    'burgers:',await p.evaluate(()=>[...document.querySelectorAll('header.top button')].filter(b=>b.offsetParent!==null&&b.textContent.trim()==='☰').map(b=>b.id)));
  await p.evaluate(()=>{document.querySelector('.paypanel').scrollIntoView({block:'start'});window.scrollBy(0,-420)});
  await new Promise(x=>setTimeout(x,400));
  await p.screenshot({path:'/downloads/student-buy-390.png'});
  await p.close(); await ctx.close();
}
{
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
  await p.setViewport({width:1440,height:1000,deviceScaleFactor:1});
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/#/buy',{waitUntil:'domcontentloaded',timeout:40000});
  await new Promise(x=>setTimeout(x,4000));
  await p.screenshot({path:'/downloads/student-buy-1440.png',fullPage:true});
  await p.close(); await ctx.close();
}
await br.close();
