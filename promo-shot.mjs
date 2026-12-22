import puppeteer from 'puppeteer-core';
const B='http://127.0.0.1:8814';
const P={base:15000,discount:5000,payable:10000,currency:'BDT',offer_live:true,ends_at:'2027-01-31T23:59:59+06:00',label:{bn:'x',en:'x'}};
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
for(const [w,lang,name] of [[390,'bn','P2-390'],[1440,'bn','P2-1440'],[390,'en','P2-390en']]){
  const p=await br.newPage(); await p.setViewport({width:w,height:900});
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('popy_welcome_seen','1');localStorage.setItem('popy_lang',l)},lang);
  await p.goto(B+'/#/',{waitUntil:'domcontentloaded',timeout:20000});
  await p.evaluate((pr)=>{window.PRICE=pr},P);
  await new Promise(x=>setTimeout(x,2600));
  const st=await p.evaluate(()=>{const c=document.getElementById('promoCard');if(!c)return{shown:false};const r=c.getBoundingClientRect();const btn=c.querySelector('.promo-cta').getBoundingClientRect();return{shown:true,w:Math.round(r.width),h:Math.round(r.height),bottom:Math.round(window.innerHeight-r.bottom),cta:Math.round(btn.height),text:c.innerText.replace(/\s+/g,' ')}});
  console.log(name,JSON.stringify(st));
  await p.screenshot({path:'/tmp/'+name+'.png'});
  await p.close();
}
await br.close();
