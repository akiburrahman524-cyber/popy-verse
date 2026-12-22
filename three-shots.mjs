import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
// 1: phone, whole purchase page from the price down through the five steps
{
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
  await p.setViewport({width:390,height:900,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/#/buy',{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,3200));
  await p.evaluate(()=>{document.querySelector('.paypanel').scrollIntoView({block:'start'});window.scrollBy(0,-420)});
  await new Promise(x=>setTimeout(x,300));
  await p.screenshot({path:'/downloads/student-buy-390.png',fullPage:false});
  console.log('1 done');
  await p.close(); await ctx.close();
}
// 2: desktop
{
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
  await p.setViewport({width:1440,height:1000,deviceScaleFactor:1});
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/#/buy',{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,3200));
  await p.screenshot({path:'/downloads/student-buy-1440.png',fullPage:true});
  console.log('2 done');
  await p.close(); await ctx.close();
}
// 3: offer card over the home page at phone width
{
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
  await p.setViewport({width:390,height:900,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/#/',{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,4800));
  console.log('3 card:',await p.evaluate(()=>!!document.getElementById('promoCard')));
  await p.screenshot({path:'/downloads/student-offer-390.png',fullPage:false});
  await p.close(); await ctx.close();
}
await br.close();
