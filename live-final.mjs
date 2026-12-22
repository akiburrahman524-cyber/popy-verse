import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const [w,lang,name] of [[390,'bn','LF-390'],[1440,'bn','LF-1440'],[390,'en','LF-390en']]){
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage(); await p.setViewport({width:w,height:900});
  const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,60))});
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_lang',l)},lang);
  await p.goto(B+'/#/buy',{waitUntil:'domcontentloaded',timeout:30000});
  await new Promise(x=>setTimeout(x,3000));
  const r=await p.evaluate(()=>{
    const rows=[...document.querySelectorAll('.payrow')].map(x=>[x.querySelector('dt').textContent,x.querySelector('dd').textContent.trim().slice(0,44)]);
    const b=document.querySelector('#buyBtn');
    const num=document.querySelectorAll('.payrow')[1].querySelector('dd').getBoundingClientRect();
    return {now:(document.querySelector('.price-now')||{}).textContent,was:(document.querySelector('.price-was')||{}).textContent,offer:(document.querySelector('.price-offer')||{}).textContent,rows,steps:document.querySelectorAll('.paysteps li').length,lead:(document.querySelector('.paypanel .muted')||{}).textContent,btn:b.textContent,disabled:b.disabled,warn:!!document.querySelector('.paywarn'),numW:Math.round(num.width),scrollW:document.documentElement.scrollWidth};
  });
  console.log(name,JSON.stringify(r),errs.length?JSON.stringify(errs):'');
  await p.screenshot({path:'/tmp/'+name+'.png',fullPage:false});
  await p.close(); await ctx.close();
}
await br.close();
