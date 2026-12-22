import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8829';
const P={base:15000,discount:5000,payable:10000,currency:'BDT',offer_live:true,ends_at:'2027-01-31T23:59:59+06:00',label:{bn:'x',en:'x'}};
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const jobs=[['',390],['',1440],['dashboard',390],['dashboard',1440],['buy',390],['lesson/1',390],['results',390],['help',1440]];
for(const [r,w] of jobs){
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
  await p.setViewport({width:w,height:900,deviceScaleFactor:1});
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','dark')});
  await p.goto(B+'/#'+('/'+r),{waitUntil:'domcontentloaded',timeout:25000});
  await p.evaluate((pr)=>{window.PRICE=pr},P);
  await new Promise(x=>setTimeout(x,2200));
  await p.screenshot({path:`/tmp/DK-${r.replace('/','_')||'home'}-${w}.png`});
  await p.close(); await ctx.close();
}
await br.close();
