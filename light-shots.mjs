import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8830';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const [r,w] of [['',390],['dashboard',390],['buy',390],['',1440]]){
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
  await p.setViewport({width:w,height:900});
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/#'+('/'+r),{waitUntil:'domcontentloaded',timeout:25000});
  await new Promise(x=>setTimeout(x,1800));
  await p.screenshot({path:`/tmp/LT-${r||'home'}-${w}.png`});
  await p.close(); await ctx.close();
}
await br.close();
