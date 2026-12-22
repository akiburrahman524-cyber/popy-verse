import puppeteer from 'puppeteer-core';
const B=process.env.BASE||'https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
await p.goto(B+'/#/',{waitUntil:'domcontentloaded',timeout:30000});
await new Promise(x=>setTimeout(x,800));
console.log(JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('a,button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&(r.height<44||r.width<24)}).map(e=>{const r=e.getBoundingClientRect();return {t:(e.textContent||'').trim().slice(0,24),c:String(e.className).slice(0,20),w:Math.round(r.width),h:Math.round(r.height),p:String(e.parentElement.className).slice(0,20)}})),null,0));
await b.close();
