import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8824';
const P={base:15000,discount:5000,payable:10000,currency:'BDT',offer_live:true,ends_at:'2027-01-31T23:59:59+06:00',label:{bn:'x',en:'x'}};
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const w of [390,1440]){
  const ctx=await br.createBrowserContext(); const p=await ctx.newPage();
  await p.setViewport({width:w,height:900,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
  await p.goto(B+'/#/',{waitUntil:'domcontentloaded',timeout:20000});
  await p.evaluate((pr)=>{window.PRICE=pr},P);
  await new Promise(x=>setTimeout(x,2600));
  const m=await p.evaluate(()=>{
    const s=document.querySelector('.promo-art');
    const r=s.getBoundingClientRect();
    const texts=[...s.querySelectorAll('text')].map(t=>{const b=t.getBBox();return {txt:t.textContent,x1:+b.x.toFixed(1),x2:+(b.x+b.width).toFixed(1),y1:+b.y.toFixed(1),y2:+(b.y+b.height).toFixed(1)}});
    return {size:Math.round(r.width),texts};
  });
  console.log(w,JSON.stringify(m));
  const el=await p.$('.promo-art');
  await el.screenshot({path:`/tmp/BADGE-${w}.png`});
  await p.close(); await ctx.close();
}
await br.close();
