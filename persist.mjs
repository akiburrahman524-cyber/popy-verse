import puppeteer from 'puppeteer-core';
const B='https://dev.a1ieltslifeskills.pages.dev';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,90))});
await p.evaluateOnNewDocument(()=>localStorage.setItem('popy_welcome_seen','1'));
await p.goto(B+'/#/dashboard',{waitUntil:'domcontentloaded',timeout:30000});
await new Promise(x=>setTimeout(x,900));
const st=()=>p.evaluate(()=>({theme:document.documentElement.getAttribute('data-theme'),lang:window.popyLang&&window.popyLang(),btnLang:(document.querySelector('#langBtn')||{}).textContent,lsTheme:localStorage.getItem('popy_theme'),lsLang:localStorage.getItem('popy_lang'),bnChars:(document.body.innerText.match(/[\u0980-\u09FF]/g)||[]).length}));
console.log('start',JSON.stringify(await st()));
// toggle theme then language through the real header buttons
await p.click('#themeBtn'); await new Promise(x=>setTimeout(x,300));
console.log('after theme click',JSON.stringify(await st()));
await p.click('#langBtn'); await new Promise(x=>setTimeout(x,500));
console.log('after lang click',JSON.stringify(await st()));
for(const r of ['#/courses','#/lesson/1','#/results','#/profile','#/planner']){
  await p.evaluate(x=>{location.hash=x},r); await new Promise(x=>setTimeout(x,700));
  console.log('nav',r,JSON.stringify(await st()));
}
await p.reload({waitUntil:'domcontentloaded'}); await new Promise(x=>setTimeout(x,900));
console.log('after reload',JSON.stringify(await st()));
// back to bengali + light
await p.click('#langBtn'); await new Promise(x=>setTimeout(x,500));
await p.click('#themeBtn'); await new Promise(x=>setTimeout(x,300));
console.log('restored',JSON.stringify(await st()));
console.log('errs',JSON.stringify(errs));
await b.close();
