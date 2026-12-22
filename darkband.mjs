import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8823';
const P={base:15000,discount:5000,payable:10000,currency:'BDT',offer_live:true,ends_at:'2027-01-31T23:59:59+06:00',label:{bn:'x',en:'x'}};
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const w of [390,1440]){
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
  await p.setViewport({width:w,height:900});
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_theme','dark')});
  await p.goto(B+'/#/',{waitUntil:'domcontentloaded',timeout:20000});
  await p.evaluate((pr)=>{window.PRICE=pr},P);
  await new Promise(x=>setTimeout(x,2400));
  await p.screenshot({path:`/tmp/DARK2-${w}.png`});
  await p.close(); await ctx.close();
}
await br.close();
